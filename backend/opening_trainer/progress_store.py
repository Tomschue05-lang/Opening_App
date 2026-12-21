"""Spiegel des Lernfortschritts (I10): ``GET``/``PUT /api/progress``.

Der Browser hält den Fortschritt im localStorage und spiegelt ihn hierher, damit er
nach dem Löschen der Browserdaten wiederhergestellt werden kann. Gespeichert wird
das JSON-Objekt unverändert in ``data/progress.json`` (Ordner per ``OPENING_TRAINER_DATA``
überschreibbar), atomar geschrieben.
"""

from __future__ import annotations

import json
import os
import shutil
import tempfile
from datetime import datetime, timezone
from pathlib import Path

from fastapi import APIRouter, HTTPException, Request

DATA_ENV = "OPENING_TRAINER_DATA"
MAX_BYTES = 5 * 1024 * 1024
DEFAULT_DIR = Path(__file__).resolve().parents[2] / "data"


def data_dir() -> Path:
    env = os.environ.get(DATA_ENV)
    return Path(env) if env else DEFAULT_DIR


def progress_path() -> Path:
    return data_dir() / "progress.json"


def read_progress() -> dict:
    """Gespeicherter Stand: ``{"exists": False}`` oder ``{"exists": True, "savedAt", "store"}``."""
    path = progress_path()
    try:
        raw = path.read_text(encoding="utf-8")
        store = json.loads(raw)
        if not isinstance(store, dict):
            raise ValueError
        saved = datetime.fromtimestamp(path.stat().st_mtime, timezone.utc).isoformat()
    except (OSError, ValueError):
        return {"exists": False}
    return {"exists": True, "savedAt": saved, "store": store}


def write_progress(raw: bytes) -> int:
    """Prüft und schreibt den Rohinhalt atomar; gibt die Größe zurück."""
    if len(raw) > MAX_BYTES:
        raise HTTPException(413, "Fortschritt zu groß (über 5 MB)")
    try:
        store = json.loads(raw)
    except (ValueError, UnicodeDecodeError):
        raise HTTPException(400, "Kein gültiges JSON") from None
    if not isinstance(store, dict):
        raise HTTPException(400, "Erwartet ein JSON-Objekt")
    if store.get("v") != 2:
        raise HTTPException(422, "Erwartet einen Fortschritt mit v == 2")
    path = progress_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():
        shutil.copy2(path, path.with_name(path.name + ".bak"))  # Vorgänger sichern
    # eindeutiger tmp-Name pro Schreibvorgang, im selben Ordner, damit os.replace atomar bleibt
    fd, tmp_name = tempfile.mkstemp(dir=path.parent, prefix=path.name + ".", suffix=".tmp")
    try:
        with os.fdopen(fd, "wb") as f:
            f.write(raw)
        os.replace(tmp_name, path)
    except BaseException:
        Path(tmp_name).unlink(missing_ok=True)
        raise
    return len(raw)


router = APIRouter()


@router.get("/api/progress")
def get_progress() -> dict:
    return read_progress()


@router.put("/api/progress")
async def put_progress(request: Request) -> dict:
    declared = request.headers.get("content-length")
    if declared and declared.isdigit() and int(declared) > MAX_BYTES:
        raise HTTPException(413, "Fortschritt zu groß (über 5 MB)")
    body = b""
    async for chunk in request.stream():
        body += chunk
        if len(body) > MAX_BYTES:
            raise HTTPException(413, "Fortschritt zu groß (über 5 MB)")
    return {"ok": True, "bytes": write_progress(body)}
