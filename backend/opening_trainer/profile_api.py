"""chess.com-Konto im Profil und das Profilbild dazu.

- ``GET``/``PUT``/``DELETE /api/profile/chesscom``: Benutzername je Nutzer in ``user_settings`` der Konten-Datenbank.
- ``GET /api/chesscom/{user}/avatar``: Profilbild über das eigene Backend (die CSP erlaubt keine fremden Bilder).

Schutz vor fremden Seiten (Origin-Prüfung) und Sitzungspflicht kommen global aus ``security`` und ``app``.
"""

from __future__ import annotations

import hashlib
import logging
from collections.abc import Iterator
from contextlib import contextmanager
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import Response
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from . import chesscom
from .accounts import config as accounts_config
from .accounts import db as accounts_db
from .accounts import local as accounts_local
from .accounts import models
from .warehouse.users import User, current_user

log = logging.getLogger(__name__)

SETTING_KEY = "chesscom_username"

router = APIRouter()
CurrentUser = Annotated[User, Depends(current_user)]


class ChesscomProfile(BaseModel):
    username: str = Field(max_length=100)


@contextmanager
def _database() -> Iterator[Session]:
    """Sitzung der Konten-Datenbank; jeder Fehler dort wird zu 503."""
    try:
        with accounts_db.session() as s:
            yield s
    except Exception as e:  # lokal läuft die App auch ohne Konten-Datenbank (M1)
        log.warning("Konten-Datenbank nicht verfügbar", exc_info=True)
        raise HTTPException(503, "Die Konten-Datenbank ist nicht verfügbar") from e


@router.get("/api/profile/chesscom")
def get_chesscom_profile(user: CurrentUser) -> dict[str, str | None]:
    with _database() as s:
        row = s.get(models.UserSetting, (user.user_id, SETTING_KEY))
        value = row.value if row else None
    return {"username": value if isinstance(value, str) and chesscom.USER_RE.fullmatch(value) else None}


@router.put("/api/profile/chesscom")
def put_chesscom_profile(req: ChesscomProfile, user: CurrentUser) -> dict[str, str]:
    """Speichert den Namen, wenn das Format passt und es das Konto bei chess.com gibt."""
    name = req.username.strip()
    try:
        chesscom.fetch_archives(name)
    except chesscom.InvalidUser as e:
        raise HTTPException(400, str(e)) from e
    except chesscom.UnknownUser as e:
        raise HTTPException(404, f"Konto {name!r} bei chess.com nicht gefunden") from e
    except chesscom.ChesscomError as e:
        raise HTTPException(502, str(e)) from e
    with _database() as s:
        if accounts_config.mode() == "local":
            accounts_local.ensure_local_user()  # Fremdschlüssel: der lokale Nutzer muss in users stehen
        row = s.get(models.UserSetting, (user.user_id, SETTING_KEY))
        if row is None:
            s.add(models.UserSetting(user_id=user.user_id, key=SETTING_KEY, value=name))
        else:
            row.value = name
    return {"username": name}


@router.delete("/api/profile/chesscom")
def delete_chesscom_profile(user: CurrentUser) -> dict[str, None]:
    """Löscht nur den Namen; Partien und Zwischenspeicher bleiben."""
    with _database() as s:
        row = s.get(models.UserSetting, (user.user_id, SETTING_KEY))
        if row is not None:
            s.delete(row)
    return {"username": None}


@router.get("/api/chesscom/{user}/avatar")
def chesscom_avatar(user: str, request: Request) -> Response:
    try:
        data = chesscom.fetch_avatar(user)
    except chesscom.InvalidUser as e:
        raise HTTPException(400, str(e)) from e
    except chesscom.UnknownUser as e:
        raise HTTPException(404, f"Konto {user!r} bei chess.com nicht gefunden") from e
    except chesscom.ChesscomError as e:
        raise HTTPException(502, str(e)) from e
    if data is None:
        raise HTTPException(404, "Kein Profilbild bei chess.com")
    etag = f'"{hashlib.sha256(data).hexdigest()[:32]}"'
    headers = {"ETag": etag, "Cache-Control": "private, max-age=86400"}
    if etag in [t.strip() for t in request.headers.get("if-none-match", "").split(",")]:
        return Response(status_code=304, headers=headers)
    return Response(data, media_type=chesscom.avatar_type(data), headers=headers)
