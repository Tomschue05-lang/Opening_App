"""Nutzermodell aufgeräumt: ungenutzte Tabelle linked_accounts und Spalte users.deleted_at fallen weg.

users und user_settings bleiben mit allen Zeilen erhalten. Downgrade stellt Tabelle und Spalte leer wieder her
(Schema wie in 0001).

Revision ID: 0004
Revises: 0003
Create Date: 2026-12-21
"""

import sqlalchemy as sa
from alembic import op

revision = "0004"
down_revision = "0003"
branch_labels = None
depends_on = None

TS = sa.DateTime(timezone=True)  # Spalten vom Typ models.UTCDateTime


def _local_index() -> None:
    op.create_index(
        "uq_users_local",
        "users",
        ["is_local"],
        unique=True,
        sqlite_where=sa.text("is_local"),
        postgresql_where=sa.text("is_local"),
    )


def upgrade() -> None:
    op.drop_index(op.f("ix_linked_accounts_user_id"), table_name="linked_accounts")
    op.drop_table("linked_accounts")
    # Der partielle Index wird bei der Tabellen-Kopie (SQLite) nicht sicher mitgenommen: vorher weg, danach neu
    op.drop_index("uq_users_local", table_name="users")
    with op.batch_alter_table("users") as batch:
        batch.drop_column("deleted_at")
    _local_index()


def downgrade() -> None:
    op.drop_index("uq_users_local", table_name="users")
    with op.batch_alter_table("users") as batch:
        batch.add_column(sa.Column("deleted_at", TS, nullable=True))
    _local_index()
    op.create_table(
        "linked_accounts",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("platform", sa.String(length=16), nullable=False),
        sa.Column("username", sa.String(length=64), nullable=False),
        sa.Column("created_at", TS, nullable=False),
        sa.CheckConstraint("platform IN ('chesscom', 'lichess', 'upload')", name=op.f("ck_linked_accounts_platform")),
        sa.ForeignKeyConstraint(
            ["user_id"], ["users.id"], name=op.f("fk_linked_accounts_user_id_users"), ondelete="CASCADE"
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_linked_accounts")),
        sa.UniqueConstraint("user_id", "platform", "username", name="uq_linked_accounts_user_platform_name"),
    )
    op.create_index(op.f("ix_linked_accounts_user_id"), "linked_accounts", ["user_id"])
