"""Zugklassen (L5) in der Datenbank: laden, klassifizieren (``classify.py``), schreiben, abfragen.

**Wann wird geschrieben?** Im Analyse-Worker, nicht beim Abruf: direkt nach Durchgang 2 einer Partie (in derselben
Transaktion wie die Bewertungen) und, nach einer Regeländerung (``CLASSIFY_VERSION``) oder neuer Engine, als eigenes
Paket ohne Engine (``pending_games``). So bleibt der Worker der einzige Schreiber, die Zählungen je Filter laufen über
gespeicherte Zeilen, und ``GET`` ändert nichts. Fehlt für eine Partie noch der aktuelle Stand, rechnet
``game_classes`` die Klassen beim Abruf aus ``fact_eval`` (ohne zu speichern, ``"source": "live"``).
"""

from __future__ import annotations

import uuid
from collections.abc import Iterable
from datetime import UTC, datetime
from typing import Any

import duckdb

from ..accuracy import game_accuracy, move_accuracy, win_percent
from . import analysis as an
from . import classify as cl
from .db import Warehouse
from .engine import Line
from .queries import Filters, game_where

GameClasses = tuple[list[cl.MoveClass], dict[int, str]]  # Klassen, Ply -> Engine-Version der Bewertung davor


def pending_games(
    cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, limit: int | None, v1: str, v2: str, n: int = 200
) -> list[str]:
    """Partien im Umfang mit fertigem Durchgang 2, aber ohne Klassen der aktuellen Regel- und Engine-Version."""
    sql = (
        f"{an.SCOPE_CTE} SELECT s.game_key FROM scope s "  # noqa: S608 (feste Teile, Werte als Parameter)
        "WHERE EXISTS (SELECT 1 FROM fact_analysis_game a WHERE a.user_id = $uid AND a.game_key = s.game_key "
        "AND a.pass = 2 AND a.engine_version = $v2) "
        "AND NOT EXISTS (SELECT 1 FROM fact_move_class_game c WHERE c.user_id = $uid AND c.game_key = s.game_key "
        "AND c.rule_version = $rv AND c.engine_version = $v1) ORDER BY s.end_time DESC, s.game_key LIMIT $n"
    )
    return [
        r[0]
        for r in cur.execute(
            sql, {"uid": user_id, "lim": limit or an.NO_LIMIT, "v1": v1, "v2": v2, "rv": cl.CLASSIFY_VERSION, "n": n}
        ).fetchall()
    ]


def users_pending(cur: duckdb.DuckDBPyConnection, v1: str, v2: str) -> list[str]:
    """Nutzer mit Partien, deren Klassen fehlen oder veraltet sind (für den Neustart nach einer Regeländerung)."""
    return [
        str(r[0])
        for r in cur.execute(
            "SELECT DISTINCT a.user_id FROM fact_analysis_game a WHERE a.pass = 2 AND a.engine_version = $v2 "
            "AND NOT EXISTS (SELECT 1 FROM fact_move_class_game c WHERE c.user_id = a.user_id "
            "AND c.game_key = a.game_key AND c.rule_version = $rv AND c.engine_version = $v1)",
            {"v1": v1, "v2": v2, "rv": cl.CLASSIFY_VERSION},
        ).fetchall()
    ]


def compute(
    cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, game_keys: list[str], v1: str, v2: str
) -> dict[str, GameClasses]:
    """Klassen der Partien aus den gespeicherten Bewertungen (Durchgang 2 vor Durchgang 1)."""
    if not game_keys:
        return {}
    meta = {
        gk: (be, re)
        for gk, be, re in cur.execute(
            "SELECT game_key, book_exit_ply, rep_exit_ply FROM fact_game "
            "WHERE user_id = ? AND list_contains(?, game_key)",
            [user_id, game_keys],
        ).fetchall()
    }
    per_game = an.game_moves(cur, user_id, game_keys)
    hashes = {h for rows in per_game.values() for m, _, _ in rows for h in (m.hash_before, m.hash_after)}
    ev1 = an.load_evals(cur, hashes, v1)
    ev2 = an.load_evals(cur, hashes, v2)

    def lines_for(h: int) -> list[Line] | None:
        return ev2.get(h) or ev1.get(h)

    out: dict[str, GameClasses] = {}
    for gk, rows in per_game.items():
        if gk not in meta:
            continue
        moves = [cl.GameMove(m, uci, fen) for m, fen, uci in rows]
        classes = cl.classify_game(moves, lines_for, *meta[gk])
        hb = {m.ply: m.hash_before for m, _, _ in rows}
        versions = {c.ply: (v2 if hb[c.ply] in ev2 else v1) for c in classes if c.cls != "book"}
        out[gk] = (classes, versions)
    return out


def write(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, results: dict[str, GameClasses], v1: str) -> int:
    """Ersetzt die Klassen der Partien (alle Zeilen je Partie neu). Läuft in der Transaktion des Aufrufers."""
    if not results:
        return 0
    keys = list(results)
    now = datetime.now(UTC)
    cur.execute("DELETE FROM fact_move_class WHERE user_id = ? AND list_contains(?, game_key)", [user_id, keys])
    cur.execute("DELETE FROM fact_move_class_game WHERE user_id = ? AND list_contains(?, game_key)", [user_id, keys])
    rows = [
        (
            user_id,
            gk,
            c.ply,
            c.cls,
            c.win_before,
            c.win_after,
            c.best_move,
            versions.get(c.ply),
            cl.CLASSIFY_VERSION,
            now,
        )
        for gk, (classes, versions) in results.items()
        for c in classes
    ]
    if rows:
        cur.executemany(
            "INSERT INTO fact_move_class (user_id, game_key, ply, class, win_before, win_after, best_move, "
            "engine_version, rule_version, classified_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            rows,
        )
    cur.executemany(
        "INSERT INTO fact_move_class_game (user_id, game_key, rule_version, engine_version, moves, classified_at) "
        "VALUES (?, ?, ?, ?, ?, ?)",
        [(user_id, gk, cl.CLASSIFY_VERSION, v1, len(classes), now) for gk, (classes, _) in results.items()],
    )
    return len(rows)


def classify_and_write(
    cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, game_keys: Iterable[str], v1: str, v2: str
) -> int:
    return write(cur, user_id, compute(cur, user_id, list(game_keys), v1, v2), v1)


# ───────── Abfragen


def _row(
    ply: int, color: str, by_me: bool, san: str, uci: str, c: cl.MoveClass | None, version: str | None
) -> dict[str, Any]:
    loss = c.loss if c else None
    return {
        "ply": ply,
        "color": color,
        "by_me": by_me,
        "san": san,
        "uci": uci,
        "class": c.cls if c else None,
        "win_before": None if c is None or c.win_before is None else round(c.win_before, 2),
        "win_after": None if c is None or c.win_after is None else round(c.win_after, 2),
        "loss": None if loss is None else round(loss, 2),
        "best_move": c.best_move if c else None,
        "engine_version": version,
    }


def owns_game(wh: Warehouse, user_id: uuid.UUID, game_key: str) -> bool:
    with wh.cursor() as cur:
        sql = "SELECT 1 FROM fact_game WHERE user_id = ? AND game_key = ?"
        return cur.execute(sql, [user_id, game_key]).fetchone() is not None


def accuracy(moves: list[dict[str, Any]]) -> dict[str, float | None]:
    """Genauigkeit je Farbe (Lichess-Formel) aus den bewerteten Zügen, Buchzüge zählen nicht."""
    out: dict[str, float | None] = {}
    for color in ("w", "b"):
        accs = [
            move_accuracy(m["win_before"], m["win_after"])
            for m in moves
            if m["color"] == color and m["win_before"] is not None and m["win_after"] is not None
        ]
        out[color] = round(game_accuracy(accs), 1) if accs else None
    return out


def _good_moves(lines: list[Line] | None, color: str) -> list[str]:
    """Erste Züge der Linien, die weniger als eine Ungenauigkeit kosten: beim Nachspielen richtig."""
    if not lines:
        return []
    sign = 1 if color == "w" else -1
    wins = [win_percent(sign * line.white_cp()) for line in lines]
    return [ln.best_move for ln, w in zip(lines, wins, strict=True) if ln.best_move and wins[0] - w < cl.INACCURACY]


def game_classes(
    cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, game_key: str, v1: str | None, v2: str | None
) -> dict[str, Any] | None:
    """Klassen je Halbzug einer eigenen Partie; ``None``, wenn die Partie dem Nutzer nicht gehört.

    ``source``: ``stored`` (aktuelle Regel- und Engine-Version gespeichert), ``live`` (aus ``fact_eval`` gerechnet,
    weil der Worker die Partie noch nicht klassifiziert hat) oder ``none`` (ohne Engine-Version nichts zu rechnen).
    """
    own = cur.execute("SELECT 1 FROM fact_game WHERE user_id = ? AND game_key = ?", [user_id, game_key]).fetchone()
    if own is None:
        return None
    moves = cur.execute(
        "SELECT ply, color, by_me, san, uci, hash_before FROM fact_move "
        "WHERE user_id = ? AND game_key = ? ORDER BY ply",
        [user_id, game_key],
    ).fetchall()
    marker = cur.execute(
        "SELECT rule_version, engine_version FROM fact_move_class_game WHERE user_id = ? AND game_key = ?",
        [user_id, game_key],
    ).fetchone()
    current = marker is not None and marker[0] == cl.CLASSIFY_VERSION and (v1 is None or marker[1] == v1)
    by_ply: dict[int, tuple[cl.MoveClass, str | None]] = {}
    if current:
        source = "stored"
        for ply, cls, wb, wa, best, ev in cur.execute(
            "SELECT ply, class, win_before, win_after, best_move, engine_version FROM fact_move_class "
            "WHERE user_id = ? AND game_key = ?",
            [user_id, game_key],
        ).fetchall():
            by_ply[ply] = (cl.MoveClass(ply, cls, wb, wa, best), ev)
    elif v1 and v2:
        source = "live"
        classes, versions = compute(cur, user_id, [game_key], v1, v2).get(game_key, ([], {}))
        by_ply = {c.ply: (c, versions.get(c.ply)) for c in classes}
    else:
        source = "none"
    bad = {r[5] for r in moves if r[0] in by_ply and by_ply[r[0]][0].cls in cl.BAD}
    lines = {**an.load_evals(cur, bad, v1), **an.load_evals(cur, bad, v2)} if v1 and v2 else {}
    out_moves = []
    for ply, color, by_me, san, uci, h in moves:
        c, ev = by_ply.get(ply, (None, None))
        row = _row(ply, color, by_me, san, uci, c, ev)
        row["good_moves"] = _good_moves(lines.get(h), color) if c and c.cls in cl.BAD else []
        out_moves.append(row)
    return {
        "game_key": game_key,
        "rule_version": cl.CLASSIFY_VERSION,
        "source": source,
        "accuracy": accuracy(out_moves),
        "moves": out_moves,
    }


def counts(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, f: Filters) -> dict[str, Any]:
    """Zahl der Züge je Klasse (eigene und gegnerische), nur aktuelle Regelversion, mit den Insights-Filtern."""
    where, params = game_where(user_id, f)
    games_sql = f"SELECT game_key FROM v_game WHERE {where}"  # noqa: S608 (feste Ausdrücke, Werte als Parameter)
    rows = cur.execute(
        f"SELECT m.by_me, c.class, count(*) FROM fact_move_class c JOIN fact_move m "  # noqa: S608
        "ON m.user_id = c.user_id AND m.game_key = c.game_key AND m.ply = c.ply "
        f"WHERE c.user_id = ? AND c.rule_version = ? AND c.game_key IN ({games_sql}) GROUP BY ALL",
        [user_id, cl.CLASSIFY_VERSION, *params],
    ).fetchall()
    games = cur.execute(
        f"SELECT count(*) FROM fact_move_class_game WHERE user_id = ? AND rule_version = ? "  # noqa: S608
        f"AND game_key IN ({games_sql})",
        [user_id, cl.CLASSIFY_VERSION, *params],
    ).fetchone()
    mine = dict.fromkeys(cl.CLASSES, 0)
    theirs = dict.fromkeys(cl.CLASSES, 0)
    for by_me, cls, n in rows:
        (mine if by_me else theirs)[cls] = n
    return {
        "rule_version": cl.CLASSIFY_VERSION,
        "games": games[0] if games else 0,
        "moves": {"me": sum(mine.values()), "opponent": sum(theirs.values())},
        "me": mine,
        "opponent": theirs,
    }


def classified_games(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, limit: int | None) -> int:
    """Partien im Umfang mit Klassen der aktuellen Regelversion (für den Status)."""
    row = cur.execute(
        f"{an.SCOPE_CTE} SELECT count(*) FROM scope s JOIN fact_move_class_game c "  # noqa: S608
        "ON c.game_key = s.game_key AND c.user_id = $uid WHERE c.rule_version = $rv",
        {"uid": user_id, "lim": limit or an.NO_LIMIT, "rv": cl.CLASSIFY_VERSION},
    ).fetchone()
    return row[0] if row else 0
