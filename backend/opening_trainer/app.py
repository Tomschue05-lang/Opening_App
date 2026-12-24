"""FastAPI-App: liefert die Openings als JSON und das gebaute Frontend aus."""

from __future__ import annotations

import contextlib
import json
import math
import random
import threading
from contextlib import asynccontextmanager
from pathlib import Path

import chess
from fastapi import BackgroundTasks, FastAPI, HTTPException, Query, Request
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import FileResponse, Response, StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, field_validator

from . import (
    about,
    chesscom,
    chesscom_cache,
    custom_lines,
    health,
    insights_api,
    llm,
    logging_setup,
    maia,
    opening_names,
    profile_api,
    progress_store,
    public_errors,
    security,
    warehouse,
)
from . import accuracy as acc_store
from .accounts import api as accounts_api
from .book import Book
from .cache import ContentCache
from .content import Opening, build_tree
from .warehouse import analysis_api
from .warehouse import api as wh_api
from .warehouse import importer as wh_importer

ROOT = Path(__file__).resolve().parents[2]
CONTENT_DIR = ROOT / "content"
FRONTEND_DIST = ROOT / "frontend" / "dist"


class CustomLineRequest(BaseModel):
    opening: str = Field(min_length=1, max_length=64)
    variation: str | None = Field(None, max_length=120)
    moves: list[str] = Field(min_length=1, max_length=custom_lines.MAX_PREFIX)  # SAN bis inkl. Gegnerzug

    @field_validator("moves")
    @classmethod
    def _moves_len(cls, v: list[str]) -> list[str]:
        return llm._short(v, 12)

    count: int = Field(0, ge=0, le=100000)  # so oft kam die Abweichung vor (für den Einleitungstext)


class BookLineRequest(BaseModel):
    moves: list[str] = Field(max_length=600)  # Halbzüge

    @field_validator("moves")
    @classmethod
    def _moves_len(cls, v: list[str]) -> list[str]:
        return llm._short(v, 12)


class SyncRequest(BaseModel):
    months: int = Field(default=6, ge=0, le=240)  # 0 = alle Monate
    time_classes: list[str] = Field(default_factory=lambda: list(chesscom.DEFAULT_TIME_CLASSES), max_length=4)

    @field_validator("time_classes")
    @classmethod
    def _tc_len(cls, v: list[str]) -> list[str]:
        return llm._short(v, 20)


class MoveAccIn(BaseModel):
    ply: int = Field(ge=0, le=1000)
    san: str = Field(min_length=1, max_length=acc_store.MAX_SAN_LEN)
    acc: float = Field(ge=0, le=100)


class AccuracyIn(BaseModel):
    id: str = Field(min_length=1, max_length=acc_store.MAX_ID_LEN)
    accuracy: float = Field(ge=0, le=100)
    perMove: list[MoveAccIn] = Field(max_length=acc_store.MAX_OPENING_MOVES)  # noqa: N815 (wie im Frontend)


class AnalysisSave(BaseModel):
    version: str = Field(max_length=40)
    results: list[AccuracyIn] = Field(max_length=acc_store.MAX_RESULTS_PER_REQUEST)


class ChatRequest(BaseModel):
    messages: list[llm.ChatMessage] = Field(min_length=1, max_length=40)
    context: llm.ChatContext
    provider: llm.Provider = "ollama"


class MaiaMoveRequest(BaseModel):
    fen: str = Field(max_length=120)
    elo: int = Field(1500, ge=0, le=4000)  # Elo des Gegners (Maia, zieht jetzt)
    elo_self: int = Field(1500, ge=0, le=4000)  # Elo des Lernenden
    temperature: float = Field(1.0, ge=0, le=2)
    restrict: list[str] | None = Field(None, max_length=100)  # erlaubte Antworten (UCI, SAN geht auch)
    weights: dict[str, float] | None = Field(None, max_length=100)  # nur vor Halbzug 10: Gewichte für restrict
    seed: int | None = None  # für reproduzierbare Wahl (Tests)

    @field_validator("restrict")
    @classmethod
    def _restrict_len(cls, v: list[str] | None) -> list[str] | None:
        return v if v is None else llm._short(v, 12)

    @field_validator("weights")
    @classmethod
    def _weights_ok(cls, v: dict[str, float] | None) -> dict[str, float] | None:
        if v is None:
            return v
        llm._short(list(v), 12)
        if any(not math.isfinite(w) or w < 0 or w > 1e6 for w in v.values()):
            raise ValueError("Gewichte müssen endliche Zahlen zwischen 0 und 1000000 sein")
        return v


def _parse_move(board: chess.Board, move: str) -> str:
    """UCI oder SAN -> UCI; ValueError, wenn der Zug nicht legal ist."""
    with contextlib.suppress(ValueError):
        m = chess.Move.from_uci(move)
        if m in board.legal_moves:
            return m.uci()
    try:
        return board.parse_san(move).uci()
    except ValueError:
        raise ValueError(f"Zug {move!r} ist in dieser Stellung nicht legal") from None


def _with_san(board: chess.Board, probs: list[tuple[str, float]], n: int = 5) -> list[dict]:
    return [{"uci": u, "san": board.san(chess.Move.from_uci(u)), "p": round(p, 4)} for u, p in probs[:n]]


def _book_names(lines: list[list[str]], root: int) -> list[str]:
    """Je Linie der Buchname der tiefsten benannten Stellung hinter der Grundstellung (``root`` Halbzüge).

    Viele Titel bestehen nur aus Zügen („5.exd6 cxd6“); mit dem Buchnamen kann die App „Voronezh Variation“ zeigen.
    """
    named = opening_names.tree_names(lines)
    return [next((n for k in range(len(sans), root, -1) if (n := named.get(" ".join(sans[:k])))), "") for sans in lines]


def _with_book_names(opening: dict) -> dict:
    """``book_name`` je Variation ergänzen."""
    vs = opening["variations"]
    names = _book_names([[m["san"] for m in v["moves"]] for v in vs], len(opening["line"]))
    for v, name in zip(vs, names, strict=True):
        v["book_name"] = name
    return opening


def _titles(opening: Opening) -> list[dict]:
    """Alle Variationen mit Titel und Buchname: Damit findet die Suche auf der Startseite jede Linie."""
    names = _book_names([[m.san for m in v.moves] for v in opening.variations], len(opening.root_moves()))
    return [{"id": v.id, "title": v.title, "book_name": n} for v, n in zip(opening.variations, names, strict=True)]


def create_app(  # noqa: C901 (Bestand, Aufteilen wäre ein Umbau)
    content_dir: Path = CONTENT_DIR,
    frontend_dist: Path = FRONTEND_DIST,
    custom_dir: Path | None = None,
    line_sources=None,
) -> FastAPI:
    """``custom_dir``: eigene Linien (Standard ``data/eigene-linien``); ``line_sources(openings)`` liefert die
    Quellen für neue Linien (Standard Repertoire, Lichess-Meister, Stockfish; in Tests ersetzt)."""
    custom_dir = custom_dir if custom_dir is not None else custom_lines.lines_dir()

    @asynccontextmanager
    async def lifespan(_app):
        accounts_api.prepare()  # Migrationen, lokaler Nutzer (M1)

        # Zuordnung der Partien aller bekannten chess.com-Konten im Hintergrund vorrechnen (I18)
        def warm_all():
            list_openings()  # Inhalte laden, bevor der erste Klick darauf wartet
            for u in chesscom_cache.known_users():
                cc_cache.warm(u)

        threading.Thread(target=warm_all, daemon=True, name="chesscom-warm").start()
        analysis_api.resume()  # L4: wartende Analyse-Jobs nach einem Neustart fortsetzen
        yield
        analysis_api.shutdown()

    docs = security.docs_enabled()  # O3: Schnittstellen-Doku nur per TRAINER_DOCS=1
    app = FastAPI(
        title="Opening-Trainer",
        lifespan=lifespan,
        docs_url="/docs" if docs else None,
        redoc_url="/redoc" if docs else None,
        openapi_url="/openapi.json" if docs else None,
    )
    line_sources = line_sources or custom_lines.default_sources
    security.install(app, frontend_dist)
    app.add_middleware(GZipMiddleware, minimum_size=1000)
    logging_setup.install(app)  # P4: request_id, Request-Log, Fehlerfang
    security.install_headers(app)  # P1: äußerste Schicht, Header auch auf Fehlerantworten
    app.include_router(accounts_api.router)  # /healthz
    app.include_router(about.router)
    app.include_router(health.router)  # /readyz (P4)
    app.include_router(progress_store.router)
    app.include_router(profile_api.router)  # /api/profile/chesscom, Profilbild
    app.include_router(insights_api.router)
    app.include_router(wh_api.router)
    app.include_router(analysis_api.router)  # L4: /api/analysis/*
    book = Book(content_dir, custom_dir=custom_dir)
    # Im Speicher gehalten; Dateiänderungen in content/ oder den eigenen Linien ändern die Signatur.
    cache = ContentCache(content_dir, custom_dir)
    cc_cache = chesscom_cache.shared_cache(book, content_dir, custom_dir)  # zugeordnete Partien (I18)
    app.state.chesscom_cache = cc_cache
    app.state.content_cache = cache
    openings_data = cache.openings

    def cached_json(key, build):
        return Response(cache.json_bytes(key, build), media_type="application/json")

    @app.get("/api/openings")
    def list_openings():
        return cached_json(
            "list",
            lambda data, issues: {
                "openings": [{**o.overview(), "titles": _titles(o)} for o in data.values()],
                # Namen der Stellungen auf dem Weg dorthin, für den Repertoire-Baum
                "names": opening_names.tree_names([m.san for m in o.root_moves()] for o in data.values()),
                "errors": [str(i) for i in issues if i.level == "error"],
            },
        )

    @app.get("/api/openings/{oid}")
    def get_opening(oid: str):
        def build(data, _issues):
            if oid not in data:
                raise HTTPException(404, f"Opening {oid!r} nicht gefunden")
            return _with_book_names(data[oid].to_dict())

        return cached_json(("opening", oid), build)

    @app.get("/api/mixed")
    def mixed(opening: str | None = None, openings: str | None = None, variations: str | None = None):
        """Repertoire-Bäume (je Seite) für den gemischten Modus.

        Ohne Parameter alles. `opening` (ein Opening) und `openings` (Komma-Liste) wählen ganze Openings,
        `variations` (Komma-Liste `opening/variation`) einzelne Linien; mehrere Angaben werden vereinigt.
        """
        data, _ = openings_data()
        split = lambda s: [x.strip() for x in (s or "").split(",") if x.strip()]  # noqa: E731
        oids = ([opening] if opening else []) + split(openings)
        vids = split(variations)
        for oid in oids:
            if oid not in data:
                raise HTTPException(404, f"Opening {oid!r} nicht gefunden")
        for vid in vids:
            o, _, v = vid.partition("/")
            if o not in data:
                raise HTTPException(404, f"Opening {o!r} nicht gefunden (Variation {vid!r})")
            if not any(x.id == v for x in data[o].variations):
                raise HTTPException(404, f"Variation {vid!r} nicht gefunden")
        if oids or vids:
            chosen = [v for o in data.values() for v in o.variations if o.id in oids or f"{o.id}/{v.id}" in vids]
        else:
            chosen = [v for o in data.values() for v in o.variations]
        return cached_json(
            ("mixed", tuple(v.opening + "/" + v.id for v in chosen)),
            lambda d, _i: {
                "trees": {s: build_tree(chosen, s, {o.id: o.stats for o in data.values()}) for s in ("w", "b")},
                "counts": {s: sum(v.side == s for v in chosen) for s in ("w", "b")},
                "variations": {
                    f"{v.opening}/{v.id}": {
                        "title": v.title,
                        "opening": v.opening,
                        "opening_name": data[v.opening].name,
                        "summary": v.summary.__dict__,
                    }
                    for v in chosen
                },
            },
        )

    @app.post("/api/book/line")
    def book_line(req: BookLineRequest):
        """Je Halbzug: Buch, Repertoire, Eröffnungsname; dazu der erste Halbzug außerhalb der Theorie."""
        try:
            return book.line(req.moves)
        except ValueError as e:
            raise HTTPException(400, str(e)) from e

    # ───────── Eigene Linien aus „Meine Partien“ (I6)

    @app.post("/api/custom-lines")
    def custom_line_create(req: CustomLineRequest):
        """Antwort auf eine Abweichung des Gegners suchen und als eigene Linie speichern.

        Gleiche Zugfolge = gleiche Linie (``created: false``). 400 bei illegalen Zügen oder wenn die Folge nicht mit
        dem Gegnerzug endet, 404 bei unbekanntem Opening, 503 wenn keine Quelle eine Antwort kennt.
        """
        data, _ = openings_data()
        o = data.get(req.opening)
        if o is None:
            raise HTTPException(404, f"Opening {req.opening!r} nicht gefunden")
        sources = line_sources(data)
        try:
            return custom_lines.create_line(custom_dir, o, req.moves, sources, req.variation, req.count)
        except custom_lines.LineError as e:
            raise HTTPException(400, str(e)) from e
        except custom_lines.NoAnswer as e:
            raise HTTPException(503, str(e)) from e
        finally:
            for s in sources:
                if hasattr(s, "close"):
                    s.close()

    @app.delete("/api/custom-lines/{oid}/{lid}")
    def custom_line_delete(oid: str, lid: str):
        try:
            if not custom_lines.delete_line(custom_dir, oid, lid):
                raise HTTPException(404, "Linie nicht gefunden")
        except custom_lines.LineError as e:
            raise HTTPException(400, str(e)) from e
        return {"deleted": True}

    # ───────── chess.com (H5)

    def cc_user(user: str) -> str:
        try:
            return chesscom.check_user(user)
        except chesscom.InvalidUser as e:
            raise HTTPException(400, str(e)) from e

    def cc_classes(value) -> set[str]:
        items = value if isinstance(value, list) else [x.strip() for x in (value or "").split(",") if x.strip()]
        if not items:
            items = list(chesscom.DEFAULT_TIME_CLASSES)
        bad = [x for x in items if x not in chesscom.TIME_CLASSES]
        if bad:
            raise HTTPException(400, f"Unbekannte Zeitkontrolle: {bad[0]!r}")
        return set(items)

    def cc_archives(user: str) -> list[str]:
        try:
            return chesscom.fetch_archives(user)
        except chesscom.UnknownUser as e:
            raise HTTPException(404, f"Konto {user!r} bei chess.com nicht gefunden") from e
        except chesscom.ChesscomError as e:
            raise HTTPException(502, str(e)) from e

    @app.get("/api/chesscom/{user}/status")
    def chesscom_status(user: str):
        """Existiert das Konto, welche Monate gibt es, welche liegen schon im Zwischenspeicher."""
        cc_user(user)
        archives = cc_archives(user)
        cached = chesscom.cached_months(user)
        return {
            "user": user,
            "exists": True,
            "months_total": len(archives),
            "months": archives,
            "cached_months": [m for m in cached if m in archives],
            "cached_count": len([m for m in cached if m in archives]),
        }

    @app.post("/api/chesscom/{user}/sync")
    def chesscom_sync(user: str, tasks: BackgroundTasks, req: SyncRequest | None = None):
        """Lädt fehlende Monate. Antwort: NDJSON-Stream, eine JSON-Zeile je Ereignis.

        Nach erfolgreichem Sync übernimmt ein Hintergrund-Task die Partien ins Warehouse (L1); er läuft erst nach
        dem Ende der Antwort, und ein Fehler dort lässt den Sync nicht scheitern (nur Log)."""
        req = req or SyncRequest()
        cc_user(user)
        cc_classes(req.time_classes)
        archives = cc_archives(user)
        if req.months == 0:
            todo = archives
        else:
            window = set(chesscom.month_window(req.months))
            todo = [m for m in archives if m in window]

        def stream():
            def line(obj):
                return json.dumps(obj, ensure_ascii=False) + "\n"

            total, games = len(todo), 0
            yield line({"type": "start", "total": total})
            for i, month in enumerate(todo, 1):
                try:
                    raw, cached = chesscom.fetch_month(user, month)
                except chesscom.ChesscomError as e:
                    yield line({"type": "error", "month": month, "message": str(e)})
                    return
                games += len(raw)
                yield line(
                    {
                        "type": "progress",
                        "month": month,
                        "index": i,
                        "total": total,
                        "cached": cached,
                        "games": len(raw),
                    }
                )
            yield line({"type": "done", "total": total, "games": games})
            synced.set()
            threading.Thread(target=cc_cache.warm, args=(user,), daemon=True).start()

        synced = threading.Event()
        wh_path = warehouse.default_path()  # jetzt auflösen, nicht erst im Hintergrund

        def to_warehouse():
            if synced.is_set():
                wh_importer.import_after_sync(user, cc_cache, wh_path)

        tasks.add_task(to_warehouse)
        return StreamingResponse(stream(), media_type="application/x-ndjson")

    def cc_send(request: Request, etag: str, build) -> Response:
        """Antwort mit ETag: 304 bei passendem If-None-Match, sonst fertige Bytes (gzip, falls erlaubt)."""
        headers = {"ETag": etag, "Cache-Control": "no-cache", "Vary": "Accept-Encoding"}
        if etag in [t.strip() for t in request.headers.get("if-none-match", "").split(",")]:
            return Response(status_code=304, headers=headers)
        raw, gz = cc_cache.response(etag, build)
        if "gzip" in request.headers.get("accept-encoding", ""):
            return Response(gz, media_type="application/json", headers={**headers, "Content-Encoding": "gzip"})
        return Response(raw, media_type="application/json", headers=headers)

    def cc_games(user: str, months: int, time_classes: str):
        cc_user(user)
        classes = cc_classes(time_classes)
        window = chesscom.cached_months(user) if months == 0 else chesscom.month_window(months)
        games, missing, key = cc_cache.games(user, window, classes)
        return games, missing, sorted(classes), key

    @app.get("/api/chesscom/{user}/games")
    def chesscom_games(request: Request, user: str, months: int = Query(6, ge=0, le=240), time_classes: str = ""):
        """Zugeordnete Partien aus dem Zwischenspeicher (kein Netzaufruf), neueste zuerst. ETag/304 (I18)."""
        games, missing, classes, key = cc_games(user, months, time_classes)
        return cc_send(
            request,
            chesscom_cache.etag_of("games", user, months, classes, key),
            lambda: {
                "user": user,
                "months": months,
                "time_classes": classes,
                "missing_months": missing,
                "count": len(games),
                "games": games,
            },
        )

    @app.get("/api/chesscom/{user}/summary")
    def chesscom_summary(request: Request, user: str, months: int = Query(6, ge=0, le=240), time_classes: str = ""):
        games, missing, classes, key = cc_games(user, months, time_classes)
        return cc_send(
            request,
            chesscom_cache.etag_of("summary", user, months, classes, key),
            lambda: {
                "user": user,
                "months": months,
                "time_classes": classes,
                "missing_months": missing,
                **chesscom.summarize(games),
            },
        )

    @app.get("/api/chesscom/{user}/analysis")
    def chesscom_analysis(request: Request, user: str):
        """Gespeicherte Genauigkeiten (I1), nur der aktuellen Version: id -> {v, accuracy, perMove}. ETag/304."""
        cc_user(user)
        path = acc_store.analysis_path(user)
        try:
            st = path.stat()
            sig = (st.st_mtime_ns, st.st_size)
        except OSError:
            sig = None
        etag = chesscom_cache.etag_of("analysis", user, acc_store.ACCURACY_VERSION, sig)

        def build():
            results = acc_store.read_analysis(user)
            return {"user": user, "version": acc_store.ACCURACY_VERSION, "count": len(results), "results": results}

        return cc_send(request, etag, build)

    @app.post("/api/chesscom/{user}/analysis")
    def chesscom_analysis_save(user: str, req: AnalysisSave, request: Request):
        """Im Browser gerechnete Genauigkeiten dauerhaft speichern (analysis.json im Cache-Ordner)."""
        cc_user(user)
        if int(request.headers.get("content-length") or 0) > acc_store.MAX_BODY_BYTES:
            raise HTTPException(413, "Zu viele Daten auf einmal")
        if req.version != acc_store.ACCURACY_VERSION:
            raise HTTPException(
                409, f"Andere Version der Analyse: {req.version!r} statt {acc_store.ACCURACY_VERSION!r}"
            )
        try:
            saved, total = acc_store.save_results(user, [r.model_dump() for r in req.results])
        except acc_store.InvalidResult as e:
            raise HTTPException(400, str(e)) from e
        return {"saved": saved, "total": total}

    @app.get("/api/maia/status")
    def maia_status():
        ok, reason = maia.available()
        return {
            "available": ok,
            "reason": reason,
            "elo_min": maia.ELO_MIN,
            "elo_max": maia.ELO_MAX,
            "min_ply": maia.MIN_PLY,
            "loading": maia.is_loading(),
            "ready": maia.is_ready(),
        }

    @app.post("/api/maia/warmup")
    def maia_warmup(tasks: BackgroundTasks):
        """Lädt das Modell im Hintergrund (beim Öffnen von ``#/play``); ``/api/maia/status`` meldet den Stand."""
        ok, _ = maia.available()
        if ok and not maia.is_ready() and not maia.is_loading():
            tasks.add_task(maia.warmup)
        return {"ok": ok}

    @app.post("/api/maia/move")
    def maia_move(req: MaiaMoveRequest):
        """Zug des Gegners.

        - **Vor Halbzug 10** (Maia-2 ist dort nicht trainiert) zieht nie Maia:
          - mit ``restrict``: Wahl unter diesen Zügen, gleich verteilt oder nach
            ``weights``; ``source: "repertoire"``, ``win_prob: null``. Das geht auch
            ohne installiertes Maia.
          - ohne ``restrict``: **kein Fehler**, sondern ``200`` mit ``uci: null``
            und ``source: "book-needed"``. Der Aufrufer (D4) muss dann selbst einen
            Buchzug liefern (Repertoire, Lichess-Häufigkeit) und neu fragen.
        - **Ab Halbzug 10**: Maia. Mit ``restrict`` wählt Maia gewichtet nur unter
          diesen Zügen (``source: "repertoire"``), sonst frei (``source: "maia"``).
          ``probs`` sind die Top 5 von Maia ohne Einschränkung, ``win_prob`` die
          Gewinnchance für Weiß (0..1). Ohne Maia: 503 mit Installationshinweis.

        400 bei ungültiger FEN, beendeter Partie oder illegalen Zügen in ``restrict``.
        """
        try:
            board = chess.Board(req.fen)
        except ValueError as e:
            raise HTTPException(400, public_errors.INVALID_FEN) from e
        if board.is_game_over(claim_draw=False):
            raise HTTPException(400, "Die Partie ist beendet (Matt oder Patt), es gibt keinen Zug.")
        rng = random.Random(req.seed)
        try:
            restrict = None
            if req.restrict is not None:
                restrict = [_parse_move(board, m) for m in req.restrict]
                if not restrict:
                    raise ValueError("restrict ist leer")
            weights = None
            if req.weights:
                weights = {_parse_move(board, k): v for k, v in req.weights.items()}
        except ValueError as e:
            raise HTTPException(400, str(e)) from e

        def answer(uci, probs, win_prob, source):
            return {
                "uci": uci,
                "san": board.san(chess.Move.from_uci(uci)) if uci else None,
                "probs": _with_san(board, probs),
                "win_prob": win_prob,
                "source": source,
                "ply": maia.ply_of(board),
            }

        if maia.ply_of(board) < maia.MIN_PLY:
            if restrict is None:
                return answer(None, [], None, "book-needed")
            uci, dist = maia.choose_book(restrict, req.temperature, rng, weights)
            return answer(uci, dist, None, "repertoire")

        ok, reason = maia.available()
        if not ok:
            raise HTTPException(503, reason)
        try:
            pred = maia.predict(board.fen(), req.elo, req.elo_self)
        except RuntimeError as e:
            raise HTTPException(503, str(e)) from e
        uci = maia.choose(pred["probs"], req.temperature, rng, restrict)
        return answer(uci, pred["probs"], round(pred["win_prob"], 4), "repertoire" if restrict else "maia")

    # KI-Chat zur Stellung (Task F1): Logik in llm.py
    @app.get("/api/chat/status")
    async def chat_status():
        """Beide Anbieter: ``{providers: {ollama: {available, model, reason, install}, claude: {…}}}``."""
        return await llm.status()

    @app.post("/api/chat/warmup")
    async def chat_warmup(tasks: BackgroundTasks):
        """Lädt das lokale Modell vorab in den Speicher (läuft nach der Antwort im Hintergrund)."""
        tasks.add_task(llm.warmup)
        return {"ok": True}

    @app.post("/api/chat")
    async def chat(req: ChatRequest):
        """Antwort als NDJSON-Strom: ``{"delta": …}``, am Ende ``{"done": true, …}``, bei Problemen ``{"error": …}``."""
        try:
            system, history = llm.build_prompt(req.context, req.messages)
        except ValueError as e:
            raise HTTPException(400, str(e)) from e
        if not llm.try_acquire_chat():
            raise HTTPException(429, "Der KI-Chat ist gerade ausgelastet. Bitte gleich noch einmal versuchen.")
        return StreamingResponse(
            llm.with_slot(llm.stream(req.provider, system, history)), media_type="application/x-ndjson"
        )

    if frontend_dist.exists():
        app.mount("/assets", StaticFiles(directory=frontend_dist / "assets"), name="assets")
        if (frontend_dist / "engine").exists():
            app.mount("/engine", StaticFiles(directory=frontend_dist / "engine"), name="engine")

        @app.get("/{path:path}")
        def spa(path: str):
            # unbekannte API-Pfade: 404 als JSON, nicht die Oberfläche (O10)
            if path == "api" or path.startswith("api/"):
                raise HTTPException(404, "Unbekannter API-Pfad")
            f = frontend_dist / path
            if path and f.is_file() and f.resolve().is_relative_to(frontend_dist.resolve()):
                return FileResponse(f)
            return FileResponse(frontend_dist / "index.html")

    return app
