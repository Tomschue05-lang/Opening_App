"""Ratenbegrenzung für Anmelden und Registrieren, gespeichert in der Konten-Datenbank (M2).

In der Datenbank statt im Speicher, damit sie einen Neustart und mehrere Prozesse übersteht. Schlüssel sind
HMAC-Hashes (Server-Secret) von E-Mail bzw. IP, nie Klartext.

- Anmelden: höchstens ``LOGIN_PER_EMAIL`` Fehlversuche je E-Mail und ``LOGIN_PER_IP`` je IP in ``WINDOW``; danach
  429, auch für unbekannte E-Mails (verrät nichts). Eine erfolgreiche Anmeldung löscht die Fehlversuche der E-Mail.
- Registrieren: höchstens ``REGISTER_PER_IP`` Versuche je IP in ``REGISTER_WINDOW``.
"""

from __future__ import annotations

import hashlib
import hmac
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta

from sqlalchemy import delete, func, select

from . import db, models, sessions

WINDOW = timedelta(minutes=15)
LOGIN_PER_EMAIL = 5
LOGIN_PER_IP = 20  # großzügiger: viele Nutzer können hinter einer IP stehen (NAT)
REGISTER_WINDOW = timedelta(hours=1)
REGISTER_PER_IP = 10


@dataclass(frozen=True)
class Limit:
    scope: str
    key: str
    max: int
    window: timedelta


def key_hash(scope: str, value: str) -> str:
    return hmac.new(sessions.secret(), f"{scope}:{value}".encode(), hashlib.sha256).hexdigest()


def login_limits(email: str, ip: str) -> list[Limit]:
    return [Limit("login_email", email, LOGIN_PER_EMAIL, WINDOW), Limit("login_ip", ip, LOGIN_PER_IP, WINDOW)]


def register_limits(ip: str) -> list[Limit]:
    return [Limit("register_ip", ip, REGISTER_PER_IP, REGISTER_WINDOW)]


def retry_after(limits: list[Limit], url: str | None = None) -> int:
    """Sekunden bis zum nächsten erlaubten Versuch; 0, wenn keine Grenze erreicht ist."""
    now = datetime.now(UTC)
    wait = 0
    with db.session(url) as s:
        for lim in limits:
            since = now - lim.window
            h = key_hash(lim.scope, lim.key)
            q = select(func.count(), func.min(models.LoginAttempt.created_at)).where(
                models.LoginAttempt.scope == lim.scope, models.LoginAttempt.key_hash == h,
                models.LoginAttempt.created_at > since)
            count, oldest = s.execute(q).one()
            if count >= lim.max and oldest is not None:
                oldest = oldest if oldest.tzinfo else oldest.replace(tzinfo=UTC)
                wait = max(wait, int((oldest + lim.window - now).total_seconds()) + 1)
    return wait


def record(limits: list[Limit], url: str | None = None) -> None:
    """Einen Versuch für alle Grenzen vermerken und abgelaufene Zeilen aufräumen."""
    now = datetime.now(UTC)
    with db.session(url) as s:
        for lim in limits:
            s.add(models.LoginAttempt(scope=lim.scope, key_hash=key_hash(lim.scope, lim.key), created_at=now))
    cleanup(url)


def cleanup(url: str | None = None) -> int:
    """Versuche löschen, die in keinem Fenster mehr zählen."""
    oldest_kept = datetime.now(UTC) - max(WINDOW, REGISTER_WINDOW)
    with db.session(url) as s:
        return s.execute(delete(models.LoginAttempt).where(models.LoginAttempt.created_at < oldest_kept)).rowcount or 0


def clear(scope: str, key: str, url: str | None = None) -> None:
    with db.session(url) as s:
        s.execute(delete(models.LoginAttempt).where(models.LoginAttempt.scope == scope,
                                                    models.LoginAttempt.key_hash == key_hash(scope, key)))
