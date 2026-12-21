"""Gemeinsame Test-Einstellungen: lokale Daten (Fortschritt, eigene Linien) nie im echten data/-Ordner."""

import sys

import pytest


@pytest.fixture(autouse=True)
def _isolated_data(tmp_path, monkeypatch):
    monkeypatch.setenv("OPENING_TRAINER_DATA", str(tmp_path / "daten"))
    monkeypatch.setenv("OPENING_TRAINER_OFFLINE", "1")  # kein Netz in Tests
    yield
    db = sys.modules.get("opening_trainer.warehouse.db")
    if db is not None:
        db.close_all()  # DuckDB-Dateien der Tests schließen (Warehouse, L1)
    jobs = sys.modules.get("opening_trainer.jobs")
    if jobs is not None:
        jobs.close_all()  # Warteschlangen der Tests schließen (P3)
