"""``GET /api/about``: Version, Commit und Quellcode-Adresse für die Lizenzseite (P7).

Das Angebot des Quellcodes (GPLv3); enthält nur öffentliche Angaben.
"""

from __future__ import annotations

import os
import re
import subprocess
from functools import lru_cache
from importlib import metadata
from pathlib import Path

from fastapi import APIRouter

REPO_URL = "https://github.com/Tomschue05-lang/Opening_App"
COMMIT_ENV = "OPENING_TRAINER_COMMIT"
_HASH = re.compile(r"^[0-9a-f]{7,40}$")

router = APIRouter()


def _version() -> str | None:
    try:
        return metadata.version("opening-trainer")
    except metadata.PackageNotFoundError:
        return None


def _git_head() -> str | None:
    try:
        out = subprocess.run(  # noqa: S603 (feste Argumente)
            ["git", "rev-parse", "HEAD"],  # noqa: S607 (git aus dem PATH)
            cwd=Path(__file__).resolve().parent,
            capture_output=True,
            text=True,
            timeout=2,
            check=False,
        )
    except (OSError, subprocess.SubprocessError):
        return None
    return out.stdout.strip() if out.returncode == 0 else None


@lru_cache(maxsize=1)
def commit() -> str | None:
    """Umgebungsvariable (Docker-Build), sonst ``git rev-parse HEAD``, sonst ``None``. Nur Hex-Hashes."""
    value = (os.environ.get(COMMIT_ENV) or "").strip().lower() or _git_head()
    return value if value and _HASH.match(value) else None


@router.get("/api/about")
def about() -> dict:
    sha = commit()
    return {
        "version": _version(),
        "commit": sha,
        "repo_url": REPO_URL,
        "source_url": f"{REPO_URL}/tree/{sha}" if sha else REPO_URL,
    }
