"""Endspiele (L7): Eintritt, Typ und Material-Signatur aus den Zügen, Bewertung beim Eintritt aus ``fact_eval``.

**Regel (``RULE_VERSION`` ``e1``), Begründung und Grenzen: ``docs/spikes/l7-endspiele.md``.**

- **Endspiel** = Stellung mit höchstens ``MAX_PIECES`` (4) Figuren insgesamt (Springer, Läufer, Türme, Damen beider
  Seiten; Könige und Bauern zählen nicht). Eintritt = erster Halbzug, dessen Stellung (vor dem Zug) das erfüllt.
  Das Endspiel zählt nur, wenn danach noch mindestens ``MIN_PLIES`` (4) Halbzüge gespielt wurden. Ohne Figuren und
  ohne Bauern (König gegen König) ist es keins. Eine Zeile je Partie.
- **Typ** nach den Figurenarten beim Eintritt (beide Seiten): keine Figur → ``pawn``; nur Damen → ``queen``; nur
  Türme → ``rook``; nur Springer/Läufer → ``minor``; sonst ``mixed``. Der Typ wird beim Eintritt festgelegt und
  ändert sich bei späteren Abtäuschen nicht.
- **Signatur** aus Sicht des Nutzers: eigene Figuren (``Q R B N``, je Stück ein Buchstabe) und ``+nP`` für die
  Bauern, dann ``-`` und dasselbe für den Gegner, z. B. ``R+3P-R+2P`` oder ``B-N+P``.
- **Gewinnchance beim Eintritt** (``win_at_entry``, 0–100, Sicht des Nutzers, ``accuracy.win_percent``): die beste
  Linie (MultiPV 1) der Eintrittsstellung in ``fact_eval``, bei mehreren Engine-Versionen die tiefste. Ohne
  Bewertung bleibt sie NULL; Typ und Score gelten trotzdem.

**Wann wird geschrieben?** Im Analyse-Worker (einziger Schreiber, wie L5): als Paket ohne Engine für Partien ohne
Stand der aktuellen Regel (``pending_games``) und gleich nach Durchgang 1 einer Partie, wenn die Bewertung da ist.
``GET`` ändert nichts.
"""

from __future__ import annotations

import uuid
from collections.abc import Iterable
from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Any

import chess
import duckdb

from ..accuracy import win_percent
from . import analysis as an
from .classify import LOSING, WINNING
from .db import fetch_row
from .engine import Line
from .moves import material
from .queries import Filters, game_where

# Bei jeder Änderung an Eintritt, Typ oder Signatur hochzählen → Worker rechnet neu (ohne Engine).
RULE_VERSION = "e1"
MAX_PIECES = 4
MIN_PLIES = 4
TYPES = ("pawn", "rook", "minor", "queen", "mixed")
MIN_N = 10  # unter dieser Zahl Partien ist eine Quote nur ein Hinweis (wie L3)

_ORDER = "QRBN"
_SYMBOL = {chess.QUEEN: "Q", chess.ROOK: "R", chess.BISHOP: "B", chess.KNIGHT: "N"}


@dataclass(frozen=True)
class Entry:
    ply: int
    type: str
    signature: str
    my_material: int
    opp_material: int
    fen: str


def piece_count(board: chess.Board) -> int:
    return (board.knights | board.bishops | board.rooks | board.queens).bit_count()


def endgame_type(board: chess.Board) -> str | None:
    """Typ der Stellung; ``None``, wenn sie kein Endspiel im Sinn der Regel ist (zu viele Figuren, nur Könige)."""
    n = piece_count(board)
    if n > MAX_PIECES:
        return None
    if n == 0:
        return "pawn" if board.pawns else None
    kinds = {
        t
        for t, bb in (
            (chess.QUEEN, board.queens),
            (chess.ROOK, board.rooks),
            (chess.BISHOP, board.bishops),
            (chess.KNIGHT, board.knights),
        )
        if bb
    }
    if kinds == {chess.QUEEN}:
        return "queen"
    if kinds == {chess.ROOK}:
        return "rook"
    if kinds <= {chess.BISHOP, chess.KNIGHT}:
        return "minor"
    return "mixed"


def side_signature(board: chess.Board, color: chess.Color) -> str:
    side = board.occupied_co[color]
    letters = "".join(
        _SYMBOL[t] * (bb & side).bit_count()
        for t, bb in (
            (chess.QUEEN, board.queens),
            (chess.ROOK, board.rooks),
            (chess.BISHOP, board.bishops),
            (chess.KNIGHT, board.knights),
        )
    )
    pawns = (board.pawns & side).bit_count()
    if pawns:
        letters += f"+{pawns}P" if letters else f"{pawns}P"
    return letters or "K"


def signature(board: chess.Board, me: chess.Color) -> str:
    return f"{side_signature(board, me)}-{side_signature(board, not me)}"


def find_entry(positions: Iterable[tuple[int, str]], plies: int, me: chess.Color) -> Entry | None:
    """Erster Halbzug (``ply``, FEN davor) im Endspiel, sonst ``None``. ``positions`` aufsteigend nach ``ply``."""
    for ply, fen in positions:
        board = chess.Board(fen)
        typ = endgame_type(board)
        if typ is None:
            continue
        if plies - ply < MIN_PLIES:
            return None  # das Endspiel beginnt zu spät, um gespielt zu werden
        mw, mb = material(board)
        mine, theirs = (mw, mb) if me == chess.WHITE else (mb, mw)
        return Entry(ply, typ, signature(board, me), mine, theirs, fen)
    return None


# ───────── Datenbank


@dataclass(frozen=True)
class GameEndgame:
    entry: Entry | None
    eval_cp: int | None = None
    win: float | None = None
    engine_version: str | None = None
    eval_done: bool = True


def _best_lines(cur: duckdb.DuckDBPyConnection, hashes: list[int]) -> dict[int, tuple[Line, str]]:
    """Beste Linie (MultiPV 1) je Stellung, bei mehreren Engine-Versionen die tiefste."""
    if not hashes:
        return {}
    rows = cur.execute(
        "SELECT position_hash, cp, mate, depth, engine_version FROM fact_eval "
        "WHERE multipv = 1 AND list_contains(?::UBIGINT[], position_hash) "
        "QUALIFY row_number() OVER (PARTITION BY position_hash ORDER BY depth DESC, engine_version) = 1",
        [hashes],
    ).fetchall()
    return {h: (Line(1, cp, mate, (), depth), ev) for h, cp, mate, depth, ev in rows}


def compute(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, game_keys: list[str]) -> dict[str, GameEndgame]:
    """Endspiel je Partie aus ``fact_move`` und ``fact_eval``. Partien ohne Endspiel haben ``entry = None``."""
    if not game_keys:
        return {}
    games = {
        gk: (color, plies)
        for gk, color, plies in cur.execute(
            "SELECT game_key, color, plies FROM fact_game WHERE user_id = ? AND list_contains(?, game_key)",
            [user_id, game_keys],
        ).fetchall()
    }
    # phase = 'endgame' (≤ 6 Figuren, ``moves.phase_of``) ist ein Vorfilter: unsere Regel (≤ 4) ist strenger.
    moves_by_game: dict[str, list[tuple[int, str, int]]] = {}
    for gk, ply, fen, hb in cur.execute(
        "SELECT game_key, ply, fen_before, hash_before FROM fact_move "
        "WHERE user_id = ? AND list_contains(?, game_key) AND phase = 'endgame' ORDER BY game_key, ply",
        [user_id, game_keys],
    ).fetchall():
        moves_by_game.setdefault(gk, []).append((ply, fen, hb))
    done1 = {
        r[0]
        for r in cur.execute(
            "SELECT DISTINCT game_key FROM fact_analysis_game WHERE user_id = ? AND pass = 1 "
            "AND list_contains(?, game_key)",
            [user_id, game_keys],
        ).fetchall()
    }
    entries: dict[str, tuple[Entry, int]] = {}
    for gk, rows in moves_by_game.items():
        if gk not in games:
            continue
        color, plies = games[gk]
        e = find_entry(((p, f) for p, f, _ in rows), plies, chess.WHITE if color == "w" else chess.BLACK)
        if e is not None:
            entries[gk] = (e, next(h for p, _, h in rows if p == e.ply))
    best = _best_lines(cur, [h for _, h in entries.values()])
    out: dict[str, GameEndgame] = {}
    for gk in games:
        if gk not in entries:
            out[gk] = GameEndgame(None)
            continue
        e, h = entries[gk]
        found = best.get(h)
        if found is None:
            # Durchgang 1 bewertet jede Stellung: ist er fertig und es fehlt trotzdem, gibt es nichts zu warten.
            out[gk] = GameEndgame(e, eval_done=gk in done1)
            continue
        line, version = found
        cp = line.white_cp() * (1 if games[gk][0] == "w" else -1)
        out[gk] = GameEndgame(e, round(cp), win_percent(cp), version)
    return out


def write(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, results: dict[str, GameEndgame]) -> int:
    """Ersetzt die Endspiele der Partien. Läuft in der Transaktion des Aufrufers."""
    if not results:
        return 0
    keys = list(results)
    now = datetime.now(UTC)
    cur.execute("DELETE FROM fact_endgame WHERE user_id = ? AND list_contains(?, game_key)", [user_id, keys])
    cur.execute("DELETE FROM fact_endgame_game WHERE user_id = ? AND list_contains(?, game_key)", [user_id, keys])
    rows = [
        (
            user_id,
            gk,
            r.entry.ply,
            RULE_VERSION,
            r.entry.type,
            r.entry.signature,
            r.entry.my_material,
            r.entry.opp_material,
            r.eval_cp,
            r.win,
            r.engine_version,
            now,
        )
        for gk, r in results.items()
        if r.entry is not None
    ]
    if rows:
        cur.executemany(
            "INSERT INTO fact_endgame (user_id, game_key, entry_ply, rule_version, type, signature, my_material, "
            "opp_material, eval_cp, win_at_entry, engine_version, computed_at) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            rows,
        )
    cur.executemany(
        "INSERT INTO fact_endgame_game (user_id, game_key, rule_version, eval_done, computed_at) "
        "VALUES (?, ?, ?, ?, ?)",
        [(user_id, gk, RULE_VERSION, r.eval_done, now) for gk, r in results.items()],
    )
    return len(rows)


def compute_and_write(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, game_keys: Iterable[str]) -> int:
    return write(cur, user_id, compute(cur, user_id, list(game_keys)))


_PENDING = (
    "(e.game_key IS NULL OR e.rule_version <> $rv OR (NOT e.eval_done AND EXISTS ("
    "SELECT 1 FROM fact_analysis_game a WHERE a.user_id = {uid} AND a.game_key = {gk} AND a.pass = 1)))"
)


def pending_games(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, limit: int | None, n: int = 200) -> list[str]:
    """Partien im Umfang ohne Endspiel-Stand der aktuellen Regel oder mit noch fehlender Bewertung (Durchgang 1 da)."""
    sql = (
        f"{an.SCOPE_CTE} SELECT s.game_key FROM scope s LEFT JOIN fact_endgame_game e "  # noqa: S608 (feste Teile)
        "ON e.user_id = $uid AND e.game_key = s.game_key "
        f"WHERE {_PENDING.format(uid='$uid', gk='s.game_key')} ORDER BY s.end_time DESC, s.game_key LIMIT $n"
    )
    return [
        r[0]
        for r in cur.execute(sql, {"uid": user_id, "lim": limit or an.NO_LIMIT, "rv": RULE_VERSION, "n": n}).fetchall()
    ]


def users_pending(cur: duckdb.DuckDBPyConnection) -> list[str]:
    """Nutzer mit Endspielen einer älteren Regelversion (für den Neustart nach einer Regeländerung).

    Wer noch nie analysiert hat (kein Stand), startet nichts von selbst: das macht der Nutzer mit „Analyse starten“.
    """
    rows = cur.execute("SELECT DISTINCT user_id FROM fact_endgame_game WHERE rule_version <> ?", [RULE_VERSION])
    return [str(r[0]) for r in rows.fetchall()]


# ───────── Abfrage


def _rate(n: int, k: int) -> dict[str, Any]:
    return {"n": n, "rate": None if n == 0 else round(k / n, 4), "low_n": n < MIN_N}


def empty_overview() -> dict[str, Any]:
    """Antwort ohne Warehouse-Datei oder ohne Partien."""
    return {
        "rule_version": RULE_VERSION,
        "thresholds": {"winning": WINNING, "losing": LOSING},
        "overall": {"games": 0, "score": None},
        "games_analysed": 0,
        "games_with_endgame": 0,
        "types": [
            {
                "type": t,
                "games": 0,
                "score": None,
                "low_n": True,
                "vs_overall": None,
                "evaluated": 0,
                "conversion": _rate(0, 0),
                "holding": _rate(0, 0),
            }
            for t in TYPES
        ],
    }


def overview(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, f: Filters) -> dict[str, Any]:
    """Score je Endspiel-Typ, Verwertung und Halten, verglichen mit dem Score aller Partien (gleiche Filter).

    - ``score``: Punktquote der Partien, die dieses Endspiel hatten (Sieg 1, Remis ½); ``vs_overall`` = Differenz zum
      Score aller Partien im Filter (``overall``), in Punkten (0–1).
    - ``conversion`` (Verwertung): unter den Partien mit ``win_at_entry`` ≥ 75 der Anteil gewonnener Partien.
    - ``holding`` (Halten): unter den Partien mit ``win_at_entry`` ≤ 25 der Anteil nicht verlorener Partien.
    - ``evaluated``: Partien dieses Typs mit Bewertung beim Eintritt (Grundlage von Verwertung und Halten).
    Jede Quote trägt ``n`` und ``low_n`` (n < 10: nur ein Hinweis).
    """
    where, params = game_where(user_id, f)
    total = fetch_row(cur.execute(f"SELECT count(*), avg(score) FROM v_game WHERE {where}", params))  # noqa: S608
    overall = {"games": total[0], "score": None if total[1] is None else round(float(total[1]), 4)}
    rows = cur.execute(
        "SELECT e.type, count(*), avg(g.score), count(e.win_at_entry), "  # noqa: S608 (feste Ausdrücke)
        "count(*) FILTER (WHERE e.win_at_entry >= ?), "
        "count(*) FILTER (WHERE e.win_at_entry >= ? AND g.result = 'win'), "
        "count(*) FILTER (WHERE e.win_at_entry <= ?), "
        "count(*) FILTER (WHERE e.win_at_entry <= ? AND g.result <> 'loss') "
        "FROM fact_endgame e JOIN v_game g ON g.user_id = e.user_id AND g.game_key = e.game_key "
        f"WHERE e.rule_version = ? AND e.game_key IN (SELECT game_key FROM v_game WHERE {where}) "
        "AND e.user_id = ? GROUP BY e.type",
        [WINNING, WINNING, LOSING, LOSING, RULE_VERSION, *params, user_id],
    ).fetchall()
    found = {r[0]: r[1:] for r in rows}
    types = []
    for t in TYPES:
        n, score, ev, won_n, won, lost_n, held = found.get(t, (0, None, 0, 0, 0, 0, 0))
        score = None if score is None else round(float(score), 4)
        types.append(
            {
                "type": t,
                "games": n,
                "score": score,
                "low_n": n < MIN_N,
                "vs_overall": None if score is None or overall["score"] is None else round(score - overall["score"], 4),
                "evaluated": ev,
                "conversion": _rate(won_n, won),
                "holding": _rate(lost_n, held),
            }
        )
    with_endgame = sum(t["games"] for t in types)
    analysed = fetch_row(
        cur.execute(
            "SELECT count(*) FROM fact_endgame_game WHERE user_id = ? AND rule_version = ? "  # noqa: S608
            f"AND game_key IN (SELECT game_key FROM v_game WHERE {where})",
            [user_id, RULE_VERSION, *params],
        )
    )[0]
    return {
        "rule_version": RULE_VERSION,
        "thresholds": {"winning": WINNING, "losing": LOSING},
        "overall": overall,
        "games_analysed": analysed,
        "games_with_endgame": with_endgame,
        "types": types,
    }
