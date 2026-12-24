"""Eigene Übungslinien aus „Meine Partien“ (I6): Lücken, an denen der Gegner das Repertoire verlässt.

Gespeichert wird lokal, nicht in ``content/``: ``<data>/eigene-linien/<opening-id>/<id>.pgn`` und daneben
``<id>.json`` mit Titel, Seite, Startzug und Quelle (Ordner ``data/`` per ``OPENING_TRAINER_DATA`` überschreibbar).
``content.load_all(..., custom_dir=...)`` hängt diese Linien als Gruppe „Aus deinen Partien“ an ihr Opening.

Die Antwort und die folgenden Halbzüge kommen der Reihe nach aus: Repertoire (gepflegte Variationen),
Lichess-Meisterdatenbank (nur mit Netz, kurzer Timeout, keine persönlichen Daten) und Stockfish.
"""

from __future__ import annotations

import contextlib
import hashlib
import json
import os
import re
import threading
from collections import Counter
from collections.abc import Callable, Iterable
from datetime import UTC, datetime
from pathlib import Path
from typing import TYPE_CHECKING

import chess
import chess.pgn
import httpx

from . import platform_client as pc
from . import progress_store
from .book import epd_of, epd_of_fen
from .content import ContentError, Group, Issue, Opening, Summary, Variation, parse_variation_pgn

if TYPE_CHECKING:
    from .accuracy import UciEngine

DIR_NAME = "eigene-linien"
GROUP_ID = "aus-partien"
GROUP_NAME = "Aus deinen Partien"
GROUP_DESC = "Antworten auf Züge, die deine Gegner wirklich spielen."
ID_RE = re.compile(r"^p-[0-9a-f]{10}$")
OID_RE = re.compile(r"^[a-z0-9][a-z0-9_-]{0,63}$")
MAX_PREFIX = 40  # Halbzüge bis zur Abweichung
ANSWER_PLIES = 5  # Antwort + 4 weitere Halbzüge, endet mit einem eigenen Zug
MIN_PLIES, MAX_PLIES = 5, 6  # Antwortlinie 4–6 Halbzüge; endet mit eigenem Zug, also praktisch 5
ENGINE_DEPTH = 16
MASTERS_URL = "https://explorer.lichess.ovh/masters"
EXPLORER_TIMEOUT = 4.0
EXPLORER_MIN_GAMES = 10

_write_lock = threading.Lock()


class LineError(ValueError):
    """Ungültige Anfrage (HTTP 400)."""


class NoAnswer(RuntimeError):
    """Keine Quelle lieferte eine Antwort (HTTP 503)."""


def lines_dir() -> Path:
    return progress_store.data_dir() / DIR_NAME


def line_id(prefix_uci: Iterable[str]) -> str:
    """Gleiche Lücke = gleiche ID: eine zweite Anfrage erzeugt keine doppelte Linie."""
    return "p-" + hashlib.sha1(" ".join(prefix_uci).encode(), usedforsecurity=False).hexdigest()[:10]


def line_path(root: Path, oid: str, lid: str, suffix: str = ".pgn") -> Path:
    """Pfad einer Linie; LineError bei ungültigen IDs (kein Ausbruch aus dem Ordner)."""
    if not OID_RE.fullmatch(oid or "") or not ID_RE.fullmatch(lid or ""):
        raise LineError("Ungültige ID")
    p = (root / oid / f"{lid}{suffix}").resolve()
    if not p.is_relative_to(root.resolve()):
        raise LineError("Ungültige ID")
    return p


# ───────── Laden (von content.load_all aufgerufen)


def _read_meta(path: Path) -> dict:
    try:
        meta = json.loads(path.read_text(encoding="utf-8"))
        return meta if isinstance(meta, dict) else {}
    except (OSError, ValueError):
        return {}


def attach(openings: dict[str, Opening], root: Path, issues: list[Issue]) -> None:
    """Hängt die eigenen Linien an ihre Openings; Probleme sind Warnungen mit Dateipfad."""
    if not root.is_dir():
        return
    for folder in sorted(p for p in root.iterdir() if p.is_dir()):
        o = openings.get(folder.name)
        if o is None:
            issues.append(Issue("warning", str(folder), "Opening gibt es nicht (mehr), Linien werden ignoriert"))
            continue
        lines: list[tuple[str, Variation]] = []
        for pgn in sorted(folder.glob("*.pgn")):
            if not ID_RE.fullmatch(pgn.stem):
                issues.append(Issue("warning", str(pgn), "unerwarteter Dateiname, wird ignoriert"))
                continue
            meta = _read_meta(pgn.with_suffix(".json"))
            local: list[Issue] = []
            try:
                moves = parse_variation_pgn(pgn.read_text(encoding="utf-8"), str(pgn), local)
            except (OSError, ContentError, ValueError) as e:
                issues.append(Issue("warning", str(pgn), f"nicht lesbar: {e}"))
                continue
            issues += [Issue("warning", str(pgn), i.message) for i in local]
            if not moves or any(i.level == "error" for i in local):
                continue
            raw_side, raw_start = meta.get("side"), meta.get("start")
            side = str(raw_side) if raw_side in ("w", "b") else o.side
            start = raw_start if isinstance(raw_start, int) else 0
            v = Variation(
                id=pgn.stem,
                opening=o.id,
                title=str(meta.get("title") or pgn.stem)[:80],
                group=GROUP_ID,
                side=side,
                intro=str(meta.get("intro") or "")[:200],
                start=max(0, min(start, len(moves) - 1)),
                moves=moves,
                summary=Summary(why=str(meta.get("why") or "")[:200]),
                custom=True,
            )
            lines.append((str(meta.get("created") or ""), v))
        if not lines:
            continue
        if not o.groups and o.variations:  # bisher ohne Gruppen: die gepflegten Linien behalten ihren Abschnitt
            o.groups.append(Group("", "Variationen"))
        if GROUP_ID not in {g.id for g in o.groups}:
            o.groups.append(Group(GROUP_ID, GROUP_NAME, GROUP_DESC))
        o.variations += [v for _, v in sorted(lines, key=lambda x: x[0])]


# ───────── Quellen für die Antwort


class RepertoireSource:
    """Häufigster Zug der gepflegten Variationen in genau dieser Stellung (auch über Zugumstellung).

    Züge aus dem Opening der Linie (``prefer``) gehen vor Zügen aus anderen Openings."""

    name = "repertoire"

    def __init__(self, openings: dict[str, Opening]):
        self.moves: dict[str, dict[str, Counter]] = {}  # epd -> opening -> Züge
        self.prefer = ""
        for o in openings.values():
            for v in o.variations:
                if v.custom:
                    continue
                for m in v.moves:
                    by = self.moves.setdefault(epd_of_fen(m.fen_before), {})
                    by.setdefault(o.id, Counter())[m.uci] += 1

    def __call__(self, board: chess.Board) -> chess.Move | None:
        by = self.moves.get(epd_of(board), {})
        everything = sum(by.values(), Counter())
        for counter in (by.get(self.prefer, Counter()), everything):
            for uci, _ in counter.most_common():
                mv = chess.Move.from_uci(uci)
                if mv in board.legal_moves:
                    return mv
        return None


class ExplorerSource:
    """Meistgespielter Zug der Lichess-Meisterdatenbank; nach dem ersten Netzfehler für diese Anfrage aus."""

    name = "lichess"

    def __init__(self, timeout: float = EXPLORER_TIMEOUT, fetch: Callable[[str], dict] | None = None):
        self.timeout = timeout
        self.fetch = fetch or self._fetch
        self.off = False

    def _fetch(self, fen: str) -> dict:
        # Eine Anfrage ohne Wiederholung: Die Zugwahl darf nicht warten, bei Fehler fällt die Quelle aus.
        def client() -> httpx.Client:
            c = pc.new_client(pc.EXPLORER, accept="application/json")
            c.timeout = httpx.Timeout(self.timeout)
            return c

        r = pc.get(MASTERS_URL, params={"fen": fen, "moves": 8, "topGames": 0}, client_factory=client, max_attempts=1)
        r.raise_for_status()
        return r.json()

    def __call__(self, board: chess.Board) -> chess.Move | None:
        if self.off or os.environ.get(pc.OFFLINE_ENV):
            return None
        try:
            data = self.fetch(board.fen())
        except Exception:  # noqa: BLE001 (kein Netz, Timeout, Sperre: weiter mit der nächsten Quelle)
            self.off = True
            return None
        best, games = None, 0
        for m in data.get("moves", []) if isinstance(data, dict) else []:
            n = sum(int(m.get(k, 0) or 0) for k in ("white", "draws", "black"))
            try:
                mv = chess.Move.from_uci(m.get("uci", ""))
            except ValueError:
                continue
            if n > games and mv in board.legal_moves:
                best, games = mv, n
        return best if games >= EXPLORER_MIN_GAMES else None


class EngineSource:
    """Bester Zug von Stockfish (derselbe WASM-UCI-Client wie bei der Genauigkeit), Tiefe ~16."""

    name = "stockfish"

    def __init__(self, depth: int = ENGINE_DEPTH):
        self.depth = depth
        self.engine: UciEngine | None = None
        self.off = False

    def __call__(self, board: chess.Board) -> chess.Move | None:
        from . import accuracy

        if self.off:
            return None
        try:
            if self.engine is None:
                node, js = accuracy.find_engine()
                self.engine = accuracy.UciEngine(node, js)
            uci = self.engine.best_move(board.fen(), self.depth)
        except accuracy.EngineError:
            self.off = True
            return None
        mv = chess.Move.from_uci(uci) if uci else None
        return mv if mv is not None and mv in board.legal_moves else None

    def close(self) -> None:
        if self.engine is not None:
            self.engine.close()
            self.engine = None


def default_sources(openings: dict[str, Opening]) -> list:
    return [RepertoireSource(openings), ExplorerSource(), EngineSource()]


# ───────── Erzeugen und Speichern


PIECE_DE = str.maketrans({"Q": "D", "R": "T", "B": "L", "N": "S"})


def san_de(san: str) -> str:
    """SAN in deutscher Notation (Sf3, Dxd5, e8=D, 0-0)."""
    return san.replace("O", "0").translate(PIECE_DE)


def move_label(ply: int, san: str) -> str:
    """ply 0-basiert: „4...Sc6“ bzw. „5.Lc4“."""
    n = ply // 2 + 1
    return f"{n}.{san_de(san)}" if ply % 2 == 0 else f"{n}...{san_de(san)}"


def parse_prefix(moves: list[str]) -> tuple[chess.Board, list[chess.Move]]:
    if not 1 <= len(moves) <= MAX_PREFIX:
        raise LineError(f"Zugfolge mit 1 bis {MAX_PREFIX} Halbzügen erwartet")
    board = chess.Board()
    out = []
    for i, san in enumerate(moves):
        try:
            mv = board.parse_san(san)
        except ValueError:
            try:
                mv = chess.Move.from_uci(san)
                if mv not in board.legal_moves:
                    raise ValueError
            except ValueError:
                raise LineError(f"Zug {i + 1} ({san!r}) ist nicht legal") from None
        board.push(mv)
        out.append(mv)
    return board, out


def continue_line(board: chess.Board, sources: list, plies: int = ANSWER_PLIES) -> tuple[list[chess.Move], str]:
    """Antwort und Folgezüge; Rückgabe: Züge und Quelle der Antwort. NoAnswer, wenn es keine Antwort gibt.

    Die Länge liegt bei 4 bis 6 Halbzügen (`plies` wird auf 5–6 begrenzt; die Quellen füllen der Reihe nach auf,
    bis hin zu Stockfish). Weil die Linie mit einem eigenen Zug enden soll, ergeben sich 5 Halbzüge.
    Kürzer wird sie nur, wenn die Partie vorher endet (Matt/Remis) oder keine Quelle einen Zug kennt."""
    plies = max(MIN_PLIES, min(MAX_PLIES, plies))
    b = board.copy()
    out: list[chess.Move] = []
    first = ""
    for i in range(plies):
        if b.is_game_over():
            break
        mv, src = None, ""
        for s in sources:
            mv = s(b)
            if mv is not None:
                src = getattr(s, "name", "")
                break
        if mv is None:
            break
        if i == 0:
            first = src
        out.append(mv)
        b.push(mv)
    if not out:
        raise NoAnswer("Für diese Stellung wurde keine Antwort gefunden (kein Buch, kein Netz, keine Engine).")
    # Mit einem eigenen Zug enden, damit die Linie nicht auf einem Gegnerzug stehen bleibt
    if len(out) % 2 == 0:
        out.pop()
    return out, first


SOURCE_WHY = {
    "repertoire": "Antwort aus deinem Repertoire.",
    "lichess": "Häufigste Antwort in Meisterpartien.",
    "stockfish": "Beste Antwort laut Stockfish.",
}


def build_pgn(prefix: list[chess.Move], answer: list[chess.Move]) -> str:
    game = chess.pgn.Game()
    game.headers.clear()
    game.headers["Event"] = GROUP_NAME
    node: chess.pgn.GameNode = game
    for mv in prefix:
        node = node.add_main_variation(mv)
    for i, mv in enumerate(answer):
        node = node.add_main_variation(mv)
        if i == 0:
            node.set_arrows([chess.pgn.Arrow(mv.from_square, mv.to_square, color="green")])
    return str(game).strip() + "\n"


def create_line(
    root: Path,
    opening: Opening,
    moves: list[str],
    sources: list,
    variation: str | None = None,
    count: int = 0,
) -> dict:
    """Erzeugt und speichert eine Linie. Rückgabe: {id, opening, created, source, title, moves}."""
    board, prefix = parse_prefix(moves)
    side = opening.side
    if variation:
        v = next((x for x in opening.variations if x.id == variation and not x.custom), None)
        if v is not None:
            side = v.side
    learner = chess.WHITE if side == "w" else chess.BLACK
    if board.turn != learner:
        raise LineError("Die Zugfolge muss mit dem Zug des Gegners enden")
    lid = line_id(m.uci() for m in prefix)
    pgn_path = line_path(root, opening.id, lid)
    meta_path = pgn_path.with_suffix(".json")
    b = chess.Board()
    for mv in prefix[:-1]:
        b.push(mv)
    opp_san = b.san(prefix[-1])
    label = move_label(len(prefix) - 1, opp_san)
    if pgn_path.exists():
        meta = _read_meta(meta_path)
        return {
            "id": lid,
            "opening": opening.id,
            "created": False,
            "source": meta.get("source", ""),
            "title": meta.get("title", ""),
            "moves": len(prefix),
        }
    for s in sources:
        if hasattr(s, "prefer"):
            s.prefer = opening.id
    answer, source = continue_line(board, sources)
    pgn = build_pgn(prefix, answer)
    meta = {
        "title": f"Gegen {label}",
        "intro": f"Deine Gegner spielten hier {count}× {label}."
        if count >= 2
        else f"Dein Gegner spielte hier {label}.",
        "why": SOURCE_WHY.get(source, ""),
        "side": side,
        "start": len(prefix) - 1,  # der Gegnerzug wird vom Trainer gespielt, dann ist man dran
        "source": source,
        "from_variation": variation or "",
        "count": count,
        "created": datetime.now(UTC).isoformat(timespec="seconds"),
    }
    with _write_lock:
        pgn_path.parent.mkdir(parents=True, exist_ok=True)
        for path, text in ((meta_path, json.dumps(meta, ensure_ascii=False, indent=1)), (pgn_path, pgn)):
            tmp = path.with_name(path.name + ".tmp")
            tmp.write_text(text, encoding="utf-8")
            os.replace(tmp, path)
    return {
        "id": lid,
        "opening": opening.id,
        "created": True,
        "source": source,
        "title": meta["title"],
        "moves": len(prefix) + len(answer),
    }


def delete_line(root: Path, oid: str, lid: str) -> bool:
    pgn_path = line_path(root, oid, lid)
    if not pgn_path.exists():
        return False
    with _write_lock:
        pgn_path.unlink(missing_ok=True)
        pgn_path.with_suffix(".json").unlink(missing_ok=True)
        with contextlib.suppress(OSError):
            pgn_path.parent.rmdir()  # leeren Opening-Ordner aufräumen
    return True
