"""S15: Fehlerantworten ohne interne Texte (Pfade, Treiber-, Netzwerkmeldungen); Details nur im Log."""

import logging
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from opening_trainer import chesscom, llm, maia, public_errors
from opening_trainer.app import CONTENT_DIR, create_app
from opening_trainer.warehouse import WarehouseError, WarehouseLocked, analysis_api
from opening_trainer.warehouse import api as wh_api
from opening_trainer.warehouse import engine as eng_mod

INTERN = "/Users/geheim/daten/intern.duckdb"


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.delenv("OPENING_TRAINER_OFFLINE", raising=False)
    return TestClient(create_app(CONTENT_DIR, Path("nonexistent"), custom_dir=tmp_path / "eigene"))


def _clean(r, status):
    assert r.status_code == status, r.text
    assert "geheim" not in r.text and INTERN not in r.text and "kaputt" not in r.text


def test_maia_fen_ohne_interna(client):
    r = client.post("/api/maia/move", json={"fen": "kein fen"})
    assert r.status_code == 400 and r.json()["detail"] == public_errors.INVALID_FEN


def test_llm_fen_ohne_interna():
    ctx = llm.ChatContext(fen="kein fen")
    with pytest.raises(ValueError, match="^Ungültige FEN$"):
        llm.facts_text(ctx)


def test_maia_ladefehler_ohne_pfad(monkeypatch, caplog):
    eng = maia._Engine()

    def fail():
        raise OSError(f"Modell {INTERN} fehlt")

    monkeypatch.setattr(maia, "_load_predictor", fail)
    with caplog.at_level(logging.WARNING), pytest.raises(RuntimeError) as ei:
        eng.get()
    assert INTERN not in str(ei.value) and INTERN not in eng.error
    assert INTERN in caplog.text


def test_warehouse_fehler_ohne_pfad(client, monkeypatch, caplog):
    class Broken:
        path = Path(INTERN)

        def cursor(self):
            raise WarehouseError(f"Warehouse nicht lesbar: {INTERN}")

    monkeypatch.setattr(wh_api, "get_warehouse", lambda *a, **k: Broken())
    with caplog.at_level(logging.WARNING):
        r = client.get("/api/warehouse/accounts")
    _clean(r, 503)
    assert r.json()["detail"] == public_errors.WAREHOUSE_DOWN
    assert INTERN in caplog.text


def test_warehouse_gesperrt_ohne_pfad():
    exc = public_errors.warehouse_fail(WarehouseLocked(f"Das Warehouse ({INTERN}) ist geöffnet"))
    assert exc.status_code == 503 and INTERN not in exc.detail and exc.detail == public_errors.WAREHOUSE_LOCKED


def test_job_meldung_ohne_interna():
    assert INTERN not in wh_api._job_message(WarehouseError(INTERN), "x")
    assert wh_api._job_message(chesscom.ChesscomError("chess.com antwortet mit Status 500"), "x").endswith("500")
    assert wh_api._job_message(RuntimeError(INTERN), "Sync fehlgeschlagen") == "Sync fehlgeschlagen"


def test_engine_fehler_ohne_pfad(client, monkeypatch):
    def down():
        raise eng_mod.EngineUnavailable(f"Stockfish unter {INTERN} startet nicht: boom")

    monkeypatch.setattr(analysis_api, "engine_provider", down)
    r = client.post("/api/analysis/start")
    _clean(r, 503)
    assert r.json()["detail"] == public_errors.ENGINE_DOWN
    st = client.get("/api/analysis/status")
    assert INTERN not in st.text
