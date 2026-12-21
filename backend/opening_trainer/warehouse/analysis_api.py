"""Endpunkte und Worker-Thread der Analyse (L4/P3), eingebunden über ``app.include_router``.

- ``GET  /api/analysis/status``: Partien analysiert/gesamt (Durchgang 1 und 2), Stellungen, geschätzte Restzeit,
  aktive Engine, Zustand des Jobs.
- ``POST /api/analysis/start`` (Body ``{"scope": "latest500" | "all"}``, optional): Umfang speichern, Job anlegen
  (einer je Nutzer), Worker starten. 202 mit dem Status.
- ``POST /api/analysis/contrib``: Bewertungen aus dem Browser in ``fact_eval_contrib`` (nie ``fact_eval``), mit
  Plausibilitätsprüfung und Rate je Nutzer. Lokal aus (403), im Server-Modus an (``OPENING_TRAINER_BROWSER_CONTRIB``).

**Prozessmodell:** Der Worker läuft als Thread im Prozess, der das Warehouse offen hat (DuckDB: ein schreibender
Prozess). Er startet bei ``POST /start`` und beim Hochfahren, wenn noch Jobs warten (``resume``), und endet, wenn
nichts mehr wartet. ``OPENING_TRAINER_ANALYSIS_WORKER=off`` schaltet ihn ab (z. B. wenn ``trainer analyse run``
als eigener Prozess rechnet).
"""

from __future__ import annotations

import logging
import os
import threading
from typing import Annotated, Any, Literal

from fastapi import APIRouter, Body, Depends, HTTPException
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel, Field

from .. import jobs as jobs_mod
from . import analysis as an
from . import engine as eng_mod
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


class _Runner:
    def __init__(self) -> None:
        self.lock = threading.Lock()
        self.thread: threading.Thread | None = None
        self.stop = threading.Event()
        self.worker: an.AnalysisWorker | None = None
        self.error: str | None = None

    def running(self) -> bool:
        return self.thread is not None and self.thread.is_alive()

    def ensure(self) -> bool:
        """Startet den Worker-Thread, falls er nicht läuft. ``False``, wenn abgeschaltet."""
        if os.environ.get(WORKER_ENV, "thread").strip().lower() in ("off", "0", "false"):
            return False
        with self.lock:
            if self.running():
                return True
            self.stop.clear()
            self.thread = threading.Thread(target=self._loop, daemon=True, name="analysis-worker")
            self.thread.start()
            return True

    def _loop(self) -> None:
        worker = None
        try:
            spec, factory = engine_provider()
            worker = an.AnalysisWorker(get_warehouse(), jobs_mod.get_queue(), spec, factory)
            self.worker = worker
            self.error = None
            worker.run(self.stop)
        except Exception as e:  # noqa: BLE001 (Hintergrund: Fehler im Status zeigen)
            log.exception("Analyse-Worker beendet")
            self.error = f"{type(e).__name__}: {e}"
        finally:
            if worker is not None:
                worker.close()

    def shutdown(self, timeout: float = 5.0) -> None:
        self.stop.set()
        t = self.thread
        if t is not None:
            t.join(timeout)


runner = _Runner()


def resume() -> None:
    """Beim Hochfahren: warten noch Jobs (auch abgebrochene), den Worker starten. Fehler nur loggen."""
    try:
        q = jobs_mod.get_queue()
        q.recover()
        if q.pending((an.JOB_KIND,)):
            runner.ensure()
    except Exception:  # noqa: BLE001 (Start der App nie blockieren)
        log.exception("Analyse-Warteschlange nicht lesbar")


def shutdown() -> None:
    runner.shutdown()


# ───────── Endpunkte


def _status(user: User) -> dict[str, Any]:
    spec = None
    err = None
    try:
        spec, _ = engine_provider()
    except eng_mod.EngineUnavailable as e:
        err = str(e)
    job = jobs_mod.get_queue().latest(an.JOB_KIND, str(user.user_id))
    worker = runner.worker
    processes = worker.processes if worker else eng_mod.default_processes()
    try:
        out = an.status(get_warehouse(), user.user_id, an.get_scope(user.user_id), spec, job, processes,
                        worker.rates if worker else None, err)
    except WarehouseError as e:
        raise HTTPException(503, str(e)) from e
    out["worker"] = {"running": runner.running(), "error": runner.error}
    return out


@router.get("/status")
def analysis_status(user: CurrentUser) -> dict[str, Any]:
    return _status(user)


@router.post("/start", status_code=202)
def analysis_start(user: CurrentUser, req: Annotated[StartRequest | None, Body()] = None) -> dict[str, Any]:
    try:
        engine_provider()
    except eng_mod.EngineUnavailable as e:
        raise HTTPException(503, str(e)) from e
    scope = req.scope if req and req.scope else an.get_scope(user.user_id)
    if req and req.scope:
        an.set_scope(user.user_id, req.scope)
    jobs_mod.get_queue().enqueue(an.JOB_KIND, str(user.user_id), {"scope": scope})
    runner.ensure()
    return _status(user)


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
        raise HTTPException(503, str(e)) from e
