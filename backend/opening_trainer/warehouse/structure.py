"""Bauernstruktur, Entwicklung und Zeitnot (Task L8). Regeln: ``docs/spikes/l8-struktur.md``.

**Berechnung im Analyse-Worker, nicht beim Import** (ein DuckDB-Schreiber, Import bleibt schnell): ``pending_games`` und
``compute_and_write`` laufen als eigenes Paket ohne Engine, genau wie die Zugklassen (L5). Gelesen wird nur
``fact_move`` (SAN, UCI, FEN). Die Auswertungen (``structure_stats``, ``development_stats``) lesen gespeicherte Zeilen;
``time_stats`` rechnet ohne eigene Tabelle direkt aus ``fact_move`` (Uhr) und ``fact_move_class`` (L5).

**Bauernstruktur.** Eine Momentaufnahme je Partie: die Stellung nach ``snapshot_ply`` Halbzügen, das ist das Ende des
Buchs, aber nicht vor Zug 10 (Halbzug 20) und nicht nach Zug 15 (Halbzug 30); endet die Partie früher, ihre Endstellung.
Partien unter 20 Halbzügen bleiben ohne Struktur. Merkmale je Farbe (``FEATURES``), dazu der Strukturtyp der Partie.

**Entwicklung.** Aus den eigenen Zügen der ersten 20 Züge, je Farbe, nur aus SAN und UCI (keine Stellung nötig).
"""

from __future__ import annotations

import uuid
from collections.abc import Iterable
from datetime import UTC, datetime
from typing import Any

import chess
import duckdb

from . import analysis as an
from . import classify as cl
from .db import fetch_row
from .queries import Filters, game_where

RULE_VERSION = "l8-1"  # Strukturmerkmale, Strukturtypen, Entwicklung und Score; bei jeder Regeländerung erhöhen

MIN_PLIES = 20  # kürzere Partien werden nicht ausgewertet
SNAPSHOT_MIN, SNAPSHOT_MAX = 20, 30  # Halbzug der Momentaufnahme: Buch-Ende, aber zwischen Zug 10 und Zug 15
DEV_PLIES = 40  # Entwicklung: erste 20 Züge je Farbe
PRESSURE = 0.10  # Zeitnot: Restzeit unter 10 % der Grundzeit

FEATURES = ("isolated", "doubled", "backward", "passed", "islands", "iqp", "hanging")
FEATURE_LABELS = {
    "isolated": "Isolierte Bauern",
    "doubled": "Doppelbauern",
    "backward": "Rückständige Bauern",
    "passed": "Freibauern",
    "islands": "Mehrere Bauerninseln",
    "iqp": "Isolierter Damenbauer",
    "hanging": "Hängende Bauern",
}
TYPES = ("kings_indian", "french_advance", "slav", "caro_kann", "sicilian")
TYPE_LABELS = {
    "kings_indian": "Königsindische Kette",
    "french_advance": "Französische Vorstoßkette",
    "slav": "Slawische Kette",
    "caro_kann": "Caro-Kann-Kette",
    "sicilian": "Sizilianisch (offen)",
}
DEV_CLASSES = ("early", "late", "unfinished")
DEV_LABELS = {
    "early": "Früh entwickelt (bis Zug 10)",
    "late": "Spät entwickelt (Zug 11–20)",
    "unfinished": "Bis Zug 20 nicht fertig",
}

_WHITE_HOME = {chess.B1, chess.G1, chess.C1, chess.F1}
_BLACK_HOME = {chess.B8, chess.G8, chess.C8, chess.F8}


# ───────── Bauernstruktur (rein, auf einer Stellung)


def _rel_rank(sq: int, color: chess.Color) -> int:
    r = chess.square_rank(sq)
    return r if color == chess.WHITE else 7 - r


def pawn_features(board: chess.Board, color: chess.Color) -> dict[str, tuple[int, list[int]]]:
    """Merkmale der Bauern von ``color``: ``{Merkmal: (Zahl, Felder)}``, nur vorhandene Merkmale.

    - ``isolated``: kein eigener Bauer auf einer Nachbarlinie.
    - ``doubled``: mehrere eigene Bauern auf einer Linie; Zahl = überzählige Bauern (3 auf einer Linie = 2).
    - ``passed``: kein gegnerischer Bauer vor ihm auf seiner oder einer Nachbarlinie.
    - ``backward``: nicht isoliert, kein Freibauer, alle Nachbarlinien-Bauern stehen weiter vorn, und das Feld vor
      ihm wird von einem gegnerischen Bauern angegriffen.
    - ``islands``: Zahl der Gruppen benachbarter Linien mit Bauern, nur bei mindestens 2.
    - ``iqp``: isolierter Bauer auf der d-Linie.
    - ``hanging``: genau je ein Bauer auf c und d, keiner auf b und e, beide gleich weit vorn (4. oder 5. Reihe,
      aus Sicht der Farbe) und der Gegner ohne Bauern auf c und d.
    """
    mine = list(board.pieces(chess.PAWN, color))
    theirs = list(board.pieces(chess.PAWN, not color))
    step = 1 if color == chess.WHITE else -1
    by_file: dict[int, list[int]] = {}
    for sq in mine:
        by_file.setdefault(chess.square_file(sq), []).append(sq)
    enemy_files: dict[int, list[int]] = {}
    for sq in theirs:
        enemy_files.setdefault(chess.square_file(sq), []).append(sq)
    out: dict[str, tuple[int, list[int]]] = {}

    def put(name: str, squares: list[int], count: int | None = None) -> None:
        if squares:
            out[name] = (count if count is not None else len(squares), sorted(squares))

    isolated, passed, backward = [], [], []
    for sq in mine:
        f, rr = chess.square_file(sq), _rel_rank(sq, color)
        neighbours = by_file.get(f - 1, []) + by_file.get(f + 1, [])
        is_isolated = not neighbours
        if is_isolated:
            isolated.append(sq)
        is_passed = _is_passed(sq, step, enemy_files)
        if is_passed:
            passed.append(sq)
        elif not is_isolated and all(_rel_rank(n, color) > rr for n in neighbours) and rr < 6:
            stop = sq + 8 * step
            if board.attackers(not color, stop) & board.pawns & board.occupied_co[not color]:
                backward.append(sq)
    doubled = [sq for squares in by_file.values() if len(squares) > 1 for sq in squares]
    extra = len(doubled) - sum(1 for squares in by_file.values() if len(squares) > 1)
    put("isolated", isolated)
    put("doubled", doubled, extra)
    put("passed", passed)
    put("backward", backward)
    files = sorted(by_file)
    islands = sum(1 for i, f in enumerate(files) if i == 0 or files[i - 1] != f - 1)
    if islands >= 2:
        out["islands"] = (islands, sorted(mine))
    put("iqp", [sq for sq in isolated if chess.square_file(sq) == 3])
    put("hanging", _hanging(by_file, enemy_files, color))
    return out


def _is_passed(sq: int, step: int, enemy_files: dict[int, list[int]]) -> bool:
    f = chess.square_file(sq)
    return not any(
        (chess.square_rank(e) - chess.square_rank(sq)) * step > 0
        for ff in (f - 1, f, f + 1)
        for e in enemy_files.get(ff, [])
    )


def _hanging(by_file: dict[int, list[int]], enemy_files: dict[int, list[int]], color: chess.Color) -> list[int]:
    c, d = by_file.get(2, []), by_file.get(3, [])
    if (
        len(c) == 1
        and len(d) == 1
        and not by_file.get(1)
        and not by_file.get(4)
        and _rel_rank(c[0], color) == _rel_rank(d[0], color)
        and _rel_rank(c[0], color) in (3, 4)
        and not enemy_files.get(2)
        and not enemy_files.get(3)
    ):
        return c + d
    return []


def _has(board: chess.Board, color: chess.Color, *squares: int) -> bool:
    return all(board.piece_at(s) == chess.Piece(chess.PAWN, color) for s in squares)


def _file_empty(board: chess.Board, color: chess.Color, file: int) -> bool:
    return not any(chess.square_file(s) == file for s in board.pieces(chess.PAWN, color))


def structure_type(board: chess.Board) -> str | None:
    """Strukturtyp der Stellung nach festen Bauernmustern (erste passende Regel in ``TYPES``-Reihenfolge)."""
    W, B = chess.WHITE, chess.BLACK
    sq = chess.parse_square
    if _has(board, W, sq("c4"), sq("d5"), sq("e4")) and _has(board, B, sq("d6"), sq("e5")):
        return "kings_indian"
    if _has(board, W, sq("d4"), sq("e5")) and _has(board, B, sq("d5"), sq("e6")) and not _has(board, B, sq("c6")):
        return "french_advance"  # mit schwarzem Bauern c6 ist es die Caro-Kann-Kette (Vorstoßvariante mit ...e6)
    if _has(board, B, sq("c6"), sq("d5")) and _has(board, W, sq("d4")):
        if _has(board, W, sq("c4")) and not _has(board, W, sq("e4")) and not _has(board, W, sq("e5")):
            return "slav"
        if (_has(board, W, sq("e4")) or _has(board, W, sq("e5"))) and not _has(board, W, sq("c4")):
            return "caro_kann"
    if _has(board, W, sq("e4")) and _file_empty(board, W, 3) and _has(board, B, sq("d6")) and _file_empty(board, B, 2):
        return "sicilian"
    return None


def snapshot_ply(book_exit_ply: int | None, plies: int) -> int | None:
    """Halbzug der Momentaufnahme (Stellung nach so vielen Halbzügen) oder ``None`` bei zu kurzer Partie."""
    if plies < MIN_PLIES:
        return None
    p = min(max(book_exit_ply if book_exit_ply is not None else SNAPSHOT_MAX, SNAPSHOT_MIN), SNAPSHOT_MAX)
    return min(p, plies)


# ───────── Entwicklung (rein, auf den eigenen Zügen)


def development(moves: Iterable[tuple[str, str]], color: str) -> dict[str, Any]:
    """Entwicklung einer Farbe aus ihren Zügen ``(SAN, UCI)`` in Reihenfolge (höchstens 20).

    - ``undeveloped_10``: Leichtfiguren, die nach dem 10. Zug noch auf ihrem Ausgangsfeld stehen (0–4).
    - ``castle_move``: Zugnummer der Rochade, ``None`` ohne Rochade in den ersten 20 Zügen.
    - ``full_dev_move``: Zugnummer, mit der alle vier Leichtfiguren entwickelt sind und rochiert ist; sonst ``None``.
    - ``early_queen_moves``: Damenzüge in den ersten 8 Zügen, während mindestens 2 Leichtfiguren noch zu Hause stehen.
    - ``repeat_moves``: Leichtfigurenzüge bis Zug 10, die eine schon gezogene Leichtfigur ohne Schlag nochmals ziehen.
    - ``score``: ``development_score``.
    Eine Figur gilt als entwickelt, sobald sie ihr Ausgangsfeld einmal verlassen hat (auch wenn sie geschlagen wurde).
    """
    home = set(_WHITE_HOME if color == "w" else _BLACK_HOME)
    left: set[int] = set()
    moved: set[int] = set()  # Felder, auf denen bereits gezogene Leichtfiguren stehen
    castle = full = None
    early_queen = repeat = 0
    undeveloped_10 = 4
    for n, (san, uci) in enumerate(moves, 1):
        if n > DEV_PLIES // 2:
            break
        frm, to = chess.parse_square(uci[:2]), chess.parse_square(uci[2:4])
        if san.startswith("O-O"):
            castle = castle or n
        elif san[0] in "NB":
            if frm in home and frm not in left:
                left.add(frm)
            elif frm in moved and n <= 10 and "x" not in san:
                repeat += 1
            moved.discard(frm)
            moved.add(to)
        elif san[0] == "Q" and n <= 8 and 4 - len(left) >= 2:
            early_queen += 1
        if len(left) == 4 and castle and full is None:
            full = n
        if n <= 10:
            undeveloped_10 = 4 - len(left)
    res = {
        "undeveloped_10": undeveloped_10,
        "castle_move": castle,
        "full_dev_move": full,
        "early_queen_moves": early_queen,
        "repeat_moves": repeat,
    }
    res["score"] = development_score(res)
    return res


def development_score(d: dict[str, Any]) -> int:
    """0–100: 100 − 12 je unentwickelte Leichtfigur nach Zug 10 − 20 ohne Rochade bis Zug 15 − 15 für einen frühen
    Damenausflug − 5 je Zug einer schon gezogenen Leichtfigur (höchstens 15)."""
    s = 100 - 12 * d["undeveloped_10"]
    if d["castle_move"] is None or d["castle_move"] > 15:
        s -= 20
    if d["early_queen_moves"]:
        s -= 15
    s -= 5 * min(d["repeat_moves"], 3)
    return max(0, s)


def dev_class(full_dev_move: int | None) -> str:
    return "unfinished" if full_dev_move is None else "early" if full_dev_move <= 10 else "late"


# ───────── Berechnen und Schreiben (im Worker)


def pending_games(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, limit: int | None, n: int = 200) -> list[str]:
    """Neueste Partien im Umfang ohne Struktur und Entwicklung der aktuellen Regelversion."""
    sql = (
        f"{an.SCOPE_CTE} SELECT s.game_key FROM scope s "  # noqa: S608 (feste Teile, Werte als Parameter)
        "WHERE NOT EXISTS (SELECT 1 FROM fact_structure_game c WHERE c.user_id = $uid AND c.game_key = s.game_key "
        "AND c.rule_version = $rv) ORDER BY s.end_time DESC, s.game_key LIMIT $n"
    )
    return [
        r[0]
        for r in cur.execute(sql, {"uid": user_id, "lim": limit or an.NO_LIMIT, "rv": RULE_VERSION, "n": n}).fetchall()
    ]


def users_pending(cur: duckdb.DuckDBPyConnection) -> list[str]:
    """Nutzer mit gespeicherten Ergebnissen einer älteren Regelversion (für den Neustart nach einer Regeländerung).
    Nutzer ohne jede Zeile bekommen ihr Paket beim normalen Analyse-Auftrag."""
    return [
        str(r[0])
        for r in cur.execute(
            "SELECT DISTINCT user_id FROM fact_structure_game WHERE rule_version <> ?", [RULE_VERSION]
        ).fetchall()
    ]


def analyse_game(game: dict[str, Any], rows: list[tuple]) -> dict[str, Any]:
    """Rechnet eine Partie. ``game``: ``book_exit_ply``, ``plies``, ``final_fen``; ``rows``: ``(ply, color, san, uci,
    fen_before)`` aller Halbzüge bis mindestens ``SNAPSHOT_MAX``. Rückgabe: ``snapshot_ply``, ``type``,
    ``structure`` (``{Farbe: Merkmale}``), ``development`` (``{Farbe: Werte}``)."""
    out: dict[str, Any] = {"snapshot_ply": None, "type": None, "structure": {}, "development": {}}
    if game["plies"] < MIN_PLIES:
        return out
    for color in ("w", "b"):
        mv = [(r[2], r[3]) for r in rows if r[1] == color and r[0] < DEV_PLIES]
        out["development"][color] = development(mv, color)
    p = snapshot_ply(game["book_exit_ply"], game["plies"])
    fen = game["final_fen"] if p == game["plies"] else next((r[4] for r in rows if r[0] == p), None)
    if p is not None and fen:
        board = chess.Board(fen)
        out["snapshot_ply"], out["type"] = p, structure_type(board)
        out["structure"] = {"w": pawn_features(board, chess.WHITE), "b": pawn_features(board, chess.BLACK)}
    return out


def compute(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, game_keys: list[str]) -> dict[str, dict[str, Any]]:
    games = {
        r[0]: {"book_exit_ply": r[1], "plies": r[2], "final_fen": r[3]}
        for r in cur.execute(
            "SELECT game_key, book_exit_ply, plies, final_fen FROM fact_game WHERE user_id = ? "
            "AND list_contains(?, game_key)",
            [user_id, game_keys],
        ).fetchall()
    }
    moves: dict[str, list[tuple]] = {k: [] for k in games}
    for gk, ply, color, san, uci, fen in cur.execute(
        "SELECT game_key, ply, color, san, uci, fen_before FROM fact_move WHERE user_id = ? "
        "AND list_contains(?, game_key) AND ply <= ? ORDER BY game_key, ply",
        [user_id, game_keys, SNAPSHOT_MAX],
    ).fetchall():
        moves[gk].append((ply, color, san, uci, fen))
    # Entwicklung braucht Züge bis Halbzug DEV_PLIES, die Struktur nur bis SNAPSHOT_MAX: zweite, schmale Abfrage
    for gk, ply, color, san, uci in cur.execute(
        "SELECT game_key, ply, color, san, uci FROM fact_move WHERE user_id = ? AND list_contains(?, game_key) "
        "AND ply > ? AND ply < ? ORDER BY game_key, ply",
        [user_id, game_keys, SNAPSHOT_MAX, DEV_PLIES],
    ).fetchall():
        moves[gk].append((ply, color, san, uci, ""))
    return {k: analyse_game(g, moves[k]) for k, g in games.items()}


def write(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, results: dict[str, dict[str, Any]]) -> int:
    """Schreibt (ersetzt) die Zeilen der Partien; gehört in eine Transaktion des Workers. Rückgabe: Zahl der Partien."""
    if not results:
        return 0
    keys = list(results)
    now = datetime.now(UTC)
    for table in ("fact_structure", "fact_development", "fact_structure_game"):
        cur.execute(
            f"DELETE FROM {table} WHERE user_id = ? AND list_contains(?, game_key)",  # noqa: S608 (feste Namen)
            [user_id, keys],
        )
    game_rows, struct_rows, dev_rows = [], [], []
    for gk, r in results.items():
        game_rows.append((user_id, gk, RULE_VERSION, r["snapshot_ply"], r["type"], now))
        for color, feats in r["structure"].items():
            for name, (count, squares) in feats.items():
                struct_rows.append(
                    (
                        user_id,
                        gk,
                        r["snapshot_ply"],
                        RULE_VERSION,
                        color,
                        name,
                        count,
                        " ".join(chess.square_name(s) for s in squares),
                    )
                )
        for color, d in r["development"].items():
            dev_rows.append(
                (
                    user_id,
                    gk,
                    RULE_VERSION,
                    color,
                    d["undeveloped_10"],
                    d["castle_move"],
                    d["full_dev_move"],
                    d["early_queen_moves"],
                    d["repeat_moves"],
                    d["score"],
                )
            )
    cur.executemany("INSERT INTO fact_structure_game VALUES (?, ?, ?, ?, ?, ?)", game_rows)
    if struct_rows:
        cur.executemany(
            "INSERT INTO fact_structure (user_id, game_key, ply, rule_version, color, feature, count, squares) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            struct_rows,
        )
    if dev_rows:
        cur.executemany("INSERT INTO fact_development VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", dev_rows)
    return len(results)


def compute_and_write(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, game_keys: list[str]) -> int:
    return write(cur, user_id, compute(cur, user_id, game_keys))


# ───────── Auswertungen


def _round(x: Any, n: int = 4) -> float | None:
    return None if x is None else round(float(x), n)


def _games_cte(user_id: uuid.UUID, f: Filters) -> tuple[str, list]:
    where, params = game_where(user_id, f)
    return f"SELECT game_key, color, score FROM v_game WHERE {where}", params  # noqa: S608 (feste Ausdrücke)


def structure_stats(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, f: Filters) -> dict[str, Any]:
    """Je Merkmal und Seite (``me``/``opponent``): Partien mit dem Merkmal, Anteil, Score mit und ohne; dazu
    Strukturtypen mit Score je eigene Farbe. Nur Partien mit Momentaufnahme der aktuellen Regelversion."""
    games_sql, params = _games_cte(user_id, f)
    base = fetch_row(
        cur.execute(
            f"WITH g AS ({games_sql}) SELECT count(*), avg(g.score) FROM g JOIN fact_structure_game s "  # noqa: S608
            "ON s.user_id = ? AND s.game_key = g.game_key WHERE s.rule_version = ? AND s.snapshot_ply IS NOT NULL",
            [*params, user_id, RULE_VERSION],
        )
    )
    total = base[0]
    feats = []
    for feature in FEATURES:
        row: dict[str, Any] = {"feature": feature, "label": FEATURE_LABELS[feature]}
        for side, cond in (("me", "x.color = g.color"), ("opponent", "x.color <> g.color")):
            r = fetch_row(
                cur.execute(
                    f"WITH g AS ({games_sql}), s AS (SELECT g.game_key, g.score, "  # noqa: S608 (feste Ausdrücke)
                    "(SELECT sum(x.count) FROM fact_structure x WHERE x.user_id = ? AND x.game_key = g.game_key "
                    f"AND x.rule_version = ? AND x.feature = ? AND {cond}) AS n "
                    "FROM g JOIN fact_structure_game sg ON sg.user_id = ? AND sg.game_key = g.game_key "
                    "WHERE sg.rule_version = ? AND sg.snapshot_ply IS NOT NULL) "
                    "SELECT count(*) FILTER (WHERE n IS NOT NULL), avg(score) FILTER (WHERE n IS NOT NULL), "
                    "count(*) FILTER (WHERE n IS NULL), avg(score) FILTER (WHERE n IS NULL), "
                    "avg(n) FILTER (WHERE n IS NOT NULL) FROM s",
                    [*params, user_id, RULE_VERSION, feature, user_id, RULE_VERSION],
                )
            )
            with_n, with_score, without_n, without_score, avg_count = r
            row[side] = {
                "games": with_n,
                "share": _round(with_n / total) if total else None,
                "score": _round(with_score),
                "games_without": without_n,
                "score_without": _round(without_score),
                "score_diff": None
                if with_score is None or without_score is None
                else _round(with_score - without_score),
                "avg_count": _round(avg_count, 2),
            }
        feats.append(row)
    types = []
    for t, color, n, score in cur.execute(
        f"WITH g AS ({games_sql}) SELECT s.structure_type, g.color, count(*), avg(g.score) "  # noqa: S608
        "FROM g JOIN fact_structure_game s ON s.user_id = ? AND s.game_key = g.game_key "
        "WHERE s.rule_version = ? AND s.structure_type IS NOT NULL GROUP BY ALL ORDER BY 3 DESC, 1, 2",
        [*params, user_id, RULE_VERSION],
    ).fetchall():
        types.append({"type": t, "label": TYPE_LABELS[t], "color": color, "games": n, "score": _round(score)})
    return {"rule_version": RULE_VERSION, "games": total, "score": _round(base[1]), "features": feats, "types": types}


def development_stats(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, f: Filters) -> dict[str, Any]:
    """Entwicklung der eigenen und der gegnerischen Seite: Mittelwerte, Rochade, Damenausflug, Ergebnis nach
    Entwicklungsklasse (früh/spät/unfertig). Nur Partien mit Entwicklungszeilen der aktuellen Regelversion."""
    games_sql, params = _games_cte(user_id, f)
    cte = (
        f"WITH g AS ({games_sql}), d AS (SELECT g.score AS game_score, x.color = g.color AS mine, "  # noqa: S608
        "x.score AS dev_score, x.undeveloped_10, x.castle_move, x.full_dev_move, x.early_queen_moves, x.repeat_moves "
        "FROM g JOIN fact_development x ON x.user_id = ? AND x.game_key = g.game_key AND x.rule_version = ?) "
    )
    p = [*params, user_id, RULE_VERSION]
    out: dict[str, Any] = {"rule_version": RULE_VERSION}
    for side, flag in (("me", True), ("opponent", False)):
        r = fetch_row(
            cur.execute(
                cte + "SELECT count(*), avg(dev_score), avg(undeveloped_10), avg(castle_move), "  # noqa: S608
                "count(*) FILTER (WHERE castle_move <= 15), avg(full_dev_move), "
                "count(*) FILTER (WHERE early_queen_moves > 0), avg(repeat_moves) FROM d WHERE mine = ?",
                [*p, flag],
            )
        )
        n = r[0]
        out[side] = {
            "games": n,
            "avg_score": _round(r[1], 1),
            "avg_undeveloped_10": _round(r[2], 2),
            "avg_castle_move": _round(r[3], 1),
            "castled_by_15": r[4],
            "castled_share": _round(r[4] / n) if n else None,
            "avg_full_dev_move": _round(r[5], 1),
            "early_queen_games": r[6],
            "early_queen_share": _round(r[6] / n) if n else None,
            "avg_repeat_moves": _round(r[7], 2),
        }
    # Ergebnis aus Sicht des Nutzers nach seiner eigenen Entwicklung
    classes: dict[str, dict[str, Any]] = {c: {"games": 0, "score": None} for c in DEV_CLASSES}
    for name, n, score in cur.execute(
        cte + "SELECT CASE WHEN full_dev_move IS NULL THEN 'unfinished' WHEN full_dev_move <= 10 THEN 'early' "  # noqa: S608
        "ELSE 'late' END, count(*), avg(game_score) FROM d WHERE mine GROUP BY 1",
        p,
    ).fetchall():
        classes[name] = {"games": n, "score": _round(score)}
    out["by_class"] = [{"class": c, "label": DEV_LABELS[c], **classes[c]} for c in DEV_CLASSES]
    compare = []
    for key, label, cond in (
        ("castled", "Rochade bis Zug 15", "castle_move <= 15"),
        ("early_queen", "Damenausflug bis Zug 8", "early_queen_moves > 0"),
    ):
        # NULL (keine Rochade) zählt als „nicht erfüllt“
        c = f"coalesce({cond}, false)"
        r = fetch_row(
            cur.execute(
                cte + f"SELECT count(*) FILTER (WHERE {c}), avg(game_score) FILTER (WHERE {c}), "  # noqa: S608
                f"count(*) FILTER (WHERE NOT {c}), avg(game_score) FILTER (WHERE NOT {c}) FROM d WHERE mine",
                p,
            )
        )
        compare.append(
            {
                "key": key,
                "label": label,
                "with": {"games": r[0], "score": _round(r[1])},
                "without": {"games": r[2], "score": _round(r[3])},
            }
        )
    out["compare"] = compare
    return out


def time_stats(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, f: Filters) -> dict[str, Any]:
    """Zeitverbrauch und Zeitnot aus der Uhr (``%clk``), nur Partien mit Uhr und Grundzeit, ohne Daily (Zeit je Zug).

    - Zeit je Phase: Summe, Mittel je Zug und Anteil an der eigenen Gesamtzeit.
    - Buch: durchschnittlicher Anteil der Grundzeit, der bis zum Ende des Buchs verbraucht wurde.
    - Zeitnot: Restzeit **vor** dem Zug unter ``PRESSURE`` (10 %) der Grundzeit. Fehlerquote = (Fehler + Patzer)
      (L5) je klassifiziertem eigenem Zug (ohne Buchzüge), in Zeitnot und sonst; Ungenauigkeiten stehen extra.
    - Zeit verloren/gewonnen: Partien mit Abbruchart ``timeout``.
    """
    where, params = game_where(user_id, f)
    gcte = (
        f"g AS (SELECT game_key, base_seconds, book_plies, termination, result, score FROM v_game "  # noqa: S608
        f"WHERE {where} AND base_seconds > 0 "
        "AND tc_id IN (SELECT tc_id FROM dim_time_control WHERE NOT per_move))"
    )
    gparams = params
    mcte = (
        "m AS (SELECT m.game_key, m.ply, m.phase, m.by_me, m.time_spent_ms, g.base_seconds * 1000 AS base_ms, "
        "g.book_plies, CASE WHEN m.ply < 2 THEN g.base_seconds * 1000 "
        "ELSE lag(m.clock_ms) OVER (PARTITION BY m.game_key, m.color ORDER BY m.ply) END AS before_ms "
        "FROM fact_move m JOIN g ON g.game_key = m.game_key WHERE m.user_id = ? "
        "AND m.game_key IN (SELECT game_key FROM fact_move WHERE user_id = ? AND clock_ms IS NOT NULL))"
    )
    # Partien mit Uhr
    n_all = fetch_row(cur.execute(f"WITH {gcte} SELECT count(*) FROM g", gparams))[0]  # noqa: S608
    n_clock = fetch_row(
        cur.execute(
            f"WITH {gcte} SELECT count(DISTINCT m.game_key) FROM fact_move m JOIN g ON g.game_key = m.game_key "  # noqa: S608
            "WHERE m.user_id = ? AND m.clock_ms IS NOT NULL",
            [*gparams, user_id],
        )
    )[0]
    phases = {}
    rows = cur.execute(
        f"WITH {gcte}, {mcte} SELECT phase, count(*), sum(time_spent_ms), avg(time_spent_ms) FROM m "  # noqa: S608
        "WHERE by_me AND time_spent_ms IS NOT NULL GROUP BY phase",
        [*gparams, user_id, user_id],
    ).fetchall()
    total_ms = sum(r[2] for r in rows) or 0
    for phase in ("opening", "middlegame", "endgame"):
        hit = next((r for r in rows if r[0] == phase), None)
        phases[phase] = {
            "moves": hit[1] if hit else 0,
            "seconds": _round(hit[2] / 1000, 1) if hit else 0.0,
            "avg_seconds_per_move": _round(hit[3] / 1000, 2) if hit else None,
            "share": _round(hit[2] / total_ms) if hit and total_ms else None,
        }
    book = fetch_row(
        cur.execute(
            f"WITH {gcte}, {mcte}, b AS (SELECT game_key, sum(time_spent_ms) AS spent, any_value(base_ms) AS base_ms, "  # noqa: S608
            "count(*) AS moves FROM m WHERE by_me AND time_spent_ms IS NOT NULL AND ply < book_plies "
            "GROUP BY game_key) "
            "SELECT count(*), avg(spent / base_ms), avg(spent / 1000.0 / moves) FROM b",
            [*gparams, user_id, user_id],
        )
    )
    pr = {}
    for label, cond in (("pressure", "before_ms < ? * base_ms"), ("normal", "before_ms >= ? * base_ms")):
        r = fetch_row(
            cur.execute(
                f"WITH {gcte}, {mcte} SELECT count(*), count(*) FILTER (WHERE c.class = 'inaccuracy'), "  # noqa: S608
                "count(*) FILTER (WHERE c.class = 'mistake'), count(*) FILTER (WHERE c.class = 'blunder') "
                "FROM m JOIN fact_move_class c ON c.user_id = ? AND c.game_key = m.game_key AND c.ply = m.ply "
                f"WHERE m.by_me AND m.before_ms IS NOT NULL AND c.rule_version = ? AND c.class <> 'book' AND {cond}",
                [*gparams, user_id, user_id, user_id, cl.CLASSIFY_VERSION, PRESSURE],
            )
        )
        moves_n, inacc, mist, blun = r
        pr[label] = {
            "moves": moves_n,
            "inaccuracies": inacc,
            "mistakes": mist,
            "blunders": blun,
            "error_rate": _round((mist + blun) / moves_n) if moves_n else None,
            "blunder_rate": _round(blun / moves_n) if moves_n else None,
        }
    trouble = fetch_row(
        cur.execute(
            f"WITH {gcte}, {mcte}, t AS (SELECT game_key, bool_or(before_ms < ? * base_ms) AS trouble FROM m "  # noqa: S608
            "WHERE by_me AND before_ms IS NOT NULL GROUP BY game_key) "
            "SELECT count(*) FILTER (WHERE t.trouble), avg(g.score) FILTER (WHERE t.trouble), "
            "count(*) FILTER (WHERE NOT t.trouble), avg(g.score) FILTER (WHERE NOT t.trouble) "
            "FROM t JOIN g ON g.game_key = t.game_key",
            [*gparams, user_id, user_id, PRESSURE],
        )
    )
    flags = fetch_row(
        cur.execute(
            f"WITH {gcte} SELECT count(*) FILTER (WHERE termination = 'timeout' AND result = 'loss'), "  # noqa: S608
            "count(*) FILTER (WHERE termination = 'timeout' AND result = 'win'), "
            "count(*) FILTER (WHERE result = 'loss') FROM g",
            gparams,
        )
    )
    return {
        "threshold": PRESSURE,
        "games": n_all,
        "games_with_clock": n_clock,
        "phases": phases,
        "book": {"games": book[0], "avg_share_of_base": _round(book[1]), "avg_seconds_per_move": _round(book[2], 2)},
        "pressure": pr,
        "time_trouble_games": {
            "with": {"games": trouble[0], "score": _round(trouble[1])},
            "without": {"games": trouble[2], "score": _round(trouble[3])},
        },
        "timeouts": {
            "lost": flags[0],
            "won": flags[1],
            "losses": flags[2],
            "lost_share_of_losses": _round(flags[0] / flags[2]) if flags[2] else None,
        },
    }
