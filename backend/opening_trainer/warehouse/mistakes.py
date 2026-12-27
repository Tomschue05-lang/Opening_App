"""Insights „Fehler“: Fehler je Spielphase und in Zeitnot, übersehene Taktik, verschenkte Gewinnstellungen.

Nur klassifizierte Partien (L5) der aktuellen Regelversion zählen. Jede Zahl nennt ihre Grundlage und bringt die
neuesten Stellen als ``(game_key, ply)`` mit, damit man sie ansehen kann.
"""

from __future__ import annotations

import uuid
from typing import Any

import duckdb

from . import classify as cl
from .queries import Filters, game_where
from .structure import PRESSURE

EXAMPLES = 20


def _share(k: int, n: int) -> float | None:
    return round(k / n, 4) if n else None


def overview(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, f: Filters) -> dict[str, Any]:
    where, params = game_where(user_id, f)
    base = (
        f"WITH g AS (SELECT v.game_key, v.end_time, v.end_local, v.opening, v.result, v.base_seconds, "  # noqa: S608
        "tc.per_move FROM v_game v JOIN dim_time_control tc ON tc.tc_id = v.tc_id "
        "JOIN fact_move_class_game d ON d.user_id = v.user_id AND d.game_key = v.game_key AND d.rule_version = ? "
        f"WHERE v.game_key IN (SELECT game_key FROM v_game WHERE {where}) AND v.user_id = ?), "
        # Restzeit vor dem Zug = Uhr nach dem eigenen Zug davor, vor dem ersten die Grundzeit (wie time_stats)
        "mv AS (SELECT m.game_key, m.ply, m.phase, m.san, CASE WHEN g.per_move OR g.base_seconds <= 0 THEN NULL "
        "WHEN m.ply < 2 THEN false ELSE lag(m.clock_ms) OVER (PARTITION BY m.game_key ORDER BY m.ply) "
        "< ? * g.base_seconds * 1000 END AS pressure "
        "FROM fact_move m JOIN g ON g.game_key = m.game_key WHERE m.user_id = ? AND m.by_me), "
        "c AS (SELECT mv.*, k.class, k.win_before, k.win_after, g.end_time, g.end_local, g.opening, g.result FROM mv "
        "JOIN g ON g.game_key = mv.game_key JOIN fact_move_class k ON k.user_id = ? AND k.game_key = mv.game_key "
        "AND k.ply = mv.ply WHERE k.class <> 'book') "
    )
    bp = [cl.CLASSIFY_VERSION, *params, user_id, PRESSURE, user_id, user_id]
    row = cur.execute(
        base + "SELECT count(*) FROM g",  # noqa: S608
        bp,
    ).fetchone()
    games = row[0] if row else 0
    counts = cur.execute(
        base + "SELECT phase, pressure, count(*), count(*) FILTER (WHERE class = 'blunder'), "  # noqa: S608
        "count(*) FILTER (WHERE list_contains(?, class)) FROM c GROUP BY ALL",
        [*bp, list(cl.BAD)],
    ).fetchall()

    def spots(cond: str, args: list[Any], join: str = "") -> list[dict[str, Any]]:
        """Die neuesten Stellen, höchstens eine je Partie (die teuerste)."""
        rows = cur.execute(
            f"{base} SELECT c.game_key, c.ply, c.san, c.end_local, c.opening, c.win_before - c.win_after "  # noqa: S608
            f"FROM c {join} WHERE {cond} QUALIFY row_number() OVER (PARTITION BY c.game_key "
            "ORDER BY c.win_before - c.win_after DESC, c.ply) = 1 ORDER BY c.end_time DESC, c.game_key LIMIT ?",
            [*bp, *args, EXAMPLES],
        ).fetchall()
        return [
            {"game_key": k, "ply": p, "san": s, "date": d.date().isoformat() if d else None, "opening": o, "loss": x}
            for k, p, s, d, o, x in rows
        ]

    def group(sel: list[tuple]) -> dict[str, Any]:
        n, blunders, bad = (sum(r[i] for r in sel) for i in (2, 3, 4))
        return {"moves": n, "blunders": blunders, "mistakes": bad, "rate": _share(bad, n)}

    bad = "list_contains(?, c.class)"
    phases = [
        {
            "phase": p,
            **group([r for r in counts if r[0] == p]),
            "spots": spots(f"{bad} AND c.phase = ?", [list(cl.BAD), p]),
        }
        for p in ("opening", "middlegame", "endgame")
    ]
    motifs = cur.execute(
        base + "SELECT t.motif, count(*) FROM fact_tactic t JOIN c ON c.game_key = t.game_key AND c.ply = t.ply "  # noqa: S608
        "WHERE t.user_id = ? AND t.kind = 'missed' GROUP BY 1 ORDER BY 2 DESC, 1",
        [*bp, user_id],
    ).fetchall()
    tactics = [
        {
            "motif": m,
            "count": n,
            "spots": spots(
                "t.motif = ?",
                [user_id, m],
                "JOIN fact_tactic t ON t.user_id = ? AND t.kind = 'missed' AND t.game_key = c.game_key "
                "AND t.ply = c.ply",
            ),
        }
        for m, n in motifs
    ]
    won = (
        cur.execute(
            base + "SELECT count(*), count(*) FILTER (WHERE result <> 'win') FROM "  # noqa: S608
            "(SELECT game_key, any_value(result) AS result FROM c GROUP BY game_key "
            "HAVING max(greatest(win_before, win_after)) >= ?)",
            [*bp, cl.WINNING],
        ).fetchone()
        or (0, 0)
    )
    return {
        "rule_version": cl.CLASSIFY_VERSION,
        "games": games,
        "phases": phases,
        "tactics": tactics,
        "won": {
            "reached": won[0],
            "wasted": won[1],
            "rate": _share(won[1], won[0]),
            # der Zug, mit dem der Gewinn weg war; wer in Gewinnstellung auf Zeit verliert, hat keinen
            "spots": spots("c.result <> 'win' AND c.win_before >= ? AND c.win_after < ?", [cl.WINNING, cl.WINNING]),
        },
        "pressure": {
            "threshold": PRESSURE,
            "with": group([r for r in counts if r[1] is True]),
            "without": group([r for r in counts if r[1] is False]),
            "spots": spots(f"{bad} AND c.pressure", [list(cl.BAD)]),
        },
    }
