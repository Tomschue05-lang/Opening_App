"""Speicher-Cache für Inhalte aus content/ und den eigenen Linien: Schlüssel ist die Signatur
(Pfad, mtime, Größe) aller Dateien beider Ordner."""

from __future__ import annotations

import json
import threading
from pathlib import Path
from typing import Any, Callable

from .content import Issue, load_all


def content_signature(content_dir: Path, *extra: Path | None) -> tuple:
    sig = []
    for d in (content_dir, *extra):
        if d is None or not d.exists():
            continue
        for p in sorted(d.rglob("*")):
            try:
                if p.is_file():
                    st = p.stat()
                    sig.append((str(p), st.st_mtime_ns, st.st_size))
            except OSError:
                continue
    return tuple(sig)


class ContentCache:
    """Hält geladene Openings und fertig serialisierte Antworten; wird bei geänderter Signatur geleert."""

    def __init__(self, content_dir: Path, custom_dir: Path | None = None):
        self.content_dir = content_dir
        self.custom_dir = custom_dir  # eigene Linien (I6), Teil der Signatur
        self._lock = threading.RLock()
        self._sig: tuple | None = None
        self._data: tuple[dict, list[Issue]] | None = None
        self._responses: dict[Any, bytes] = {}
        self.loads = 0  # Zähler für Tests

    def _fresh(self) -> None:
        sig = content_signature(self.content_dir, self.custom_dir)
        if sig != self._sig or self._data is None:
            issues: list[Issue] = []
            data = load_all(self.content_dir, issues, self.custom_dir)
            self._data = (data, issues)
            self._responses = {}
            self._sig = sig
            self.loads += 1

    def openings(self) -> tuple[dict, list[Issue]]:
        with self._lock:
            self._fresh()
            return self._data  # type: ignore[return-value]

    def json_bytes(self, key: Any, build: Callable[[dict, list[Issue]], Any]) -> bytes:
        """Serialisierte JSON-Antwort für `key`; `build(data, issues)` läuft nur bei Cache-Miss."""
        with self._lock:
            self._fresh()
            hit = self._responses.get(key)
            if hit is None:
                hit = json.dumps(build(*self._data), ensure_ascii=False, separators=(",", ":")).encode()  # type: ignore[misc]
                self._responses[key] = hit
            return hit
