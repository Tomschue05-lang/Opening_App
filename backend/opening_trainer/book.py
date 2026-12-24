"""Buch: Stellungen, die noch „Theorie“ sind (Repertoire, Lichess-Eröffnungsliste, meistgespielte Züge)."""

from __future__ import annotations

import functools
import io
import threading
import urllib.request
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path

import chess
import chess.pgn

from .content import load_all

ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = ROOT / "data" / "openings"
TSV_FILES = [f"{c}.tsv" for c in "abcde"]
TSV_URL = "https://raw.githubusercontent.com/lichess-org/chess-openings/master/{}"


def epd_of(board: chess.Board) -> str:
    """Stellung ohne Zugzähler (erste vier FEN-Felder), damit Zugumstellungen gleich sind."""
    return " ".join(board.fen(en_passant="legal").split()[:4])


def epd_of_fen(fen: str) -> str:
    """Wie ``epd_of`` für eine FEN aus ``board.fen()``: die ersten vier Felder, ohne ein Brett aufzubauen."""
    return " ".join(fen.split()[:4])


def update_data(data_dir: Path = DATA_DIR) -> list[Path]:
    """Lädt a.tsv bis e.tsv von lichess-org/chess-openings (CC0) neu."""
    data_dir.mkdir(parents=True, exist_ok=True)
    out = []
    for name in TSV_FILES:
        with urllib.request.urlopen(TSV_URL.format(name), timeout=30) as r:  # noqa: S310 (feste https-URL)
            raw = r.read()
        if not raw.startswith(b"eco\tname\tpgn"):
            raise RuntimeError(f"{name}: unerwartetes Format")
        (data_dir / name).write_bytes(raw)
        out.append(data_dir / name)
    return out


@functools.cache
def _tsv_names(sig: tuple) -> dict[str, tuple[str, str]]:
    """epd -> (eco, name) aus den TSV-Dateien; je Dateistand (Pfad, mtime, Größe) nur einmal geparst, nur lesen."""
    names: dict[str, tuple[str, str]] = {}
    for path_s, _mtime, _size in sig:
        for line in Path(path_s).read_text(encoding="utf-8").splitlines()[1:]:
            parts = line.split("\t")
            if len(parts) < 3:
                continue
            eco, name, pgn = parts[0], parts[1], parts[2]
            game = chess.pgn.read_game(io.StringIO(pgn))
            if game is None:
                continue
            board = game.board()
            for mv in game.mainline_moves():
                board.push(mv)
            key = epd_of(board)
            if key not in names or len(name) > len(names[key][1]):
                names[key] = (eco, name)
    return names


class Book:
    def __init__(self, content_dir: Path, data_dir: Path = DATA_DIR, custom_dir: Path | None = None):
        self.content_dir = content_dir
        self.custom_dir = custom_dir  # eigene Linien (I6) zählen zum Repertoire
        self.data_dir = data_dir
        self._sig: tuple | None = None
        self._names: dict[str, tuple[str, str]] = {}  # epd -> (eco, name), spezifischster Name
        self._rep: set[str] = set()
        self._extra: set[str] = set()  # Stellungen aus stats.json
        self._frozen_lock = threading.Lock()  # += ist nicht atomar, Importer und Anfragen teilen sich ein Buch
        self._frozen = 0  # > 0: Dateien nicht bei jeder Abfrage neu prüfen (siehe frozen)

    # ───────── Laden

    def _files(self) -> list[Path]:
        files = [self.data_dir / n for n in TSV_FILES]
        for d in (self.content_dir, self.custom_dir):
            if d is not None and d.exists():
                for p in d.rglob("*"):
                    if p.suffix in (".pgn", ".toml") or p.name == "stats.json":
                        files.append(p)
        return sorted(f for f in files if f.exists())

    def _signature(self) -> tuple:
        return tuple((str(f), f.stat().st_mtime_ns, f.stat().st_size) for f in self._files())

    def _ensure(self) -> None:
        if self._frozen and self._sig is not None:
            return
        sig = self._signature()
        if sig != self._sig:
            self._load()
            self._sig = sig

    def _load(self) -> None:
        names = _tsv_names(
            tuple(
                (str(p), p.stat().st_mtime_ns, p.stat().st_size)
                for p in (self.data_dir / fn for fn in TSV_FILES)
                if p.exists()
            )
        )
        rep: set[str] = set()
        extra: set[str] = set()
        if self.content_dir.exists():
            for o in load_all(self.content_dir, [], self.custom_dir).values():
                for v in o.variations:
                    for m in v.moves:
                        rep.add(epd_of_fen(m.fen_before))
                    if v.moves:
                        b = chess.Board(v.moves[-1].fen_before)
                        b.push_uci(v.moves[-1].uci)
                        rep.add(epd_of(b))
                st = o.stats or {}
                root = st.get("root")
                if root is not None:
                    b = chess.Board()
                    ok = True
                    extra.add(epd_of(b))
                    try:
                        for san in root:
                            b.push_san(san)
                            extra.add(epd_of(b))
                    except ValueError:
                        ok = False
                    if ok:
                        for mv in st.get("moves", []):
                            c = b.copy()
                            try:
                                c.push_uci(mv["uci"])
                            except (ValueError, KeyError):
                                continue
                            extra.add(epd_of(c))
        self._names, self._rep, self._extra = names, rep, extra

    @contextmanager
    def frozen(self) -> Iterator[Book]:
        """Für viele Abfragen am Stück: Dateien nur einmal prüfen statt bei jeder Abfrage (spart rglob je Partie)."""
        self._ensure()
        with self._frozen_lock:
            self._frozen += 1
        try:
            yield self
        finally:
            with self._frozen_lock:
                self._frozen -= 1

    # ───────── Abfrage

    def lookup(self, epd: str) -> dict | None:
        """``{name, eco, in_repertoire}`` oder None, wenn die Stellung in keiner Quelle vorkommt."""
        self._ensure()
        return self._lookup(epd)

    def _lookup(self, epd: str) -> dict | None:
        epd = epd_of_fen(epd)
        in_rep = epd in self._rep
        named = self._names.get(epd)
        if named is None and not in_rep and epd not in self._extra:
            return None
        eco, name = named if named else ("", "")
        return {"name": name, "eco": eco, "in_repertoire": in_rep}

    def stats(self) -> dict:
        self._ensure()
        return {
            "named": len(self._names),
            "repertoire": len(self._rep),
            "stats": len(self._extra),
            "total": len(set(self._names) | self._rep | self._extra),
        }

    def line(self, moves: list[str]) -> dict:
        """Prüft eine Zugfolge (SAN ab Grundstellung). ValueError bei illegalem Zug."""
        self._ensure()
        board = chess.Board()
        plies = []
        theory_end = None
        name, eco = "", ""
        for i, san in enumerate(moves):
            try:
                board.push_san(san)
            except ValueError as e:
                raise ValueError(f"Illegaler Zug {i + 1}: {san}") from e
            hit = self._lookup(epd_of(board))
            if hit is None:
                name, eco = "", ""
                if theory_end is None:
                    theory_end = i
                plies.append({"in_book": False, "in_repertoire": False, "name": "", "eco": ""})
                continue
            if hit["name"]:
                name, eco = hit["name"], hit["eco"]
            plies.append({"in_book": True, "in_repertoire": hit["in_repertoire"], "name": name, "eco": eco})
        return {"plies": plies, "theory_end": theory_end}
