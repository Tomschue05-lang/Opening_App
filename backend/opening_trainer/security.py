"""Schutz vor fremden Webseiten und DNS-Rebinding (G5, S1).

- ``TrustedHostMiddleware``: nur Anfragen mit Host 127.0.0.1 oder localhost (jeder Port).
- Origin-Prüfung bei POST/PUT/DELETE/PATCH (``csrf_problem``):
  - lokal: fehlender Origin ist erlaubt (curl, Tests), ein fremder Origin ergibt 403;
  - im Server-Modus (M2, Schutz vor CSRF mit dem Sitzungs-Cookie): ``Origin`` muss genau der Origin von
    ``OPENING_TRAINER_PUBLIC_BASE_URL`` sein; fehlt er, muss ``Sec-Fetch-Site: same-origin`` dastehen, sonst 403.
    Browser senden bei ``fetch`` mit POST/PUT/DELETE immer eines von beiden; curl setzt den Header selbst.

Für ein späteres Deployment weitere Hosts in ``TRAINER_ALLOWED_HOSTS`` eintragen
(kommagetrennt, nur Hostnamen, ohne Port; ``*`` erlaubt alle).
"""

from __future__ import annotations

import json
import os
from urllib.parse import urlsplit

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.middleware.trustedhost import TrustedHostMiddleware

ALLOWED_HOSTS_ENV = "TRAINER_ALLOWED_HOSTS"
DEFAULT_HOSTS = ("127.0.0.1", "localhost", "testserver")  # testserver: Starlette-TestClient
UNSAFE_METHODS = {"POST", "PUT", "DELETE", "PATCH"}

#: Body-Limit (O3): allgemein 1 MB; Routen mit größeren Bodys per Pfadpräfix (längster Treffer gilt).
DEFAULT_BODY_LIMIT = 1024 * 1024
BODY_LIMITS: dict[str, int] = {
    "/api/progress": 6 * 1024 * 1024,  # progress_store.MAX_BYTES = 5 MB plus Rand
    "/api/warehouse/upload": 21 * 1024 * 1024,  # pgn_upload.MAX_BYTES = 20 MB plus Rand (L2)
}
DOCS_ENV = "TRAINER_DOCS"  # "1": /docs, /redoc und /openapi.json für die Entwicklung einschalten


def docs_enabled() -> bool:
    return os.environ.get(DOCS_ENV, "") == "1"


def body_limit_for(path: str) -> int:
    best = max((p for p in BODY_LIMITS if path == p or path.startswith(p + "/")), key=len, default=None)
    return BODY_LIMITS[best] if best else DEFAULT_BODY_LIMIT


class BodyLimitMiddleware:
    """Reine ASGI-Middleware: lehnt zu große Bodys mit 413 ab, bevor sie geparst werden.

    Prüft ``Content-Length`` und zählt zusätzlich den gestreamten Body (chunked ohne Länge, falsche Länge).
    """

    def __init__(self, app, limits: dict[str, int] | None = None) -> None:
        self.app = app
        self.limits = limits

    def _limit(self, path: str) -> int:
        if self.limits is None:
            return body_limit_for(path)
        best = max((p for p in self.limits if path == p or path.startswith(p + "/")), key=len, default=None)
        return self.limits[best] if best else DEFAULT_BODY_LIMIT

    async def __call__(self, scope, receive, send) -> None:
        if scope["type"] != "http" or scope["method"] in ("GET", "HEAD", "OPTIONS"):
            await self.app(scope, receive, send)
            return
        limit = self._limit(scope["path"])
        declared = dict(scope["headers"]).get(b"content-length")
        if declared is not None and declared.isdigit() and int(declared) > limit:
            await self._reject(send, limit)
            return
        seen = 0
        exceeded = False
        started = False

        async def counting_receive():
            nonlocal seen, exceeded
            msg = await receive()
            if msg["type"] == "http.request":
                seen += len(msg.get("body", b""))
                if seen > limit:
                    exceeded = True
                    raise _TooLarge
            return msg

        async def tracking_send(msg):
            nonlocal started
            if exceeded:
                # Die Anwendung hat den Abbruch beim Lesen meist in einen 400er verpackt: durch 413 ersetzen
                if not started:
                    started = True
                    await self._reject(send, limit)
                return
            if msg["type"] == "http.response.start":
                started = True
            await send(msg)

        try:
            await self.app(scope, counting_receive, tracking_send)
        except _TooLarge:
            if not started:
                await self._reject(send, limit)

    @staticmethod
    async def _reject(send, limit: int) -> None:
        body = json.dumps({"detail": f"Anfrage zu groß (über {limit // 1024} KB)"}, ensure_ascii=False).encode()
        await send({"type": "http.response.start", "status": 413, "headers": [(b"content-type", b"application/json"), (b"content-length", str(len(body)).encode())]})
        await send({"type": "http.response.body", "body": body})


class _TooLarge(Exception):
    pass


def allowed_hosts() -> list[str]:
    extra = [h.strip() for h in os.environ.get(ALLOWED_HOSTS_ENV, "").split(",") if h.strip()]
    return [*DEFAULT_HOSTS, *extra]


def _origin_key(origin: str) -> str | None:
    from .accounts import config as accounts_config  # spät: accounts.config importiert dieses Modul

    try:
        u = urlsplit(origin)
        return accounts_config.origin_of(u.scheme, u.hostname, u.port) if u.scheme and u.hostname else None
    except ValueError:
        return None


def csrf_problem(method: str, origin: str | None, fetch_site: str | None, hosts: list[str]) -> str | None:
    """Grund für ein 403 bei schreibenden Anfragen, sonst ``None``."""
    if method not in UNSAFE_METHODS:
        return None
    from .accounts import config as accounts_config  # spät: accounts.config importiert dieses Modul

    if accounts_config.mode() == "server":
        if origin is not None:
            expected = accounts_config.public_origin()
            if origin == "null" or expected is None or _origin_key(origin) != expected:
                return "Fremder Origin nicht erlaubt"
            return None
        if (fetch_site or "").lower() != "same-origin":
            return "Origin oder Sec-Fetch-Site fehlt"
        return None
    if origin is not None:
        host = urlsplit(origin).hostname if origin != "null" else None
        if "*" not in hosts and host not in hosts:
            return "Fremder Origin nicht erlaubt"
    return None


def install(app: FastAPI) -> None:
    hosts = allowed_hosts()

    @app.middleware("http")
    async def check_origin(request: Request, call_next):
        problem = csrf_problem(request.method, request.headers.get("origin"),
                               request.headers.get("sec-fetch-site"), hosts)
        if problem:
            return JSONResponse({"detail": problem}, status_code=403)
        return await call_next(request)

    app.add_middleware(BodyLimitMiddleware)

    @app.exception_handler(RequestValidationError)
    async def validation_error(_request: Request, exc: RequestValidationError):
        # ohne die Eingabewerte: NaN/Inf ließen sich nicht als JSON ausgeben, und eingesandter Text wird nicht zurückgespiegelt
        errors = [{"loc": list(e.get("loc", ())), "msg": e.get("msg", ""), "type": e.get("type", "")} for e in exc.errors()]
        return JSONResponse({"detail": errors}, status_code=422)

    # zuletzt hinzugefügt = äußerste Schicht: der Host wird vor allem anderen geprüft
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=hosts)
