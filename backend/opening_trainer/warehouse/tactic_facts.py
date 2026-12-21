"""Taktik-Motive (L6) in der Datenbank: aus Zugklassen und gespeicherten Linien suchen (``tactics.py``), schreiben,
abfragen.

**Welche Züge:** nur Halbzüge mit Klasse ``mistake``, ``blunder`` oder ``missed`` (L5) und Verlust ≥
``tactics.MIN_SWING`` Prozentpunkte Gewinnchance, für beide Seiten. Je Zug zwei Richtungen:

- ``missed``: Die beste Linie der Stellung **vor** dem Zug hatte das Motiv, gespielt wurde ein anderer Zug.
- ``allowed``: Die beste Linie der Stellung **nach** dem Zug (Gegner am Zug) hat das Motiv; ``exploited`` sagt, ob
  der Gegner ihren ersten Zug auch gespielt hat.

Aus Sicht des Nutzers ergibt das: selbst verpasst (eigene Züge, ``missed``), vom Gegner übersehen (Züge des Gegners,
``missed``), selbst übersehen (eigene Züge, ``allowed``; mit ``exploited`` = der Gegner hat es genutzt).

**Wann wird geschrieben?** Wie bei den Zugklassen im Analyse-Worker: nach Durchgang 2 in derselben Transaktion, und
nach einer Regeländerung (``TACTICS_VERSION``) oder neuer Engine als Paket „Durchgang 3“ ohne Engine. ``GET`` ändert
nichts; fehlt der aktuelle Stand, rechnet ``game_tactics`` beim Abruf (``"source": "live"``).
"""

from __future__ import annotations

import uuid
from collections.abc import Iterable
from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Any

import chess
import duckdb

from . import analysis as an
from . import move_classes as mc
from . import tactics as tc
from .engine import Line
from .queries import Filters, game_where

TRIGGER_CLASSES = ("mistake", "blunder", "missed")
PV_STORE = 6  # gespeicherte Halbzüge der Linie


@dataclass(frozen=True)
class TacticRow:
    ply: int
    motif: str
    kind: str
    gain_cp: int
    piece: str
    targets: str
    pv: str
    exploited: bool | None
    engine_version: str | None


def _best(lines: list[Line] | None) -> Line | None:
    if not lines:
        return None
    best = min(lines, key=lambda line: line.multipv)
    return best if best.pv else None


def _capture(fen: str, uci: str) -> tuple[chess.Square, int] | None:
    board = chess.Board(fen)
    mv = chess.Move.from_uci(uci)
    if not board.is_capture(mv):
        return None
    pt = chess.PAWN if board.is_en_passant(mv) else board.piece_type_at(mv.to_square)
    return mv.to_square, tc.VALUE[pt or chess.PAWN]


def detect_game(
    rows: list[tuple[an.MoveRow, str, str]],
    classes: list[mc.cl.MoveClass],
    lines_for: Any,
    version_for: Any,
) -> list[TacticRow]:
    """Motive einer Partie. ``rows`` wie ``analysis.game_moves`` (MoveRow, FEN davor, UCI), ``classes`` aus L5,
    ``lines_for(hash)`` die genaueste Bewertung, ``version_for(hash)`` deren Engine-Version."""
    by_ply = {c.ply: c for c in classes}
    out: list[TacticRow] = []
    for idx, (m, fen, uci) in enumerate(rows):
        c = by_ply.get(m.ply)
        if c is None or c.cls not in TRIGGER_CLASSES or c.loss is None or c.loss < tc.MIN_SWING:
            continue
        prev = rows[idx - 1] if idx > 0 and rows[idx - 1][0].ply == m.ply - 1 else None
        nxt = rows[idx + 1] if idx + 1 < len(rows) and rows[idx + 1][0].ply == m.ply + 1 else None
        # verpasst: beste Linie vor dem Zug
        best = _best(lines_for(m.hash_before))
        if best is not None and best.best_move != uci:
            ctx = tc.make_ctx(
                chess.Board(fen),
                best.pv,
                line=best,
                prev_capture=_capture(prev[1], prev[2]) if prev else None,
                played=uci,
            )
            out += _rows(m.ply, "missed", tc.detect(ctx), best, None, version_for(m.hash_before))
        # zugelassen: beste Linie des Gegners nach dem Zug
        reply = _best(lines_for(m.hash_after))
        if reply is not None:
            after = chess.Board(fen)
            after.push(chess.Move.from_uci(uci))
            ctx = tc.make_ctx(after, reply.pv, line=reply, prev_capture=_capture(fen, uci))
            exploited = nxt is not None and nxt[2] == reply.best_move
            out += _rows(m.ply, "allowed", tc.detect(ctx), reply, exploited, version_for(m.hash_after))
    return out


def _rows(
    ply: int, kind: str, hits: list[tc.Hit], line: Line, exploited: bool | None, version: str | None
) -> list[TacticRow]:
    pv = " ".join(line.pv[:PV_STORE])
    return [
        TacticRow(ply, h.motif, kind, h.gain_cp, h.piece, " ".join(h.targets), pv, exploited, version) for h in hits
    ]


def compute(
    cur: duckdb.DuckDBPyConnection,
    user_id: uuid.UUID,
    game_keys: list[str],
    v1: str,
    v2: str,
    classes: dict[str, mc.GameClasses] | None = None,
) -> dict[str, list[TacticRow]]:
    """Motive der Partien aus Zugklassen (``classes`` oder neu aus ``move_classes.compute``) und ``fact_eval``."""
    if not game_keys:
        return {}
    if classes is None:
        classes = mc.compute(cur, user_id, game_keys, v1, v2)
    per_game = an.game_moves(cur, user_id, [g for g in game_keys if g in classes])
    hashes = {h for rows in per_game.values() for m, _, _ in rows for h in (m.hash_before, m.hash_after)}
    ev1 = an.load_evals(cur, hashes, v1)
    ev2 = an.load_evals(cur, hashes, v2)

    def lines_for(h: int) -> list[Line] | None:
        return ev2.get(h) or ev1.get(h)

    def version_for(h: int) -> str:
        return v2 if h in ev2 else v1

    return {gk: detect_game(rows, classes[gk][0], lines_for, version_for) for gk, rows in per_game.items()}


def write(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, results: dict[str, list[TacticRow]], v1: str) -> int:
    """Ersetzt die Motive der Partien. Läuft in der Transaktion des Aufrufers."""
    if not results:
        return 0
    keys = list(results)
    now = datetime.now(UTC)
    cur.execute("DELETE FROM fact_tactic WHERE user_id = ? AND list_contains(?, game_key)", [user_id, keys])
    cur.execute("DELETE FROM fact_tactic_game WHERE user_id = ? AND list_contains(?, game_key)", [user_id, keys])
    rows = [
        (
            user_id,
            gk,
            r.ply,
            r.motif,
            r.kind,
            r.gain_cp,
            r.piece,
            r.targets,
            r.pv,
            r.exploited,
            r.engine_version,
            tc.TACTICS_VERSION,
            now,
        )
        for gk, hits in results.items()
        for r in hits
    ]
    if rows:
        cur.executemany(
            "INSERT INTO fact_tactic (user_id, game_key, ply, motif, kind, gain_cp, piece, targets, pv, exploited, "
            "engine_version, rule_version, detected_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            rows,
        )
    cur.executemany(
        "INSERT INTO fact_tactic_game (user_id, game_key, rule_version, engine_version, tactics, detected_at) "
        "VALUES (?, ?, ?, ?, ?, ?)",
        [(user_id, gk, tc.TACTICS_VERSION, v1, len(hits), now) for gk, hits in results.items()],
    )
    return len(rows)


def classify_and_detect(
    cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, game_keys: Iterable[str], v1: str, v2: str
) -> int:
    """Zugklassen (L5) und Motive (L6) der Partien neu rechnen und schreiben; Rückgabe: klassifizierte Halbzüge."""
    keys = list(game_keys)
    classes = mc.compute(cur, user_id, keys, v1, v2)
    n = mc.write(cur, user_id, classes, v1)
    write(cur, user_id, compute(cur, user_id, keys, v1, v2, classes), v1)
    return n


def pending_games(
    cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, limit: int | None, v1: str, v2: str, n: int = 200
) -> list[str]:
    """Partien im Umfang mit fertigem Durchgang 2, aber ohne Motive der aktuellen Regel- und Engine-Version."""
    sql = (
        f"{an.SCOPE_CTE} SELECT s.game_key FROM scope s "  # noqa: S608 (feste Teile, Werte als Parameter)
        "WHERE EXISTS (SELECT 1 FROM fact_analysis_game a WHERE a.user_id = $uid AND a.game_key = s.game_key "
        "AND a.pass = 2 AND a.engine_version = $v2) "
        "AND NOT EXISTS (SELECT 1 FROM fact_tactic_game t WHERE t.user_id = $uid AND t.game_key = s.game_key "
        "AND t.rule_version = $rv AND t.engine_version = $v1) ORDER BY s.end_time DESC, s.game_key LIMIT $n"
    )
    params = {"uid": user_id, "lim": limit or an.NO_LIMIT, "v1": v1, "v2": v2, "rv": tc.TACTICS_VERSION, "n": n}
    return [r[0] for r in cur.execute(sql, params).fetchall()]


def users_pending(cur: duckdb.DuckDBPyConnection, v1: str, v2: str) -> list[str]:
    """Nutzer mit Partien, deren Motive fehlen oder veraltet sind (für den Neustart nach einer Regeländerung)."""
    return [
        str(r[0])
        for r in cur.execute(
            "SELECT DISTINCT a.user_id FROM fact_analysis_game a WHERE a.pass = 2 AND a.engine_version = $v2 "
            "AND NOT EXISTS (SELECT 1 FROM fact_tactic_game t WHERE t.user_id = a.user_id "
            "AND t.game_key = a.game_key AND t.rule_version = $rv AND t.engine_version = $v1)",
            {"v1": v1, "v2": v2, "rv": tc.TACTICS_VERSION},
        ).fetchall()
    ]


# ───────── Abfragen


def _json(r: TacticRow) -> dict[str, Any]:
    return {
        "motif": r.motif,
        "kind": r.kind,
        "gain_cp": r.gain_cp,
        "piece": r.piece,
        "targets": r.targets.split() if r.targets else [],
        "pv": r.pv.split() if r.pv else [],
        "exploited": r.exploited,
    }


def game_tactics(
    cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, game_key: str, v1: str | None, v2: str | None
) -> tuple[str, dict[int, list[dict[str, Any]]]]:
    """Motive je Halbzug einer Partie (Besitz prüft der Aufrufer). ``source`` wie bei ``move_classes.game_classes``:
    ``stored``, ``live`` (aus ``fact_eval`` gerechnet) oder ``none``."""
    marker = cur.execute(
        "SELECT rule_version, engine_version FROM fact_tactic_game WHERE user_id = ? AND game_key = ?",
        [user_id, game_key],
    ).fetchone()
    current = marker is not None and marker[0] == tc.TACTICS_VERSION and (v1 is None or marker[1] == v1)
    if current:
        hits = [
            TacticRow(*r)
            for r in cur.execute(
                "SELECT ply, motif, kind, gain_cp, piece, targets, pv, exploited, engine_version FROM fact_tactic "
                "WHERE user_id = ? AND game_key = ? ORDER BY ply, kind, motif",
                [user_id, game_key],
            ).fetchall()
        ]
        source = "stored"
    elif v1 and v2:
        hits = compute(cur, user_id, [game_key], v1, v2).get(game_key, [])
        source = "live"
    else:
        return "none", {}
    out: dict[int, list[dict[str, Any]]] = {}
    for r in hits:
        out.setdefault(r.ply, []).append(_json(r))
    return source, out


def _per_kind(rows: list[tuple[Any, ...]], by_me: bool) -> dict[str, dict[str, int]]:
    out = {k: dict.fromkeys(tc.MOTIFS, 0) for k in tc.KINDS}
    for me, kind, motif, n, _ in rows:
        if me == by_me and kind in out and motif in out[kind]:
            out[kind][motif] = n
    return out


def counts(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, f: Filters) -> dict[str, Any]:
    """Zahl der Motive je Richtung und Motiv (eigene und gegnerische Züge), nur aktuelle Regelversion, mit den
    Insights-Filtern; dazu „je 100 Partien“ für die eigenen Züge (Basis: Partien mit gesuchten Motiven)."""
    where, params = game_where(user_id, f)
    games_sql = f"SELECT game_key FROM v_game WHERE {where}"  # noqa: S608 (feste Ausdrücke, Werte als Parameter)
    rows = cur.execute(
        "SELECT m.by_me, t.kind, t.motif, count(*), count(*) FILTER (WHERE t.exploited) "  # noqa: S608
        "FROM fact_tactic t JOIN fact_move m ON m.user_id = t.user_id AND m.game_key = t.game_key AND m.ply = t.ply "
        f"WHERE t.user_id = ? AND t.rule_version = ? AND t.game_key IN ({games_sql}) GROUP BY ALL",
        [user_id, tc.TACTICS_VERSION, *params],
    ).fetchall()
    games_row = cur.execute(
        f"SELECT count(*) FROM fact_tactic_game WHERE user_id = ? AND rule_version = ? "  # noqa: S608
        f"AND game_key IN ({games_sql})",
        [user_id, tc.TACTICS_VERSION, *params],
    ).fetchone()
    games = games_row[0] if games_row else 0
    me = _per_kind(rows, True)
    exploited = dict.fromkeys(tc.MOTIFS, 0)
    for by_me, kind, motif, _, n_exp in rows:
        if by_me and kind == "allowed" and motif in exploited:
            exploited[motif] = n_exp
    per_100 = {k: {mo: round(n * 100 / games, 1) for mo, n in v.items()} for k, v in me.items()} if games else None
    return {
        "rule_version": tc.TACTICS_VERSION,
        "motifs": list(tc.MOTIFS),
        "games": games,
        "me": me,
        "opponent": _per_kind(rows, False),
        "exploited": exploited,
        "per_100_games": per_100,
    }
