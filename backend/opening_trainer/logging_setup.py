"""Strukturiertes Logging, Request-Log und Fehlertracking ohne personenbezogene Daten (P4).

- ``configure()``: lesbarer Text, JSON-Zeilen mit ``OPENING_TRAINER_LOG_FORMAT=json`` (z. B. im Container).
- ``RequestLogMiddleware`` (reine ASGI-Middleware): je Anfrage eine Zeile mit Methode, Pfad-Template
  (``/api/chesscom/{username}/games`` statt des echten Pfads), Status, Dauer in ms und ``request_id``.
  ``X-Request-ID`` wird übernommen, wenn gültig, sonst erzeugt; die Antwort trägt ihn immer.
- Nie im Log: Query-Strings, Namen (chess.com/Lichess), E-Mails, IPs, Bodys.
- Unbehandelte Ausnahmen: Stacktrace nur im Log (mit ``request_id``), der Client bekommt
  „Interner Fehler, Code <request_id>“ ohne Interna.
"""

from __future__ import annotations

import contextvars
import json
import logging
import os
import re
import sys
import time
import uuid
from datetime import UTC, datetime

from fastapi import FastAPI

FORMAT_ENV = "OPENING_TRAINER_LOG_FORMAT"
LEVEL_ENV = "OPENING_TRAINER_LOG_LEVEL"
REQUEST_ID_HEADER = "x-request-id"
_VALID_REQUEST_ID = re.compile(r"[A-Za-z0-9_-]{8,64}")
_HANDLER_MARK = "_opening_trainer_handler"

request_id_var: contextvars.ContextVar[str | None] = contextvars.ContextVar("request_id", default=None)
request_log = logging.getLogger("opening_trainer.request")
error_log = logging.getLogger("opening_trainer.error")

#: Felder, die ein Log-Aufruf per ``extra=`` mitgeben darf und die ausgegeben werden.
EXTRA_FIELDS = ("method", "path", "status", "duration_ms")


def valid_request_id(value: str | None) -> bool:
    return value is not None and value != "" and _VALID_REQUEST_ID.fullmatch(value) is not None


def _fields(record: logging.LogRecord) -> dict:
    out = {k: getattr(record, k) for k in EXTRA_FIELDS if hasattr(record, k)}
    rid = getattr(record, "request_id", None) or request_id_var.get()
    if rid:
        out["request_id"] = rid
    return out


class JsonFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        data = {
            "ts": datetime.fromtimestamp(record.created, UTC).isoformat(timespec="milliseconds"),
            "level": record.levelname,
            "logger": record.name,
            "msg": record.getMessage(),
            **_fields(record),
        }
        if record.exc_info:
            data["exc"] = self.formatException(record.exc_info)
        return json.dumps(data, ensure_ascii=False)


class TextFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        extra = " ".join(f"{k}={v}" for k, v in _fields(record).items())
        line = f"{self.formatTime(record, '%H:%M:%S')} {record.levelname:<7} {record.name}: {record.getMessage()}"
        if extra:
            line += f"  [{extra}]"
        if record.exc_info:
            line += "\n" + self.formatException(record.exc_info)
        return line


def json_logs() -> bool:
    return (os.environ.get(FORMAT_ENV) or "text").strip().lower() == "json"


def configure() -> None:
    """Hängt (einmal) einen Handler an den Root-Logger; das Format folgt ``OPENING_TRAINER_LOG_FORMAT``."""
    root = logging.getLogger()
    level = os.environ.get(LEVEL_ENV, "INFO").upper()
    root.setLevel(level if level in logging.getLevelNamesMapping() else "INFO")
    formatter: logging.Formatter = JsonFormatter() if json_logs() else TextFormatter()
    for h in root.handlers:
        if getattr(h, _HANDLER_MARK, False):
            h.setFormatter(formatter)
            return
    handler = logging.StreamHandler(sys.stderr)
    setattr(handler, _HANDLER_MARK, True)
    handler.setFormatter(formatter)
    root.addHandler(handler)
    # Uvicorns Access-Log (mit Query-String und IP) ersetzt unser Request-Log; Fehler laufen über den Root-Handler
    logging.getLogger("uvicorn.access").disabled = True
    # httpx loggt jede ausgehende URL auf INFO, bei chess.com/Lichess mit dem Namen im Pfad
    for name in ("httpx", "httpx2", "httpcore"):
        logging.getLogger(name).setLevel(logging.WARNING)
    for name in ("uvicorn", "uvicorn.error"):
        lg = logging.getLogger(name)
        lg.handlers.clear()
        lg.propagate = True


class RequestLogMiddleware:
    """Reine ASGI-Middleware: request_id, Request-Log, Fehlerfang."""

    def __init__(self, app) -> None:
        self.app = app

    async def __call__(self, scope, receive, send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return
        incoming = dict(scope["headers"]).get(REQUEST_ID_HEADER.encode(), b"").decode("latin-1")
        rid = incoming if valid_request_id(incoming) else uuid.uuid4().hex
        token = request_id_var.set(rid)
        started = time.perf_counter()
        status = 500
        sent_start = False

        async def send_with_id(msg):
            nonlocal status, sent_start
            if msg["type"] == "http.response.start":
                sent_start = True
                status = msg["status"]
                headers = [(k, v) for k, v in msg.get("headers", []) if k.lower() != REQUEST_ID_HEADER.encode()]
                headers.append((REQUEST_ID_HEADER.encode(), rid.encode()))
                msg = {**msg, "headers": headers}
            await send(msg)

        try:
            try:
                await self.app(scope, receive, send_with_id)
            except Exception:
                template = _template(scope)
                error_log.exception("Unbehandelte Ausnahme", extra={"method": scope["method"], "path": template})
                if sent_start:
                    raise
                # gleiche Form wie der Rückfall-Handler in security.py (P1): Problem-JSON, Code = request_id
                problem = {
                    "type": "about:blank",
                    "title": "Interner Fehler",
                    "status": 500,
                    "detail": f"Interner Fehler, Code {rid}",
                    "error_id": rid,
                }
                body = json.dumps(problem, ensure_ascii=False).encode()
                await send_with_id(
                    {
                        "type": "http.response.start",
                        "status": 500,
                        "headers": [
                            (b"content-type", b"application/problem+json"),
                            (b"content-length", str(len(body)).encode()),
                        ],
                    }
                )
                await send({"type": "http.response.body", "body": body})
            finally:
                ms = round((time.perf_counter() - started) * 1000, 1)
                template = _template(scope)
                quiet = template in ("/healthz", "/readyz")
                request_log.log(
                    logging.DEBUG if quiet else logging.INFO,
                    "%s %s %s",
                    scope["method"],
                    template,
                    status,
                    extra={"method": scope["method"], "path": template, "status": status, "duration_ms": ms},
                )
        finally:
            request_id_var.reset(token)


def _template(scope) -> str:
    """Pfad-Template der passenden Route (``/api/x/{name}``), nie der echte Pfad."""
    route = scope.get("route")
    path = getattr(route, "path", None)
    return path if isinstance(path, str) else "(ohne Route)"


def install(app: FastAPI) -> None:
    """Als äußerste Schicht einbinden (nach allen anderen ``add_middleware``-Aufrufen)."""
    configure()
    app.add_middleware(RequestLogMiddleware)
