"""Zuordnungs-Cache für „Meine Partien“ (I18): zugeordnete Partien je Nutzer und Monat, auf der Platte und im Speicher.

Je Monat liegt ``<cache>/<user>/classified/<JJJJ-MM>.json`` mit zwei Schlüsseln:

- ``parse_key``: Inhalt der Rohdatei des Monats (Hash über die Partien, gemerkt je mtime und Größe)
  und Code-Hash. Passt er, werden die gelesenen Partien wiederverwendet.
- ``class_key``: ``parse_key`` plus Inhalts-Signatur (content/, eigene Linien, Buchdaten). Passt auch er, wird nichts
  neu gerechnet.

Der Code-Hash läuft über den Quelltext von chesscom.py, book.py, opening_names.py (falls vorhanden) und dieser Datei:
Eine geänderte Zuordnung macht alle Einträge ungültig. Neu gerechnet werden nur Monate mit geänderten Schlüsseln;
bei vielen Partien parallel in mehreren Prozessen. Fertige Antworten (JSON und gzip) werden mit ETag gehalten.
"""

from __future__ import annotations

import contextlib
import gzip
import hashlib
import json
import os
import threading
from collections import OrderedDict
from collections.abc import Callable
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from typing import Any

from . import chesscom
from .book import Book
from .cache import content_signature

FORMAT = 1
CODE_FILES = ("chesscom.py", "book.py", "opening_names.py", "chesscom_cache.py")
POOL_MIN_GAMES = 1500  # darunter lohnt der Start weiterer Prozesse nicht
MAX_WORKERS = 2  # jeder hält alle Inhalte im Speicher; mehr legt Rechner mit 8 GB lahm
MAX_RESPONSES = 12
GZIP_LEVEL = 6

_PKG = Path(__file__).resolve().parent
_code_memo: tuple[tuple, str] | None = None


def _sha(*parts: Any) -> str:
    return hashlib.sha1(repr(parts).encode(), usedforsecurity=False).hexdigest()


def code_hash() -> str:
    """Hash über den Quelltext der Zuordnung; neu berechnet nur, wenn sich eine der Dateien ändert."""
    global _code_memo
    files = [_PKG / n for n in CODE_FILES]
    sig = tuple((f.name, f.stat().st_mtime_ns, f.stat().st_size) for f in files if f.exists())
    if _code_memo and _code_memo[0] == sig:
        return _code_memo[1]
    h = hashlib.sha1(f"format {FORMAT}\n".encode(), usedforsecurity=False)
    for f in files:
        if f.exists():
            h.update(f.name.encode() + b"\0" + f.read_bytes() + b"\0")
    _code_memo = (sig, h.hexdigest())
    return _code_memo[1]


def classified_path(user: str, month: str) -> Path:
    return chesscom.cache_dir(user) / "classified" / f"{chesscom.check_month(month)}.json"


def _raw_path(user: str, month: str) -> Path:
    return chesscom.cache_dir(user) / f"{chesscom.check_month(month)}.json"


_RAW_MEMO_MAX = 64
_raw_memo: OrderedDict[tuple, str] = OrderedDict()


def raw_fingerprint(raw: Path, st: os.stat_result) -> str:
    """Hash über die Partien der Rohdatei. sync schreibt den laufenden Monat jedes Mal neu (neues ``fetched_at``);
    gleiche Partien geben trotzdem denselben Hash, also keine Neuberechnung."""
    sig = (str(raw), st.st_mtime_ns, st.st_size)
    hit = _raw_memo.get(sig)
    if hit is not None:
        _raw_memo.move_to_end(sig)
    else:
        try:
            games = json.loads(raw.read_text(encoding="utf-8")).get("games")
        except (OSError, ValueError, AttributeError):
            games = None
        hit = _sha(json.dumps(games, sort_keys=True, ensure_ascii=False))
        _raw_memo[sig] = hit
        while len(_raw_memo) > _RAW_MEMO_MAX:
            _raw_memo.popitem(last=False)
    return hit


# ───────── Rechnen (auch in Arbeitsprozessen)


def _parse(raw_path: Path, user: str) -> list[dict]:
    try:
        raw = json.loads(raw_path.read_text(encoding="utf-8"))["games"]
    except (OSError, ValueError, KeyError):
        raw = []
    return chesscom.parse_games(raw, user)


def _classify_all(parsed: list[dict], book: Book, rep: list) -> list[dict]:
    with book.frozen():
        return [chesscom.classify(g, book, rep) for g in parsed]


def _be_nice() -> None:
    """Niedrige Priorität, damit Klicks in der App flott bleiben (os.nice gibt es unter Windows nicht)."""
    if hasattr(os, "nice"):
        os.nice(10)


_worker: dict = {}  # je Arbeitsprozess: Buch und Repertoire je Inhalts-Schlüssel


def _work(job: tuple) -> tuple[str, list[dict], list[dict]]:
    """Ein Monat in einem Arbeitsprozess: lesen (falls nötig) und zuordnen."""
    month, raw_path, user, parsed, content_dir, custom_dir, data_dir, ckey = job
    if _worker.get("key") != ckey:
        _worker.update(
            key=ckey,
            book=Book(content_dir, data_dir=data_dir, custom_dir=custom_dir),
            rep=chesscom.load_repertoire(content_dir, custom_dir),
        )
    if parsed is None:
        parsed = _parse(raw_path, user)
    return month, parsed, _classify_all(parsed, _worker["book"], _worker["rep"])


# ───────── Cache


class ClassifiedCache:
    def __init__(self, book: Book, content_dir: Path, custom_dir: Path | None = None, workers: int | None = None):
        self.book = book
        self.content_dir = content_dir
        self.custom_dir = custom_dir
        self.workers = workers if workers is not None else max(1, min(MAX_WORKERS, (os.cpu_count() or 2) - 1))
        self._lock = threading.Lock()
        self._user_locks: dict[str, threading.Lock] = {}
        self._mem: dict[tuple[str, str], tuple[str, list[dict]]] = {}  # (user, Monat) -> (class_key, Partien)
        self._rep: tuple[str, list] | None = None
        self._responses: OrderedDict[str, tuple[bytes, bytes]] = OrderedDict()
        self.computed = 0  # neu zugeordnete Monate (für Tests)
        self.parsed = 0  # neu gelesene Monate (für Tests)

    def _user_lock(self, user: str) -> threading.Lock:
        with self._lock:
            return self._user_locks.setdefault(user.lower(), threading.Lock())

    def content_key(self) -> str:
        return _sha(content_signature(self.content_dir, self.custom_dir, self.book.data_dir))

    def _repertoire(self, ckey: str) -> list:
        if self._rep is None or self._rep[0] != ckey:
            self._rep = (ckey, chesscom.load_repertoire(self.content_dir, self.custom_dir))
        return self._rep[1]

    def month_games(self, user: str, months: list[str]) -> tuple[dict[str, list[dict]], list[str], str]:
        """Zugeordnete Partien je Monat (alle Zeitkontrollen), fehlende Monate und ein Schlüssel über alles."""
        user = chesscom.check_user(user)
        with self._user_lock(user):
            code, ckey = code_hash(), self.content_key()
            out: dict[str, list[dict]] = {}
            missing: list[str] = []
            keys: list[tuple[str, str]] = []
            todo: list[tuple[str, Path, str, str, list[dict] | None]] = []
            for month in months:
                raw = _raw_path(user, month)
                try:
                    st = raw.stat()
                except OSError:
                    missing.append(month)
                    continue
                pkey = _sha(code, user.lower(), month, raw_fingerprint(raw, st))
                ckey_m = _sha(pkey, ckey)
                keys.append((month, ckey_m))
                hit = self._mem.get((user.lower(), month))
                if hit and hit[0] == ckey_m:
                    out[month] = hit[1]
                    continue
                parsed = None
                try:
                    data = json.loads(classified_path(user, month).read_text(encoding="utf-8"))
                    if data.get("format") == FORMAT and data.get("parse_key") == pkey:
                        if data.get("class_key") == ckey_m:
                            games = [{**p, **c} for p, c in zip(data["parsed"], data["cls"], strict=False)]
                            self._mem[(user.lower(), month)] = (ckey_m, games)
                            out[month] = games
                            continue
                        parsed = data["parsed"]
                except (OSError, ValueError, KeyError, TypeError):
                    pass
                todo.append((month, raw, pkey, ckey_m, parsed))
            if todo:
                for month, games in self._compute(user, todo, ckey).items():
                    out[month] = games
            return out, missing, _sha(keys, missing)

    def _compute(self, user: str, todo: list, ckey: str) -> dict[str, list[dict]]:
        results: dict[str, tuple[list[dict], list[dict]]] = {}
        sizes = sum(p.stat().st_size for _, p, *_ in todo) // 600  # grob: ~600 Byte je Partie im Rohformat
        if self.workers > 1 and len(todo) > 1 and sizes >= POOL_MIN_GAMES:
            jobs = [
                (m, raw, user, parsed, self.content_dir, self.custom_dir, self.book.data_dir, ckey)
                for m, raw, _, _, parsed in todo
            ]
            try:
                with ProcessPoolExecutor(min(self.workers, len(jobs)), initializer=_be_nice) as ex:
                    for month, parsed, cls in ex.map(_work, jobs):
                        results[month] = (parsed, cls)
            except Exception:  # noqa: BLE001 (Prozesse nicht verfügbar: dann hier im Prozess)
                results = {}
        rep = None
        for month, raw, _, _, parsed in todo:
            if month in results:
                continue
            if parsed is None:
                parsed = _parse(raw, user)
            rep = rep if rep is not None else self._repertoire(ckey)
            results[month] = (parsed, _classify_all(parsed, self.book, rep))
        out = {}
        for month, _raw, pkey, ckey_m, was_parsed in todo:
            parsed, cls = results[month]
            self.computed += 1
            self.parsed += was_parsed is None
            path = classified_path(user, month)
            try:
                path.parent.mkdir(parents=True, exist_ok=True)
                tmp = path.with_suffix(".tmp")
                blob = {"format": FORMAT, "parse_key": pkey, "class_key": ckey_m, "parsed": parsed, "cls": cls}
                tmp.write_text(json.dumps(blob, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
                tmp.replace(path)
            except OSError:
                pass  # ohne Platte bleibt der Speicher-Cache
            games = [{**p, **c} for p, c in zip(parsed, cls, strict=False)]
            self._mem[(user.lower(), month)] = (ckey_m, games)
            out[month] = games
        return out

    def games(self, user: str, months: list[str], time_classes: set[str]) -> tuple[list[dict], list[str], str]:
        """Wie ``chesscom.classified_games`` plus Schlüssel; neueste zuerst."""
        by_month, missing, key = self.month_games(user, months)
        games = [g for m in months for g in by_month.get(m, ()) if g["time_class"] in time_classes]
        games.sort(key=lambda g: g["end_time"], reverse=True)
        return games, missing, key

    def warm(self, user: str) -> None:
        """Alle gespeicherten Monate eines Nutzers vorrechnen (im Hintergrund nach sync und beim Start)."""
        with contextlib.suppress(Exception):  # Vorwärmen darf nie stören
            self.month_games(user, chesscom.cached_months(user))

    def response(self, etag: str, build: Callable[[], Any]) -> tuple[bytes, bytes]:
        """JSON und gzip einer Antwort; ``build`` läuft nur, wenn der ETag noch nicht im Speicher liegt."""
        with self._lock:
            hit = self._responses.get(etag)
            if hit:
                self._responses.move_to_end(etag)
                return hit
        raw = json.dumps(build(), ensure_ascii=False, separators=(",", ":")).encode()
        hit = (raw, gzip.compress(raw, GZIP_LEVEL))
        with self._lock:
            self._responses[etag] = hit
            while len(self._responses) > MAX_RESPONSES:
                self._responses.popitem(last=False)
        return hit


def known_users() -> list[str]:
    """Nutzer mit Monatsdateien im Zwischenspeicher (zum Vorwärmen beim Start)."""
    root = chesscom.cache_root()
    if not root.exists():
        return []
    out = []
    for d in root.iterdir():
        if (
            d.is_dir()
            and chesscom.USER_RE.fullmatch(d.name)
            and any(chesscom.MONTH_RE.fullmatch(p.stem) for p in d.glob("*.json"))
        ):
            out.append(d.name)
    return sorted(out)


_shared: dict[tuple, ClassifiedCache] = {}
_shared_lock = threading.Lock()


def shared_cache(book: Book, content_dir: Path, custom_dir: Path | None = None) -> ClassifiedCache:
    """Ein Cache je Buch und Inhaltsordner (App und Befehle teilen ihn im selben Prozess)."""
    key = (id(book), str(content_dir), str(custom_dir))
    with _shared_lock:
        c = _shared.get(key)
        if c is None or c.book is not book:
            c = _shared[key] = ClassifiedCache(book, content_dir, custom_dir)
        return c


def etag_of(*parts: Any) -> str:
    return '"' + _sha(*parts)[:32] + '"'
