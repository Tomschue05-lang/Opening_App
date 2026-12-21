"""Login mit E-Mail und Passwort (M2): Registrieren, Anmelden, Abmelden, Ratenbegrenzung, CSRF, Sitzungsablauf."""

from __future__ import annotations

import time
from datetime import UTC, datetime, timedelta
from pathlib import Path
from unittest import mock

import pytest
from fastapi.testclient import TestClient
from opening_trainer import llm, security
from opening_trainer.accounts import auth, config, db, models, passwords, ratelimit, sessions
from opening_trainer.app import CONTENT_DIR, create_app
from opening_trainer.cli import main as cli_main
from sqlalchemy import select

SECRET = "x" * 40
ORIGIN = "https://trainer.example.org"
PW = "richtig-langes-passwort"
SAME = {"Origin": ORIGIN}


@pytest.fixture(autouse=True)
def _close_engines():
    yield
    db.dispose_all()


@pytest.fixture
def server_env(monkeypatch):
    monkeypatch.setenv(config.MODE_ENV, "server")
    monkeypatch.setenv(config.SECRET_ENV, SECRET)
    monkeypatch.setenv(config.PUBLIC_URL_ENV, ORIGIN)
    monkeypatch.setenv("TRAINER_ALLOWED_HOSTS", "trainer.example.org")


def _app(tmp_path: Path, monkeypatch):
    async def no_status():
        return {}

    monkeypatch.setattr(llm, "status", no_status)
    monkeypatch.setattr(llm, "warmup", lambda: None)
    dist = tmp_path / "dist"
    (dist / "assets").mkdir(parents=True, exist_ok=True)
    (dist / "index.html").write_text("<!doctype html>")
    return create_app(CONTENT_DIR, dist, custom_dir=tmp_path / "eigene")


@pytest.fixture
def client(server_env, tmp_path, monkeypatch):
    # https, damit der TestClient das Secure-Cookie zurückschickt
    return TestClient(_app(tmp_path, monkeypatch), base_url="https://testserver")


def login(c: TestClient, email="anna@example.org", pw=PW, **kw):
    return c.post("/api/auth/login", json={"email": email, "password": pw, **kw}, headers=SAME)


def session_cookie(r) -> str:
    return next(h for h in r.headers.get_list("set-cookie") if h.startswith(sessions.COOKIE_NAME))


# ───────── Passwörter


def test_password_rules_and_hash():
    for bad in ("kurz", "a" * 20, "password1234", "x" * 300):
        with pytest.raises(passwords.PasswordRejected):
            passwords.check_rules(bad)
    with pytest.raises(passwords.PasswordRejected, match="E-Mail"):
        passwords.check_rules("anna.berlin@example.org", "anna.berlin@example.org")
    passwords.check_rules(PW, "anna@example.org")
    h = passwords.hash_password(PW)
    assert h.startswith("$argon2id$") and PW not in h
    assert passwords.verify(h, PW) and not passwords.verify(h, PW + "x")
    assert not passwords.verify(None, PW)  # unbekanntes Konto: rechnet, liefert False


# ───────── Registrieren


def test_registration_closed_by_default(client):
    r = client.post("/api/auth/register", json={"email": "neu@example.org", "password": PW}, headers=SAME)
    assert r.status_code == 403 and "geschlossen" in r.json()["detail"]
    assert client.get("/api/auth/me").json()["registration"] is False


def test_register_logs_in(client, monkeypatch):
    monkeypatch.setenv(config.REGISTRATION_ENV, "open")
    r = client.post("/api/auth/register", json={"email": " Neu@Example.org ", "password": PW, "name": "Neu"},
                    headers=SAME)
    assert r.status_code == 201, r.text
    assert r.json()["user"]["email"] == "neu@example.org"
    cookie = session_cookie(r)
    assert all(f in cookie.lower() for f in ("httponly", "secure", "samesite=lax", "path=/"))
    me = client.get("/api/auth/me").json()
    assert me["mode"] == "server" and me["user"]["display_name"] == "Neu"
    with db.session() as s:  # nur der argon2id-Hash ist gespeichert
        assert s.scalar(select(models.Credential.secret_hash)).startswith("$argon2id$")
    r = client.post("/api/auth/register", json={"email": "neu@example.org", "password": PW}, headers=SAME)
    assert r.status_code == 409
    r = client.post("/api/auth/register", json={"email": "b@example.org", "password": "kurz"}, headers=SAME)
    assert r.status_code == 422 and "12" in r.json()["detail"]
    r = client.post("/api/auth/register", json={"email": "keine-mail", "password": PW}, headers=SAME)
    assert r.status_code == 422


def test_unknown_registration_value_stops_start(server_env, monkeypatch):
    monkeypatch.setenv(config.REGISTRATION_ENV, "vielleicht")
    with pytest.raises(config.ConfigError, match="REGISTRATION"):
        config.check()


# ───────── Anmelden und Abmelden


def test_login_logout_and_me(client):
    auth.create_user("anna@example.org", PW)
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/openings").status_code == 401
    r = login(client, email="ANNA@example.org")
    assert r.status_code == 200, r.text
    assert "max-age" in session_cookie(r).lower()  # „Angemeldet bleiben“ ist Standard
    assert client.get("/api/auth/me").json()["user"]["email"] == "anna@example.org"
    assert client.get("/api/openings").status_code == 200
    r = client.post("/api/auth/logout", headers=SAME)
    assert r.status_code == 200
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/openings").status_code == 401


@pytest.mark.zeit
def test_wrong_password_and_unknown_email_look_the_same(client):
    auth.create_user("anna@example.org", PW)
    a = login(client, pw="falsches-passwort-123")
    b = login(client, email="niemand@example.org")
    assert a.status_code == b.status_code == 401
    assert a.json() == b.json() == {"detail": auth.WRONG}
    assert sessions.COOKIE_NAME not in a.headers.get("set-cookie", "")
    # vergleichbare Laufzeit: beide rechnen einen argon2-Hash
    t0 = time.perf_counter()
    login(client, pw="falsches-passwort-456")
    t1 = time.perf_counter()
    login(client, email="auch-niemand@example.org")
    t2 = time.perf_counter()
    assert (t2 - t1) > (t1 - t0) * 0.3 and (t1 - t0) > (t2 - t1) * 0.3


def test_new_session_id_after_login(client):
    uid = auth.create_user("anna@example.org", PW)
    login(client)
    first = client.cookies.get(sessions.COOKIE_NAME)
    login(client)
    second = client.cookies.get(sessions.COOKIE_NAME)
    assert first != second
    assert sessions.lookup(first) is None and sessions.lookup(second).user_id == uid


def test_login_without_remember_is_session_cookie_and_short(client):
    auth.create_user("anna@example.org", PW)
    r = login(client, remember=False)
    assert "max-age" not in session_cookie(r).lower()
    found = sessions.lookup(client.cookies.get(sessions.COOKIE_NAME))
    assert found.expires_at - datetime.now(UTC) < timedelta(days=1, minutes=1)


def test_logout_all(client, tmp_path, monkeypatch):
    uid = auth.create_user("anna@example.org", PW)
    other = sessions.create_session(uid)  # zweites Gerät
    login(client)
    r = client.post("/api/auth/logout-all", headers=SAME)
    assert r.status_code == 200 and r.json()["sessions"] == 2
    assert sessions.lookup(other) is None
    assert client.get("/api/auth/me").status_code == 401
    assert client.post("/api/auth/logout-all", headers=SAME).status_code == 401


# ───────── Ratenbegrenzung


def test_rate_limit_per_email(client):
    auth.create_user("anna@example.org", PW)
    for _ in range(ratelimit.LOGIN_PER_EMAIL):
        assert login(client, pw="falsches-passwort-123").status_code == 401
    r = login(client)  # auch das richtige Passwort ist jetzt gesperrt
    assert r.status_code == 429 and int(r.headers["retry-after"]) > 0
    # unbekannte E-Mail verhält sich genauso (verrät nichts)
    for _ in range(ratelimit.LOGIN_PER_EMAIL):
        login(client, email="niemand@example.org")
    assert login(client, email="niemand@example.org").status_code == 429
    # nach Ablauf des Fensters wieder frei
    with db.session() as s:
        for row in s.scalars(select(models.LoginAttempt)):
            row.created_at = row.created_at - ratelimit.WINDOW
    assert login(client).status_code == 200
    with db.session() as s:  # Schlüssel nur als Hash
        assert all("anna" not in k for k in s.scalars(select(models.LoginAttempt.key_hash)))


def test_rate_limit_per_ip(client):
    with mock.patch.object(ratelimit, "LOGIN_PER_IP", 3):
        for i in range(3):
            login(client, email=f"x{i}@example.org")
        assert login(client, email="y@example.org").status_code == 429


def test_success_clears_email_failures(client):
    auth.create_user("anna@example.org", PW)
    for _ in range(ratelimit.LOGIN_PER_EMAIL - 1):
        login(client, pw="falsches-passwort-123")
    assert login(client).status_code == 200
    for _ in range(ratelimit.LOGIN_PER_EMAIL - 1):
        assert login(client, pw="falsches-passwort-123").status_code == 401


def test_register_rate_limit(client, monkeypatch):
    monkeypatch.setenv(config.REGISTRATION_ENV, "open")
    with mock.patch.object(ratelimit, "REGISTER_PER_IP", 2):
        for i in range(2):
            client.post("/api/auth/register", json={"email": f"n{i}@example.org", "password": PW}, headers=SAME)
        r = client.post("/api/auth/register", json={"email": "n9@example.org", "password": PW}, headers=SAME)
        assert r.status_code == 429


# ───────── CSRF


@pytest.mark.parametrize("headers", [
    {},  # weder Origin noch Sec-Fetch-Site
    {"Origin": "https://boese.example.com"},
    {"Origin": "http://trainer.example.org"},  # anderes Schema
    {"Origin": "https://trainer.example.org:8443"},  # anderer Port
    {"Origin": "null"},
    {"Sec-Fetch-Site": "cross-site"},
    {"Sec-Fetch-Site": "same-site"},
])
def test_csrf_server_mode_rejects(client, headers):
    auth.create_user("anna@example.org", PW)
    r = client.post("/api/auth/login", json={"email": "anna@example.org", "password": PW}, headers=headers)
    assert r.status_code == 403
    login(client)
    r = client.put("/api/progress", json={}, headers=headers)
    assert r.status_code == 403


def test_csrf_server_mode_accepts_same_origin(client):
    auth.create_user("anna@example.org", PW)
    assert login(client).status_code == 200
    r = client.post("/api/auth/logout", headers={"Sec-Fetch-Site": "same-origin"})
    assert r.status_code == 200
    assert security.csrf_problem("POST", "https://TRAINER.example.org:443", None, []) is None
    assert security.csrf_problem("GET", None, None, []) is None


# ───────── Sitzungsablauf


def test_session_expiry_slides_and_is_capped(server_env):
    uid = auth.create_user("anna@example.org", PW)
    token = sessions.create_session(uid)
    first = sessions.lookup(token).expires_at
    assert sessions.lookup(token).expires_at == first  # innerhalb von 5 min kein Schreiben
    with db.session() as s:  # 10 Tage später zuletzt gesehen
        row = s.scalar(select(models.Session))
        row.created_at -= timedelta(days=10)
        row.last_seen_at = datetime.now(UTC) - timedelta(days=10)
        row.expires_at -= timedelta(days=10)
    slid = sessions.lookup(token).expires_at
    assert slid - datetime.now(UTC) > timedelta(days=29)  # wieder 30 Tage ab jetzt
    with db.session() as s:  # kurz vor der harten Grenze von 90 Tagen
        row = s.scalar(select(models.Session))
        row.created_at = datetime.now(UTC) - timedelta(days=89)
        row.last_seen_at = datetime.now(UTC) - timedelta(hours=1)
    capped = sessions.lookup(token).expires_at
    assert capped - datetime.now(UTC) < timedelta(days=1, minutes=1)
    with db.session() as s:  # abgelaufen
        s.scalar(select(models.Session)).expires_at = datetime.now(UTC) - timedelta(seconds=1)
    assert sessions.lookup(token) is None


def test_expired_session_gets_401(client):
    auth.create_user("anna@example.org", PW)
    login(client)
    with db.session() as s:
        s.scalar(select(models.Session)).expires_at = datetime.now(UTC) - timedelta(seconds=1)
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/openings").status_code == 401


# ───────── Lokaler Modus


def test_local_mode_unchanged(tmp_path, monkeypatch):
    c = TestClient(_app(tmp_path, monkeypatch))
    me = c.get("/api/auth/me").json()
    assert me["mode"] == "local" and me["user"]["email"] is None
    for path in ("/api/auth/login", "/api/auth/register", "/api/auth/logout", "/api/auth/logout-all"):
        r = c.post(path, json={"email": "a@example.org", "password": PW})
        assert r.status_code == 409 and "Lokaler Modus" in r.json()["detail"]
    assert c.get("/api/openings").status_code == 200
    assert c.put("/api/progress", json={"v": 2}).status_code != 403  # ohne Origin erlaubt (curl, Tests)
    assert c.post("/api/auth/logout", headers={"Origin": "https://boese.example.com"}).status_code == 403


# ───────── CLI


def test_cli_create_user(server_env, monkeypatch, capsys):
    answers = iter([PW, PW])
    monkeypatch.setattr("getpass.getpass", lambda _prompt="": next(answers))
    monkeypatch.setattr("sys.argv", ["trainer", "accounts", "create-user", "--email", "Chef@Example.org"])
    with pytest.raises(SystemExit) as e:
        cli_main()
    assert e.value.code == 0 and "chef@example.org" in capsys.readouterr().out
    with db.session() as s:
        assert s.scalar(select(models.User.email)) == "chef@example.org"
    answers = iter([PW, PW])
    with pytest.raises(SystemExit) as e:  # zweimal dieselbe Adresse
        cli_main()
    assert e.value.code == 1


# ───────── M2b: Proxy-Header, Aufräumen


class _Req:
    def __init__(self, peer, xff=()):
        from starlette.datastructures import Headers

        self.client = type("C", (), {"host": peer})() if peer else None
        self.headers = Headers(raw=[(b"x-forwarded-for", v.encode()) for v in xff])


def test_client_ip_ignores_header_without_trusted_proxies(monkeypatch):
    monkeypatch.delenv(config.TRUSTED_PROXIES_ENV, raising=False)
    assert auth.client_ip(_Req("10.0.0.5", ["1.2.3.4"])) == "10.0.0.5"
    assert auth.client_ip(_Req(None)) == "unknown"


def test_client_ip_uses_header_only_from_trusted_peer(monkeypatch):
    monkeypatch.setenv(config.TRUSTED_PROXIES_ENV, "10.0.0.0/8, 192.168.1.1")
    assert auth.client_ip(_Req("10.0.0.5", ["203.0.113.7"])) == "203.0.113.7"
    # von rechts: gefälschter linker Eintrag zählt nicht, Proxy-Hops werden übersprungen
    assert auth.client_ip(_Req("10.0.0.5", ["6.6.6.6, 203.0.113.7, 10.0.0.9"])) == "203.0.113.7"
    assert auth.client_ip(_Req("10.0.0.5", ["6.6.6.6", "203.0.113.7"])) == "203.0.113.7"
    # fremde Gegenstelle: Header wird ignoriert
    assert auth.client_ip(_Req("198.51.100.1", ["6.6.6.6"])) == "198.51.100.1"
    # Müll im Header: Rückfall auf die Gegenstelle
    assert auth.client_ip(_Req("10.0.0.5", ["203.0.113.7, müll"])) == "10.0.0.5"
    # nur Proxys im Header
    assert auth.client_ip(_Req("10.0.0.5", ["10.0.0.7"])) == "10.0.0.5"


def test_invalid_trusted_proxies_stop_start(server_env, monkeypatch):
    monkeypatch.setenv(config.TRUSTED_PROXIES_ENV, "kein-netz")
    with pytest.raises(config.ConfigError, match="CIDR"):
        config.check()


def test_cleanup_removes_expired_sessions_and_old_attempts(server_env):
    uid = auth.create_user("anna@example.org", PW)
    live = sessions.create_session(uid)
    old = sessions.create_session(uid, days=1)
    revoked = sessions.create_session(uid)
    sessions.revoke(revoked)
    now = datetime.now(UTC)
    with db.session() as s:
        for sess in s.scalars(select(models.Session)):
            if sess.token_hash == sessions.hash_token(old):
                sess.expires_at = now - timedelta(minutes=1)
            if sess.token_hash == sessions.hash_token(revoked):
                sess.revoked_at = now - timedelta(days=8)
        s.add(models.LoginAttempt(scope="login_ip", key_hash="x", created_at=now - timedelta(days=2)))
        s.add(models.LoginAttempt(scope="login_ip", key_hash="y", created_at=now))
    assert sessions.cleanup() == (2, 1)
    assert sessions.lookup(live) is not None
    with db.session() as s:
        assert len(s.scalars(select(models.Session)).all()) == 1
        assert len(s.scalars(select(models.LoginAttempt)).all()) == 1


def test_cleanup_if_due_runs_at_most_hourly(server_env, monkeypatch):
    calls = []
    monkeypatch.setattr(sessions, "cleanup", lambda url=None: calls.append(1) or (0, 0))
    monkeypatch.setattr(sessions, "_last_cleanup", None)
    assert sessions.cleanup_if_due() is True
    assert sessions.cleanup_if_due() is False
    assert sessions.cleanup_if_due(force=True) is True
    monkeypatch.setattr(sessions, "_last_cleanup", datetime.now(UTC) - timedelta(hours=2))
    assert sessions.cleanup_if_due() is True
    assert len(calls) == 3


def test_cli_accounts_cleanup(server_env, monkeypatch, capsys):
    monkeypatch.setattr("sys.argv", ["trainer", "accounts", "cleanup"])
    with pytest.raises(SystemExit) as e:
        cli_main()
    assert e.value.code == 0 and "Aufgeräumt" in capsys.readouterr().out
