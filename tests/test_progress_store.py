"""I10: Fortschritts-Spiegel im Backend."""

from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from opening_trainer.app import CONTENT_DIR, create_app
from opening_trainer.progress_store import MAX_BYTES


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("OPENING_TRAINER_DATA", str(tmp_path / "daten"))
    return TestClient(create_app(CONTENT_DIR, Path("nonexistent")))


def test_empty_then_roundtrip(client, tmp_path):
    assert client.get("/api/progress").json() == {"exists": False}
    store = {"v": 2, "variations": {"a/b": {"stars": 3}}}
    assert client.put("/api/progress", json=store).json()["ok"] is True
    got = client.get("/api/progress").json()
    assert got["exists"] and got["store"] == store and got["savedAt"]
    assert (tmp_path / "daten" / "progress.json").exists()
    assert not list((tmp_path / "daten").glob("*.tmp"))


def test_overwrite(client):
    client.put("/api/progress", json={"v": 2, "n": 1})
    client.put("/api/progress", json={"v": 2, "n": 2})
    assert client.get("/api/progress").json()["store"]["n"] == 2


@pytest.mark.parametrize("body", [b"nope", b"[1,2]", b"42", b""])
def test_invalid_rejected(client, body):
    r = client.put("/api/progress", content=body, headers={"content-type": "application/json"})
    assert r.status_code == 400
    assert client.get("/api/progress").json() == {"exists": False}


def test_too_large(client):
    big = b'{"x":"' + b"a" * MAX_BYTES + b'"}'
    assert client.put("/api/progress", content=big).status_code == 413
    assert client.get("/api/progress").json() == {"exists": False}


def test_foreign_origin_rejected(client):
    r = client.put("/api/progress", json={"v": 2}, headers={"Origin": "https://evil.example"})
    assert r.status_code == 403


def test_corrupt_file_counts_as_empty(client, tmp_path):
    d = tmp_path / "daten"
    d.mkdir()
    (d / "progress.json").write_text("{kaputt", encoding="utf-8")
    assert client.get("/api/progress").json() == {"exists": False}


@pytest.mark.parametrize("body", [{"n": 1}, {"v": 1}, {"v": "2"}])
def test_wrong_version_rejected(client, body):
    assert client.put("/api/progress", json=body).status_code == 422
    assert client.get("/api/progress").json() == {"exists": False}


def test_backup_of_previous_state(client, tmp_path):
    client.put("/api/progress", json={"v": 2, "n": 1})
    assert not (tmp_path / "daten" / "progress.json.bak").exists()
    client.put("/api/progress", json={"v": 2, "n": 2})
    import json

    bak = json.loads((tmp_path / "daten" / "progress.json.bak").read_text())
    assert bak["n"] == 1
    assert client.get("/api/progress").json()["store"]["n"] == 2


def test_tmp_names_unique_and_cleaned(client, tmp_path, monkeypatch):
    import tempfile

    names = []
    real = tempfile.mkstemp

    def spy(*a, **k):
        fd, name = real(*a, **k)
        names.append(name)
        return fd, name

    monkeypatch.setattr(tempfile, "mkstemp", spy)
    client.put("/api/progress", json={"v": 2, "n": 1})
    client.put("/api/progress", json={"v": 2, "n": 2})
    assert len(set(names)) == 2
    assert not list((tmp_path / "daten").glob("*.tmp"))
