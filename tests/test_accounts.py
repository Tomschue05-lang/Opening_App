"""Nutzermodell (M1): Einstellungen, Migrationen, lokaler Nutzer, Sitzungen und 401 im Server-Modus."""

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
from opening_trainer.accounts import api, config, db, local, models, sessions
from opening_trainer.app import CONTENT_DIR, create_app
from opening_trainer.warehouse import users
from sqlalchemy import inspect, select

SECRET = "x" * 40
CurrentUser = Annotated[users.User, Depends(users.current_user)]
TABLES = {"users", "credentials", "sessions", "linked_accounts", "user_settings"}


@pytest.fixture(autouse=True)
def _close_engines():
    yield
    db.dispose_all()


@pytest.fixture
def server_env(monkeypatch):
    monkeypatch.setenv(config.MODE_ENV, "server")
    monkeypatch.setenv(config.SECRET_ENV, SECRET)
    monkeypatch.setenv(config.PUBLIC_URL_ENV, "https://trainer.example.org")
    monkeypatch.setenv("TRAINER_ALLOWED_HOSTS", "trainer.example.org")


def make_user(email: str | None = None) -> uuid.UUID:
    uid = uuid.uuid4()
    with db.session() as s:
        s.add(models.User(id=uid, email=email, display_name="Test", time_zone="Europe/Berlin"))
    return uid


# ───────── Einstellungen und Startprüfung


def test_default_mode_is_local_and_sqlite_in_data_dir(tmp_path):
    s = config.load()
    assert s.mode == "local" and not s.is_server
    assert s.db_url == f"sqlite:///{tmp_path / 'daten' / 'accounts.sqlite'}"
    assert config.check() == s  # lokal keine Pflichtwerte


def test_db_url_from_env(monkeypatch):
    monkeypatch.setenv(config.DB_URL_ENV, "postgresql+psycopg://u@h/db")
    assert config.load().db_url == "postgresql+psycopg://u@h/db"


def test_unknown_mode_is_an_error(monkeypatch):
    monkeypatch.setenv(config.MODE_ENV, "cloud")
    with pytest.raises(config.ConfigError, match="cloud"):
        config.load()


def test_server_mode_needs_secret_url_and_hosts(monkeypatch):
    monkeypatch.setenv(config.MODE_ENV, "server")
    with pytest.raises(config.ConfigError) as e:
        config.check()
    assert config.PUBLIC_URL_ENV in str(e.value) and config.SECRET_ENV in str(e.value)
    with pytest.raises(config.ConfigError):  # create_app bricht ebenso ab
        create_app(CONTENT_DIR, Path("nonexistent"))


@pytest.mark.parametrize(("var", "value", "msg"), [
    (config.PUBLIC_URL_ENV, "http://trainer.example.org", "https"),
    (config.SECRET_ENV, "kurz", "32"),
    ("TRAINER_ALLOWED_HOSTS", "*", "'\\*'"),
    ("TRAINER_ALLOWED_HOSTS", "andere.example.org", "trainer.example.org"),
])
def test_server_mode_rejects_unsafe_values(server_env, monkeypatch, var, value, msg):
    assert config.check().is_server
    monkeypatch.setenv(var, value)
    with pytest.raises(config.ConfigError, match=msg):
        config.check()


def test_local_mode_binds_only_loopback(monkeypatch):
    for host in ("127.0.0.1", "localhost", "::1"):
        config.check_bind(host)
    with pytest.raises(config.ConfigError, match="0.0.0.0"):  # noqa: S104
        config.check_bind("0.0.0.0")  # noqa: S104
    monkeypatch.setenv(config.ALLOW_REMOTE_ENV, "1")  # Docker-Image
    config.check_bind("0.0.0.0")  # noqa: S104
    monkeypatch.delenv(config.ALLOW_REMOTE_ENV)
    monkeypatch.setenv(config.MODE_ENV, "server")
    config.check_bind("0.0.0.0")  # noqa: S104


# ───────── Migrationen


def test_migration_up_and_down(tmp_path):
    url = f"sqlite:///{tmp_path / 'm.sqlite'}"
    db.migrate(url)
    assert set(inspect(db.engine(url)).get_table_names()) >= TABLES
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


def test_foreign_keys_cascade_and_constraints():
    uid = make_user("a@example.org")
    with db.session() as s:
        s.add(models.Credential(user_id=uid, kind="password", secret_hash="$argon2id$…"))  # noqa: S106
        s.add(models.UserSetting(user_id=uid, key="theme", value={"dark": True}))
        s.add(models.LinkedAccount(id=users.account_id_for(uid, "chesscom", "hikaru"), user_id=uid,
                                   platform="chesscom", username="hikaru"))
    with pytest.raises(Exception, match="(?i)constraint"), db.session() as s:  # Passwort ohne Hash
        s.add(models.Credential(user_id=uid, kind="password"))
    with pytest.raises(Exception, match="(?i)unique"), db.session() as s:  # zweites Passwort
        s.add(models.Credential(user_id=uid, kind="password", secret_hash="h2"))  # noqa: S106
    with db.session() as s:
        s.delete(s.get(models.User, uid))
    with db.session() as s:
        for table in (models.Credential, models.UserSetting, models.LinkedAccount):
            assert s.scalars(select(table)).all() == []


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
    path.write_text(json.dumps({"user_id": str(known), "display_name": "Lokal",
                                "created_at": "2026-12-01T10:00:00+00:00", "time_zone": "Europe/Berlin"}))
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


# ───────── Sitzungen


def test_session_roundtrip(server_env):
    uid = make_user()
    token = sessions.create_session(uid)
    found = sessions.lookup(token)
    assert found is not None and found.user_id == uid
    with db.session() as s:  # nur der Hash liegt in der Datenbank
        stored = s.scalar(select(models.Session.token_hash))
    assert stored != token and token not in stored and len(stored) == 64
    assert sessions.lookup(token + "x") is None and sessions.lookup(None) is None
    assert sessions.revoke(token) and sessions.lookup(token) is None
    assert not sessions.revoke(token)


def test_session_expired_deleted_or_other_secret(server_env, monkeypatch):
    uid = make_user()
    old = sessions.create_session(uid, days=-1)
    assert sessions.lookup(old) is None
    token = sessions.create_session(uid)
    monkeypatch.setenv(config.SECRET_ENV, "y" * 40)  # neues Secret beendet alle Sitzungen
    assert sessions.lookup(token) is None
    monkeypatch.setenv(config.SECRET_ENV, SECRET)
    with db.session() as s:
        s.get(models.User, uid).deleted_at = datetime.now(UTC)  # Tombstone (M6)
    assert sessions.lookup(token) is None


# ───────── Server-Modus: 401 ohne Sitzung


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
        return sorted({(m, path) for r, path in _walk(app.routes) if path.startswith("/api")
                       for m in r.methods if m != "HEAD"})


ROUTES = _api_routes()


@pytest.fixture
def server_client(server_env, tmp_path, monkeypatch):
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
def test_server_mode_requires_session(server_client, monkeypatch, method, path):
    monkeypatch.setenv(config.REGISTRATION_ENV, "open")  # sonst antwortet /api/auth/register mit 403 (geschlossen)
    url = re.sub(r"\{[^}]+\}", "-", path)  # Pfadparameter: ungültiger Wert, damit nichts Echtes passiert
    public = api.is_public(path)
    origin = {"Origin": "https://trainer.example.org"}  # M2: schreibende Anfragen brauchen im Server-Modus Origin
    r = server_client.request(method, url, headers=origin)
    if public:  # me und logout-all prüfen die Sitzung selbst (401 mit Meldung), die übrigen brauchen keine
        assert r.status_code != 401 or path in ("/api/auth/me", "/api/auth/logout-all"), (r.status_code, r.text[:200])
    else:
        assert r.status_code == 401, (r.status_code, r.text[:200])
    token = sessions.create_session(make_user())
    r = server_client.request(method, url, headers={"Cookie": f"{sessions.COOKIE_NAME}={token}", **origin})
    assert r.status_code not in (401, 403), (r.status_code, r.text[:200])


def test_server_mode_public_paths(server_client):
    assert server_client.get("/healthz").status_code == 200
    assert server_client.get("/").status_code == 200  # SPA
    assert server_client.get("/api/auth/login").status_code != 401  # M2: Login-Endpunkte öffentlich
    assert server_client.get("/api/openings").status_code == 401
    assert server_client.get("/api").status_code == 401


def test_current_user_from_session(server_env, tmp_path):
    app = create_app(CONTENT_DIR, Path("nonexistent"), custom_dir=tmp_path / "eigene")

    @app.get("/api/whoami-test")
    def whoami(user: CurrentUser):
        return {"id": str(user.user_id), "local": user.is_local}

    c = TestClient(app)
    assert c.get("/api/whoami-test").status_code == 401
    uid = make_user()
    token = sessions.create_session(uid)
    r = c.get("/api/whoami-test", headers={"Cookie": f"{sessions.COOKIE_NAME}={token}"})
    assert r.json() == {"id": str(uid), "local": False}


def test_local_mode_current_user_is_local_user(tmp_path):
    app = create_app(CONTENT_DIR, Path("nonexistent"), custom_dir=tmp_path / "eigene")

    @app.get("/api/whoami-test")
    def whoami(user: CurrentUser):
        return {"id": str(user.user_id), "local": user.is_local}

    assert TestClient(app).get("/api/whoami-test").json() == {"id": str(users.local_user().user_id), "local": True}
