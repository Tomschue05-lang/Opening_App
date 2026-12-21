"""P4: Request-Log, request_id, /readyz, Fehlerantworten ohne Interna."""

from __future__ import annotations

import json
import logging

import pytest
from fastapi.testclient import TestClient
from opening_trainer import health, logging_setup
from opening_trainer.app import CONTENT_DIR, create_app


@pytest.fixture
def client(tmp_path):
    app = create_app(CONTENT_DIR, tmp_path / "dist", custom_dir=tmp_path / "eigene")
    return TestClient(app, raise_server_exceptions=False)


def request_records(caplog):
    return [r for r in caplog.records if r.name == "opening_trainer.request"]


def test_request_log_fields(client, caplog):
    caplog.set_level(logging.INFO)
    r = client.get("/api/openings")
    rec = request_records(caplog)[-1]
    assert (rec.method, rec.path, rec.status) == ("GET", "/api/openings", 200)
    assert isinstance(rec.duration_ms, float)
    assert r.headers["x-request-id"]


def test_no_names_or_query_in_log(client, caplog):
    caplog.set_level(logging.DEBUG)
    client.get("/api/chesscom/GeheimerName/games?email=a@b.de&token=xyz")
    ours = [r for r in caplog.records if r.name.startswith("opening_trainer")]
    text = " ".join(r.getMessage() + json.dumps(getattr(r, "path", "")) for r in ours)
    assert "GeheimerName" not in text and "a@b.de" not in text and "xyz" not in text
    rec = request_records(caplog)[-1]
    assert "{" in rec.path and "?" not in rec.path


def test_outgoing_http_urls_not_logged():
    logging_setup.configure()
    assert logging.getLogger("httpx").getEffectiveLevel() >= logging.WARNING


def test_request_id_passthrough_and_validation(client):
    ok = client.get("/healthz", headers={"X-Request-ID": "abc-12345_XYZ"})
    assert ok.headers["x-request-id"] == "abc-12345_XYZ"
    for bad in ("kurz", "mit leerzeichen", "x" * 65, "a@b.de-12345"):
        got = client.get("/healthz", headers={"X-Request-ID": bad}).headers["x-request-id"]
        assert got != bad and logging_setup.valid_request_id(got)


def test_unmatched_path_not_logged_raw(client, caplog):
    caplog.set_level(logging.INFO)
    client.get("/api/nirgendwo/MaxMuster")
    assert all("MaxMuster" not in str(getattr(r, "path", "")) for r in request_records(caplog))


def test_readyz_ok(client):
    r = client.get("/readyz")
    assert r.status_code == 200
    body = r.json()
    assert body["ok"] is True and body["checks"]["inhalte"] and body["checks"]["warehouse"]


def test_readyz_503_without_internals(client, monkeypatch):
    def boom(_req):
        raise RuntimeError("/geheimer/pfad kaputt")

    monkeypatch.setattr(health, "check_data_dir", boom)
    r = client.get("/readyz")
    assert r.status_code == 503
    assert r.json() == {"ok": False, "checks": {"inhalte": True, "datenordner": False, "warehouse": True}}
    assert "geheimer" not in r.text


def test_readyz_public_in_server_mode(monkeypatch, tmp_path):
    monkeypatch.setenv("OPENING_TRAINER_MODE", "server")
    monkeypatch.setenv("OPENING_TRAINER_SECRET", "x" * 40)
    monkeypatch.setenv("OPENING_TRAINER_PUBLIC_BASE_URL", "https://trainer.example.org")
    monkeypatch.setenv("TRAINER_ALLOWED_HOSTS", "trainer.example.org")
    c = TestClient(create_app(CONTENT_DIR, tmp_path / "dist", custom_dir=tmp_path / "eigene"))
    r = c.get("/readyz")
    assert r.status_code == 200 and "konten_db" in r.json()["checks"]


def test_unhandled_error_hides_internals(tmp_path, caplog, monkeypatch):
    app = create_app(CONTENT_DIR, tmp_path / "dist", custom_dir=tmp_path / "eigene")

    @app.get("/api/kaputt/{name}")
    def kaputt(name: str):
        raise RuntimeError("Geheimnis im Stacktrace")

    c = TestClient(app, raise_server_exceptions=False)
    caplog.set_level(logging.INFO)
    r = c.get("/api/kaputt/Max", headers={"X-Request-ID": "req-12345678"})
    assert r.status_code == 500
    assert r.headers["content-type"].startswith("application/problem+json")
    assert r.json() == {"type": "about:blank", "title": "Interner Fehler", "status": 500,
                        "detail": "Interner Fehler, Code req-12345678", "error_id": "req-12345678"}
    assert r.headers["x-request-id"] == "req-12345678"
    err = [x for x in caplog.records if x.name == "opening_trainer.error"][0]
    assert err.exc_info and "Geheimnis" in str(err.exc_info[1])
    assert err.path == "/api/kaputt/{name}"
    assert request_records(caplog)[-1].status == 500


def test_json_formatter_server_mode():
    rec = logging.LogRecord("opening_trainer.request", logging.INFO, __file__, 1, "GET %s %s", ("/x", 200), None)
    rec.method, rec.path, rec.status, rec.duration_ms, rec.request_id = "GET", "/x", 200, 1.5, "abc12345"
    data = json.loads(logging_setup.JsonFormatter().format(rec))
    assert data["level"] == "INFO" and data["request_id"] == "abc12345" and data["duration_ms"] == 1.5
    assert set(data) >= {"ts", "level", "logger", "msg", "method", "path", "status"}
