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
