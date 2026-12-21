"""Alembic-Umgebung der Konten-Datenbank. Aufruf über ``accounts.db.migrate``/``downgrade`` (Verbindung in
``config.attributes['connection']``) oder ``uv run trainer accounts upgrade|downgrade|current``."""

from alembic import context
from opening_trainer.accounts.models import Base
from sqlalchemy import create_engine

cfg = context.config
target_metadata = Base.metadata


def _configure(connection) -> None:
    context.configure(
        connection=connection,
        target_metadata=target_metadata,
        render_as_batch=connection.dialect.name == "sqlite",  # ALTER TABLE auf SQLite per Kopie
        compare_type=True,
    )
    with context.begin_transaction():
        context.run_migrations()


connection = cfg.attributes.get("connection")
if connection is not None:
    _configure(connection)
else:
    with create_engine(cfg.get_main_option("sqlalchemy.url") or "").connect() as con:
        _configure(con)
