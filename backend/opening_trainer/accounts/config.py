"""Betriebsart und Einstellungen der Konten (M1), alle aus Umgebungsvariablen.

- ``OPENING_TRAINER_MODE``: ``local`` (Standard, ohne Login, automatischer lokaler Nutzer) oder ``server``
  (Konten, jede ``/api``-Anfrage braucht eine Sitzung).
- ``OPENING_TRAINER_DB_URL``: SQLAlchemy-URL der Konten-Datenbank; Standard ``sqlite:///<data>/accounts.sqlite``
  (``<data>`` = ``OPENING_TRAINER_DATA`` oder ``data/``). Postgres z. B. ``postgresql+psycopg://…`` ohne Code-Änderung
  (Treiber dann nachinstallieren).
- Nur im Server-Modus Pflicht (Startprüfung ``check``):
  ``OPENING_TRAINER_PUBLIC_BASE_URL`` (https, Grundlage für Links in Mails ab M5 und die Origin-Prüfung ab M2),
  ``OPENING_TRAINER_SECRET`` (mindestens 32 Zeichen; Schlüssel für die Hashes der Sitzungs-Token) und
  ``TRAINER_ALLOWED_HOSTS`` (aus ``security.py``) ohne ``*`` und mit dem Host der öffentlichen URL.
- ``OPENING_TRAINER_ALLOW_REMOTE=1``: erlaubt im lokalen Modus einen Start auf einer anderen Adresse als Loopback
  (nur für den Docker-Container, dessen Port auf dem Rechner an 127.0.0.1 hängt).
"""

from __future__ import annotations

import ipaddress
import os
from dataclasses import dataclass
from typing import Literal
from urllib.parse import urlsplit

from .. import progress_store, security

MODE_ENV = "OPENING_TRAINER_MODE"
DB_URL_ENV = "OPENING_TRAINER_DB_URL"
PUBLIC_URL_ENV = "OPENING_TRAINER_PUBLIC_BASE_URL"
SECRET_ENV = "OPENING_TRAINER_SECRET"  # noqa: S105 (Name der Variable, kein Geheimnis)
ALLOW_REMOTE_ENV = "OPENING_TRAINER_ALLOW_REMOTE"
DB_FILE = "accounts.sqlite"
MIN_SECRET_LEN = 32

Mode = Literal["local", "server"]


class ConfigError(RuntimeError):
    """Ungültige Einstellung; die App startet nicht."""


@dataclass(frozen=True)
class Settings:
    mode: Mode
    db_url: str
    public_base_url: str | None
    secret: str | None

    @property
    def is_server(self) -> bool:
        return self.mode == "server"


def mode() -> Mode:
    value = (os.environ.get(MODE_ENV) or "local").strip().lower()
    if value not in ("local", "server"):
        raise ConfigError(f"{MODE_ENV}={value!r} ist unbekannt; erlaubt sind 'local' und 'server'")
    return value  # type: ignore[return-value]


def db_url() -> str:
    return os.environ.get(DB_URL_ENV) or f"sqlite:///{progress_store.data_dir() / DB_FILE}"


def load() -> Settings:
    """Aktuelle Einstellungen (bei jedem Aufruf neu gelesen, damit Tests die Umgebung umstellen können)."""
    return Settings(mode(), db_url(), os.environ.get(PUBLIC_URL_ENV) or None, os.environ.get(SECRET_ENV) or None)


def check(settings: Settings | None = None) -> Settings:
    """Startprüfung: im Server-Modus fehlende oder unsichere Werte als ``ConfigError`` mit allen Gründen."""
    s = settings or load()
    if not s.is_server:
        return s
    problems: list[str] = []
    url = urlsplit(s.public_base_url or "")
    if not s.public_base_url:
        problems.append(f"{PUBLIC_URL_ENV} fehlt (z. B. https://trainer.example.org)")
    elif url.scheme != "https" or not url.hostname:
        problems.append(f"{PUBLIC_URL_ENV} muss mit https:// beginnen und einen Host haben")
    if not s.secret or len(s.secret) < MIN_SECRET_LEN:
        problems.append(f"{SECRET_ENV} fehlt oder ist kürzer als {MIN_SECRET_LEN} Zeichen "
                        "(erzeugen: python -c 'import secrets; print(secrets.token_urlsafe(48))')")
    hosts = security.allowed_hosts()
    if "*" in hosts:
        problems.append(f"{security.ALLOWED_HOSTS_ENV} darf im Server-Modus kein '*' enthalten")
    elif url.hostname and url.hostname not in hosts:
        problems.append(f"{security.ALLOWED_HOSTS_ENV} muss den Host {url.hostname!r} aus {PUBLIC_URL_ENV} enthalten")
    if security.docs_enabled():
        problems.append(f"{security.DOCS_ENV}=1 (Schnittstellen-Doku) ist im Server-Modus nicht erlaubt")
    if s.secret and s.secret.lower().startswith(("changeme", "change-me", "secret", "password")):
        problems.append(f"{SECRET_ENV} ist ein Platzhalter; zufälligen Wert erzeugen")
    if problems:
        raise ConfigError("Server-Modus nicht startbar:\n- " + "\n- ".join(problems))
    return s


def is_loopback(host: str) -> bool:
    if host == "localhost":
        return True
    try:
        return ipaddress.ip_address(host.strip("[]")).is_loopback
    except ValueError:
        return False


def check_bind(host: str) -> None:
    """Lokaler Modus hat kein Login: nur auf Loopback starten (Ausnahme ``OPENING_TRAINER_ALLOW_REMOTE=1``)."""
    if mode() == "local" and not is_loopback(host) and os.environ.get(ALLOW_REMOTE_ENV) != "1":
        raise ConfigError(
            f"Im lokalen Modus (ohne Login) startet die App nur auf 127.0.0.1, nicht auf {host!r}. "
            f"Für einen Server {MODE_ENV}=server setzen; im Docker-Container setzt das Image {ALLOW_REMOTE_ENV}=1."
        )
