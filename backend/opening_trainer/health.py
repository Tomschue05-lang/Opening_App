"""``GET /readyz`` (P4): Bereitschaft mit kurzer Check-Liste, ohne Interna oder Pfade.

Wie ``/healthz`` außerhalb von ``/api``.
"""

from __future__ import annotations

import logging
import tempfile
from collections.abc import Callable

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse

from . import progress_store

log = logging.getLogger(__name__)
router = APIRouter()


def check_content(request: Request) -> bool:
    data, _issues = request.app.state.content_cache.openings()
    return bool(data)


def check_data_dir(_request: Request) -> bool:
    d = progress_store.data_dir()
    d.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryFile(dir=d):
        pass
    return True


def check_warehouse(_request: Request) -> bool:
    """Nicht gesperrt und lesbar; legt die Datei nicht an (fehlende Datei gilt als bereit)."""
    import duckdb

    from .warehouse import db as wh

    path = wh.default_path()
    if not path.exists():
        return True
    with wh._instances_lock:
        inst = wh._instances.get(path)
    if inst is not None and getattr(inst, "_con", None) is not None:
        with inst.cursor() as cur:
            cur.execute("SELECT 1")
        return True
    con = duckdb.connect(str(path), read_only=True)
    try:
        con.execute("SELECT 1")
    finally:
        con.close()
    return True


def _checks() -> dict[str, Callable[[Request], bool]]:
    return {"inhalte": check_content, "datenordner": check_data_dir, "warehouse": check_warehouse}


@router.get("/readyz", include_in_schema=False)
def readyz(request: Request):
    results: dict[str, bool] = {}
    for name, fn in _checks().items():
        try:
            results[name] = bool(fn(request))
        except Exception:
            log.warning("Bereitschaftsprüfung %r fehlgeschlagen", name, exc_info=True)
            results[name] = False
    ok = all(results.values())
    return JSONResponse({"ok": ok, "checks": results}, status_code=200 if ok else 503)
