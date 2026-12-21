"""chess.com-Konto im Profil (/api/profile/chesscom). Kein echtes Netz, alles über httpx.MockTransport."""

from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient
from opening_trainer import chesscom, profile_api
from opening_trainer.accounts import auth, config, db, models
from opening_trainer.app import CONTENT_DIR, create_app
from sqlalchemy import select

URL = "/api/profile/chesscom"
ORIGIN = "https://trainer.example.org"
PW = "richtig-langes-passwort"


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


def test_server_mode_stores_per_user(tmp_path, monkeypatch):
    monkeypatch.setenv(config.MODE_ENV, "server")
    monkeypatch.setenv(config.SECRET_ENV, "s" * 40)
    monkeypatch.setenv(config.PUBLIC_URL_ENV, ORIGIN)
    monkeypatch.setenv("TRAINER_ALLOWED_HOSTS", "trainer.example.org")
    a = app(tmp_path)
    same = {"Origin": ORIGIN}

    def login(email):
        auth.create_user(email, PW)
        c = TestClient(a, base_url="https://testserver")
        assert c.post("/api/auth/login", json={"email": email, "password": PW}, headers=same).status_code == 200
        return c

    anna, ben = login("anna@example.org"), login("ben@example.org")
    assert TestClient(a, base_url="https://testserver").get(URL).status_code == 401
    assert anna.put(URL, json={"username": "AnnaSpielt"}, headers=same).status_code == 200
    assert anna.get(URL).json() == {"username": "AnnaSpielt"}
    assert ben.get(URL).json() == {"username": None}
    with db.session() as s:
        assert s.scalars(select(models.UserSetting.key)).all() == ["chesscom_username"]
