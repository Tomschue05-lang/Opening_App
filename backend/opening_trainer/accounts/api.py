"""Start der Konten-Datenbank (M1) und ``/healthz``.

- ``prepare()`` läuft im Lifespan der App: Migrationen auf ``head`` und der automatische lokale Nutzer.
- ``GET /healthz``: Lebenszeichen für Docker.
"""

from __future__ import annotations

import logging

from fastapi import APIRouter

from . import config, db, local

log = logging.getLogger(__name__)

router = APIRouter()


@router.get("/healthz", include_in_schema=False)
def healthz() -> dict:
    return {"ok": True}


def prepare(url: str | None = None) -> None:
    """Bereitet die Datenbank vor (Migrationen, lokaler Nutzer).

    Die App läuft auch ohne die Konten-Datenbank (dann ohne gespeicherten chess.com-Namen und Analyse-Umfang): Ein
    Fehler dort wird geloggt, die App läuft weiter, außer bei widersprüchlicher Identität."""
    url = url or config.db_url()
    try:
        db.ensure_migrated(url)
        local.ensure_local_user(url)
    except local.IdentityConflict:
        raise
    except Exception:
        log.exception("Konten-Datenbank %s nicht bereit; die App läuft ohne sie weiter", url)
