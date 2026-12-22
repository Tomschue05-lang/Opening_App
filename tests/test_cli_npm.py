"""Entscheidung, wann beim Start `npm ci` läuft (S10); npm selbst wird nie ausgeführt."""

import os
import subprocess
from pathlib import Path

import pytest
from opening_trainer import cli


def _setze_mtime(pfad: Path, t: float) -> None:
    os.utime(pfad, (t, t))


def test_ohne_node_modules(tmp_path: Path) -> None:
    (tmp_path / "package-lock.json").write_text("{}")
    assert cli.needs_npm_ci(tmp_path)


def test_ohne_markierung(tmp_path: Path) -> None:
    (tmp_path / "node_modules").mkdir()
    (tmp_path / "package-lock.json").write_text("{}")
    assert cli.needs_npm_ci(tmp_path)


def test_lock_neuer_als_markierung(tmp_path: Path) -> None:
    (tmp_path / "node_modules").mkdir()
    marker = tmp_path / "node_modules" / ".package-lock.json"
    lock = tmp_path / "package-lock.json"
    marker.write_text("{}")
    lock.write_text("{}")
    _setze_mtime(marker, 1000)
    _setze_mtime(lock, 2000)
    assert cli.needs_npm_ci(tmp_path)


def test_aktuell_kein_npm(tmp_path: Path) -> None:
    (tmp_path / "node_modules").mkdir()
    marker = tmp_path / "node_modules" / ".package-lock.json"
    lock = tmp_path / "package-lock.json"
    marker.write_text("{}")
    lock.write_text("{}")
    _setze_mtime(lock, 1000)
    _setze_mtime(marker, 2000)
    assert not cli.needs_npm_ci(tmp_path)


@pytest.mark.parametrize("aktuell", [True, False])
def test_ensure_frontend_aufrufe(tmp_path: Path, monkeypatch: pytest.MonkeyPatch, aktuell: bool) -> None:
    fe = tmp_path / "frontend"
    (fe / "node_modules").mkdir(parents=True)
    marker = fe / "node_modules" / ".package-lock.json"
    lock = fe / "package-lock.json"
    marker.write_text("{}")
    lock.write_text("{}")
    _setze_mtime(lock, 1000 if aktuell else 3000)
    _setze_mtime(marker, 2000)
    aufrufe: list[list[str]] = []
    monkeypatch.setattr(cli, "ROOT", tmp_path)
    monkeypatch.setattr(cli, "FRONTEND_DIST", tmp_path / "dist")
    monkeypatch.setattr(cli.shutil, "which", lambda _n: "npm")
    monkeypatch.setattr(subprocess, "run", lambda cmd, **_k: aufrufe.append(cmd))
    assert cli.ensure_frontend()
    assert (["npm", "ci"] in aufrufe) is (not aktuell)
    assert ["npm", "run", "build"] in aufrufe
    assert ["npm", "install"] not in aufrufe
