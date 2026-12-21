"""Sitzungen: Token erzeugen, als Hash speichern, prüfen, beenden.

- Das Token (32 Byte, URL-sicher) kennt nur der Browser, im Cookie ``__Host-session`` (M2 setzt es mit
  ``HttpOnly``, ``Secure``, ``SameSite=Lax``, ``Path=/``). Die Datenbank hält nur ``HMAC-SHA256(secret, token)``:
  Wer die Datenbank liest, kann sich damit nicht anmelden; ein neues ``OPENING_TRAINER_SECRET`` beendet alle Sitzungen.
- Ablauf (M2): „Angemeldet bleiben“ 30 Tage, sonst 1 Tag, jeweils **gleitend**: ``lookup`` verlängert ``expires_at``
  um die gewählte Dauer, schreibt aber höchstens alle ``TOUCH_INTERVAL`` (5 min) in die Datenbank. Unabhängig davon
  endet jede Sitzung spätestens ``MAX_DAYS`` (90) Tage nach der Anmeldung; dann neu anmelden.
- ``revoke`` beendet eine Sitzung (Abmelden), ``revoke_all`` alle eines Nutzers („Überall abmelden“).
"""

from __future__ import annotations

import hashlib
import hmac
import secrets
import threading
import uuid
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta

from sqlalchemy import delete, or_, select

from . import config, db, models

COOKIE_NAME = "__Host-session"
TOKEN_BYTES = 32
DEFAULT_DAYS = 30  # „Angemeldet bleiben“
SHORT_DAYS = 1  # ohne „Angemeldet bleiben“
MAX_DAYS = 90  # harte Grenze ab der Anmeldung, auch beim gleitenden Ablauf
TOUCH_INTERVAL = timedelta(minutes=5)
REVOKED_KEEP = timedelta(days=7)  # beendete Sitzungen bleiben so lange für Nachfragen in der Tabelle
CLEANUP_INTERVAL = timedelta(hours=1)
_cleanup_lock = threading.Lock()
_last_cleanup: datetime | None = None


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
    email: str | None = None


def secret() -> bytes:
    s = config.load().secret
    if not s:
        raise NoSecret(f"{config.SECRET_ENV} fehlt")
    return s.encode()


def hash_token(token: str) -> str:
    return hmac.new(secret(), token.encode(), hashlib.sha256).hexdigest()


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
        _slide(sess, now)
        return SessionUser(sess.id, user.id, user.display_name, user.time_zone, user.created_at, sess.expires_at,
                           user.email)


def _slide(sess: models.Session, now: datetime) -> None:
    """Gleitender Ablauf: höchstens alle ``TOUCH_INTERVAL`` ``last_seen_at`` und ``expires_at`` fortschreiben.

    Die gewählte Dauer (1 oder 30 Tage) ergibt sich aus ``expires_at - (last_seen_at oder created_at)`` und bleibt
    dadurch erhalten, ohne eigene Spalte."""
    seen = sess.last_seen_at or sess.created_at
    if sess.last_seen_at is not None and now - sess.last_seen_at < TOUCH_INTERVAL:
        return
    lifetime = max(sess.expires_at - seen, timedelta(0))
    sess.last_seen_at = now
    sess.expires_at = min(now + lifetime, sess.created_at + timedelta(days=MAX_DAYS))


def revoke_all(user_id: uuid.UUID, url: str | None = None) -> int:
    """Alle offenen Sitzungen eines Nutzers beenden; gibt ihre Zahl zurück."""
    now = datetime.now(UTC)
    with db.session(url) as s:
        rows = s.scalars(select(models.Session).where(models.Session.user_id == user_id,
                                                      models.Session.revoked_at.is_(None))).all()
        for sess in rows:
            sess.revoked_at = now
        return len(rows)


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


def cleanup(url: str | None = None) -> tuple[int, int]:
    """Abgelaufene (und vor ``REVOKED_KEEP`` beendete) Sitzungen sowie alte Anmeldeversuche löschen.

    Gibt ``(Sitzungen, Versuche)`` zurück."""
    from . import ratelimit  # spät: ratelimit importiert dieses Modul

    now = datetime.now(UTC)
    with db.session(url) as s:
        n = s.execute(delete(models.Session).where(
            or_(models.Session.expires_at < now, models.Session.revoked_at < now - REVOKED_KEEP))).rowcount
    return n or 0, ratelimit.cleanup(url)


def cleanup_if_due(url: str | None = None, force: bool = False) -> bool:
    """Aufräumen beim Start und höchstens stündlich (z. B. beim Login). Fehler stören nie den Aufrufer."""
    global _last_cleanup
    now = datetime.now(UTC)
    with _cleanup_lock:
        if not force and _last_cleanup is not None and now - _last_cleanup < CLEANUP_INTERVAL:
            return False
        _last_cleanup = now
    try:
        cleanup(url)
    except Exception:  # noqa: BLE001 - Aufräumen ist Kür
        import logging

        logging.getLogger(__name__).exception("Aufräumen der Konten-Datenbank fehlgeschlagen")
        return False
    return True
