"""Analyse-Worker (L4): bewertet alle Stellungen der Partien eines Nutzers mit Stockfish, in zwei Durchgängen.

- **Durchgang 1:** jede Stellung (vor jedem Halbzug und die Endstellung) mit wenigen Knoten und MultiPV 2
  (``PASS1``). Stellungen werden über ``position_hash`` dedupliziert, auch über Nutzer: Was schon in ``fact_eval``
  steht (gleiche Engine-Version), wird nicht noch einmal gerechnet.
- **Durchgang 2:** kritische Stellungen (``critical_plies``) mit vielen Knoten und MultiPV 3 (``PASS2``).
- **Reihenfolge und Umfang:** neueste Partien zuerst; Umfang ``latest500`` (Standard) oder ``all`` je Nutzer
  (``get_scope``/``set_scope``, gespeichert in ``user_settings`` der Konten-Datenbank).
- **Warteschlange:** ein Job ``analysis`` je Nutzer in ``opening_trainer.jobs``. Jeder ``claim`` rechnet ein
  Paket (Durchgang 1: ``CHUNK_GAMES[1]`` Partien, Durchgang 2: ``CHUNK_GAMES[2]``) und gibt den Job danach zurück
  in die Warteschlange, so kommen andere Nutzer dazwischen (Round-Robin). Was fertig ist, steht je Partie in
  ``fact_analysis_game``; nach einem Neustart sucht der Worker einfach die Partien ohne Eintrag.
- **Ein Schreiber:** Der Worker schreibt nur über ``Warehouse.transaction()`` im Prozess, der das Warehouse offen
  hat (lokal der Server, sonst der Befehl ``trainer analyse run``). Rechnen läuft außerhalb der Transaktion.
- **Zugklassen (L5):** nach Durchgang 2 einer Partie in derselben Transaktion (``move_classes``); ändert sich
  ``classify.CLASSIFY_VERSION`` oder die Engine, rechnet ein Paket „Durchgang 3“ die Klassen ohne Engine neu.
- **Taktik-Motive (L6):** gleich mit den Zugklassen (``tactic_facts.classify_and_detect``); ändert sich
  ``tactics.TACTICS_VERSION``, rechnet Durchgang 3 Klassen und Motive ohne Engine neu.
- **Endspiele (L7):** ``endgames``: nach Durchgang 1 einer Partie (mit der Bewertung der Eintrittsstellung, gleiche
  Transaktion) und als letztes Paket ohne Engine für Partien ohne Stand der aktuellen Regel.
- **Browser-Beiträge** (``check_contrib``/``save_contrib``) landen nur in ``fact_eval_contrib``, nie in
  ``fact_eval``.
"""

from __future__ import annotations

import contextlib
import logging
import math
import os
import queue
import threading
import time
import uuid
from collections.abc import Callable, Iterable
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field
from datetime import UTC, datetime
from typing import Any

import chess
import chess.polyglot
import duckdb

from .. import jobs as jobs_mod
from ..accuracy import win_percent
from . import engine as eng_mod
from .db import Warehouse
from .engine import EngineSpec, Line
from .passes import EnginelessPass, Pass, engineless_passes

log = logging.getLogger(__name__)

JOB_KIND = "analysis"
# Tausend Knoten, MultiPV. Gemessen am 28.12.2026 an 72 echten Stellungen gegen 12 Mio. Knoten, mittlere Abweichung der
# Gewinnchance: 120k 2,4 Punkte (früher Tiefe 14: 4,0), 500k 1,7 (früher Tiefe 20: 2,4). Gilt mit nativem Stockfish.
PASS1 = (120, 2)
PASS2 = (500, 3)
SCOPES: dict[str, int | None] = {"latest500": 500, "all": None}
DEFAULT_SCOPE = "latest500"
SETTING_KEY = "analysis_scope"
# je Paket wenige Sekunden: So lange wartet eine einzeln angeklickte Partie
CHUNK_GAMES = {1: 1, 2: 1}
SINGLE_STEP = 4  # so viele Stellungen, dann zeigt eine angeklickte Partie erste Ergebnisse; danach je doppelt so viele
CLASSIFY_CHUNK = 200  # Partien je Paket „nur Zugklassen neu“ (L5, ohne Engine)
LEASE_S = 300
HEARTBEAT_S = 20.0

# Kritisch (Architektur-Review L4): Sprung der Gewinnchance, nur ein Zug hält, Opfer.
CRIT_JUMP = 10.0  # Prozentpunkte Gewinnchance (Sicht des Ziehenden) zwischen vorher und nachher
ONLY_MOVE_GAP = 10.0  # bester gegen zweitbesten Zug, Prozentpunkte
SAC_DROP = 2  # Materialbilanz des Ziehenden sinkt nach 2 Halbzügen um mindestens so viel

# Schätzwerte für die Restzeit, bis eigene Messungen da sind (WASM gemessen, nativ nach P12 geschätzt; je
# Prozess; Effizienz weiterer Prozesse ~1/3)
DEFAULT_RATE = {("native", 1): 7.0, ("native", 2): 1.6, ("wasm", 1): 3.5, ("wasm", 2): 0.8}
DEFAULT_CRITICAL_SHARE = 0.2


class LostLease(RuntimeError):
    """Der Job gehört nicht mehr diesem Worker (Lease abgelaufen und neu vergeben)."""


# ───────── Einstellung: Umfang je Nutzer


def get_scope(user_id: uuid.UUID | str) -> str:
    """Umfang der Analyse des Nutzers; ohne Eintrag (oder ohne Konten-Datenbank) ``DEFAULT_SCOPE``."""
    from ..accounts import db as acc_db
    from ..accounts import models

    try:
        with acc_db.session() as s:
            row = s.get(models.UserSetting, (uuid.UUID(str(user_id)), SETTING_KEY))
            value = row.value if row else None
    except Exception:  # noqa: BLE001 (Einstellung ist optional; Standard statt Fehler)
        log.debug("Umfang nicht lesbar", exc_info=True)
        return DEFAULT_SCOPE
    return value if value in SCOPES else DEFAULT_SCOPE


def set_scope(user_id: uuid.UUID | str, scope: str) -> None:
    """Speichert den Umfang (``latest500`` | ``all``) in ``user_settings``."""
    if scope not in SCOPES:
        raise ValueError(f"Unbekannter Umfang: {scope!r}")
    from ..accounts import db as acc_db
    from ..accounts import local as acc_local
    from ..accounts import models

    uid = uuid.UUID(str(user_id))
    acc_local.ensure_local_user()  # Fremdschlüssel: der lokale Nutzer muss in users stehen
    with acc_db.session() as s:
        row = s.get(models.UserSetting, (uid, SETTING_KEY))
        if row is None:
            s.add(models.UserSetting(user_id=uid, key=SETTING_KEY, value=scope))
        else:
            row.value = scope


# ───────── Kritische Stellungen


@dataclass(frozen=True)
class MoveRow:
    ply: int
    color: str  # wer zieht: 'w' | 'b'
    hash_before: int
    hash_after: int
    material_w: int
    material_b: int


def _win(lines: list[Line] | None, sign: int, rank: int = 1) -> float | None:
    if not lines or len(lines) < rank:
        return None
    return win_percent(sign * lines[rank - 1].white_cp())


def is_sacrifice(m: MoveRow, later: MoveRow | None) -> bool:
    """Opfer: Die Materialbilanz des Ziehenden ist zwei Halbzüge später (``later`` = Halbzug ``m.ply + 2``) um
    mindestens ``SAC_DROP`` gesunken. Ohne ``later`` (Partie endet vorher) kein Opfer. Auch für L5 (Brillant)."""
    if later is None:
        return False
    sign = 1 if m.color == "w" else -1
    return sign * ((m.material_w - m.material_b) - (later.material_w - later.material_b)) >= SAC_DROP


def critical_plies(moves: list[MoveRow], evals: dict[int, list[Line]]) -> dict[int, list[str]]:
    """Halbzüge, deren Stellung (``hash_before``) in Durchgang 2 genauer gerechnet wird, mit Gründen.

    - ``jump``: Gewinnchance des Ziehenden ändert sich durch den Zug um ≥ ``CRIT_JUMP`` Prozentpunkte.
    - ``only_move``: bester Zug ≥ ``ONLY_MOVE_GAP`` Prozentpunkte besser als der zweitbeste (MultiPV 2).
    - ``sacrifice``: Materialbilanz des Ziehenden ist zwei Halbzüge später um ≥ ``SAC_DROP`` gesunken.
    """
    by_ply = {m.ply: m for m in moves}
    out: dict[int, list[str]] = {}
    for m in moves:
        sign = 1 if m.color == "w" else -1
        reasons = []
        before = evals.get(m.hash_before)
        wb, wa = _win(before, sign), _win(evals.get(m.hash_after), sign)
        if wb is not None and wa is not None and abs(wb - wa) >= CRIT_JUMP:
            reasons.append("jump")
        w2 = _win(before, sign, 2)
        if wb is not None and w2 is not None and wb - w2 >= ONLY_MOVE_GAP:
            reasons.append("only_move")
        if is_sacrifice(m, by_ply.get(m.ply + 2)):
            reasons.append("sacrifice")
        if reasons:
            out[m.ply] = reasons
    return out


# ───────── Engine-Pool


EngineFactory = Callable[[], eng_mod.Engine]


class EnginePool:
    """``processes`` Engines, je eine in einem Thread; bleiben zwischen Paketen offen."""

    def __init__(self, factory: EngineFactory, processes: int):
        self.factory = factory
        self.processes = max(1, processes)
        self._idle: queue.Queue[eng_mod.Engine] = queue.Queue()
        self._all: list[eng_mod.Engine] = []
        self._lock = threading.Lock()
        self._pool = ThreadPoolExecutor(self.processes, thread_name_prefix="analysis-engine")

    def _take(self) -> eng_mod.Engine:
        try:
            return self._idle.get_nowait()
        except queue.Empty:
            pass
        with self._lock:
            if len(self._all) < self.processes:
                e = self.factory()
                self._all.append(e)
                return e
        return self._idle.get()

    def warm(self) -> None:
        """Startet alle Engines im Hintergrund; ein Fehler zeigt sich beim ersten Auftrag."""
        for _ in range(self.processes):
            self._pool.submit(lambda: self._idle.put(self._take()))

    def _replace(self, broken: eng_mod.Engine) -> eng_mod.Engine:
        with self._lock:
            if broken in self._all:
                self._all.remove(broken)
            with contextlib.suppress(Exception):
                broken.close()
            e = self.factory()
            self._all.append(e)
            return e

    def _one(self, fen: str, knodes: int, multipv: int) -> list[Line]:
        e = self._take()
        try:
            try:
                return e.analyse(fen, knodes, multipv)
            except (chess.engine.EngineTerminatedError, chess.engine.EngineError, OSError):
                e = self._replace(e)  # abgestürzte Engine ersetzen, einmal neu versuchen
                return e.analyse(fen, knodes, multipv)
        finally:
            self._idle.put(e)

    def evaluate(
        self, items: list[tuple[int, str]], knodes: int, multipv: int, tick: Callable[[int], None] | None = None
    ) -> dict[int, list[Line]]:
        """Bewertet ``(hash, fen)``-Paare parallel. ``tick(fertig)`` läuft regelmäßig im aufrufenden Thread."""
        futures = {self._pool.submit(self._one, fen, knodes, multipv): h for h, fen in items}
        out: dict[int, list[Line]] = {}
        last = time.monotonic()
        for fut in list(futures):
            out[futures[fut]] = fut.result()
            if tick and time.monotonic() - last >= HEARTBEAT_S:
                last = time.monotonic()
                try:
                    tick(len(out))
                except BaseException:
                    for f in futures:
                        f.cancel()
                    raise
        return out

    def close(self) -> None:
        self._pool.shutdown(wait=True, cancel_futures=True)
        with self._lock:
            for e in self._all:
                with contextlib.suppress(Exception):
                    e.close()
            self._all.clear()


# ───────── Abfragen


def scope_limit(scope: str, limit: int | None = None) -> int | None:
    n = SCOPES.get(scope, SCOPES[DEFAULT_SCOPE])
    if limit:
        n = limit if n is None else min(n, limit)
    return n


# Partien im Umfang, neueste zuerst; Parameter $uid und $lim (ohne Grenze: NO_LIMIT).
SCOPE_CTE = (
    "WITH scope AS (SELECT game_key, end_time FROM fact_game WHERE user_id = $uid "
    "ORDER BY end_time DESC, game_key LIMIT $lim)"
)
NO_LIMIT = 2**31 - 1


def pending_games(
    cur: duckdb.DuckDBPyConnection,
    user_id: uuid.UUID,
    limit: int | None,
    pass_no: int,
    version: str,
    need_version: str | None = None,
    n: int = 25,
) -> list[str]:
    """Neueste Partien im Umfang ohne Eintrag für diesen Durchgang (und, für Durchgang 2, mit Durchgang 1)."""
    need = ""
    params: dict[str, Any] = {"uid": user_id, "lim": limit or NO_LIMIT, "p": pass_no, "v": version, "n": n}
    if need_version:
        need = (
            "AND EXISTS (SELECT 1 FROM fact_analysis_game b WHERE b.user_id = $uid AND b.game_key = s.game_key "
            "AND b.pass = 1 AND b.engine_version = $nv)"
        )
        params["nv"] = need_version
    # feste Teile, Werte als Parameter
    sql = (
        f"{SCOPE_CTE} SELECT s.game_key FROM scope s WHERE NOT EXISTS (SELECT 1 FROM fact_analysis_game a "  # noqa: S608
        "WHERE a.user_id = $uid AND a.game_key = s.game_key AND a.pass = $p AND a.engine_version = $v) "
        f"{need} ORDER BY s.end_time DESC, s.game_key LIMIT $n"
    )
    return [r[0] for r in cur.execute(sql, params).fetchall()]


def _final_fen(fen_before: str, uci: str) -> str:
    b = chess.Board(fen_before)
    b.push(chess.Move.from_uci(uci))
    return b.fen()


def game_positions(
    cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, game_keys: list[str]
) -> dict[str, dict[int, str]]:
    """Je Partie alle Stellungen ``hash -> FEN``: vor jedem Halbzug und die Endstellung."""
    rows = cur.execute(
        "SELECT game_key, ply, hash_before, fen_before, hash_after, uci FROM fact_move "
        "WHERE user_id = ? AND list_contains(?, game_key) ORDER BY game_key, ply",
        [user_id, game_keys],
    ).fetchall()
    out: dict[str, dict[int, str]] = {g: {} for g in game_keys}
    last: dict[str, tuple[int, str, str]] = {}
    for gk, _ply, hb, fen, ha, uci in rows:
        out[gk].setdefault(hb, fen)
        last[gk] = (ha, fen, uci)
    for gk, (ha, fen, uci) in last.items():
        if ha not in out[gk]:
            out[gk][ha] = _final_fen(fen, uci)
    return out


def game_moves(
    cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, game_keys: list[str]
) -> dict[str, list[tuple[MoveRow, str, str]]]:
    rows = cur.execute(
        "SELECT game_key, ply, color, hash_before, hash_after, material_w, material_b, fen_before, uci FROM fact_move "
        "WHERE user_id = ? AND list_contains(?, game_key) ORDER BY game_key, ply",
        [user_id, game_keys],
    ).fetchall()
    out: dict[str, list[tuple[MoveRow, str, str]]] = {g: [] for g in game_keys}
    for gk, ply, color, hb, ha, mw, mb, fen, uci in rows:
        out[gk].append((MoveRow(ply, color, hb, ha, mw, mb), fen, uci))
    return out


def load_evals(cur: duckdb.DuckDBPyConnection, hashes: Iterable[int], version: str) -> dict[int, list[Line]]:
    hs = list(set(hashes))
    if not hs:
        return {}
    rows = cur.execute(
        "SELECT position_hash, multipv, cp, mate, pv, depth, nodes FROM fact_eval "
        "WHERE engine_version = ? AND list_contains(?::UBIGINT[], position_hash) ORDER BY position_hash, multipv",
        [version, hs],
    ).fetchall()
    out: dict[int, list[Line]] = {}
    for h, mpv, cp, mate, pv, depth, nodes in rows:
        out.setdefault(h, []).append(Line(mpv, cp, mate, tuple(pv.split()) if pv else (), depth, nodes))
    return out


def known_hashes(cur: duckdb.DuckDBPyConnection, hashes: Iterable[int], version: str) -> set[int]:
    hs = list(set(hashes))
    if not hs:
        return set()
    return {
        r[0]
        for r in cur.execute(
            "SELECT position_hash FROM fact_eval WHERE engine_version = ? AND multipv = 1 "
            "AND list_contains(?::UBIGINT[], position_hash)",
            [version, hs],
        ).fetchall()
    }


EVAL_COLUMNS = (
    "position_hash",
    "engine_version",
    "depth",
    "multipv",
    "best_move",
    "cp",
    "mate",
    "pv",
    "nodes",
    "source",
)


def write_results(
    cur: duckdb.DuckDBPyConnection,
    version: str,
    results: dict[int, list[Line]],
    markers: list[tuple],
    source: str = "server",
) -> None:
    """Bewertungen (doppelte Schlüssel werden übersprungen) und Fortschritt je Partie in einer Transaktion."""
    # Matt in der Stellung: mate = 0 und cp = ±10000 (engine.terminal_lines), sonst cp NULL bei Matt-Werten.
    rows = [
        (
            h,
            version,
            line.depth,
            line.multipv,
            line.best_move,
            line.cp,
            line.mate,
            " ".join(line.pv) or None,
            line.nodes,
            source,
        )
        for h, lines in results.items()
        for line in lines
    ]
    if rows:
        cur.execute(
            "CREATE TEMP TABLE IF NOT EXISTS wh_eval_in AS SELECT position_hash, engine_version, depth, "
            "multipv, best_move, cp, mate, pv, nodes, source FROM fact_eval LIMIT 0"
        )
        cur.execute("DELETE FROM wh_eval_in")
        with cur.appender("wh_eval_in", columns=list(EVAL_COLUMNS)) as ap:
            ap.append_rows(rows)
        cur.execute(
            f"INSERT INTO fact_eval ({', '.join(EVAL_COLUMNS)}) SELECT * FROM wh_eval_in "  # noqa: S608
            "ON CONFLICT DO NOTHING"
        )
        cur.execute("DROP TABLE wh_eval_in")
    if markers:
        cur.executemany(
            "INSERT INTO fact_analysis_game (user_id, game_key, pass, engine_version, positions, computed, "
            "analysed_at) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING",
            markers,
        )


# ───────── Worker


@dataclass
class ChunkResult:
    user_id: str
    pass_no: int  # Wert von ``Pass`` (0: nichts getan)
    games: int
    positions: int  # Stellungen der Partien (je Partie gezählt)
    computed: int  # neu gerechnet
    seconds: float
    remaining: bool


@dataclass
class Rates:
    """Gemessene Stellungen/s je Durchgang (für die Restzeit)."""

    per_pass: dict[int, float] = field(default_factory=dict)

    def update(self, pass_no: int, n: int, seconds: float) -> None:
        if n <= 0 or seconds <= 0:
            return
        r = n / seconds
        old = self.per_pass.get(pass_no)
        self.per_pass[pass_no] = r if old is None else 0.7 * old + 0.3 * r


class AnalysisWorker:
    """Holt Jobs aus der Warteschlange und rechnet sie paketweise. Einziger Schreiber der Analyse-Ergebnisse."""

    def __init__(
        self,
        warehouse: Warehouse,
        job_queue: jobs_mod.JobQueue,
        spec: EngineSpec,
        factory: EngineFactory | None = None,
        processes: int | None = None,
        owner: str | None = None,
    ):
        self.wh = warehouse
        self.queue = job_queue
        self.spec = spec
        self.processes = processes or eng_mod.default_processes()
        self.pool = EnginePool(factory or spec.start, self.processes)
        self.owner = owner or jobs_mod.owner_id()
        self.v1 = spec.version(*PASS1)
        self.v2 = spec.version(*PASS2)
        self.rates = Rates()
        self.current: ChunkResult | None = None
        self.on_chunk: Callable[[ChunkResult], None] | None = None

    def close(self) -> None:
        self.pool.close()

    def run_once(self) -> ChunkResult | None:
        """Ein Paket rechnen; ``None``, wenn nichts zu tun ist."""
        job = self.queue.claim(self.owner, (JOB_KIND,), lease_s=LEASE_S)
        if job is None:
            return None
        try:
            res = self._single(job) if job.payload.get("game") else self._chunk(job)
        except LostLease:
            log.warning("Analyse-Job %s: Lease verloren, Paket verworfen", job.id)
            return ChunkResult(job.user_id, 0, 0, 0, 0, 0.0, True)
        except Exception:
            log.exception("Analyse-Job %s fehlgeschlagen", job.id)
            self.queue.fail(job.id, self.owner, "Die Analyse ist unerwartet abgebrochen (Details im Server-Log).")
            raise
        progress = {
            "pass": res.pass_no,
            "rates": {str(int(k)): round(v, 2) for k, v in self.rates.per_pass.items()},
            "engine": self.spec.name,
            "processes": self.processes,
        }
        if res.remaining:
            self.queue.requeue(job.id, self.owner, progress)
        else:
            self.queue.complete(job.id, self.owner, progress)
        if self.on_chunk:
            self.on_chunk(res)
        return res

    def run(self, stop: threading.Event | None = None, max_chunks: int | None = None) -> int:
        """Pakete rechnen, bis nichts mehr wartet (oder ``stop`` gesetzt ist). Rückgabe: Zahl der Pakete."""
        n = 0
        while not (stop and stop.is_set()) and (max_chunks is None or n < max_chunks):
            if self.run_once() is None:
                break
            n += 1
        return n

    def _beat(self, job_id: int) -> Callable[[int], None]:
        def tick(_done: int) -> None:
            if not self.queue.heartbeat(job_id, self.owner, lease_s=LEASE_S):
                raise LostLease()

        return tick

    def passes(self) -> tuple[EnginelessPass, ...]:
        """Registry der Durchgänge ohne Engine (L14); ein Test kann sie überschreiben."""
        return engineless_passes()

    def _chunk(self, job: jobs_mod.Job) -> ChunkResult:
        uid = uuid.UUID(job.user_id)
        limit = scope_limit(str(job.payload.get("scope") or DEFAULT_SCOPE), job.payload.get("limit"))
        passes = self.passes()
        pass_no: int = 0
        games: list[str] = []
        with self.wh.cursor() as cur:
            # zuerst veraltete Zugklassen oder Motive (Regel- oder Engine-Version geändert): billig, ohne Engine
            for p in (p for p in passes if p.before_engine):
                pass_no, games = p.pass_no, p.pending_games(cur, uid, limit, self.v1, self.v2, CLASSIFY_CHUNK)
                if games:
                    break
            # Angefangene Partien zuerst fertig rechnen: So sind die neuesten nach Minuten da statt erst am Ende
            if not games:
                pass_no = Pass.ENGINE_DEEP
                games = pending_games(cur, uid, limit, 2, self.v2, need_version=self.v1, n=CHUNK_GAMES[2])
            if not games:
                pass_no = Pass.ENGINE_FAST
                games = pending_games(cur, uid, limit, 1, self.v1, n=CHUNK_GAMES[1])
            if not games:  # zuletzt die Auswertungen ohne Engine, die auf den Engine-Durchgängen aufbauen
                for p in (p for p in passes if not p.before_engine):
                    pass_no, games = p.pass_no, p.pending_games(cur, uid, limit, self.v1, self.v2, CLASSIFY_CHUNK)
                    if games:
                        break
        if not games:
            return ChunkResult(job.user_id, 0, 0, 0, 0, 0.0, False)
        t0 = time.monotonic()
        if pass_no == Pass.ENGINE_FAST:
            positions, computed = self._pass1(uid, games, job.id)
        elif pass_no == Pass.ENGINE_DEEP:
            positions, computed = self._pass2(uid, games, job.id)
        else:
            run = next(p.run for p in passes if p.pass_no == pass_no)
            with self.wh.transaction() as cur:
                positions, computed = run(cur, uid, games, self.v1, self.v2), 0
        took = time.monotonic() - t0
        if pass_no in (Pass.ENGINE_FAST, Pass.ENGINE_DEEP):
            self.rates.update(pass_no, computed, took)
        with self.wh.cursor() as cur:
            more = bool(
                pending_games(cur, uid, limit, 1, self.v1, n=1)
                or pending_games(cur, uid, limit, 2, self.v2, need_version=self.v1, n=1)
                or any(p.pending_games(cur, uid, limit, self.v1, self.v2, 1) for p in passes)
            )
        res = ChunkResult(job.user_id, pass_no, len(games), positions, computed, took, more)
        self.current = res
        return res

    def _single(self, job: jobs_mod.Job) -> ChunkResult:
        """Eine angeklickte Partie: erst schnell (sofort sichtbar), im nächsten Paket genau."""
        uid, game = uuid.UUID(job.user_id), str(job.payload["game"])
        with self.wh.cursor() as cur:
            done = {
                r[0]
                for r in cur.execute(
                    "SELECT pass FROM fact_analysis_game WHERE user_id = ? AND game_key = ? "
                    "AND ((pass = 1 AND engine_version = ?) OR (pass = 2 AND engine_version = ?))",
                    [uid, game, self.v1, self.v2],
                ).fetchall()
            }
        if 2 in done:
            return ChunkResult(job.user_id, 0, 0, 0, 0, 0.0, False)
        pass_no = Pass.ENGINE_DEEP if 1 in done else Pass.ENGINE_FAST
        t0 = time.monotonic()
        positions, computed = (
            self._pass2(uid, [game], job.id) if 1 in done else self._pass1(uid, [game], job.id, sofort=True)
        )
        return ChunkResult(job.user_id, pass_no, 1, positions, computed, time.monotonic() - t0, 1 not in done)

    def _compute(
        self, items: dict[int, str], version: str, knodes: int, multipv: int, job_id: int
    ) -> dict[int, list[Line]]:
        with self.wh.cursor() as cur:
            have = known_hashes(cur, items, version)
        todo = [(h, fen) for h, fen in items.items() if h not in have]
        return self.pool.evaluate(todo, knodes, multipv, tick=self._beat(job_id)) if todo else {}

    def _pass1(self, uid: uuid.UUID, games: list[str], job_id: int, sofort: bool = False) -> tuple[int, int]:
        with self.wh.cursor() as cur:
            per_game = game_positions(cur, uid, games)
        items: dict[int, str] = {}
        for pos in per_game.values():
            items.update(pos)
        if not items:  # Partien ohne Züge: Startstellung
            items[chess.polyglot.zobrist_hash(chess.Board())] = chess.STARTING_FEN
        results: dict[int, list[Line]] = {}
        rest = list(items.items())
        step = SINGLE_STEP if sofort else len(rest)
        while rest:
            part = self._compute(dict(rest[:step]), self.v1, *PASS1, job_id=job_id)
            rest, step = rest[step:], step * 2
            results.update(part)
            if sofort and part:  # gleich zeigen, die Partie gilt erst mit dem Eintrag unten als fertig
                with self.wh.transaction() as cur:
                    write_results(cur, self.v1, part, [])
        now = datetime.now(UTC)
        markers = [
            (uid, gk, 1, self.v1, len(pos), sum(1 for h in pos if h in results), now) for gk, pos in per_game.items()
        ]
        if not self.queue.heartbeat(job_id, self.owner, lease_s=LEASE_S):
            raise LostLease()
        from . import endgames as eg  # L7

        with self.wh.transaction() as cur:
            write_results(cur, self.v1, results, markers)
            eg.compute_and_write(cur, uid, per_game)  # Endspiele mit Bewertung beim Eintritt, gleiche Transaktion
        return sum(len(p) for p in per_game.values()), len(results)

    def _pass2(self, uid: uuid.UUID, games: list[str], job_id: int) -> tuple[int, int]:
        with self.wh.cursor() as cur:
            per_game = game_moves(cur, uid, games)
            hashes = {h for rows in per_game.values() for m, _, _ in rows for h in (m.hash_before, m.hash_after)}
            evals = load_evals(cur, hashes, self.v1)
        items: dict[int, str] = {}
        crit_per_game: dict[str, set[int]] = {}
        for gk, rows in per_game.items():
            crit = critical_plies([m for m, _, _ in rows], evals)
            by_ply = {m.ply: (m, fen) for m, fen, _ in rows}
            hs = set()
            for ply in crit:
                m, fen = by_ply[ply]
                items.setdefault(m.hash_before, fen)
                hs.add(m.hash_before)
            crit_per_game[gk] = hs
        results = self._compute(items, self.v2, *PASS2, job_id=job_id) if items else {}
        now = datetime.now(UTC)
        markers = [
            (uid, gk, 2, self.v2, len(hs), sum(1 for h in hs if h in results), now) for gk, hs in crit_per_game.items()
        ]
        if not self.queue.heartbeat(job_id, self.owner, lease_s=LEASE_S):
            raise LostLease()
        from . import tactic_facts as tf

        with self.wh.transaction() as cur:
            write_results(cur, self.v2, results, markers)
            # L5/L6: Zugklassen und Taktik-Motive gleich mit, gleiche Transaktion
            tf.classify_and_detect(cur, uid, games, self.v1, self.v2)
        return sum(len(h) for h in crit_per_game.values()), len(results)


# ───────── Status


def status(
    wh: Warehouse | None,
    user_id: uuid.UUID,
    scope: str,
    spec: EngineSpec | None,
    job: jobs_mod.Job | None,
    processes: int,
    rates: Rates | None = None,
    engine_error: str | None = None,
) -> dict[str, Any]:
    """Stand der Analyse des Nutzers für die Oberfläche."""
    limit = scope_limit(scope)
    out: dict[str, Any] = {
        "scope": scope,
        "state": job.status if job else "idle",
        "job": job.as_dict() if job else None,
        "engine": (
            {
                "available": True,
                "kind": spec.kind,
                "name": spec.name,
                "processes": processes,
                "versions": {"pass1": spec.version(*PASS1), "pass2": spec.version(*PASS2)},
            }
            if spec
            else {"available": False, "error": engine_error}
        ),
        "games": {"total": 0, "pass1": 0, "pass2": 0, "analysed": 0},
        "positions": {"total": 0, "evaluated": 0, "critical": 0},
        "eta_seconds": None,
    }
    if wh is None or not wh.path.exists():
        return out
    v1 = spec.version(*PASS1) if spec else None
    v2 = spec.version(*PASS2) if spec else None
    with wh.cursor() as cur:
        lim = limit or NO_LIMIT
        games_total = cur.execute(
            SCOPE_CTE + " SELECT count(*) FROM scope",  # noqa: S608 (feste Teile)
            {"uid": user_id, "lim": lim},
        ).fetchone() or (0,)
        games_total = games_total[0]
        done = {
            p: (g, c or 0)
            for p, g, c in cur.execute(
                SCOPE_CTE + " SELECT a.pass, count(DISTINCT a.game_key), sum(a.positions) "  # noqa: S608 (feste Teile)
                "FROM fact_analysis_game a JOIN scope s USING (game_key) WHERE a.user_id = $uid "
                "AND ((a.pass = 1 AND coalesce(a.engine_version = $v1, true)) "
                "OR (a.pass = 2 AND coalesce(a.engine_version = $v2, true))) GROUP BY a.pass",
                {"uid": user_id, "lim": lim, "v1": v1, "v2": v2},
            ).fetchall()
        }
        pos_total, pos_eval = (
            cur.execute(
                SCOPE_CTE + ", pos AS (SELECT DISTINCT m.hash_before AS h FROM fact_move m JOIN scope s "  # noqa: S608
                "USING (game_key) WHERE m.user_id = $uid) SELECT count(*), count(e.position_hash) FROM pos "
                "LEFT JOIN (SELECT DISTINCT position_hash FROM fact_eval WHERE multipv = 1 AND "
                "coalesce(engine_version = $v1, source = 'server')) e ON e.position_hash = pos.h",
                {"uid": user_id, "lim": lim, "v1": v1},
            ).fetchone()
            or (0, 0)
        )
    g1, _ = done.get(1, (0, 0))
    g2, crit_done = done.get(2, (0, 0))
    out["games"] = {"total": games_total, "pass1": g1, "pass2": g2, "analysed": g2}
    out["positions"] = {"total": pos_total, "evaluated": pos_eval, "critical": crit_done}
    if spec and games_total:
        out["eta_seconds"] = _eta(
            spec.kind, processes, pos_total - pos_eval, games_total, g2, crit_done, pos_total, rates
        )
    return out


def _eta(
    kind: str,
    processes: int,
    left1: int,
    games_total: int,
    g2: int,
    crit_done: int,
    pos_total: int,
    rates: Rates | None,
) -> int:
    speedup = 1 + (processes - 1) / 3  # P12: 8 Prozesse ≈ 3,2×
    r1 = (rates.per_pass.get(1) if rates else None) or DEFAULT_RATE[(kind, 1)] * speedup
    r2 = (rates.per_pass.get(2) if rates else None) or DEFAULT_RATE[(kind, 2)] * speedup
    crit_per_game = crit_done / g2 if g2 else DEFAULT_CRITICAL_SHARE * pos_total / max(games_total, 1)
    left2 = max(0, games_total - g2) * crit_per_game
    return int(math.ceil(max(0, left1) / r1 + left2 / r2))


# ───────── Browser-Beiträge (fact_eval_contrib)


BROWSER_VERSIONS = {"sf19lite-d12-mpv2-f1": (12, 2), "sf19lite-d18-mpv3-f1": (18, 3)}
MAX_CONTRIB_ITEMS = 200
MAX_PV = 60
MAX_MATE = 250
CONTRIB_RATE = (1200, 20.0)  # Bucket: höchstens 1200 auf einmal, 20 je Sekunde nach
CONTRIB_ENV = "OPENING_TRAINER_BROWSER_CONTRIB"


class ContribRejected(ValueError):
    pass


class RateLimited(RuntimeError):
    pass


def contrib_enabled() -> bool:
    """Browser-Hilfe: standardmäßig aus (der Rechner rechnet selbst), per ``OPENING_TRAINER_BROWSER_CONTRIB`` an."""
    env = os.environ.get(CONTRIB_ENV)
    return env is not None and env.strip() not in ("", "0", "false", "off")


class TokenBucket:
    def __init__(self, capacity: int, refill: float):
        self.capacity, self.refill = capacity, refill
        self._state: dict[str, tuple[float, float]] = {}
        self._lock = threading.Lock()

    def take(self, key: str, n: int, now: float | None = None) -> bool:
        now = time.monotonic() if now is None else now
        with self._lock:
            tokens, last = self._state.get(key, (float(self.capacity), now))
            tokens = min(self.capacity, tokens + (now - last) * self.refill)
            if tokens < n:
                self._state[key] = (tokens, now)
                return False
            self._state[key] = (tokens - n, now)
            return True


contrib_bucket = TokenBucket(*CONTRIB_RATE)


def _int(v: Any, name: str) -> int:
    if isinstance(v, bool) or not isinstance(v, int | str):
        raise ContribRejected(f"{name} fehlt oder ist keine Zahl")
    try:
        return int(v)
    except ValueError:
        raise ContribRejected(f"{name} ist keine Zahl") from None


def _check_position(item: dict[str, Any]) -> tuple[int, chess.Board]:
    h = _int(item.get("position_hash"), "position_hash")
    if not 0 <= h < 2**64:
        raise ContribRejected("position_hash außerhalb des Wertebereichs")
    fen = item.get("fen")
    if not isinstance(fen, str) or len(fen) > 100:
        raise ContribRejected("fen fehlt")
    try:
        board = chess.Board(fen)
    except ValueError:
        raise ContribRejected("fen ungültig") from None
    if not board.is_valid():
        raise ContribRejected("fen ist keine gültige Stellung")
    if chess.polyglot.zobrist_hash(board) != h:
        raise ContribRejected("position_hash passt nicht zur FEN")
    return h, board


def _check_score(item: dict[str, Any]) -> tuple[int | None, int | None]:
    cp, mate = item.get("cp"), item.get("mate")
    if (cp is None) == (mate is None):
        raise ContribRejected("genau eines von cp und mate angeben")
    if cp is not None:
        cp = _int(cp, "cp")
        if abs(cp) > eng_mod.MATE_CP:
            raise ContribRejected("cp außerhalb des Wertebereichs")
    if mate is not None:
        mate = _int(mate, "mate")
        if not 1 <= abs(mate) <= MAX_MATE:
            raise ContribRejected("mate außerhalb des Wertebereichs")
    return cp, mate


def _check_pv(item: dict[str, Any], board: chess.Board) -> list[str]:
    pv = item.get("pv") or []
    if isinstance(pv, str):
        pv = pv.split()
    if not isinstance(pv, list) or not pv or len(pv) > MAX_PV:
        raise ContribRejected("pv fehlt oder ist zu lang")
    b = board.copy(stack=False)
    for u in pv:
        try:
            mv = chess.Move.from_uci(str(u))
        except ValueError:
            raise ContribRejected("pv enthält keinen UCI-Zug") from None
        if mv not in b.legal_moves:
            raise ContribRejected("pv enthält einen illegalen Zug")
        b.push(mv)
    if (item.get("best_move") or pv[0]) != pv[0]:
        raise ContribRejected("best_move ist nicht der erste Zug der pv")
    return [str(u) for u in pv]


def check_contrib_item(item: dict[str, Any], version: str) -> tuple:
    """Prüft eine Bewertung und gibt die Zeile ohne ``user_id`` zurück, sonst ``ContribRejected``."""
    depth_v, mpv_v = BROWSER_VERSIONS[version]
    h, board = _check_position(item)
    depth = _int(item.get("depth"), "depth")
    multipv = _int(item.get("multipv", 1), "multipv")
    if depth != depth_v:
        raise ContribRejected(f"depth muss {depth_v} sein")
    if not 1 <= multipv <= mpv_v:
        raise ContribRejected(f"multipv muss zwischen 1 und {mpv_v} liegen")
    cp, mate = _check_score(item)
    pv = _check_pv(item, board)
    return (h, version, depth, multipv, pv[0], cp, mate, " ".join(pv))


def save_contrib(wh: Warehouse, user_id: uuid.UUID, version: str, items: list[dict[str, Any]]) -> dict[str, Any]:
    """Prüft alle Bewertungen (Wertebereich, Hash passt zur FEN, Stellung kommt in einer Partie des Nutzers vor) und
    speichert die gültigen in ``fact_eval_contrib``. Rate je Nutzer über ``contrib_bucket``."""
    if version not in BROWSER_VERSIONS:
        raise ContribRejected(f"engine_version unbekannt (erlaubt: {', '.join(sorted(BROWSER_VERSIONS))})")
    if not items or len(items) > MAX_CONTRIB_ITEMS:
        raise ContribRejected(f"1 bis {MAX_CONTRIB_ITEMS} Bewertungen je Anfrage")
    if not contrib_bucket.take(str(user_id), len(items)):
        raise RateLimited("Zu viele Bewertungen; bitte kurz warten")
    checked: list[tuple[int, tuple]] = []
    rejected: list[dict[str, Any]] = []
    for i, it in enumerate(items):
        try:
            if not isinstance(it, dict):
                raise ContribRejected("Eintrag ist kein Objekt")
            checked.append((i, check_contrib_item(it, version)))
        except ContribRejected as e:
            rejected.append({"index": i, "reason": str(e)})
    rows: list[tuple] = []
    if checked:
        with wh.cursor() as cur:
            mine = {
                r[0]
                for r in cur.execute(
                    "SELECT DISTINCT h FROM (SELECT hash_before AS h FROM fact_move WHERE user_id = $u "
                    "UNION ALL SELECT hash_after FROM fact_move WHERE user_id = $u) "
                    "WHERE list_contains($hs::UBIGINT[], h)",
                    {"u": user_id, "hs": list({r[0] for _, r in checked})},
                ).fetchall()
            }
        for i, r in checked:
            if r[0] in mine:
                rows.append(r)
            else:
                rejected.append({"index": i, "reason": "Stellung kommt in keiner deiner Partien vor"})
        rejected.sort(key=lambda x: x["index"])
    if rows:
        with wh.transaction() as cur:
            cur.executemany(
                "INSERT INTO fact_eval_contrib (user_id, position_hash, engine_version, depth, multipv, best_move, cp, "
                "mate, pv) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING",
                [(user_id, *r) for r in rows],
            )
    return {"accepted": len(rows), "rejected": rejected}
