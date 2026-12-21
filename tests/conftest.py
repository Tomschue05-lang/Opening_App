"""Gemeinsame Test-Einstellungen: lokale Daten (Fortschritt, eigene Linien) nie im echten data/-Ordner."""

import sys

import pytest


@pytest.fixture(autouse=True)
def _isolated_data(tmp_path, monkeypatch):
    monkeypatch.setenv("OPENING_TRAINER_DATA", str(tmp_path / "daten"))
    monkeypatch.setenv("OPENING_TRAINER_OFFLINE", "1")  # kein Netz in Tests
    yield
    aapi = sys.modules.get("opening_trainer.warehouse.analysis_api")
    if aapi is not None:
        aapi.runner.shutdown()  # Analyse-Worker (L4) zuerst stoppen, sonst hält er die DuckDB-Verbindung
    db = sys.modules.get("opening_trainer.warehouse.db")
    if db is not None:
        db.close_all()  # DuckDB-Dateien der Tests schließen (Warehouse, L1)
    jobs = sys.modules.get("opening_trainer.jobs")
    if jobs is not None:
        jobs.close_all()  # Warteschlangen der Tests schließen (P3)


@pytest.fixture(autouse=True)
def _platform_client_clean():
    """Plattform-Client (P9): frischer Zustand je Test, ohne Token-Bucket (sonst warten Tests auf die Rate)."""
    from opening_trainer import platform_client

    platform_client.reset(throttle=False)
    yield
    platform_client.reset()
