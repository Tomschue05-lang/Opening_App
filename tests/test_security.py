"""G5: Host-/Origin-Prüfung, Token-Grenze, Eingabegrenzen."""

from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from opening_trainer import llm
from opening_trainer.app import CONTENT_DIR, create_app

FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"


@pytest.fixture(scope="module")
def client():
    return TestClient(create_app(CONTENT_DIR, Path("nonexistent")))


@pytest.mark.parametrize("host", ["127.0.0.1:8000", "localhost:8000", "localhost", "127.0.0.1"])
def test_local_hosts_allowed(client, host):
    assert client.get("/api/openings", headers={"Host": host}).status_code == 200


@pytest.mark.parametrize("host", ["evil.example", "evil.example:8000", "127.0.0.1.evil.com"])
def test_foreign_host_rejected(client, host):
    assert client.get("/api/openings", headers={"Host": host}).status_code == 400


def test_extra_hosts_from_env(monkeypatch):
    monkeypatch.setenv("TRAINER_ALLOWED_HOSTS", "trainer.example")
    c = TestClient(create_app(CONTENT_DIR, Path("nonexistent")))
    assert c.get("/api/openings", headers={"Host": "trainer.example"}).status_code == 200


def test_post_origin(client):
    body = {"moves": ["e4"]}
    assert client.post("/api/book/line", json=body).status_code == 200  # kein Origin
    ok = client.post("/api/book/line", json=body, headers={"Origin": "http://127.0.0.1:8000"})
    assert ok.status_code == 200
    ok = client.post("/api/book/line", json=body, headers={"Origin": "http://localhost:5173"})
    assert ok.status_code == 200
    for origin in ["http://evil.example", "https://127.0.0.1.evil.com", "null"]:
        r = client.post("/api/book/line", json=body, headers={"Origin": origin})
        assert r.status_code == 403, origin


def test_get_with_foreign_origin_not_blocked(client):
    assert client.get("/api/openings", headers={"Origin": "http://evil.example"}).status_code == 200


def test_claude_max_tokens_small():
    assert llm.CLAUDE_MAX_TOKENS <= 2000


def test_history_truncated():
    msgs = [llm.ChatMessage(role="user" if i % 2 == 0 else "assistant", content="x" * 5000) for i in range(39)]
    msgs.append(llm.ChatMessage(role="user", content="Frage"))
    hist = llm._history(msgs)
    assert len(hist) <= llm.MAX_HISTORY
    assert sum(len(m["content"]) for m in hist) <= llm.MAX_HISTORY_CHARS + 6000


def test_maia_limits(client):
    base = {"fen": FEN, "restrict": ["e2e4"]}
    assert client.post("/api/maia/move", json=base).status_code == 200
    bad = [
        {**base, "restrict": ["e2e4"] * 101},
        {**base, "weights": {f"m{i}": 1.0 for i in range(101)}},
        {**base, "elo": 10**9},
        {**base, "elo_self": -5},
        {**base, "fen": "x" * 500},
    ]
    for b in bad:
        assert client.post("/api/maia/move", json=b).status_code == 422, b


def test_book_line_limit(client):
    assert client.post("/api/book/line", json={"moves": ["e4"] * 601}).status_code == 422


@pytest.mark.parametrize("user", ["..", "a/../b", "ab", "x" * 26, "a b", "a%2Fb", "a;b"])
def test_chesscom_user_validation(client, user):
    r = client.get(f"/api/chesscom/{user}/status")
    assert r.status_code in (400, 404, 405)
    assert r.status_code != 200


# ---- O3: Grenzen, Body-Limit, Docs, Chat-Slots, Cache ----

CHAT_BODY = {"messages": [{"role": "user", "content": "Hi"}], "context": {"fen": FEN}}


def test_body_limit_content_length_413(client):
    r = client.post("/api/book/line", content=b"x" * (1024 * 1024 + 1), headers={"content-type": "application/json"})
    assert r.status_code == 413


def test_body_limit_streamed_413(client):
    def gen():
        for _ in range(3):
            yield b" " * (512 * 1024)

    r = client.post("/api/book/line", content=gen(), headers={"content-type": "application/json"})
    assert r.status_code == 413


def test_body_limit_prefix_allows_more():
    from opening_trainer import security

    assert security.body_limit_for("/api/warehouse/upload") > 5 * 1024 * 1024
    assert security.body_limit_for("/api/openings") == security.DEFAULT_BODY_LIMIT


def test_long_list_entry_422(client):
    assert client.post("/api/book/line", json={"moves": ["e4" * 20]}).status_code == 422
    body = {**CHAT_BODY, "context": {"fen": FEN, "moves": ["e4" * 20]}}
    assert client.post("/api/chat", json=body).status_code == 422
    pv = {"fen": FEN, "engine": {"lines": [{"pv": ["e2e4e2e4e2e4"]}]}}
    assert client.post("/api/chat", json={**CHAT_BODY, "context": pv}).status_code == 422
    ideas = {"fen": FEN, "summary": {"my_ideas": ["x" * 501]}}
    assert client.post("/api/chat", json={**CHAT_BODY, "context": ideas}).status_code == 422


@pytest.mark.parametrize("bad", ["NaN", "Infinity", "-1", "1e999"])
def test_weights_must_be_finite(client, bad):
    raw = '{"fen": "%s", "restrict": ["e2e4"], "weights": {"e2e4": %s}}' % (FEN, bad)
    r = client.post("/api/maia/move", content=raw, headers={"content-type": "application/json"})
    assert r.status_code == 422


def test_docs_off_by_default(client):
    for path in ("/docs", "/redoc", "/openapi.json"):
        assert client.get(path).status_code == 404


def test_chat_concurrency_429(client, monkeypatch):
    monkeypatch.setattr(llm, "_active_chats", llm.MAX_CONCURRENT_CHATS)
    r = client.post("/api/chat", json=CHAT_BODY)
    assert r.status_code == 429
    assert "ausgelastet" in r.json()["detail"]


def test_chat_slot_released(client, monkeypatch):
    async def fake(*_a):
        yield b'{"done":true}\n'

    monkeypatch.setattr(llm, "stream", fake)
    monkeypatch.setattr(llm, "_active_chats", 0)
    assert client.post("/api/chat", json=CHAT_BODY).status_code == 200
    assert llm._active_chats == 0


def test_response_cache_is_bounded(monkeypatch):
    from opening_trainer import cache as cache_mod

    monkeypatch.setattr(cache_mod, "MAX_RESPONSES", 3)
    c = cache_mod.ContentCache(CONTENT_DIR)
    for i in range(10):
        c.json_bytes(i, lambda _d, _i, i=i: {"n": i})
    assert len(c._responses) == 3
    assert list(c._responses) == [7, 8, 9]


# --- P1: Security-Header, Fehler ohne Interna -------------------------------------------------

def _dist(tmp_path):
    (tmp_path / "assets").mkdir()
    (tmp_path / "index.html").write_text(
        '<html><head><script>var t=1;</script><script type="module" src="/assets/a.js"></script></head></html>')
    return tmp_path


def test_security_headers_everywhere(tmp_path):
    from opening_trainer import security

    c = TestClient(create_app(CONTENT_DIR, _dist(tmp_path)))
    for path in ["/api/openings", "/", "/api/gibt-es-nicht"]:
        h = c.get(path).headers
        assert h["x-content-type-options"] == "nosniff"
        assert h["referrer-policy"] == "no-referrer"
        assert "camera=()" in h["permissions-policy"]
        assert "frame-ancestors 'none'" in h["content-security-policy"]
        assert "strict-transport-security" not in h  # lokaler Modus
    csp = c.get("/").headers["content-security-policy"]
    assert "worker-src 'self' blob:" in csp and "'unsafe-eval'" not in csp
    assert "script-src 'self' 'wasm-unsafe-eval' 'sha256-" in csp
    assert len(security.inline_script_hashes(tmp_path / "index.html")) == 1  # Modul-Skript zählt nicht


def test_host_rejection_has_headers(client):
    r = client.get("/api/openings", headers={"Host": "evil.example"})
    assert r.status_code == 400 and r.headers["x-content-type-options"] == "nosniff"


def test_hsts_only_in_server_mode(monkeypatch):
    monkeypatch.setenv("OPENING_TRAINER_MODE", "server")
    monkeypatch.setenv("OPENING_TRAINER_PUBLIC_BASE_URL", "https://trainer.example")
    monkeypatch.setenv("OPENING_TRAINER_SECRET", "abcdefghijklmnopqrstuvwxyz0123456789ABCD")
    monkeypatch.setenv("TRAINER_ALLOWED_HOSTS", "trainer.example")
    c = TestClient(create_app(CONTENT_DIR, Path("nonexistent")), base_url="https://trainer.example")
    assert "max-age=" in c.get("/healthz").headers["strict-transport-security"]


def test_unhandled_error_is_problem_json_without_internals(caplog):
    app = create_app(CONTENT_DIR, Path("nonexistent"))

    @app.get("/api/boom")
    def boom():
        raise RuntimeError("geheimes Passwort hunter2 in /home/tom/db")

    c = TestClient(app, raise_server_exceptions=False)
    r = c.get("/api/boom")
    assert r.status_code == 500 and r.headers["content-type"].startswith("application/problem+json")
    body = r.json()
    assert body["status"] == 500 and body["error_id"] in body["detail"]
    assert "hunter2" not in r.text and "Traceback" not in r.text and "/home" not in r.text
    assert "x-content-type-options" in r.headers
    # P4 fängt zuerst: error_id ist die request_id (steht im Log-Kontext), der Stacktrace nur im Log
    assert body["error_id"] == r.headers["x-request-id"]
    assert any(rec.exc_info for rec in caplog.records)


@pytest.mark.parametrize("env,value,msg", [
    ("TRAINER_DOCS", "1", "TRAINER_DOCS"),
    ("OPENING_TRAINER_SECRET", "changeme-" + "x1y2z3q4w5" * 3, "Platzhalter"),
])
def test_server_mode_startup_checks(monkeypatch, env, value, msg):
    from opening_trainer.accounts import config

    monkeypatch.setenv("OPENING_TRAINER_MODE", "server")
    monkeypatch.setenv("OPENING_TRAINER_PUBLIC_BASE_URL", "https://trainer.example")
    monkeypatch.setenv("OPENING_TRAINER_SECRET", "abcdefghijklmnopqrstuvwxyz0123456789ABCD")
    monkeypatch.setenv("TRAINER_ALLOWED_HOSTS", "trainer.example")
    config.check()
    monkeypatch.setenv(env, value)
    with pytest.raises(config.ConfigError, match=msg):
        config.check()
