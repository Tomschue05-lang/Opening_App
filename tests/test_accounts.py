"""Nutzermodell (M1): Einstellungen, Migrationen, lokaler Nutzer; alle Routen ohne Login (Login gestrichen)."""

from __future__ import annotations

import json
import os
import re
import tempfile
import uuid
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Annotated
from unittest import mock

import pytest
from alembic.autogenerate import compare_metadata
from alembic.migration import MigrationContext
from fastapi import Depends
from fastapi.routing import APIRoute
from fastapi.testclient import TestClient
from opening_trainer import llm
from opening_trainer.accounts import config, db, local, models
from opening_trainer.app import CONTENT_DIR, create_app
from opening_trainer.warehouse import users
from sqlalchemy import inspect, select, text

CurrentUser = Annotated[users.User, Depends(users.current_user)]
TABLES = {"users", "user_settings"}
LOGIN_TABLES = {"credentials", "sessions", "login_attempts"}


@pytest.fixture(autouse=True)
def _close_engines():
    yield
    db.dispose_all()


def make_user() -> uuid.UUID:
    uid = uuid.uuid4()
    with db.session() as s:
        s.add(models.User(id=uid, display_name="Test", time_zone="Europe/Berlin"))
    return uid


# ───────── Einstellungen und Startprüfung


def test_sqlite_in_data_dir_by_default(tmp_path):
    assert config.db_url() == f"sqlite:///{tmp_path / 'daten' / 'accounts.sqlite'}"


def test_db_url_from_env(monkeypatch):
    monkeypatch.setenv(config.DB_URL_ENV, "postgresql+psycopg://u@h/db")
    assert config.db_url() == "postgresql+psycopg://u@h/db"


def test_binds_only_loopback(monkeypatch):
    for host in ("127.0.0.1", "localhost", "::1"):
        config.check_bind(host)
    with pytest.raises(config.ConfigError, match="0.0.0.0"):  # noqa: S104
        config.check_bind("0.0.0.0")  # noqa: S104
    monkeypatch.setenv(config.ALLOW_REMOTE_ENV, "1")  # Docker-Image
    config.check_bind("0.0.0.0")  # noqa: S104
    monkeypatch.setenv("OPENING_TRAINER_MODE", "server")  # den Server-Modus gibt es nicht mehr: kein Schlupfloch
    monkeypatch.delenv(config.ALLOW_REMOTE_ENV)
    with pytest.raises(config.ConfigError):
        config.check_bind("0.0.0.0")  # noqa: S104


# ───────── Migrationen


def test_migration_up_and_down(tmp_path):
    url = f"sqlite:///{tmp_path / 'm.sqlite'}"
    db.migrate(url)
    names = set(inspect(db.engine(url)).get_table_names())
    assert names >= TABLES and not names & LOGIN_TABLES
    db.downgrade(url, "base")
    assert set(inspect(db.engine(url)).get_table_names()) == {"alembic_version"}
    db.migrate(url)  # wieder hoch: idempotent auf leerer Basis
    assert set(inspect(db.engine(url)).get_table_names()) >= TABLES


def test_migration_matches_models(tmp_path):
    url = f"sqlite:///{tmp_path / 'm.sqlite'}"
    db.migrate(url)
    with db.engine(url).connect() as con:
        ctx = MigrationContext.configure(con, opts={"compare_type": True})
        assert compare_metadata(ctx, models.Base.metadata) == []


def test_foreign_keys_cascade():
    uid = make_user()
    with db.session() as s:
        s.add(models.UserSetting(user_id=uid, key="theme", value={"dark": True}))
    with db.session() as s:
        s.delete(s.get(models.User, uid))
    with db.session() as s:
        assert s.scalars(select(models.UserSetting)).all() == []


def test_times_are_utc():
    uid = make_user()
    with db.session() as s:
        created = s.get(models.User, uid).created_at
    assert created.tzinfo is not None and created.utcoffset() == timedelta(0)


# ───────── Lokaler Nutzer


def test_local_user_takes_existing_file():
    path = users.local_user_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    known = uuid.UUID("12345678-1234-5678-1234-567812345678")
    path.write_text(
        json.dumps(
            {
                "user_id": str(known),
                "display_name": "Lokal",
                "created_at": "2026-12-01T10:00:00+00:00",
                "time_zone": "Europe/Berlin",
            }
        )
    )
    before = path.read_text()
    assert local.ensure_local_user() == known
    assert local.ensure_local_user() == known  # idempotent
    assert path.read_text() == before  # Datei unverändert übernommen
    with db.session() as s:
        row = s.scalar(select(models.User).where(models.User.is_local.is_(True)))
        assert (row.id, row.time_zone) == (known, "Europe/Berlin")


def test_local_user_conflict_is_reported():
    local.ensure_local_user()
    users.local_user_path().unlink()  # neue Datei = neue ID
    with pytest.raises(local.IdentityConflict):
        local.ensure_local_user()


def test_lifespan_prepares_local_user():
    with TestClient(create_app(CONTENT_DIR, Path("nonexistent"))) as c:
        assert c.get("/healthz").json() == {"ok": True}
    with db.session() as s:
        assert s.scalar(select(models.User.id).where(models.User.is_local.is_(True))) == users.local_user().user_id


# ───────── Migration 0003: Login entfernen, Daten bleiben


def test_migration_0003_keeps_users_settings_and_accounts(tmp_path):
    url = f"sqlite:///{tmp_path / 'alt.sqlite'}"
    db.migrate(url, "0002")  # Stand mit Login (M2)
    uid = uuid.uuid4()
    now = datetime.now(UTC).replace(tzinfo=None).isoformat(" ")
    with db.engine(url).begin() as con:
        p = {"id": uid.hex, "now": now, "x": uuid.uuid4().hex}
        con.execute(
            text(
                "INSERT INTO users (id, email, display_name, time_zone, is_local, created_at) "
                "VALUES (:id, 'a@example.org', 'Lokal', 'Europe/Berlin', 1, :now)"
            ),
            p,
        )
        con.execute(
            text(
                "INSERT INTO user_settings (user_id, key, value, updated_at) "
                "VALUES (:id, 'chesscom_username', '\"hikaru\"', :now)"
            ),
            p,
        )
        con.execute(
            text(
                "INSERT INTO linked_accounts (id, user_id, platform, username, created_at) "
                "VALUES (:x, :id, 'chesscom', 'hikaru', :now)"
            ),
            p,
        )
        con.execute(
            text(
                "INSERT INTO credentials (id, user_id, kind, secret_hash, sign_count, created_at) "
                "VALUES (:x, :id, 'password', 'h', 0, :now)"
            ),
            p,
        )
        con.execute(
            text(
                "INSERT INTO sessions (id, user_id, token_hash, created_at, expires_at) "
                "VALUES (:x, :id, 't', :now, :now)"
            ),
            p,
        )
    db.migrate(url, "0003")
    insp = inspect(db.engine(url))
    assert not set(insp.get_table_names()) & LOGIN_TABLES
    assert {c["name"] for c in insp.get_columns("users")} == {
        "id",
        "display_name",
        "time_zone",
        "is_local",
        "created_at",
        "deleted_at",
    }
    with db.engine(url).connect() as con:  # kein db.session: das würde auf head migrieren
        assert con.execute(text("SELECT is_local FROM users")).scalar() == 1
        assert con.execute(text("SELECT value FROM user_settings")).scalar() == '"hikaru"'
        assert con.execute(text("SELECT username FROM linked_accounts")).scalars().all() == ["hikaru"]
    with db.engine(url).connect() as con:  # Fremdschlüssel nach der Migration wieder an
        assert con.exec_driver_sql("PRAGMA foreign_keys").scalar() == 1
    with pytest.raises(Exception, match="(?i)unique"), db.engine(url).begin() as con:  # partieller Index blieb
        con.execute(
            text(
                "INSERT INTO users (id, display_name, time_zone, is_local, created_at) VALUES (:x, 'Z', 'UTC', 1, :n)"
            ),
            {"x": uuid.uuid4().hex, "n": now},
        )

    db.downgrade(url, "0002")  # Tabellen und Spalten kommen leer zurück, Daten bleiben
    insp = inspect(db.engine(url))
    assert set(insp.get_table_names()) >= LOGIN_TABLES
    assert {"email", "email_verified_at"} <= {c["name"] for c in insp.get_columns("users")}
    with db.engine(url).connect() as con:
        assert con.execute(text("SELECT count(*) FROM credentials")).scalar() == 0
        assert con.execute(text("SELECT count(*) FROM user_settings")).scalar() == 1


# ───────── Migration 0004: linked_accounts und users.deleted_at fallen weg, Daten bleiben


def test_migration_0004_keeps_users_and_settings(tmp_path):
    url = f"sqlite:///{tmp_path / 'alt4.sqlite'}"
    db.migrate(url, "0003")
    uid = uuid.uuid4()
    now = datetime.now(UTC).replace(tzinfo=None).isoformat(" ")
    with db.engine(url).begin() as con:
        p = {"id": uid.hex, "now": now, "x": uuid.uuid4().hex}
        con.execute(
            text(
                "INSERT INTO users (id, display_name, time_zone, is_local, created_at) "
                "VALUES (:id, 'Lokal', 'Europe/Berlin', 1, :now)"
            ),
            p,
        )
        con.execute(
            text("INSERT INTO user_settings (user_id, key, value, updated_at) VALUES (:id, 'theme', '\"dark\"', :now)"),
            p,
        )
    db.migrate(url)
    insp = inspect(db.engine(url))
    assert set(insp.get_table_names()) - {"alembic_version"} == TABLES
    assert "deleted_at" not in {c["name"] for c in insp.get_columns("users")}
    with db.session(url) as s:
        row = s.get(models.User, uid)
        assert (row.is_local, row.time_zone) == (True, "Europe/Berlin")
        assert s.get(models.UserSetting, (uid, "theme")).value == "dark"
    with db.engine(url).connect() as con:
        assert con.exec_driver_sql("PRAGMA foreign_keys").scalar() == 1
    with pytest.raises(Exception, match="(?i)unique"), db.session(url) as s:  # partieller Index blieb
        s.add(models.User(id=uuid.uuid4(), display_name="Zweiter", is_local=True))

    db.downgrade(url, "0003")  # Tabelle und Spalte kommen leer zurück, Daten bleiben
    insp = inspect(db.engine(url))
    assert "linked_accounts" in insp.get_table_names()
    assert "deleted_at" in {c["name"] for c in insp.get_columns("users")}
    with db.engine(url).connect() as con:
        assert con.execute(text("SELECT count(*) FROM user_settings")).scalar() == 1
        assert con.execute(text("SELECT count(*) FROM users")).scalar() == 1


# ───────── Alle Routen ohne Login


def _walk(routes, prefix: str = ""):
    """APIRoutes mit vollem Pfad; FastAPI ab 0.16x hält eingebundene Router als eigene Knoten (_IncludedRouter)."""
    for r in routes:
        if isinstance(r, APIRoute):
            yield r, prefix + r.path
        elif hasattr(r, "original_router"):
            yield from _walk(r.original_router.routes, prefix + getattr(r.include_context, "prefix", ""))


def _api_routes() -> list[tuple[str, str]]:
    """Alle /api-Routen der App (Methode, Pfad), ermittelt aus app.routes."""
    with tempfile.TemporaryDirectory() as d, mock.patch.dict(os.environ, {"OPENING_TRAINER_DATA": d}):
        app = create_app(CONTENT_DIR, Path("nonexistent"), custom_dir=Path(d) / "eigene")
        return sorted(
            {(m, path) for r, path in _walk(app.routes) if path.startswith("/api") for m in r.methods if m != "HEAD"}
        )


ROUTES = _api_routes()


@pytest.fixture
def local_client(tmp_path, monkeypatch):
    async def no_status():
        return {}

    monkeypatch.setattr(llm, "status", no_status)  # kein Netz
    monkeypatch.setattr(llm, "warmup", lambda: None)
    monkeypatch.setenv("OPENING_TRAINER_ANALYSIS_WORKER", "off")  # L4: kein echter Stockfish-Lauf im Routen-Test
    dist = tmp_path / "dist"
    (dist / "assets").mkdir(parents=True)
    (dist / "index.html").write_text("<!doctype html>")
    app = create_app(CONTENT_DIR, dist, custom_dir=tmp_path / "eigene")
    return TestClient(app)


def test_routes_were_found():
    paths = {p for _, p in ROUTES}
    assert {"/api/openings", "/api/progress", "/api/chat"} <= paths


@pytest.mark.parametrize(("method", "path"), ROUTES, ids=[f"{m} {p}" for m, p in ROUTES])
def test_routes_need_no_login(local_client, method, path):
    url = re.sub(r"\{[^}]+\}", "-", path)  # Pfadparameter: ungültiger Wert, damit nichts Echtes passiert
    r = local_client.request(method, url, headers={"Origin": "http://127.0.0.1:8000"})
    assert r.status_code not in (401, 403), (r.status_code, r.text[:200])


def test_auth_endpoints_are_gone(local_client):
    assert local_client.get("/healthz").status_code == 200
    assert local_client.get("/").status_code == 200  # SPA
    for path in ("/api/auth/me", "/api/auth/login"):
        assert local_client.post(path, json={}).status_code in (404, 405)
        assert local_client.get(path).status_code in (200, 404)  # 200: SPA-Rückfall, keine API


def test_local_mode_current_user_is_local_user(tmp_path):
    app = create_app(CONTENT_DIR, Path("nonexistent"), custom_dir=tmp_path / "eigene")

    @app.get("/api/whoami-test")
    def whoami(user: CurrentUser):
        return {"id": str(user.user_id), "local": user.is_local}

    assert TestClient(app).get("/api/whoami-test").json() == {"id": str(users.local_user().user_id), "local": True}
