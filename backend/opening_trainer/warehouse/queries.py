"""Auswertungen auf ``v_game`` (Task L3): Openings und Winrates mit frei kombinierbaren Filtern.

Alle Nutzerwerte gehen als Parameter (``?``) in die Abfrage. In den SQL-Text kommen nur feste Ausdrücke aus diesem
Modul (Bucket-Regeln, Spaltennamen aus Whitelists), nie Werte von außen.

**Filter** (``Filters``): Zeitklassen (jede Kombination), Zeitraum in lokalen Tagen des Nutzers (``end_local`` aus
``v_game``, Zone ``dim_user.time_zone``, beide Grenzen einschließlich), Farbe, Konten (Name oder ``plattform:name``).

**Score** ist die Punktquote aus Sicht des Nutzers: Sieg 1, Remis 0,5, Niederlage 0 (``v_game.score``).

**Abweichen vom Buch:** ``book_exit_ply`` ist der erste Halbzug außerhalb des Buchs (ab 0, gerade = Weiß). Wer ihn
spielte, folgt aus Parität und eigener Farbe: eigene Abweichung, wenn ``(ply gerade) == (ich bin Weiß)``. Partien, die
bis zum Ende im Buch bleiben, haben keine Abweichung und zählen in keiner der beiden Gruppen.
"""

from __future__ import annotations

import uuid
from dataclasses import dataclass
from datetime import UTC, date, datetime
from typing import Any

import duckdb

from .db import fetch_row

TIME_CLASSES = ("bullet", "blitz", "rapid", "daily")
COLORS = ("w", "b")

# Elo-Abstand (eigene Wertung minus Gegner), Obergrenzen der Stufen (ausschließlich); die letzte ist offen.
ELO_BOUNDS = (-200, -100, -50, 0, 50, 100, 200)
ELO_LABELS = ("≤ -200", "-200 bis -101", "-100 bis -51", "-50 bis -1", "0 bis 49", "50 bis 99", "100 bis 199", "≥ 200")
# Partielänge in vollen Zügen ((Halbzüge + 1) // 2), Obergrenzen einschließlich.
LENGTH_BOUNDS = (10, 20, 30, 40, 60)
LENGTH_LABELS = ("1–10", "11–20", "21–30", "31–40", "41–60", "über 60")
WEEKDAYS = ("Mo", "Di", "Mi", "Do", "Fr", "Sa", "So")
WINRATE_BY = ("elo_diff", "hour", "weekday", "length")


@dataclass(frozen=True)
class Filters:
    time_classes: tuple[str, ...] = ()
    date_from: date | None = None
    date_to: date | None = None
    color: str | None = None
    accounts: tuple[str, ...] = ()
    opening: str | None = None  # Anzeigename wie in ``openings()`` (v_game.opening)
    opening_color: str | None = None  # Farbe des Openings; zusätzlich zu ``color`` (beide müssen passen)

    def as_json(self) -> dict:
        return {
            "time_class": list(self.time_classes),
            "from": self.date_from.isoformat() if self.date_from else None,
            "to": self.date_to.isoformat() if self.date_to else None,
            "color": self.color,
            "account": list(self.accounts),
            "opening": self.opening,
            "opening_color": self.opening_color,
        }


def _where(user_id: uuid.UUID, f: Filters) -> tuple[str, list]:
    clauses: list[str] = ["user_id = ?"]
    params: list[Any] = [user_id]
    if f.time_classes:
        clauses.append("list_contains(?, time_class)")
        params.append(list(f.time_classes))
    if f.date_from:
        clauses.append("end_local::DATE >= ?")
        params.append(f.date_from)
    if f.date_to:
        clauses.append("end_local::DATE <= ?")
        params.append(f.date_to)
    if f.color:
        clauses.append("color = ?")
        params.append(f.color)
    if f.accounts:
        names = [a.lower() for a in f.accounts]
        clauses.append("(list_contains(?, account) OR list_contains(?, platform || ':' || account))")
        params += [names, names]
    if f.opening is not None:
        clauses.append("opening = ?")
        params.append(f.opening)
    if f.opening_color:
        clauses.append("color = ?")
        params.append(f.opening_color)
    return " AND ".join(clauses), params


def game_where(user_id: uuid.UUID, f: Filters) -> tuple[str, list]:
    """Bedingung auf ``v_game`` für Nutzer und Filter (für Abfragen anderer Module, z. B. Zugklassen L5)."""
    return _where(user_id, f)


def _round(x, n=4):
    return None if x is None else round(float(x), n)


# ───────── Openings

_COUNTS = (
    "count(*) AS games, count(*) FILTER (WHERE result = 'win') AS wins, "
    "count(*) FILTER (WHERE result = 'draw') AS draws, count(*) FILTER (WHERE result = 'loss') AS losses, "
    "avg(score) AS score"
)
# Der Zug, der das Buch verlassen hat, gehört mir: gerade Halbzug <-> ich bin Weiß.
_OWN_EXIT = "book_exit_ply IS NOT NULL AND ((book_exit_ply % 2 = 0) = (color = 'w'))"
_OPP_EXIT = "book_exit_ply IS NOT NULL AND ((book_exit_ply % 2 = 0) <> (color = 'w'))"


def _after_book(games, score) -> dict:
    return {"games": games, "score": _round(score)}


def openings(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, f: Filters) -> list[dict]:
    where, params = _where(user_id, f)
    sql = (
        f"SELECT opening, color, bool_or(in_repertoire) AS in_repertoire, {_COUNTS}, "  # noqa: S608 (feste Ausdrücke)
        "avg(rating_diff) AS elo_diff, "
        "avg(book_exit_ply // 2 + 1) FILTER (WHERE book_exit_ply IS NOT NULL) AS exit_move, "
        f"count(*) FILTER (WHERE {_OWN_EXIT}) AS own_n, avg(score) FILTER (WHERE {_OWN_EXIT}) AS own_score, "
        f"count(*) FILTER (WHERE {_OPP_EXIT}) AS opp_n, avg(score) FILTER (WHERE {_OPP_EXIT}) AS opp_score "
        f"FROM v_game WHERE {where} GROUP BY opening, color ORDER BY games DESC, opening, color"
    )
    out = []
    for (
        name,
        color,
        in_rep,
        games,
        wins,
        draws,
        losses,
        score,
        elo,
        exit_move,
        own_n,
        own_score,
        opp_n,
        opp_score,
    ) in cur.execute(sql, params).fetchall():
        out.append(
            {
                "opening": name,
                "color": color,
                "in_repertoire": bool(in_rep),
                "games": games,
                "wins": wins,
                "draws": draws,
                "losses": losses,
                "score": _round(score),
                "avg_elo_diff": _round(elo, 1),
                "avg_book_exit_move": _round(exit_move, 1),
                "after_book": {
                    "own_deviation": _after_book(own_n, own_score),
                    "opponent_deviation": _after_book(opp_n, opp_score),
                },
            }
        )
    return out


def totals(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, f: Filters) -> dict:
    where, params = _where(user_id, f)
    row = fetch_row(cur.execute(f"SELECT {_COUNTS} FROM v_game WHERE {where}", params))  # noqa: S608
    return {"games": row[0], "wins": row[1], "draws": row[2], "losses": row[3], "score": _round(row[4])}


# ───────── Winrate nach Bezug


def _bucket_case(expr: str, bounds: tuple[int, ...], *, inclusive: bool) -> str:
    op = "<=" if inclusive else "<"
    whens = " ".join(f"WHEN {expr} {op} {int(b)} THEN {i}" for i, b in enumerate(bounds))  # Ganzzahlen aus Konstanten
    return f"CASE WHEN {expr} IS NULL THEN NULL {whens} ELSE {len(bounds)} END"


def dimension(by: str) -> tuple[str, list[tuple[int, str]]]:
    """SQL-Ausdruck für den Bucket-Schlüssel und alle Stufen ``(Schlüssel, Beschriftung)`` in Reihenfolge."""
    if by == "elo_diff":
        return _bucket_case("rating_diff", ELO_BOUNDS, inclusive=False), list(enumerate(ELO_LABELS))
    if by == "length":
        return _bucket_case("(plies + 1) // 2", LENGTH_BOUNDS, inclusive=True), list(enumerate(LENGTH_LABELS))
    if by == "hour":
        return "end_hour", [(h, f"{h:02d}:00") for h in range(24)]
    if by == "weekday":
        return "end_weekday", [(i + 1, d) for i, d in enumerate(WEEKDAYS)]
    raise ValueError(f"unbekannte Gruppierung: {by!r}")


def winrate(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, f: Filters, by: str) -> list[dict]:
    """Eine Zeile je Stufe (auch leere, mit 0 Partien und ``score = None``), in fester Reihenfolge."""
    key, steps = dimension(by)
    where, params = _where(user_id, f)
    rows = cur.execute(
        f"SELECT {key} AS k, {_COUNTS} FROM v_game WHERE {where} AND {key} IS NOT NULL GROUP BY k",  # noqa: S608
        params,
    ).fetchall()
    found = {r[0]: r[1:] for r in rows}
    out = []
    for k, label in steps:
        games, wins, draws, losses, score = found.get(k, (0, 0, 0, 0, None))
        out.append(
            {
                "key": k,
                "label": label,
                "games": games,
                "wins": wins,
                "draws": draws,
                "losses": losses,
                "score": _round(score),
            }
        )
    return out


# ───────── Partienliste (Drill-down)

MAX_LIMIT = 200


def games(cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, f: Filters, limit: int = 50, offset: int = 0) -> dict:
    """Partien nach den Filtern, neueste zuerst (Tie-Break ``game_key``), mit Gesamtzahl für das Blättern.

    Bewusst ohne Gegnernamen (``opp_name``): Das sind Daten Dritter, die für die Auswertung nicht nötig sind;
    die Partie ist über ``url`` bzw. ``game_key`` auffindbar. ``date`` ist der lokale Tag des Nutzers.
    """
    where, params = _where(user_id, f)
    total = fetch_row(cur.execute(f"SELECT count(*) FROM v_game WHERE {where}", params))[0]  # noqa: S608
    rows = cur.execute(
        "SELECT game_key, end_local, color, opp_rating, my_rating, result, time_class, opening, "  # noqa: S608
        f"book_exit_ply, url, platform, account, EXISTS (SELECT 1 FROM fact_move_class_game c "
        "WHERE c.user_id = v_game.user_id AND c.game_key = v_game.game_key) "
        f"FROM v_game WHERE {where} "
        "ORDER BY end_time DESC, game_key LIMIT ? OFFSET ?",
        [*params, limit, offset],
    ).fetchall()
    out = [
        {
            "game_key": k,
            "date": end.date().isoformat() if end else None,
            "end_local": end.isoformat(sep=" ", timespec="minutes") if end else None,
            "color": color,
            "opp_rating": opp,
            "my_rating": my,
            "result": result,
            "time_class": tc,
            "opening": op,
            "book_exit_move": None if bx is None else bx // 2 + 1,  # voller Zug, in dem das Buch endet
            "url": url,
            "platform": plat,
            "account": acc,
            "analysed": done,
        }
        for k, end, color, opp, my, result, tc, op, bx, url, plat, acc, done in rows
    ]
    return {"total": total, "limit": limit, "offset": offset, "games": out}


# ───────── Eigene chess.com-Partien im Format von „Meine Partien“ (P11a)

# Gemeinsamer Teil: Partien eines Kontos in den Monaten (UTC, wie die Monatsdateien von chess.com) und Zeitklassen.
_CC_FROM = (
    "FROM fact_game g JOIN dim_account a ON a.account_id = g.account_id "
    "JOIN dim_time_control t ON t.tc_id = g.tc_id JOIN dim_opening o ON o.opening_id = g.opening_id "
    "WHERE g.user_id = ? AND a.platform = 'chesscom' AND a.username = ? AND list_contains(?, t.time_class)"
)
_CC_MONTH = " AND list_contains(?, strftime(timezone('UTC', g.end_time), '%Y-%m'))"
# Spalten, die die Zuordnung oder die Anzeige bestimmen: ändert sich eine, ändert sich der ETag.
_CC_SIGNATURE = (
    "g.game_key, g.opening_id, g.book_exit_ply, g.rep_exit_ply, g.rep_exit_by, g.rep_exit_played, "
    "g.rep_exit_expected, g.rep_exit_variation, g.my_accuracy, g.opp_accuracy, g.my_rating, g.opp_rating, g.opp_name"
)


def _cc_args(user_id: uuid.UUID, account: str, time_classes, months: list[str] | None) -> tuple[str, list]:
    sql = _CC_FROM
    params: list = [user_id, account.lower(), list(time_classes)]
    if months is not None:
        sql += _CC_MONTH
        params.append(list(months))
    return sql, params


def chesscom_games_signature(
    cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, account: str, time_classes, months: list[str] | None
) -> str:
    """Kennzahl über die Treffer (Anzahl und XOR der Zeilen-Hashes), Grundlage des ETags."""
    sql, params = _cc_args(user_id, account, time_classes, months)
    n, h = fetch_row(cur.execute(f"SELECT count(*), bit_xor(hash({_CC_SIGNATURE})) {sql}", params))  # noqa: S608
    return f"{n}:{h}"


def chesscom_games(
    cur: duckdb.DuckDBPyConnection, user_id: uuid.UUID, account: str, time_classes, months: list[str] | None
) -> tuple[list[dict], list[str]]:
    """Partien eines chess.com-Kontos im selben Format wie ``chesscom_cache.ClassifiedCache.games`` (neueste zuerst).

    ``months`` = Monate (``JJJJ-MM``, UTC) oder ``None`` für alle. Zweiter Rückgabewert: Monate daraus ohne
    eine einzige Partie im Warehouse (Gegenstück zu ``missing_months``).

    Nicht im Warehouse und deshalb nicht dabei: ``eco``, ``eco_url``, ``eco_name`` (PGN-Kopf), ``expected_all``,
    Großschreibung des eigenen Namens (``me.name`` ist der kleingeschriebene Kontoname)."""
    sql, params = _cc_args(user_id, account, time_classes, months)
    rows = cur.execute(
        "SELECT g.game_key, g.url, epoch(g.end_time), g.color, a.username, g.my_rating, g.opp_name, g.opp_rating, "  # noqa: S608
        "g.result, t.time_class, t.raw, g.my_accuracy, g.opp_accuracy, o.rep_opening_id, o.display_name, o.family, "
        "o.name, o.eco, o.in_repertoire, g.book_exit_ply, g.rep_exit_ply, g.rep_exit_played, g.rep_exit_expected, "
        f"g.rep_exit_by, g.rep_exit_variation {sql} ORDER BY g.end_time DESC, g.game_key",
        params,
    ).fetchall()
    sans: dict[str, list[str]] = {}
    for key, san in cur.execute(
        f"SELECT m.game_key, list(m.san ORDER BY m.ply) FROM fact_move m JOIN (SELECT g.game_key {sql}) k "  # noqa: S608
        "ON k.game_key = m.game_key WHERE m.user_id = ? GROUP BY m.game_key",
        [*params, user_id],
    ).fetchall():
        sans[key] = san
    out = []
    for r in rows:
        (key, url, epoch_s, color, me, my_r, opp, opp_r, result, tclass, traw, macc, oacc, rep_id, display, family) = r[
            :16
        ]
        name, eco, in_rep, theory_end, left_ply, played, expected, by, variation = r[16:]
        end_time = int(epoch_s)
        out.append(
            {
                "id": key.split(":", 1)[1],
                "url": url or "",
                "date": datetime.fromtimestamp(end_time, UTC).strftime("%Y-%m-%d"),
                "end_time": end_time,
                "side": color,
                "me": {"name": me, "rating": my_r},
                "opponent": {"name": opp or "", "rating": opp_r},
                "result": result,
                "time_class": tclass,
                "time_control": traw,
                "moves": sans.get(key, []),
                "accuracies": None if macc is None and oacc is None else {"me": macc, "opponent": oacc},
                "opening": {
                    "id": rep_id,
                    "name": display,
                    "family": family or "",
                    "full_name": name or "",
                    "eco": eco or "",
                    "in_repertoire": bool(in_rep),
                },
                "theory_end": theory_end,
                "left_repertoire_at": None
                if left_ply is None
                else {"ply": left_ply, "played": played, "expected": expected, "who": by, "variation": variation},
            }
        )
    missing = []
    if months is not None:
        have = {datetime.fromtimestamp(g["end_time"], UTC).strftime("%Y-%m") for g in out}
        missing = [m for m in months if m not in have]
    return out, missing
