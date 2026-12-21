"""Nutzer und verknüpfte Konten im Warehouse.

- **Lokaler Nutzer:** Seine ``user_id`` steht dauerhaft in ``<data>/local-user.json`` (angelegt beim ersten Zugriff).
  Die Datei ist die Quelle; ``dim_user`` ist nur ein Spiegel. So bleibt die ID gleich, auch wenn das Warehouse
  gelöscht und neu aufgebaut wird. Ab M1 führt SQLite die Nutzer, mit derselben ID (``local_user`` ist die Stelle,
  an der M1 die Quelle umstellt).
- **Konten** (chess.com, später Lichess und PGN-Upload) werden frei verknüpft, ohne Nachweis.
- **current_user()** ist die FastAPI-Abhängigkeit für Endpunkte: lokal immer der lokale Nutzer, im Server-Modus
  (M1) der Nutzer der Sitzung im Cookie ``__Host-session``, sonst 401. ``require_session`` hängt als globale
  Abhängigkeit an der App und verlangt die Sitzung für alle ``/api``-Pfade außer ``/api/auth/*``.
- Ab M1 führt die Konten-Datenbank (``opening_trainer.accounts``) die Nutzer; der lokale Nutzer steht dort mit
  derselben ID wie in ``local-user.json``.
"""

from __future__ import annotations

import json
import os
import threading
import uuid
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path

import duckdb
from fastapi import HTTPException, Request

from .. import progress_store
from ..accounts import api as accounts_api
from ..accounts import config as accounts_config
from ..accounts import sessions as accounts_sessions

LOCAL_NAME = "Lokal"
LOCAL_FILE = "local-user.json"
# Fester Namensraum: Konto-IDs hängen nur von Nutzer, Plattform und Name ab (gleich nach einem Neuaufbau).
ACCOUNT_NAMESPACE = uuid.UUID("6f1d3c2a-5b7e-4c1f-9a8d-2e4b6c8d0f13")
PLATFORMS = ("chesscom", "lichess", "upload")

_file_lock = threading.Lock()


@dataclass(frozen=True)
class User:
    user_id: uuid.UUID
    display_name: str
    created_at: datetime
    time_zone: str
    is_local: bool = True


def system_time_zone() -> str:
    """IANA-Zone des Rechners (DuckDB/ICU erkennt sie), sonst 'UTC'."""
    try:
        with duckdb.connect() as con:
            tz = con.execute("SELECT current_setting('TimeZone')").fetchone()[0]
        return tz if isinstance(tz, str) and tz else "UTC"
    except duckdb.Error:
        return "UTC"


def local_user_path() -> Path:
    return progress_store.data_dir() / LOCAL_FILE


def _read(path: Path) -> User | None:
    try:
        d = json.loads(path.read_text(encoding="utf-8"))
        return User(uuid.UUID(d["user_id"]), str(d.get("display_name") or LOCAL_NAME),
                    datetime.fromisoformat(d["created_at"]), str(d.get("time_zone") or "UTC"))
    except (OSError, ValueError, KeyError, TypeError):
        return None


def local_user(path: Path | None = None) -> User:
    """Der lokale Nutzer aus ``local-user.json``; legt die Datei beim ersten Aufruf an (atomar)."""
    path = path or local_user_path()
    with _file_lock:
        user = _read(path)
        if user is not None:
            return user
        if path.exists():  # kaputte Datei nicht still überschreiben: sie hält die Identität
            raise ValueError(f"{path} ist nicht lesbar; bitte prüfen oder löschen (neue user_id)")
        user = User(uuid.uuid4(), LOCAL_NAME, datetime.now(timezone.utc), system_time_zone())
        path.parent.mkdir(parents=True, exist_ok=True)
        tmp = path.with_name(f"{path.name}.{os.getpid()}.tmp")
        tmp.write_text(json.dumps({"user_id": str(user.user_id), "display_name": user.display_name,
                                   "created_at": user.created_at.isoformat(), "time_zone": user.time_zone},
                                  ensure_ascii=False, indent=2), encoding="utf-8")
        os.replace(tmp, path)
        return user


def current_user(request: Request = None) -> User:  # type: ignore[assignment]  # FastAPI setzt die Anfrage ein
    """FastAPI-Abhängigkeit (``user: User = Depends(current_user)``).

    Lokal (ohne Login) immer der lokale Nutzer. Im Server-Modus der Nutzer der gültigen Sitzung aus dem Cookie
    ``__Host-session`` (je Anfrage einmal nachgeschlagen), sonst 401."""
    if accounts_config.mode() == "local":
        return local_user()
    if request is None:
        raise RuntimeError("current_user braucht im Server-Modus die Anfrage (als FastAPI-Abhängigkeit nutzen)")
    cached = getattr(request.state, "user", None)
    if isinstance(cached, User):
        return cached
    found = accounts_sessions.lookup(request.cookies.get(accounts_sessions.COOKIE_NAME))
    if found is None:
        raise HTTPException(401, "Anmeldung erforderlich")
    user = User(found.user_id, found.display_name, found.created_at, found.time_zone, is_local=False)
    request.state.user = user
    return user


def require_session(request: Request) -> None:
    """Globale Abhängigkeit der App: im Server-Modus braucht jede ``/api``-Anfrage außer den öffentlichen
    (``accounts.api.is_public``) eine gültige Sitzung. Lokal ohne Wirkung."""
    if accounts_config.mode() == "local" or accounts_api.is_public(request.url.path):
        return
    current_user(request)


def mirror_user(cur: duckdb.DuckDBPyConnection, user: User) -> uuid.UUID:
    """Legt den Nutzer in ``dim_user`` an, falls er fehlt (Spiegel). Nur in ``Warehouse.transaction()``."""
    if not cur.execute("SELECT 1 FROM dim_user WHERE user_id = ?", [user.user_id]).fetchone():
        cur.execute(
            "INSERT INTO dim_user (user_id, display_name, created_at, is_local, time_zone) VALUES (?, ?, ?, ?, ?)",
            [user.user_id, user.display_name, user.created_at, user.is_local, user.time_zone],
        )
    return user.user_id


def ensure_local_user(cur: duckdb.DuckDBPyConnection) -> uuid.UUID:
    """ID des lokalen Nutzers, im Warehouse gespiegelt. Nur in ``Warehouse.transaction()``."""
    return mirror_user(cur, local_user())


def account_id_for(user_id: uuid.UUID, platform: str, username: str) -> uuid.UUID:
    return uuid.uuid5(ACCOUNT_NAMESPACE, f"{user_id}:{platform}:{username.lower()}")


def link_account(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, platform: str, username: str) -> uuid.UUID:
    """Verknüpft ein Konto mit dem Nutzer (idempotent) und gibt die ``account_id`` zurück."""
    if platform not in PLATFORMS:
        raise ValueError(f"Unbekannte Plattform: {platform!r}")
    name = username.lower()
    aid = account_id_for(user_id, platform, name)
    if not cur.execute("SELECT 1 FROM dim_account WHERE account_id = ?", [aid]).fetchone():
        cur.execute(
            "INSERT INTO dim_account (account_id, user_id, platform, username, created_at) VALUES (?, ?, ?, ?, ?)",
            [aid, user_id, platform, name, datetime.now(timezone.utc)],
        )
    return aid
