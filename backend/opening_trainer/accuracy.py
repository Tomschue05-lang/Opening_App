"""Genauigkeit im Opening (I1): Formel, dauerhafte Speicherung und Analyse aller Partien ohne Browser.

Die Formel ist dieselbe wie in ``frontend/src/lib/accuracy.ts`` (Lichess): Gewinnchance aus Centipawns,
Zug-Genauigkeit aus dem Verlust an Gewinnchance, Partie = Mittel aus arithmetischem und harmonischem Mittel.
Gemeinsame Testvektoren in ``frontend/src/lib/accuracy-vectors.json`` halten beide Seiten gleich.

Engine: dieselbe Stockfish-19-Lite-WASM-Datei wie im Browser (npm-Paket ``stockfish``), gestartet mit Node als
UCI-Prozess. So stimmen die Bewertungen mit dem Browser überein (gleiche Engine, gleiches Netz, gleiche Tiefe).
"""

from __future__ import annotations

import contextlib
import json
import math
import os
import queue
import shutil
import subprocess
import threading
import time
from collections.abc import Callable, Iterable
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

import chess

from . import chesscom

# Tiefe, Formel und Engine-Aufruf; muss zu ACCURACY_VERSION in frontend/src/lib/accuracy.ts passen.
# f2: vor jeder Stellung ``ucinewgame`` (Hash leeren), damit das Ergebnis nicht von der Reihenfolge abhängt
# und Browser und Befehl dieselben Zahlen liefern.
ACCURACY_VERSION = "sf19lite-d12-f2"
ACCURACY_DEPTH = 12
MOVETIME_MS = 5000
HASH_MB = 32
MAX_OPENING_MOVES = 15

FILE_NAME = "analysis.json"
FORMAT = 1
MAX_ID_LEN = 200
MAX_SAN_LEN = 10
MAX_RESULTS_PER_REQUEST = 500
MAX_BODY_BYTES = 2_000_000
MAX_STORED = 200_000

ROOT = Path(__file__).resolve().parents[2]
ENGINE_FILE = "stockfish-19-lite-single.js"
ENGINE_DIRS = (
    ROOT / "frontend" / "node_modules" / "stockfish" / "bin",
    ROOT / "frontend" / "public" / "engine",
    ROOT / "frontend" / "dist" / "engine",
)

_file_lock = threading.Lock()


# ───────── Formel (wie accuracy.ts)


def win_percent(cp: float) -> float:
    c = max(-10000.0, min(10000.0, cp))
    return 50 + 50 * (2 / (1 + math.exp(-0.00368208 * c)) - 1)


def cp_from_score(cp: int | None = None, mate: int | None = None) -> float:
    if mate is not None:
        return 10000 if mate > 0 else -10000 if mate < 0 else 0
    return max(-10000, min(10000, cp or 0))


def move_accuracy(win_before: float, win_after: float) -> float:
    loss = max(0.0, win_before - win_after)
    acc = 103.1668 * math.exp(-0.04354 * loss) - 3.1669 + 1  # +1 wie Lichess
    return max(0.0, min(100.0, acc))


def game_accuracy(move_accs: list[float]) -> float:
    if not move_accs:
        return 0
    n = len(move_accs)
    arith = sum(move_accs) / n
    harm = n / sum(1 / max(a, 1) for a in move_accs)
    return (arith + harm) / 2


def opening_plies(moves: list[str], side: str, theory_end: int | None) -> list[int]:
    limit = len(moves) if theory_end is None else min(len(moves), theory_end + 2)
    out: list[int] = []
    i = 0 if side == "w" else 1
    while i < limit and len(out) < MAX_OPENING_MOVES:
        out.append(i)
        i += 2
    return out


def needed_plies(plies: list[int]) -> list[int]:
    return sorted({p for p in plies} | {p + 1 for p in plies})


def accuracy_from_evals(moves: list[str], side: str, plies: list[int], cp: Callable[[int], float]) -> dict:
    sign = 1 if side == "w" else -1
    per_move: list[dict[str, Any]] = [
        {"ply": p, "san": moves[p], "acc": move_accuracy(win_percent(sign * cp(p)), win_percent(sign * cp(p + 1)))}
        for p in plies
    ]
    return {"accuracy": game_accuracy([m["acc"] for m in per_move]), "perMove": per_move}


# ───────── Speicher: <cache>/<name>/analysis.json


class InvalidResult(ValueError):
    """Ergebnis passt nicht zum erwarteten Format (HTTP 400)."""


def analysis_path(user: str) -> Path:
    return chesscom.cache_dir(user) / FILE_NAME  # cache_dir prüft den Namen


def _read_file(path: Path) -> dict:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        results = data.get("results")
        return results if isinstance(results, dict) else {}
    except (OSError, ValueError, AttributeError):
        return {}


def clean_result(rid: str, r: object) -> dict | None:
    """Prüft ein Ergebnis und gibt es bereinigt zurück (ohne ``id``), sonst ``None``."""
    if not isinstance(rid, str) or not 0 < len(rid) <= MAX_ID_LEN or not isinstance(r, dict):
        return None
    acc = r.get("accuracy")
    per = r.get("perMove")
    if not isinstance(acc, (int, float)) or isinstance(acc, bool) or not 0 <= acc <= 100 or math.isnan(acc):
        return None
    if not isinstance(per, list) or len(per) > MAX_OPENING_MOVES:
        return None
    moves = []
    for m in per:
        if not isinstance(m, dict):
            return None
        ply, san, a = m.get("ply"), m.get("san"), m.get("acc")
        if not isinstance(ply, int) or isinstance(ply, bool) or not 0 <= ply <= 1000:
            return None
        if not isinstance(san, str) or not 0 < len(san) <= MAX_SAN_LEN:
            return None
        if not isinstance(a, (int, float)) or isinstance(a, bool) or not 0 <= a <= 100:
            return None
        moves.append({"ply": ply, "san": san, "acc": float(a)})
    v = r.get("v")
    return {"v": v if isinstance(v, str) else "", "accuracy": float(acc), "perMove": moves}


def read_analysis(user: str, version: str = ACCURACY_VERSION) -> dict[str, dict]:
    """Alle gespeicherten Ergebnisse der Version (id -> {v, accuracy, perMove})."""
    raw = _read_file(analysis_path(user))
    out = {}
    for rid, r in raw.items():
        c = clean_result(rid, r)
        if c and c["v"] == version:
            out[rid] = c
    return out


def save_results(user: str, results: Iterable[dict], version: str = ACCURACY_VERSION) -> tuple[int, int]:
    """Ergebnisse (je mit ``id``) zusammenführen und atomar schreiben. Rückgabe: (gespeichert, insgesamt).

    Die Datei wird unter Sperre neu gelesen, damit Browser und Befehl gleichzeitig schreiben können.
    Ergebnisse anderer Versionen werden dabei verworfen.
    """
    path = analysis_path(user)
    clean = {}
    for r in results:
        rid = r.get("id") if isinstance(r, dict) else None
        c = clean_result(rid, {**r, "v": version}) if rid else None
        if c is None:
            raise InvalidResult(f"Ungültiges Ergebnis: {str(rid)[:40]!r}")
        clean[rid] = c
    with _file_lock:
        current = {k: v for k, v in _read_file(path).items() if isinstance(v, dict) and v.get("v") == version}
        current.update(clean)
        if len(current) > MAX_STORED:
            raise InvalidResult("Zu viele gespeicherte Ergebnisse")
        path.parent.mkdir(parents=True, exist_ok=True)
        blob = {
            "format": FORMAT,
            "version": version,
            "updated_at": datetime.now(UTC).isoformat(timespec="seconds"),
            "results": current,
        }
        tmp = path.with_name(f"{FILE_NAME}.{os.getpid()}.{threading.get_ident()}.tmp")
        tmp.write_text(json.dumps(blob, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        for attempt in range(5):  # Windows: Ziel kann kurz von einem Leser geöffnet sein
            try:
                tmp.replace(path)
                break
            except PermissionError:
                if attempt == 4:
                    tmp.unlink(missing_ok=True)
                    raise
                time.sleep(0.05 * (attempt + 1))
    return len(clean), len(current)


# ───────── Engine: Stockfish-WASM über Node


class EngineError(RuntimeError):
    pass


def find_engine() -> tuple[str, Path]:
    """Node und die Stockfish-WASM-Datei des Frontends finden."""
    node = shutil.which("node")
    if not node:
        raise EngineError(
            "Node.js wurde nicht gefunden. Installiere Node.js (https://nodejs.org) und versuche es erneut."
        )
    for d in ENGINE_DIRS:
        if (d / ENGINE_FILE).exists() and (d / ENGINE_FILE.replace(".js", ".wasm")).exists():
            return node, d / ENGINE_FILE
    raise EngineError("Stockfish (WASM) fehlt. Einmal `npm install` im Ordner frontend/ ausführen.")


class UciEngine:
    """Ein Stockfish-Prozess, Bewertung wie ``engine.ts`` im Browser (letzte info-Zeile mit pv, ohne Schranken)."""

    def __init__(self, node: str, js: Path):
        flags = getattr(subprocess, "CREATE_NO_WINDOW", 0) if os.name == "nt" else 0
        self.proc = subprocess.Popen(  # noqa: S603 (node und Skript stammen aus der eigenen Installation)
            [node, str(js)],
            cwd=str(js.parent),
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            text=True,
            encoding="utf-8",
            bufsize=1,
            creationflags=flags,
        )
        self._send("uci")
        self._wait("uciok")
        self._send(f"setoption name Hash value {HASH_MB}")
        self._send("isready")
        self._wait("readyok")

    def _send(self, cmd: str) -> None:
        try:
            if self.proc.stdin is None:
                raise EngineError("Engine beendet")
            self.proc.stdin.write(cmd + "\n")
            self.proc.stdin.flush()
        except (OSError, ValueError) as e:
            raise EngineError("Engine beendet") from e

    def _lines(self):
        if self.proc.stdout is None:
            raise EngineError("Engine beendet")
        while True:
            line = self.proc.stdout.readline()
            if not line:
                raise EngineError("Engine beendet")
            yield line.strip()

    def _wait(self, token: str) -> None:
        for line in self._lines():
            if line == token:
                return

    def evaluate(self, fen: str) -> float:
        """Bewertung in Centipawns aus Sicht von Weiß (Matt = ±10000), wie ``evalFen`` in accuracy-queue.ts."""
        board = chess.Board(fen)
        if not any(board.legal_moves):
            return (-10000 if board.turn == chess.WHITE else 10000) if board.is_checkmate() else 0
        self._send("setoption name MultiPV value 1")
        self._send("ucinewgame")
        self._send(f"position fen {fen}")
        self._send(f"go depth {ACCURACY_DEPTH} movetime {MOVETIME_MS}")
        sign = -1 if fen.split(" ")[1] == "b" else 1
        score: tuple[str, int] | None = None
        for line in self._lines():
            if line.startswith("info") and " pv " in line:
                t = line.split(" ")
                si = t.index("score")
                if t[si + 3] in ("lowerbound", "upperbound"):
                    continue
                score = (t[si + 1], sign * int(t[si + 2]))
            elif line.startswith("bestmove"):
                break
        if score is None:
            return (-10000 if board.turn == chess.WHITE else 10000) if board.is_checkmate() else 0
        kind, val = score
        return cp_from_score(cp=val) if kind == "cp" else cp_from_score(mate=val)

    def best_move(self, fen: str, depth: int = 16) -> str | None:
        """Bester Zug (UCI) in der Stellung, oder None ohne legalen Zug (für eigene Linien, I6)."""
        if not any(chess.Board(fen).legal_moves):
            return None
        self._send("setoption name MultiPV value 1")
        self._send("ucinewgame")
        self._send(f"position fen {fen}")
        self._send(f"go depth {depth} movetime {MOVETIME_MS}")
        for line in self._lines():
            if line.startswith("bestmove"):
                parts = line.split()
                return parts[1] if len(parts) > 1 and parts[1] != "(none)" else None
        return None

    def close(self) -> None:
        with contextlib.suppress(EngineError):
            self._send("quit")
        try:
            self.proc.wait(timeout=2)
        except subprocess.TimeoutExpired:
            self.proc.kill()

    def kill(self) -> None:
        if self.proc.poll() is None:
            self.proc.kill()


def analyse_game(game: dict, evaluate: Callable[[str], float]) -> dict:
    """Ergebnis einer Partie (mit ``id``) wie ``analyseGame`` in accuracy-queue.ts.

    ``theory_end`` None heißt wie im Frontend: ganze Partie im Buch (= Zahl der Züge).
    """
    moves = game["moves"]
    side = game["side"]
    te = game.get("theory_end")
    plies = opening_plies(moves, side, len(moves) if te is None else te)
    board = chess.Board()
    fens = [board.fen()]
    sans: list[str] = []
    last = plies[-1] + 1 if plies else 0
    for i in range(min(last, len(moves))):
        mv = board.parse_san(moves[i])
        sans.append(board.san(mv))
        board.push(mv)
        fens.append(board.fen())
    cp = {i: evaluate(fens[i]) for i in needed_plies(plies)}
    return {"id": game["id"], **accuracy_from_evals(sans, side, plies, cp.__getitem__)}


def run_analysis(  # noqa: C901 (Bestand, Aufteilen wäre ein Umbau)
    games: list[dict],
    jobs: int,
    on_result: Callable[[dict], None],
    on_error: Callable[[dict, Exception], None] | None = None,
    stop: threading.Event | None = None,
    engine_factory: Callable[[], object] | None = None,
) -> None:
    """Partien parallel mit ``jobs`` Engines analysieren. ``on_result`` läuft im aufrufenden Thread.

    Ein gemeinsamer Zwischenspeicher (FEN -> Bewertung) spart die häufigen Eröffnungsstellungen.
    """
    stop = stop or threading.Event()
    if engine_factory is None:
        node, js = find_engine()
        engine_factory = lambda: UciEngine(node, js)  # noqa: E731
    todo: queue.Queue = queue.Queue()
    for g in games:
        todo.put(g)
    out: queue.Queue = queue.Queue()
    cache: dict[str, float] = {}
    engines: list = []
    lock = threading.Lock()

    def worker():
        try:
            eng = engine_factory()
        except Exception as e:  # noqa: BLE001
            out.put(("fatal", None, e))
            out.put(("exit", None, None))
            return
        with lock:
            engines.append(eng)

        def evaluate(fen: str) -> float:
            key = fen
            if key not in cache:
                if stop.is_set():
                    raise EngineError("abgebrochen")
                cache[key] = eng.evaluate(fen)
            return cache[key]

        try:
            while not stop.is_set():
                try:
                    g = todo.get_nowait()
                except queue.Empty:
                    break
                try:
                    out.put(("ok", g, analyse_game(g, evaluate)))
                except EngineError as e:
                    if not stop.is_set():
                        out.put(("fatal", g, e))
                    break
                except Exception as e:  # noqa: BLE001 (ungültige Partie überspringen)
                    out.put(("err", g, e))
        finally:
            with contextlib.suppress(Exception):  # Schließen darf nie stören
                eng.close()
            out.put(("exit", None, None))

    threads = [threading.Thread(target=worker, daemon=True) for _ in range(max(1, min(jobs, len(games))))]
    for t in threads:
        t.start()
    alive = len(threads)
    fatal: Exception | None = None
    try:
        while alive:
            try:
                kind, g, val = out.get(timeout=0.5)
            except queue.Empty:
                continue
            if kind == "exit":
                alive -= 1
            elif kind == "ok":
                on_result(val)
            elif kind == "err" and on_error:
                on_error(g, val)
            elif kind == "fatal":
                fatal = fatal or val
                if g is not None:
                    todo.put(g)  # Partie nicht verlieren, die anderen Engines machen weiter
    except BaseException:
        stop.set()
        with lock:
            for e in engines:
                with contextlib.suppress(Exception):  # Aufräumen darf nie stören
                    e.kill()
        raise
    if fatal and not stop.is_set() and not todo.empty():
        raise EngineError(f"Engine-Fehler: {fatal}")
