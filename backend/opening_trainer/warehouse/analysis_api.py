"""Endpunkte und Worker-Thread der Analyse (L4/P3), eingebunden über ``app.include_router``.

- ``GET  /api/analysis/status``: Partien analysiert/gesamt (Durchgang 1 und 2), Stellungen, geschätzte Restzeit,
  aktive Engine, Zustand des Jobs.
- ``POST /api/analysis/start`` (Body ``{"scope": "latest500" | "all"}``, optional): Umfang speichern, Job anlegen
  (einer je Nutzer), Worker starten. 202 mit dem Status.
- ``POST /api/analysis/stop``: den Lauf über alle Partien anhalten; ``start`` macht dort weiter.
- ``POST /api/analysis/game/{game_key}``: eine Partie sofort rechnen, vor dem großen Lauf.
- ``GET  /api/analysis/game/{game_key}/moves``: Zugklasse je Halbzug einer eigenen Partie (L5); fremde oder
  unbekannte Partien 404. Gespeichert vom Worker, sonst beim Abruf aus ``fact_eval`` gerechnet (``source``).
  Je Halbzug zusätzlich ``tactics``: Taktik-Motive (L6), die der Zug verpasst oder zugelassen hat
  (``tactics_source``, ``tactics_version``).
- ``POST /api/analysis/contrib``: Bewertungen aus dem Browser in ``fact_eval_contrib`` (nie ``fact_eval``), mit
  Plausibilitätsprüfung und Rate je Nutzer. Standardmäßig aus (403), an mit ``OPENING_TRAINER_BROWSER_CONTRIB=1``.

**Prozessmodell:** Der Worker läuft als Thread im Prozess, der das Warehouse offen hat (DuckDB: ein schreibender
Prozess). Er startet bei ``POST /start`` und beim Hochfahren, wenn noch Jobs warten (``resume``), und endet, wenn
nichts mehr wartet. ``OPENING_TRAINER_ANALYSIS_WORKER=off`` schaltet ihn ab (z. B. wenn ``trainer analyse run``
als eigener Prozess rechnet).
"""

from __future__ import annotations

import hashlib
import logging
import os
import threading
import time
from typing import Annotated, Any, Literal

from fastapi import APIRouter, Body, Depends, HTTPException, Path
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel, Field

from .. import jobs as jobs_mod
from .. import public_errors
from . import analysis as an
from . import engine as eng_mod
from . import move_classes as mc
from . import tactic_facts as tf
from .db import WarehouseError, get_warehouse
from .users import User, current_user

log = logging.getLogger(__name__)
CurrentUser = Annotated[User, Depends(current_user)]
router = APIRouter(prefix="/api/analysis", tags=["analysis"])
WORKER_ENV = "OPENING_TRAINER_ANALYSIS_WORKER"


class StartRequest(BaseModel):
    scope: Literal["latest500", "all"] | None = None


class ContribRequest(BaseModel):
    engine_version: str = Field(max_length=40)
    evals: list[dict[str, Any]] = Field(min_length=1, max_length=an.MAX_CONTRIB_ITEMS)


# ───────── Worker-Thread


def engine_provider() -> tuple[eng_mod.EngineSpec, an.EngineFactory | None]:
    """Engine des Workers; Tests ersetzen diese Funktion (Fake-Engine)."""
    return eng_mod.detect(), None


# So lange bleiben die Engines nach dem letzten Auftrag offen: Ihr Start kostet länger als die ersten Ergebnisse
IDLE_S = 60.0


class _Runner:
    def __init__(self) -> None:
        self.lock = threading.Lock()
        self.thread: threading.Thread | None = None
        self.stop = threading.Event()
        self.worker: an.AnalysisWorker | None = None
        self.error: str | None = None
        self.wake = threading.Event()
        self.again = False  # neuer Auftrag, während der Thread gerade endet

    def running(self) -> bool:
        return self.thread is not None and self.thread.is_alive()

    def ensure(self) -> bool:
        """Startet den Worker-Thread, falls er nicht läuft. ``False``, wenn abgeschaltet."""
        if os.environ.get(WORKER_ENV, "thread").strip().lower() in ("off", "0", "false"):
            return False
        with self.lock:
            self.wake.set()
            if self.running():
                self.again = True
                return True
            self.stop.clear()
            self.thread = threading.Thread(target=self._loop, daemon=True, name="analysis-worker")
            self.thread.start()
            return True

    def _loop(self) -> None:
        while True:
            self._work()
            with self.lock:
                if not self.again or self.stop.is_set():
                    self.thread = None
                    return
                self.again = False

    def _work(self) -> None:
        worker = None
        try:
            spec, factory = engine_provider()
            worker = an.AnalysisWorker(get_warehouse(), jobs_mod.get_queue(), spec, factory)
            self.worker = worker
            self.error = None
            worker.pool.warm()
            end = time.monotonic() + IDLE_S
            while not self.stop.is_set():
                self.wake.clear()
                if worker.run(self.stop):
                    end = time.monotonic() + IDLE_S
                elif not self.wake.wait(max(0.0, end - time.monotonic())):
                    break
        except Exception:  # noqa: BLE001 (Hintergrund: Fehler im Status zeigen)
            log.exception("Analyse-Worker beendet")
            self.error = "Die Analyse wurde unerwartet beendet."
        finally:
            if worker is not None:
                worker.close()

    def shutdown(self, timeout: float = 5.0) -> None:
        self.stop.set()
        self.wake.set()
        t = self.thread
        if t is not None:
            t.join(timeout)


runner = _Runner()


def resume() -> None:
    """Beim Hochfahren: warten noch Jobs (auch abgebrochene), den Worker starten. Fehler nur loggen."""
    try:
        q = jobs_mod.get_queue()
        q.recover()
        _enqueue_reclassify(q)
        if q.pending((an.JOB_KIND,)):
            runner.ensure()
    except Exception:  # noqa: BLE001 (Start der App nie blockieren)
        log.exception("Analyse-Warteschlange nicht lesbar")


def _enqueue_reclassify(q: jobs_mod.JobQueue) -> None:
    """L5/L6: Haben sich Regeln (``CLASSIFY_VERSION``, ``TACTICS_VERSION``) geändert, für jeden betroffenen Nutzer
    einen Job anlegen; der Worker klassifiziert bzw. sucht dann ohne Engine neu. Ohne Engine oder Warehouse-Datei
    passiert nichts."""
    try:
        spec, _ = engine_provider()
    except eng_mod.EngineUnavailable:
        return
    wh = get_warehouse()
    if not wh.path.exists():
        return
    v1, v2 = spec.version(*an.PASS1), spec.version(*an.PASS2)
    with wh.cursor() as cur:
        stale = dict.fromkeys(u for p in an.engineless_passes() for u in p.users_pending(cur, v1, v2))
    for user_id in stale:
        q.enqueue(an.JOB_KIND, user_id, {"scope": an.get_scope(user_id)})


def shutdown() -> None:
    runner.shutdown()


# ───────── Endpunkte


def _status(user: User, scope: str | None = None) -> dict[str, Any]:
    spec = None
    err = None
    try:
        spec, _ = engine_provider()
    except eng_mod.EngineUnavailable as e:
        public_errors.log_detail("Engine", e)
        err = public_errors.ENGINE_DOWN
    job = jobs_mod.get_queue().latest(an.JOB_KIND, str(user.user_id))
    worker = runner.worker
    processes = worker.processes if worker else eng_mod.default_processes()
    try:
        out = an.status(
            get_warehouse(),
            user.user_id,
            scope or an.get_scope(user.user_id),
            spec,
            job,
            processes,
            worker.rates if worker else None,
            err,
        )
    except WarehouseError as e:
        raise public_errors.warehouse_fail(e) from e
    out["worker"] = {"running": runner.running(), "error": runner.error}
    out["games"]["classified"] = 0  # L5: Partien mit Zugklassen der aktuellen Regelversion
    wh = get_warehouse()
    if wh.path.exists():
        try:
            with wh.cursor() as cur:
                out["games"]["classified"] = mc.classified_games(cur, user.user_id, an.scope_limit(out["scope"]))
        except WarehouseError as e:
            raise public_errors.warehouse_fail(e) from e
    return out


@router.get("/status")
def analysis_status(user: CurrentUser, scope: Literal["latest500", "all"] | None = None) -> dict[str, Any]:
    return _status(user, scope)


@router.post("/start", status_code=202)
def analysis_start(user: CurrentUser, req: Annotated[StartRequest | None, Body()] = None) -> dict[str, Any]:
    try:
        engine_provider()
    except eng_mod.EngineUnavailable as e:
        raise public_errors.engine_fail(e) from e
    scope = req.scope if req and req.scope else an.get_scope(user.user_id)
    if req and req.scope:
        an.set_scope(user.user_id, req.scope)
    jobs_mod.get_queue().enqueue(an.JOB_KIND, str(user.user_id), {"scope": scope})
    runner.ensure()
    return _status(user)


@router.post("/stop")
def analysis_stop(user: CurrentUser) -> dict[str, Any]:
    jobs_mod.get_queue().cancel(an.JOB_KIND, str(user.user_id))
    return _status(user)


@router.post("/warmup", status_code=202)
def analysis_warmup(user: CurrentUser) -> dict[str, bool]:
    """Engines schon starten, während der Nutzer noch eine Partie aussucht."""
    return {"started": runner.ensure()}


@router.post("/game/{game_key:path}", status_code=202)
def analysis_game_start(user: CurrentUser, game_key: Annotated[str, Path(min_length=1, max_length=200)]) -> dict:
    try:
        engine_provider()
    except eng_mod.EngineUnavailable as e:
        raise public_errors.engine_fail(e) from e
    wh = get_warehouse()
    try:
        if not wh.path.exists() or not mc.owns_game(wh, user.user_id, game_key):
            raise HTTPException(404, "Partie nicht gefunden")
    except WarehouseError as e:
        raise public_errors.warehouse_fail(e) from e
    job, _ = jobs_mod.get_queue().enqueue(
        an.JOB_KIND, str(user.user_id), {"game": game_key}, key=_job_key(game_key), priority=10
    )
    runner.ensure()
    return {"state": job.status}


def _job_key(game_key: str) -> str:
    """Schlüssel des Jobs einer Partie; gekürzt, weil ``jobs.key`` 120 Zeichen fasst und Partie-IDs bis 200."""
    return hashlib.sha256(game_key.encode()).hexdigest()


@router.post("/contrib")
async def analysis_contrib(req: ContribRequest, user: CurrentUser) -> dict[str, Any]:
    if not an.contrib_enabled():
        raise HTTPException(403, "Browser-Hilfe ist hier aus (lokal rechnet der Server allein)")
    try:
        return await run_in_threadpool(an.save_contrib, get_warehouse(), user.user_id, req.engine_version, req.evals)
    except an.RateLimited as e:
        raise HTTPException(429, str(e)) from e
    except an.ContribRejected as e:
        raise HTTPException(422, str(e)) from e
    except WarehouseError as e:
        raise public_errors.warehouse_fail(e) from e


@router.get("/game/{game_key:path}/moves")  # Schlüssel kann „/“ enthalten (URL als Partie-ID)
def analysis_game_moves(
    user: CurrentUser, game_key: Annotated[str, Path(min_length=1, max_length=200)]
) -> dict[str, Any]:
    # vor den Klassen lesen: „done“ heißt dann sicher, dass die Klassen unten schon die fertigen sind
    job = jobs_mod.get_queue().latest(an.JOB_KIND, str(user.user_id), _job_key(game_key))
    v1 = v2 = None
    try:
        spec, _ = engine_provider()
        v1, v2 = spec.version(*an.PASS1), spec.version(*an.PASS2)
    except eng_mod.EngineUnavailable:
        pass  # gespeicherte Klassen gibt es trotzdem
    wh = get_warehouse()
    if not wh.path.exists():
        raise HTTPException(404, "Partie nicht gefunden")
    try:
        with wh.cursor() as cur:
            res = mc.game_classes(cur, user.user_id, game_key, v1, v2)
            if res is not None:  # L6: Motive je Halbzug
                source, by_ply = tf.game_tactics(cur, user.user_id, game_key, v1, v2)
                res["tactics_version"] = tf.tc.TACTICS_VERSION
                res["tactics_source"] = source
                for m in res["moves"]:
                    m["tactics"] = by_ply.get(m["ply"], [])
    except WarehouseError as e:
        raise public_errors.warehouse_fail(e) from e
    if res is None:
        raise HTTPException(404, "Partie nicht gefunden")
    res["state"] = job.status if job else None  # Stand der Sofort-Analyse dieser Partie
    return res
