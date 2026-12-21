"""Start der Konten (M1) und öffentliche Endpunkte ohne Anmeldung.

- ``config.check()`` läuft in ``app.create_app`` (Fehler sofort beim Start), ``prepare()`` im Lifespan der App:
  Migrationen auf ``head`` und lokal der automatische Nutzer.
- ``GET /healthz``: Lebenszeichen für Docker und Load-Balancer, immer ohne Anmeldung.
- ``/api/auth/*`` (Registrieren, Anmelden, Abmelden, ``me``; ``auth.py``, M2) ist ohne Sitzung erreichbar, siehe
  ``PUBLIC_API_PREFIXES``.
"""

from __future__ import annotations

import logging

from fastapi import APIRouter

from . import config, db, local, sessions

log = logging.getLogger(__name__)

# Ohne Sitzung erreichbar (alles andere unter /api verlangt im Server-Modus eine Anmeldung)
PUBLIC_API_PREFIXES = ("/api/auth/", "/api/about")

router = APIRouter()


@router.get("/healthz", include_in_schema=False)
def healthz() -> dict:
    return {"ok": True}


def is_public(path: str) -> bool:
    """Öffentlich: alles außerhalb von ``/api`` (SPA, Assets, Engine, ``/healthz``) und ``/api/auth/*``."""
    if path != "/api" and not path.startswith("/api/"):
        return True
    return path.startswith(PUBLIC_API_PREFIXES)


def prepare(settings: config.Settings | None = None) -> config.Settings:
    """Bereitet die Datenbank vor (Migrationen, lokaler Nutzer).

    Server-Modus: jeder Fehler bricht den Start ab. Lokal: Die App braucht die Konten-Datenbank in M1 noch nicht,
    ein Fehler dort wird geloggt, die App läuft weiter (außer bei widersprüchlicher Identität)."""
    settings = settings or config.load()
    try:
        db.ensure_migrated(settings.db_url)
        if not settings.is_server:
            local.ensure_local_user(settings.db_url)
        else:
            sessions.cleanup_if_due(settings.db_url, force=True)
    except local.IdentityConflict:
        raise
    except Exception:
        if settings.is_server:
            raise
        log.exception("Konten-Datenbank %s nicht bereit; lokaler Modus läuft ohne sie weiter", settings.db_url)
    return settings
