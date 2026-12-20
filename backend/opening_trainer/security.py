"""Schutz vor fremden Webseiten und DNS-Rebinding (G5, S1).

- ``TrustedHostMiddleware``: nur Anfragen mit Host 127.0.0.1 oder localhost (jeder Port).
- Origin-Prüfung bei POST/PUT/DELETE/PATCH: fehlender Origin ist erlaubt (curl, Tests),
  ein fremder Origin ergibt 403.

Für ein späteres Deployment weitere Hosts in ``TRAINER_ALLOWED_HOSTS`` eintragen
(kommagetrennt, nur Hostnamen, ohne Port; ``*`` erlaubt alle).
"""

from __future__ import annotations

import os
from urllib.parse import urlsplit

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from starlette.middleware.trustedhost import TrustedHostMiddleware

ALLOWED_HOSTS_ENV = "TRAINER_ALLOWED_HOSTS"
DEFAULT_HOSTS = ("127.0.0.1", "localhost", "testserver")  # testserver: Starlette-TestClient
UNSAFE_METHODS = {"POST", "PUT", "DELETE", "PATCH"}


def allowed_hosts() -> list[str]:
    extra = [h.strip() for h in os.environ.get(ALLOWED_HOSTS_ENV, "").split(",") if h.strip()]
    return [*DEFAULT_HOSTS, *extra]


def install(app: FastAPI) -> None:
    hosts = allowed_hosts()

    @app.middleware("http")
    async def check_origin(request: Request, call_next):
        if request.method in UNSAFE_METHODS:
            origin = request.headers.get("origin")
            if origin is not None:
                host = urlsplit(origin).hostname if origin != "null" else None
                if "*" not in hosts and host not in hosts:
                    return JSONResponse({"detail": "Fremder Origin nicht erlaubt"}, status_code=403)
        return await call_next(request)

    # zuletzt hinzugefügt = äußerste Schicht: der Host wird vor allem anderen geprüft
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=hosts)
