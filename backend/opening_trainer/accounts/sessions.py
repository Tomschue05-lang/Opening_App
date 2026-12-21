"""Sitzungen: Token erzeugen, als Hash speichern, prüfen, beenden.

- Das Token (32 Byte, URL-sicher) kennt nur der Browser, im Cookie ``__Host-session`` (M2 setzt es mit
  ``HttpOnly``, ``Secure``, ``SameSite=Lax``, ``Path=/``). Die Datenbank hält nur ``HMAC-SHA256(secret, token)``:
  Wer die Datenbank liest, kann sich damit nicht anmelden; ein neues ``OPENING_TRAINER_SECRET`` beendet alle Sitzungen.
- ``create_session`` ist der Baustein für den Login in M2; bis dahin nutzen ihn nur Tests.
"""

from __future__ import annotations

import hashlib
import hmac
import secrets
import uuid
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta

from sqlalchemy import select

from . import config, db, models

COOKIE_NAME = "__Host-session"
TOKEN_BYTES = 32
DEFAULT_DAYS = 30  # M2: Ablauf 1/30/90 Tage je nach „Angemeldet bleiben“


class NoSecret(RuntimeError):
    """Ohne ``OPENING_TRAINER_SECRET`` gibt es keine Sitzungen."""


@dataclass(frozen=True)
class SessionUser:
    session_id: uuid.UUID
    user_id: uuid.UUID
    display_name: str
    time_zone: str
    created_at: datetime
    expires_at: datetime


def _secret() -> bytes:
    s = config.load().secret
    if not s:
        raise NoSecret(f"{config.SECRET_ENV} fehlt")
    return s.encode()


def hash_token(token: str) -> str:
    return hmac.new(_secret(), token.encode(), hashlib.sha256).hexdigest()


def create_session(user_id: uuid.UUID, days: int = DEFAULT_DAYS, user_agent: str | None = None,
                   url: str | None = None) -> str:
    """Neue Sitzung für ``user_id``; gibt das Token (Klartext, nur einmal) zurück."""
    token = secrets.token_urlsafe(TOKEN_BYTES)
    now = datetime.now(UTC)
    with db.session(url) as s:
        s.add(models.Session(user_id=user_id, token_hash=hash_token(token), created_at=now,
                             expires_at=now + timedelta(days=days), user_agent=(user_agent or "")[:255] or None))
    return token


def lookup(token: str | None, url: str | None = None) -> SessionUser | None:
    """Gültige Sitzung zum Token oder ``None`` (unbekannt, abgelaufen, beendet, Nutzer gelöscht)."""
    if not token or len(token) > 256:
        return None
    try:
        digest = hash_token(token)
    except NoSecret:
        return None
    now = datetime.now(UTC)
    with db.session(url) as s:
        row = s.execute(
            select(models.Session, models.User)
            .join(models.User, models.User.id == models.Session.user_id)
            .where(models.Session.token_hash == digest, models.Session.revoked_at.is_(None),
                   models.Session.expires_at > now, models.User.deleted_at.is_(None))
        ).first()
        if row is None:
            return None
        sess, user = row
        # hmac.compare_digest: der Index findet den Hash, der Vergleich hier ist zeitkonstant (Schutz in der Tiefe)
        if not hmac.compare_digest(sess.token_hash, digest):
            return None
        return SessionUser(sess.id, user.id, user.display_name, user.time_zone, user.created_at, sess.expires_at)


def revoke(token: str, url: str | None = None) -> bool:
    """Sitzung beenden (Abmelden, M2). ``True``, wenn es eine offene Sitzung gab."""
    try:
        digest = hash_token(token)
    except NoSecret:
        return False
    with db.session(url) as s:
        sess = s.scalar(select(models.Session).where(models.Session.token_hash == digest,
                                                     models.Session.revoked_at.is_(None)))
        if sess is None:
            return False
        sess.revoked_at = datetime.now(UTC)
        return True
