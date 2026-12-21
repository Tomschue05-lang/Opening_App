"""Schutz vor fremden Webseiten und DNS-Rebinding (G5, S1).

- ``TrustedHostMiddleware``: nur Anfragen mit Host 127.0.0.1 oder localhost (jeder Port).
- Origin-Prüfung bei POST/PUT/DELETE/PATCH (``csrf_problem``):
  - lokal: fehlender Origin ist erlaubt (curl, Tests), ein fremder Origin ergibt 403;
  - im Server-Modus (M2, Schutz vor CSRF mit dem Sitzungs-Cookie): ``Origin`` muss genau der Origin von
    ``OPENING_TRAINER_PUBLIC_BASE_URL`` sein; fehlt er, muss ``Sec-Fetch-Site: same-origin`` dastehen, sonst 403.
    Browser senden bei ``fetch`` mit POST/PUT/DELETE immer eines von beiden; curl setzt den Header selbst.

- Security-Header (P1, ``SecurityHeadersMiddleware``) auf jeder Antwort, HSTS nur im Server-Modus.
- Unbehandelte Fehler: 500 als Problem-JSON mit Fehler-ID, Einzelheiten nur im Log.

Für ein späteres Deployment weitere Hosts in ``TRAINER_ALLOWED_HOSTS`` eintragen
(kommagetrennt, nur Hostnamen, ohne Port; ``*`` erlaubt alle).
"""

from __future__ import annotations

import base64
import hashlib
import json
import logging
import os
import re
import uuid
from pathlib import Path
from urllib.parse import urlsplit

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.middleware.trustedhost import TrustedHostMiddleware

log = logging.getLogger(__name__)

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


_INLINE_SCRIPT = re.compile(r"<script(?![^>]*\bsrc=)(?![^>]*type=[\"']module)[^>]*>(.*?)</script>", re.S | re.I)


def inline_script_hashes(index_html: Path) -> list[str]:
    """CSP-Hashes der Inline-Skripte der gebauten ``index.html`` (Theme-Skript), damit kein ``unsafe-inline`` nötig ist."""
    try:
        html = index_html.read_text(encoding="utf-8")
    except OSError:
        return []
    digests = (hashlib.sha256(m.encode()).digest() for m in _INLINE_SCRIPT.findall(html))
    return [f"'sha256-{base64.b64encode(d).decode()}'" for d in digests]


def content_security_policy(script_hashes: list[str] | None = None) -> str:
    """CSP passend zum Frontend (Svelte/Vite-Build, chessground, Stockfish-WASM im Worker).

    - ``script-src 'self' wasm-unsafe-eval`` + Hash des Theme-Skripts: kein Inline-Skript sonst, kein ``eval``;
      ``wasm-unsafe-eval`` nur für ``WebAssembly.instantiate`` der Engine.
    - ``style-src 'unsafe-inline'``: Svelte und chessground setzen ``style``-Attribute (Brettfelder, Pfeile).
    - ``img-src data:``: SVG-Data-URIs im gebauten CSS; ``font-src 'self'``: gebündelte Schriften.
    - ``worker-src 'self' blob:``: Stockfish-Worker (``/engine/…``); ``connect-src 'self'``: nur die eigene API
      (chess.com und Lichess laufen über das Backend); ``media-src``: Sounds und Web-Audio-Puffer.
    """
    scripts = " ".join(["'self'", "'wasm-unsafe-eval'", *(script_hashes or [])])
    return "; ".join([
        "default-src 'none'",
        f"script-src {scripts}",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "media-src 'self' blob:",
        "worker-src 'self' blob:",
        "manifest-src 'self'",
        "base-uri 'none'",
        "form-action 'self'",
        "frame-ancestors 'none'",
        "object-src 'none'",
    ])


STATIC_HEADERS = {
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer",
    "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
    "cross-origin-opener-policy": "same-origin",
    "x-frame-options": "DENY",
}
HSTS = "max-age=31536000; includeSubDomains"


def _is_server_mode() -> bool:
    from .accounts import config as accounts_config  # spät: accounts.config importiert dieses Modul

    return accounts_config.mode() == "server"


def security_headers(csp: str) -> dict[str, str]:
    h = {**STATIC_HEADERS, "content-security-policy": csp}
    if _is_server_mode():
        h["strict-transport-security"] = HSTS
    return h


class SecurityHeadersMiddleware:
    """Setzt die Security-Header (P1) auf jede HTTP-Antwort; vorhandene Header derselben Antwort bleiben."""

    def __init__(self, app, csp: str | None = None) -> None:
        self.app = app
        self.csp = csp or content_security_policy()

    async def __call__(self, scope, receive, send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        async def send_with_headers(msg):
            if msg["type"] == "http.response.start":
                present = {k.lower() for k, _ in msg.get("headers", [])}
                extra = [(k.encode(), v.encode()) for k, v in security_headers(self.csp).items() if k.encode() not in present]
                msg = {**msg, "headers": [*msg.get("headers", []), *extra]}
            await send(msg)

        await self.app(scope, receive, send_with_headers)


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


def install(app: FastAPI, frontend_dist: Path | None = None) -> None:
    hosts = allowed_hosts()
    csp = content_security_policy(inline_script_hashes(frontend_dist / "index.html") if frontend_dist else None)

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

    @app.exception_handler(Exception)
    async def unhandled_error(request: Request, exc: Exception):
        # P1: keine Interna nach außen; Fehler-ID verbindet Antwort und Log (Pfad ohne Query, keine Eingaben)
        error_id = uuid.uuid4().hex[:12]
        log.error("Unbehandelte Ausnahme %s bei %s %s", error_id, request.method, request.url.path, exc_info=exc)
        body = {"type": "about:blank", "title": "Interner Fehler", "status": 500,
                "detail": f"Interner Fehler, Code {error_id}", "error_id": error_id}
        return JSONResponse(body, status_code=500, media_type="application/problem+json", headers=security_headers(csp))

    # zuletzt hinzugefügt = äußerste Schicht: der Host wird vor allem anderen geprüft
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=hosts)
    app.state.csp = csp


def install_headers(app: FastAPI) -> None:
    """Security-Header als allerletzte (äußerste) Schicht, nach ``logging_setup.install``:
    so tragen auch die 400 vom Host-Filter und die 500 aus dem Fehlerfang von P4 die Header."""
    app.add_middleware(SecurityHeadersMiddleware, csp=getattr(app.state, "csp", content_security_policy(None)))
