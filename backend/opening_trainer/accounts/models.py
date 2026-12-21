"""Tabellen der Konten-Datenbank (SQLAlchemy 2). Das Schema entsteht nur über Alembic (``migrations/``); ein Test
vergleicht die Migrationen mit diesen Modellen.

Portabel für SQLite und Postgres: UUIDs als ``Uuid`` (SQLite CHAR(32), Postgres nativ), Zeiten als ``UTCDateTime``
(immer UTC, SQLite speichert ohne Zone), JSON als ``JSON``. Fremdschlüssel löschen kaskadierend (SQLite braucht
``PRAGMA foreign_keys=ON``, gesetzt in ``db.py``).
"""

from __future__ import annotations

import uuid
from datetime import UTC, datetime
from typing import Any

from sqlalchemy import (
    JSON,
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    LargeBinary,
    MetaData,
    String,
    TypeDecorator,
    UniqueConstraint,
    Uuid,
    text,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

CREDENTIAL_KINDS = ("password", "passkey")
PLATFORMS = ("chesscom", "lichess", "upload")  # wie warehouse.users.PLATFORMS

# Feste Namen für Constraints, damit Alembic sie auf SQLite und Postgres gleich findet
NAMING = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}


def utcnow() -> datetime:
    return datetime.now(UTC)


class UTCDateTime(TypeDecorator):
    """Zeitpunkt in UTC; nimmt nur Werte mit Zone an und liefert immer Werte mit Zone zurück."""

    impl = DateTime(timezone=True)
    cache_ok = True

    def process_bind_param(self, value: datetime | None, dialect: Any) -> datetime | None:
        if value is None:
            return None
        if value.tzinfo is None:
            raise ValueError("Zeitpunkt ohne Zeitzone; bitte UTC angeben")
        return value.astimezone(UTC)

    def process_result_value(self, value: datetime | None, dialect: Any) -> datetime | None:
        if value is None:
            return None
        return value.replace(tzinfo=UTC) if value.tzinfo is None else value.astimezone(UTC)


class Base(DeclarativeBase):
    metadata = MetaData(naming_convention=NAMING)


class User(Base):
    """Ein Nutzer. ``id`` ist dieselbe ``user_id`` wie im Warehouse (``dim_user`` ist nur Spiegel).

    ``is_local``: der automatische Nutzer des lokalen Modus (höchstens einer). ``email`` klein geschrieben, eindeutig,
    fehlt beim lokalen Nutzer. ``deleted_at``: Tombstone für M6 (Löschen läuft asynchron, Warehouse danach)."""

    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    email: Mapped[str | None] = mapped_column(String(320), unique=True)
    email_verified_at: Mapped[datetime | None] = mapped_column(UTCDateTime)
    display_name: Mapped[str] = mapped_column(String(80))
    time_zone: Mapped[str] = mapped_column(String(64), default="UTC")
    is_local: Mapped[bool] = mapped_column(Boolean, default=False, server_default=text("false"))
    created_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utcnow)
    deleted_at: Mapped[datetime | None] = mapped_column(UTCDateTime)

    __table_args__ = (
        # höchstens ein lokaler Nutzer (partieller Index, SQLite und Postgres)
        Index("uq_users_local", "is_local", unique=True,
              sqlite_where=text("is_local"), postgresql_where=text("is_local")),
    )


class Credential(Base):
    """Eine Anmeldeart eines Nutzers; ein Konto kann mehrere haben (Login-Logik ab M2/M4).

    ``password``: ``secret_hash`` (argon2id, M2), höchstens eines je Nutzer. ``passkey``: ``credential_id``,
    ``public_key``, ``sign_count`` (WebAuthn, M4)."""

    __tablename__ = "credentials"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("users.id", ondelete="CASCADE"), index=True)
    kind: Mapped[str] = mapped_column(String(16))
    secret_hash: Mapped[str | None] = mapped_column(String(255))
    credential_id: Mapped[bytes | None] = mapped_column(LargeBinary(1024), unique=True)
    public_key: Mapped[bytes | None] = mapped_column(LargeBinary(4096))
    sign_count: Mapped[int] = mapped_column(Integer, default=0, server_default=text("0"))
    transports: Mapped[list[str] | None] = mapped_column(JSON)
    label: Mapped[str | None] = mapped_column(String(80))
    created_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utcnow)
    last_used_at: Mapped[datetime | None] = mapped_column(UTCDateTime)

    __table_args__ = (
        CheckConstraint("kind IN ('password', 'passkey')", name="kind"),
        CheckConstraint(
            "(kind = 'password' AND secret_hash IS NOT NULL AND credential_id IS NULL)"
            " OR (kind = 'passkey' AND credential_id IS NOT NULL AND public_key IS NOT NULL AND secret_hash IS NULL)",
            name="fields",
        ),
        Index("uq_credentials_password", "user_id", unique=True,
              sqlite_where=text("kind = 'password'"), postgresql_where=text("kind = 'password'")),
    )


class Session(Base):
    """Eine Anmeldung. Gespeichert wird nur ``token_hash`` (HMAC-SHA256 mit dem Server-Secret), nie das Token.

    Gültig, solange ``revoked_at`` leer und ``expires_at`` in der Zukunft ist (Abmelden setzt ``revoked_at``)."""

    __tablename__ = "sessions"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("users.id", ondelete="CASCADE"), index=True)
    token_hash: Mapped[str] = mapped_column(String(64), unique=True)
    created_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utcnow)
    expires_at: Mapped[datetime] = mapped_column(UTCDateTime, index=True)
    last_seen_at: Mapped[datetime | None] = mapped_column(UTCDateTime)
    revoked_at: Mapped[datetime | None] = mapped_column(UTCDateTime)
    user_agent: Mapped[str | None] = mapped_column(String(255))


class LinkedAccount(Base):
    """Konto auf einer Schachplattform, frei verknüpfbar ohne Nachweis.

    ``id`` = ``warehouse.users.account_id_for(user_id, platform, username)``, also dieselbe ``account_id`` wie in
    ``dim_account``. ``username`` klein geschrieben."""

    __tablename__ = "linked_accounts"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True)
    user_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("users.id", ondelete="CASCADE"), index=True)
    platform: Mapped[str] = mapped_column(String(16))
    username: Mapped[str] = mapped_column(String(64))
    created_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utcnow)

    __table_args__ = (
        UniqueConstraint("user_id", "platform", "username", name="uq_linked_accounts_user_platform_name"),
        CheckConstraint("platform IN ('chesscom', 'lichess', 'upload')", name="platform"),
    )


class UserSetting(Base):
    """Einstellung je Nutzer als Schlüssel/Wert (Wert beliebiges JSON)."""

    __tablename__ = "user_settings"

    user_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    key: Mapped[str] = mapped_column(String(64), primary_key=True)
    value: Mapped[Any] = mapped_column(JSON)
    updated_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utcnow, onupdate=utcnow)


class LoginAttempt(Base):
    """Ein Fehlversuch (Anmelden) oder eine Registrierung, für die Ratenbegrenzung in der Datenbank (M2).

    ``scope``: ``login_email``, ``login_ip`` oder ``register_ip``. ``key_hash``: HMAC-SHA256 der E-Mail bzw. IP mit dem
    Server-Secret, damit die Tabelle weder Adressen noch IPs im Klartext hält. Alte Zeilen löscht ``ratelimit``."""

    __tablename__ = "login_attempts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    scope: Mapped[str] = mapped_column(String(16))
    key_hash: Mapped[str] = mapped_column(String(64))
    created_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utcnow, index=True)

    __table_args__ = (
        Index("ix_login_attempts_scope_key_created", "scope", "key_hash", "created_at"),
    )
