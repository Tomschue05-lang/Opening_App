"""Endpunkte des Warehouses für Quellen und Konten (Task L2), eingebunden über ``app.include_router``.

Alle Endpunkte hängen an ``users.current_user`` und arbeiten nur mit Konten dieses Nutzers (Namen, keine fremden
``account_id`` im Pfad).

- ``GET  /api/warehouse/accounts``: verknüpfte Konten mit Partienzahl, letztem Import und Cursor.
- ``POST /api/warehouse/lichess/{name}/sync?full=&max=``: Lichess-Abruf im Hintergrund (202). ``GET`` auf dieselbe
  Adresse zeigt den Stand (``idle | running | done | error``, mit Ergebnis). Läuft schon ein Abruf für das
  Konto, antwortet der Server mit 409.
- ``POST /api/warehouse/chesscom/{name}/sync?months=6``: chess.com-Abruf (fehlende Monate, ``months=0`` = alle) und
  danach Warehouse-Import im Hintergrund (202); ``GET`` zeigt den Stand wie bei Lichess. 409 bei laufendem Abruf,
  503 offline, 422 bei ungültigem Namen, Fehler (z. B. unbekanntes Konto) im Stand (``state = error``).
- ``GET  /api/warehouse/chesscom/{name}/games?months=6&time_classes=``: die eigenen Partien im Format von
  ``GET /api/chesscom/{name}/games`` (P11a), aus dem Warehouse statt aus dem Zwischenspeicher; ETag/304.
- ``POST /api/warehouse/upload?player=<Name>``: Body = PGN-Text (``text/plain``), höchstens 20 MB und 10.000
  Partien; Antwort mit Zählern. 413 bei zu großem Body (auch ohne ``Content-Length``), 422 bei falschen Angaben.
"""

from __future__ import annotations

import logging
import os
import threading
from datetime import UTC, datetime
from pathlib import Path
from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, Request, Response
from fastapi.concurrency import run_in_threadpool

from .. import chesscom, chesscom_cache, public_errors
from . import importer, lichess, pgn_upload, queries
from .db import WarehouseError, default_path, get_warehouse
from .users import User, current_user

log = logging.getLogger(__name__)
CurrentUser = Annotated[User, Depends(current_user)]
router = APIRouter(prefix="/api/warehouse")

_jobs: dict[tuple[str, str], dict] = {}  # (user_id, Name) -> Stand des Lichess-Abrufs
_jobs_lock = threading.Lock()


def _classifier(request: Request) -> importer.Classifier:
    cache = request.app.state.chesscom_cache  # Buch und Inhalte wie in der App
    return importer.Classifier(cache.book, cache.content_dir, cache.custom_dir)


@router.get("/accounts")
def accounts(user: CurrentUser) -> list[dict]:
    wh = get_warehouse(default_path())
    try:
        with wh.cursor() as cur:
            rows = cur.execute(
                "SELECT a.platform, a.username, count(g.game_key), a.last_import, a.sync_cursor "
                "FROM dim_account a LEFT JOIN fact_game g ON g.account_id = a.account_id "
                "WHERE a.user_id = ? GROUP BY ALL ORDER BY 1, 2",
                [user.user_id],
            ).fetchall()
    except WarehouseError as e:
        raise public_errors.warehouse_fail(e) from e
    return [
        {
            "platform": p,
            "username": n,
            "games": k,
            "last_import": li and li.isoformat(),
            "sync_cursor": sc and sc.isoformat(),
        }
        for p, n, k, li, sc in rows
    ]


def _run_lichess(
    job: dict, name: str, user: User, classifier: importer.Classifier, path: Path, full: bool, limit: int | None
) -> None:
    res = importer.IngestResult(lichess.PLATFORM, name)
    try:
        lichess.import_lichess(
            name, classifier=classifier, warehouse=get_warehouse(path), user=user, full=full, limit=limit, result=res
        )
        job.update(state="done", result=res.as_dict())
    except Exception as e:  # noqa: BLE001 (Hintergrund: Fehler in den Stand schreiben, nie werfen)
        if not isinstance(e, lichess.LichessError | WarehouseError):
            log.exception("Lichess-Import fehlgeschlagen")
        job.update(
            state="error",
            result=res.as_dict(),
            message=_job_message(e, "Import fehlgeschlagen"),
        )
    job["finished_at"] = datetime.now(UTC).isoformat()


@router.post("/lichess/{name}/sync", status_code=202)
def lichess_sync(
    name: str,
    request: Request,
    tasks: BackgroundTasks,
    user: CurrentUser,
    full: bool = False,
    max: Annotated[int | None, Query(ge=1, le=1_000_000)] = None,
) -> dict:
    try:
        name = lichess.check_user(name)
    except ValueError as e:
        raise HTTPException(422, str(e)) from e
    if os.environ.get("OPENING_TRAINER_OFFLINE"):
        raise HTTPException(503, "Netzzugriffe sind abgeschaltet (OPENING_TRAINER_OFFLINE)")
    key = (str(user.user_id), name)
    with _jobs_lock:
        if _jobs.get(key, {}).get("state") == "running":
            raise HTTPException(409, "Für dieses Konto läuft schon ein Abruf")
        job = _jobs[key] = {"state": "running", "started_at": datetime.now(UTC).isoformat()}
    tasks.add_task(_run_lichess, job, name, user, _classifier(request), default_path(), full, max)
    return {"state": "running"}


@router.get("/lichess/{name}/sync")
def lichess_status(name: str, user: CurrentUser) -> dict:
    try:
        name = lichess.check_user(name)
    except ValueError as e:
        raise HTTPException(422, str(e)) from e
    return dict(_jobs.get((str(user.user_id), name)) or {"state": "idle"})


def _run_chesscom(job: dict, name: str, user: User, cache, path: Path, months: int) -> None:
    try:
        archives = chesscom.fetch_archives(name)
        todo = archives if months == 0 else [m for m in archives if m in set(chesscom.month_window(months))]
        job["months_total"] = len(todo)
        for i, month in enumerate(todo, 1):
            chesscom.fetch_month(name, month)
            job["months_done"] = i
        res = importer.import_chesscom(
            name, cache=cache, warehouse=get_warehouse(path), user_id=user.user_id, window=None if months == 0 else todo
        )
        job.update(state="done", result=res.as_dict())
    except Exception as e:  # noqa: BLE001 (Hintergrund: Fehler in den Stand schreiben, nie werfen)
        known = isinstance(e, chesscom.ChesscomError | WarehouseError)
        if not known:
            log.exception("chess.com-Sync fehlgeschlagen")
        job.update(state="error", message=_job_message(e, "Sync fehlgeschlagen"))
    job["finished_at"] = datetime.now(UTC).isoformat()


def _job_message(e: Exception, fallback: str) -> str:
    """Job-Stand: Lichess-/chess.com-Meldungen sind feste Texte; Warehouse-Fehler werden ersetzt."""
    if isinstance(e, WarehouseError):
        return public_errors.warehouse_text(e)
    return str(e) if isinstance(e, lichess.LichessError | chesscom.ChesscomError) else fallback


def _cc_name(name: str) -> str:
    try:
        return chesscom.check_user(name).lower()
    except chesscom.InvalidUser as e:
        raise HTTPException(422, str(e)) from e


@router.post("/chesscom/{name}/sync", status_code=202)
def chesscom_sync(
    name: str,
    request: Request,
    tasks: BackgroundTasks,
    user: CurrentUser,
    months: Annotated[int, Query(ge=0, le=240)] = 6,
) -> dict:
    name = _cc_name(name)
    if os.environ.get("OPENING_TRAINER_OFFLINE"):
        raise HTTPException(503, "Netzzugriffe sind abgeschaltet (OPENING_TRAINER_OFFLINE)")
    key = (str(user.user_id), "chesscom:" + name)
    with _jobs_lock:
        if _jobs.get(key, {}).get("state") == "running":
            raise HTTPException(409, "Für dieses Konto läuft schon ein Abruf")
        job = _jobs[key] = {"state": "running", "started_at": datetime.now(UTC).isoformat()}
    tasks.add_task(_run_chesscom, job, name, user, request.app.state.chesscom_cache, default_path(), months)
    return {"state": "running"}


@router.get("/chesscom/{name}/sync")
def chesscom_status(name: str, user: CurrentUser) -> dict:
    name = _cc_name(name)
    return dict(_jobs.get((str(user.user_id), "chesscom:" + name)) or {"state": "idle"})


@router.get("/chesscom/{name}/games")
def chesscom_games(
    name: str,
    request: Request,
    user: CurrentUser,
    months: Annotated[int, Query(ge=0, le=240)] = 6,
    time_classes: str = "",
) -> Response:
    """Wie ``GET /api/chesscom/{name}/games``, aber aus dem Warehouse (kein Netz, keine Monatsdateien).

    ``months=0`` heißt alle Monate. Ohne Warehouse-Datei oder Konto kommt eine leere Liste."""
    try:
        chesscom.check_user(name)
    except chesscom.InvalidUser as e:
        raise HTTPException(400, str(e)) from e
    items = [x.strip() for x in time_classes.split(",") if x.strip()] or list(chesscom.DEFAULT_TIME_CLASSES)
    bad = [x for x in items if x not in chesscom.TIME_CLASSES]
    if bad:
        raise HTTPException(400, f"Unbekannte Zeitkontrolle: {bad[0]!r}")
    classes = sorted(set(items))
    window = chesscom.month_window(months) if months else None
    wh = get_warehouse(default_path())
    try:
        if wh.path.exists():
            with wh.cursor() as cur:
                sig = queries.chesscom_games_signature(cur, user.user_id, name, classes, window)
        else:
            sig = "leer"
    except WarehouseError as e:
        raise public_errors.warehouse_fail(e) from e
    etag = chesscom_cache.etag_of("wh-games", str(user.user_id), name.lower(), months, classes, window, sig)
    headers = {"ETag": etag, "Cache-Control": "no-cache", "Vary": "Accept-Encoding"}
    if etag in [t.strip() for t in request.headers.get("if-none-match", "").split(",")]:
        return Response(status_code=304, headers=headers)

    def build() -> dict:
        games: list[dict] = []
        missing: list[str] = list(window or [])
        if wh.path.exists():
            with wh.cursor() as cur:
                games, missing = queries.chesscom_games(cur, user.user_id, name, classes, window)
        return {
            "user": name,
            "months": months,
            "time_classes": classes,
            "missing_months": missing,
            "count": len(games),
            "games": games,
        }

    try:
        body, gz = request.app.state.chesscom_cache.response(etag, build)
    except WarehouseError as e:
        raise public_errors.warehouse_fail(e) from e
    if "gzip" in request.headers.get("accept-encoding", ""):
        return Response(gz, media_type="application/json", headers={**headers, "Content-Encoding": "gzip"})
    return Response(body, media_type="application/json", headers=headers)


@router.post("/upload")
async def upload(request: Request, user: CurrentUser, player: str = "") -> dict:
    try:
        player = pgn_upload.check_player(player)
    except ValueError as e:
        raise HTTPException(422, str(e)) from e
    declared = request.headers.get("content-length", "")
    if declared.isdigit() and int(declared) > pgn_upload.MAX_BYTES:
        raise HTTPException(413, "Datei zu groß (höchstens 20 MB)")
    try:
        text = pgn_upload.decode(await pgn_upload.read_limited(request.stream()))
    except pgn_upload.UploadTooLarge as e:
        raise HTTPException(413, str(e)) from e
    except pgn_upload.UploadError as e:
        raise HTTPException(422, str(e)) from e
    classifier = _classifier(request)
    path = default_path()
    try:
        res = await run_in_threadpool(
            lambda: pgn_upload.import_pgn(text, player, classifier=classifier, warehouse=get_warehouse(path), user=user)
        )
    except pgn_upload.UploadTooLarge as e:
        raise HTTPException(413, str(e)) from e
    except pgn_upload.UploadError as e:
        raise HTTPException(422, str(e)) from e
    except WarehouseError as e:
        raise public_errors.warehouse_fail(e) from e
    return res.as_dict()
