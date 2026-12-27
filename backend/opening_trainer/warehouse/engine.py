"""Engine für den Analyse-Worker (L4), nach der Empfehlung aus P12 (``docs/spikes/p12-engine.md``).

- **Nativ zuerst:** Stockfish aus ``OPENING_TRAINER_STOCKFISH`` (Pfad) oder ``stockfish`` im ``PATH``, getrieben
  über python-chess (``SimpleEngine``: MultiPV, Matt-Werte, ``ucinewgame`` vor jeder Stellung fertig).
- **Fallback:** dieselbe WASM-Datei wie im Browser (``stockfish-19-lite-single``) über Node, gefunden wie in
  ``accuracy.find_engine``. Langsamer und anderes Netz, deshalb eigene Version (nie mit nativen Werten mischen).
- **Reproduzierbar:** je Prozess ``Threads = 1``, ``Hash = 32`` MB, ``ucinewgame`` vor jeder Stellung, keine
  Zeitgrenze (sonst ist „nur ein Zug hält“ nicht erkennbar), aber höchstens
  ``MAX_NODES`` Knoten. Parallelität über mehrere Prozesse (Kerne − 2).
- **Version** für ``fact_eval.engine_version``: ``sf<Version>-native-d<Tiefe>-mpv<MultiPV>-f1`` bzw.
  ``sf<Version>lite-d<Tiefe>-mpv<MultiPV>-f1`` (WASM). ``f1`` = Stand dieses Moduls; ändert sich etwas am Aufruf,
  hochzählen.
"""

from __future__ import annotations

import contextlib
import logging
import os
import re
import shutil
from dataclasses import dataclass
from pathlib import Path
from typing import Literal, Protocol

import chess
import chess.engine

from .. import accuracy

log = logging.getLogger(__name__)

STOCKFISH_ENV = "OPENING_TRAINER_STOCKFISH"
HASH_MB = 32
# Obergrenze je Stellung: Manche (z. B. Matt in 1 mit MultiPV 3) erreichen Tiefe 20 sonst nie und hielten den
# ganzen Lauf auf. Knoten statt Zeit, damit das Ergebnis reproduzierbar bleibt; rund 15 s auf einem i7-8550U.
MAX_NODES = 6_000_000
FORMULA = "f1"
MATE_CP = 10000  # wie accuracy.cp_from_score

Kind = Literal["native", "wasm"]


class EngineUnavailable(RuntimeError):
    """Weder natives Stockfish noch Node mit der WASM-Datei gefunden."""


@dataclass(frozen=True)
class Line:
    """Eine MultiPV-Linie, Bewertung aus Sicht von Weiß."""

    multipv: int
    cp: int | None
    mate: int | None
    pv: tuple[str, ...]  # UCI
    depth: int
    nodes: int | None = None

    @property
    def best_move(self) -> str | None:
        return self.pv[0] if self.pv else None

    def white_cp(self) -> float:
        """Centipawns aus Sicht von Weiß, Matt = ±10000 (für die Gewinnchance). Schon matt (``mate = 0``): ``cp``."""
        if self.mate == 0:
            return float(self.cp or 0)
        return accuracy.cp_from_score(cp=self.cp, mate=self.mate)


class Engine(Protocol):
    def analyse(self, fen: str, depth: int, multipv: int) -> list[Line]: ...

    def close(self) -> None: ...


@dataclass(frozen=True)
class EngineSpec:
    """Welche Engine der Worker startet; ``base`` = 'sf19' bzw. 'sf19lite'."""

    kind: Kind
    command: tuple[str, ...]
    cwd: str | None
    base: str
    name: str  # Anzeige, z. B. 'Stockfish 19 (nativ)'

    def version(self, depth: int, multipv: int) -> str:
        tag = "native" if self.kind == "native" else None
        parts = [self.base, tag] if tag else [self.base]
        return "-".join([*parts, f"d{depth}", f"mpv{multipv}", FORMULA])

    def start(self) -> Engine:
        return UciEngine(self)


def terminal_lines(board: chess.Board) -> list[Line] | None:
    """Stellung ohne legalen Zug: Matt (``mate = 0``, ``cp`` ±10000 zeigt, wer gewonnen hat) oder Remis (``cp = 0``)."""
    if any(board.legal_moves):
        return None
    if board.is_checkmate():
        return [Line(1, MATE_CP if board.turn == chess.BLACK else -MATE_CP, 0, (), 0)]
    return [Line(1, 0, None, (), 0)]


class UciEngine:
    """Ein Engine-Prozess über python-chess."""

    def __init__(self, spec: EngineSpec):
        self.spec = spec
        try:
            if spec.cwd:
                self.engine = chess.engine.SimpleEngine.popen_uci(list(spec.command), cwd=spec.cwd)
            else:
                self.engine = chess.engine.SimpleEngine.popen_uci(list(spec.command))
        except (OSError, chess.engine.EngineError) as e:
            raise EngineUnavailable(f"Engine startet nicht ({spec.name}): {e}") from e
        opts: dict[str, int] = {"Hash": HASH_MB}
        if "Threads" in self.engine.options:
            opts["Threads"] = 1
        self.engine.configure(opts)

    def analyse(self, fen: str, depth: int, multipv: int) -> list[Line]:
        board = chess.Board(fen)
        term = terminal_lines(board)
        if term is not None:
            return term
        # game=object(): neues Spiel je Stellung -> ucinewgame (Hash leer, Ergebnis unabhängig von der Reihenfolge)
        limit = chess.engine.Limit(depth=depth, nodes=MAX_NODES)
        infos = self.engine.analyse(board, limit, multipv=multipv, game=object())
        out = []
        for i, info in enumerate(infos, start=1):
            score = info.get("score")
            if score is None:
                continue
            w = score.white()
            pv = tuple(m.uci() for m in info.get("pv", ()))
            out.append(
                Line(
                    int(info.get("multipv", i)),
                    w.score(),
                    w.mate(),
                    pv,
                    int(info.get("depth", depth)),
                    info.get("nodes"),
                )
            )
        out.sort(key=lambda line: line.multipv)
        return out

    def close(self) -> None:
        try:
            self.engine.quit()
        except Exception:  # noqa: BLE001 (Prozess schon weg)
            with contextlib.suppress(Exception):
                self.engine.close()


_VERSION_RE = re.compile(r"Stockfish\s+(\d+(?:\.\d+)?)", re.IGNORECASE)


def _native_base(path: str) -> str:
    """'sf19' aus der ``id name`` des Binarys; unbekannt -> 'sfx'. Startet die Engine einmal kurz."""
    try:
        eng = chess.engine.SimpleEngine.popen_uci([path])
    except (OSError, chess.engine.EngineError) as e:
        raise EngineUnavailable(f"Stockfish unter {path} startet nicht: {e}") from e
    try:
        name = eng.id.get("name", "")
    finally:
        eng.quit()
    m = _VERSION_RE.search(name)
    return f"sf{m.group(1)}" if m else "sfx"


def find_native() -> str | None:
    env = os.environ.get(STOCKFISH_ENV)
    if env:
        p = Path(env).expanduser()
        if not (p.is_file() and os.access(p, os.X_OK)):
            raise EngineUnavailable(f"{STOCKFISH_ENV}={env} ist keine ausführbare Datei")
        return str(p)
    return shutil.which("stockfish")


_spec_cache: dict[tuple[str | None, str | None], EngineSpec] = {}


def detect() -> EngineSpec:
    """Engine wählen: nativ (Umgebungsvariable oder PATH), sonst WASM über Node."""
    native = find_native()
    key = (native, os.environ.get("PATH"))
    if key in _spec_cache:
        return _spec_cache[key]
    if native:
        base = _native_base(native)
        spec = EngineSpec("native", (native,), None, base, f"Stockfish {base[2:]} (nativ)")
    else:
        try:
            node, js = accuracy.find_engine()
        except accuracy.EngineError as e:
            raise EngineUnavailable(f"Kein natives Stockfish ({STOCKFISH_ENV} oder PATH) und kein Fallback: {e}") from e
        spec = EngineSpec("wasm", (node, str(js)), str(js.parent), "sf19lite", "Stockfish 19 lite (WASM über Node)")
    log.info("Analyse-Engine: %s (%s)", spec.name, " ".join(spec.command))
    _spec_cache[key] = spec
    return spec


def default_processes() -> int:
    """Kerne − 2, mindestens 1, höchstens 3: Der Lauf dauert Tage, daneben muss ein Laptop benutzbar bleiben.
    Mehr geht mit ``trainer analyse run --jobs``."""
    return max(1, min(3, (os.cpu_count() or 2) - 2))
