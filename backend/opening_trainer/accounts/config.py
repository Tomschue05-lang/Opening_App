"""Einstellungen der Konten-Datenbank und Startprüfung, alle aus Umgebungsvariablen.

Die App läuft nur lokal und ohne Login (Login gestrichen, Entscheidung des Nutzers 21.12.2026).

- ``OPENING_TRAINER_DB_URL``: SQLAlchemy-URL der Konten-Datenbank; Standard ``sqlite:///<data>/accounts.sqlite``
  (``<data>`` = ``OPENING_TRAINER_DATA`` oder ``data/``). Postgres z. B. ``postgresql+psycopg://…`` ohne Code-Änderung
  (Treiber dann nachinstallieren).
- ``OPENING_TRAINER_ALLOW_REMOTE=1``: erlaubt einen Start auf einer anderen Adresse als Loopback
  (nur für den Docker-Container, dessen Port auf dem Rechner an 127.0.0.1 hängt).
"""

from __future__ import annotations

import ipaddress
import os

from .. import progress_store

DB_URL_ENV = "OPENING_TRAINER_DB_URL"
ALLOW_REMOTE_ENV = "OPENING_TRAINER_ALLOW_REMOTE"
DB_FILE = "accounts.sqlite"


class ConfigError(RuntimeError):
    """Ungültige Einstellung; die App startet nicht."""


def db_url() -> str:
    return os.environ.get(DB_URL_ENV) or f"sqlite:///{progress_store.data_dir() / DB_FILE}"


def is_loopback(host: str) -> bool:
    if host == "localhost":
        return True
    try:
        return ipaddress.ip_address(host.strip("[]")).is_loopback
    except ValueError:
        return False


def check_bind(host: str) -> None:
    """Die App hat kein Login: nur auf Loopback starten (Ausnahme ``OPENING_TRAINER_ALLOW_REMOTE=1``)."""
    if not is_loopback(host) and os.environ.get(ALLOW_REMOTE_ENV) != "1":
        raise ConfigError(
            f"Die App hat kein Login und startet nur auf 127.0.0.1, nicht auf {host!r}. "
            f"Im Docker-Container setzt das Image {ALLOW_REMOTE_ENV}=1."
        )
