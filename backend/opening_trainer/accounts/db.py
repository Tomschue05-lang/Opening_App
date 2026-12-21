"""Verbindung zur Konten-Datenbank und Migrationen (Alembic, programmatisch ohne ``alembic.ini``).

``engine(url)`` hält je URL eine Engine; ``migrate(url)`` bringt das Schema auf ``head`` (einmal je Prozess und URL);
``session(url)`` öffnet eine ORM-Sitzung auf dem migrierten Schema. Ohne URL gilt ``config.db_url()``.
"""

from __future__ import annotations

import threading
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path

from alembic import command
from alembic.config import Config
from sqlalchemy import Engine, create_engine, event
from sqlalchemy.engine import make_url
from sqlalchemy.orm import Session, sessionmaker

from . import config

MIGRATIONS = Path(__file__).with_name("migrations")

_lock = threading.Lock()
_engines: dict[str, Engine] = {}
_migrated: set[str] = set()


def _sqlite_pragmas(dbapi_con, _record) -> None:
    cur = dbapi_con.cursor()
    cur.execute("PRAGMA foreign_keys=ON")  # sonst greift ON DELETE CASCADE nicht
    cur.execute("PRAGMA journal_mode=WAL")  # Lesen während Schreiben (Web-Threads)
    cur.execute("PRAGMA busy_timeout=5000")
    cur.close()


def engine(url: str | None = None) -> Engine:
    url = url or config.db_url()
    with _lock:
        eng = _engines.get(url)
        if eng is None:
            u = make_url(url)
            if u.get_backend_name() == "sqlite":
                if u.database and u.database != ":memory:":
                    Path(u.database).parent.mkdir(parents=True, exist_ok=True)
                eng = create_engine(url, connect_args={"check_same_thread": False})
                event.listen(eng, "connect", _sqlite_pragmas)
            else:
                eng = create_engine(url, pool_pre_ping=True)
            _engines[url] = eng
        return eng


def alembic_config(url: str | None = None) -> Config:
    cfg = Config()
    cfg.set_main_option("script_location", str(MIGRATIONS))
    cfg.set_main_option("sqlalchemy.url", (url or config.db_url()).replace("%", "%%"))
    return cfg


def _run(fn, url: str | None, revision: str) -> None:
    eng = engine(url)
    cfg = alembic_config(url)
    sqlite = eng.dialect.name == "sqlite"
    with eng.connect() as con:
        if sqlite:
            # SQLite ändert Spalten per Tabellen-Kopie (batch): DROP TABLE users würde mit Fremdschlüsseln per
            # ON DELETE CASCADE user_settings und linked_accounts leeren. Umschalten geht nur außerhalb einer
            # Transaktion.
            con.exec_driver_sql("PRAGMA foreign_keys=OFF")
            con.commit()
        try:
            with con.begin():
                cfg.attributes["connection"] = con
                fn(cfg, revision)
                if sqlite and con.exec_driver_sql("PRAGMA foreign_key_check").first() is not None:
                    raise RuntimeError("Migration hat Fremdschlüssel verletzt; zurückgerollt")
        finally:
            if sqlite:
                con.exec_driver_sql("PRAGMA foreign_keys=ON")
                con.commit()


def migrate(url: str | None = None, revision: str = "head") -> None:
    """Schema auf ``revision`` heben (Standard ``head``)."""
    _run(command.upgrade, url, revision)


def downgrade(url: str | None = None, revision: str = "base") -> None:
    url = url or config.db_url()
    _run(command.downgrade, url, revision)
    with _lock:
        _migrated.discard(url)


def ensure_migrated(url: str | None = None) -> Engine:
    """Engine auf ``head``; die Migration läuft nur beim ersten Aufruf je Prozess und URL."""
    url = url or config.db_url()
    with _lock:
        done = url in _migrated
    if not done:
        migrate(url)
        with _lock:
            _migrated.add(url)
    return engine(url)


@contextmanager
def session(url: str | None = None) -> Iterator[Session]:
    """ORM-Sitzung mit Transaktion: Commit am Ende, Rollback bei Fehler."""
    factory = sessionmaker(ensure_migrated(url), expire_on_commit=False)
    with factory.begin() as s:
        yield s


def dispose_all() -> None:
    """Alle Engines schließen (Tests, Prozessende)."""
    with _lock:
        for eng in _engines.values():
            eng.dispose()
        _engines.clear()
        _migrated.clear()
