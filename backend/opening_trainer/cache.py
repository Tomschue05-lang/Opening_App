"""Speicher-Cache für Inhalte aus content/ und den eigenen Linien: Schlüssel ist die Signatur
(Pfad, mtime, Größe) aller Dateien beider Ordner."""

from __future__ import annotations

import json
import os
import threading
from collections import OrderedDict
from collections.abc import Callable, Iterator
from pathlib import Path
from typing import Any

from .content import Issue, load_all


def _files(folder: str | Path) -> Iterator[os.DirEntry]:
    """Alle Dateien unter ``folder``. ``scandir`` statt ``rglob``: Das läuft bei jedem API-Aufruf über rund 700 Dateien
    und dauert so knapp 3 statt 11 ms."""
    try:
        with os.scandir(folder) as entries:
            for e in entries:
                if e.is_dir(follow_symlinks=False):
                    yield from _files(e.path)
                elif e.is_file():
                    yield e
    except OSError:  # Ordner fehlt oder verschwindet gerade
        return


def content_signature(content_dir: Path, *extra: Path | None) -> tuple:
    sig = []
    for d in (content_dir, *extra):
        if d is None:
            continue
        for e in _files(d):
            try:
                st = e.stat()
            except OSError:
                continue
            sig.append((e.path, st.st_mtime_ns, st.st_size))
    return tuple(sorted(sig))


MAX_RESPONSES = 256  # O3: höchstens so viele fertige Antworten im Speicher (LRU)
MAX_RESPONSE_BYTES = 32 * 1024 * 1024  # und höchstens so viele Bytes insgesamt


class ContentCache:
    """Hält geladene Openings und fertig serialisierte Antworten; wird bei geänderter Signatur geleert."""

    def __init__(self, content_dir: Path, custom_dir: Path | None = None):
        self.content_dir = content_dir
        self.custom_dir = custom_dir  # eigene Linien (I6), Teil der Signatur
        self._lock = threading.RLock()
        self._sig: tuple | None = None
        self._data: tuple[dict, list[Issue]] | None = None
        self._responses: OrderedDict[Any, bytes] = OrderedDict()
        self._response_bytes = 0
        self.loads = 0  # Zähler für Tests

    def _fresh(self) -> None:
        sig = content_signature(self.content_dir, self.custom_dir)
        if sig != self._sig or self._data is None:
            issues: list[Issue] = []
            data = load_all(self.content_dir, issues, self.custom_dir)
            self._data = (data, issues)
            self._responses = OrderedDict()
            self._response_bytes = 0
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
                self._response_bytes += len(hit)
                while len(self._responses) > 1 and (
                    len(self._responses) > MAX_RESPONSES or self._response_bytes > MAX_RESPONSE_BYTES
                ):
                    _, old = self._responses.popitem(last=False)
                    self._response_bytes -= len(old)
            else:
                self._responses.move_to_end(key)
            return hit
