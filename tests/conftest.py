"""Gemeinsame Test-Einstellungen: lokale Daten (Fortschritt, eigene Linien) nie im echten data/-Ordner."""

import pytest


@pytest.fixture(autouse=True)
def _isolated_data(tmp_path, monkeypatch):
    monkeypatch.setenv("OPENING_TRAINER_DATA", str(tmp_path / "daten"))
    monkeypatch.setenv("OPENING_TRAINER_OFFLINE", "1")  # kein Netz in Tests
