"""chess.com-Konto im Profil (/api/profile/chesscom). Kein echtes Netz, alles über httpx.MockTransport."""

from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient
from opening_trainer import chesscom, profile_api
from opening_trainer.accounts import db, models
from opening_trainer.app import CONTENT_DIR, create_app
from opening_trainer.warehouse import users
from sqlalchemy import select

URL = "/api/profile/chesscom"


@pytest.fixture(autouse=True)
def net(tmp_path, monkeypatch):
    monkeypatch.setenv(chesscom.CACHE_ENV, str(tmp_path / "cache"))
    monkeypatch.delenv("OPENING_TRAINER_OFFLINE", raising=False)
    monkeypatch.setattr(chesscom, "_sleep", lambda s: None)
    state = {"calls": [], "status": 200}

    def handler(req: httpx.Request):
        state["calls"].append(str(req.url))
        if "nobody" in req.url.path:
            return httpx.Response(404)
        return httpx.Response(state["status"], json={"archives": []})

    monkeypatch.setattr(chesscom, "_client", lambda: httpx.Client(transport=httpx.MockTransport(handler)))
    yield state
    db.dispose_all()


def app(tmp_path):
    return create_app(CONTENT_DIR, Path("nonexistent"), custom_dir=tmp_path / "eigene")


@pytest.fixture
def client(tmp_path):
    return TestClient(app(tmp_path))


def test_save_read_delete(client, tmp_path):
    assert client.get(URL).json() == {"username": None}
    assert client.put(URL, json={"username": " TestSpieler "}).json() == {"username": "TestSpieler"}
    assert client.get(URL).json() == {"username": "TestSpieler"}
    assert client.put(URL, json={"username": "Anderer"}).status_code == 200
    assert TestClient(app(tmp_path)).get(URL).json() == {"username": "Anderer"}  # übersteht einen Neustart
    cached = chesscom.cache_dir("Anderer") / "2020-03.json"
    cached.parent.mkdir(parents=True)
    cached.write_text('{"games": []}', encoding="utf-8")
    assert client.delete(URL).json() == {"username": None}
    assert client.delete(URL).json() == {"username": None}
    assert client.get(URL).json() == {"username": None}
    assert cached.exists()  # Partien bleiben


@pytest.mark.parametrize(("name", "status"), [("ab", 400), ("a/../b", 400), ("nobody1", 404), ("x" * 101, 422)])
def test_rejected_names_are_not_saved(client, name, status):
    assert client.put(URL, json={"username": name}).status_code == status
    assert client.get(URL).json() == {"username": None}


def test_chesscom_down_502(client, net):
    net["status"] = 500
    r = client.put(URL, json={"username": "TestSpieler"})
    assert r.status_code == 502
    assert r.json()["detail"] == "chess.com antwortet mit Status 500"


def test_foreign_origin_403(client, net):
    evil = {"Origin": "https://boese.example.com"}
    assert client.put(URL, json={"username": "TestSpieler"}, headers=evil).status_code == 403
    assert client.delete(URL, headers=evil).status_code == 403
    assert net["calls"] == []


def test_database_unavailable_503(client, monkeypatch):
    def broken(*_args):
        raise OSError("kaputt")

    monkeypatch.setattr(profile_api.accounts_db, "session", broken)
    assert client.get(URL).status_code == 503
    assert client.put(URL, json={"username": "TestSpieler"}).status_code == 503
    assert client.delete(URL).status_code == 503


def test_saved_for_local_user(client):
    assert client.put(URL, json={"username": "TestSpieler"}).status_code == 200
    with db.session() as s:
        rows = s.scalars(select(models.UserSetting)).all()
    assert [(r.user_id, r.key, r.value) for r in rows] == [
        (users.local_user().user_id, "chesscom_username", "TestSpieler")
    ]
