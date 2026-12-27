"""Auswertungen über das Warehouse (Task L3): ``/api/insights/...``.

Der Nutzer kommt aus ``users.current_user``. Filter werden hier validiert (Whitelists, Datumsformat, Höchstzahl),
die Abfragen stehen in ``warehouse/queries.py``. Gibt es noch kein Warehouse (nichts importiert), sind die Listen leer.
"""

from __future__ import annotations

from datetime import date
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Path, Query

from . import public_errors
from .warehouse import (
    WarehouseLocked,
    endgames,
    get_warehouse,
    mistakes,
    move_classes,
    queries,
    structure,
    tactic_facts,
    users,
)

router = APIRouter(prefix="/api/insights", tags=["insights"])

TimeClass = Literal["bullet", "blitz", "rapid", "daily"]
Account = Annotated[str, Query(min_length=1, max_length=80, pattern=r"^[A-Za-z0-9_:.\-]+$")]


def filters(
    time_class: Annotated[list[TimeClass] | None, Query(max_length=4)] = None,
    from_: Annotated[date | None, Query(alias="from")] = None,
    to: Annotated[date | None, Query()] = None,
    color: Literal["w", "b"] | None = None,
    account: Annotated[list[Account] | None, Query(max_length=20)] = None,
    opening: Annotated[str | None, Query(min_length=1, max_length=120)] = None,
    opening_color: Literal["w", "b"] | None = None,
) -> queries.Filters:
    if from_ and to and from_ > to:
        raise HTTPException(422, "„from“ liegt nach „to“")
    return queries.Filters(
        tuple(dict.fromkeys(time_class or ())),
        from_,
        to,
        color,
        tuple(dict.fromkeys(account or ())),
        opening,
        opening_color,
    )


def _run(fn, f: queries.Filters, user: users.User):
    """Führt ``fn(cursor, user_id)`` aus; ohne Warehouse-Datei (nichts importiert) ``None``."""
    wh = get_warehouse()
    if not wh.path.exists():
        return None
    try:
        with wh.cursor() as cur:
            return fn(cur, user.user_id)
    except WarehouseLocked as e:
        raise public_errors.warehouse_fail(e) from e


@router.get("/openings")
def get_openings(
    f: Annotated[queries.Filters, Depends(filters)],
    user: Annotated[users.User, Depends(users.current_user)],
):
    res = _run(lambda cur, uid: (queries.totals(cur, uid, f), queries.openings(cur, uid, f)), f, user)
    total, rows = res or ({"games": 0, "wins": 0, "draws": 0, "losses": 0, "score": None}, [])
    return {"filters": f.as_json(), "total": total, "openings": rows}


@router.get("/winrate")
def get_winrate(
    by: Literal["elo_diff", "hour", "weekday", "length"],
    f: Annotated[queries.Filters, Depends(filters)],
    user: Annotated[users.User, Depends(users.current_user)],
):
    rows = _run(lambda cur, uid: queries.winrate(cur, uid, f, by), f, user)
    if rows is None:
        rows = [
            {"key": k, "label": lb, "games": 0, "wins": 0, "draws": 0, "losses": 0, "score": None}
            for k, lb in queries.dimension(by)[1]
        ]
    return {"by": by, "filters": f.as_json(), "buckets": rows}


@router.get("/games")
def get_games(
    f: Annotated[queries.Filters, Depends(filters)],
    user: Annotated[users.User, Depends(users.current_user)],
    limit: Annotated[int, Query(ge=1, le=queries.MAX_LIMIT)] = 50,
    offset: Annotated[int, Query(ge=0, le=1_000_000)] = 0,
):
    """Partien zu den Filtern (Drill-down), neueste zuerst, ohne Gegnernamen."""
    res = _run(lambda cur, uid: queries.games(cur, uid, f, limit, offset), f, user)
    return {"filters": f.as_json(), **(res or {"total": 0, "limit": limit, "offset": offset, "games": []})}


@router.get("/move-classes")
def get_move_classes(
    f: Annotated[queries.Filters, Depends(filters)],
    user: Annotated[users.User, Depends(users.current_user)],
):
    """Zahl der Züge je Zugklasse (L5), eigene und gegnerische, mit denselben Filtern wie die anderen Auswertungen."""
    res = _run(lambda cur, uid: move_classes.counts(cur, uid, f), f, user)
    if res is None:
        empty = dict.fromkeys(move_classes.cl.CLASSES, 0)
        res = {
            "rule_version": move_classes.cl.CLASSIFY_VERSION,
            "games": 0,
            "moves": {"me": 0, "opponent": 0},
            "me": empty,
            "opponent": dict(empty),
        }
    return {"filters": f.as_json(), **res}


@router.get("/mistakes")
def get_mistakes(
    f: Annotated[queries.Filters, Depends(filters)],
    user: Annotated[users.User, Depends(users.current_user)],
):
    """Eigene Fehler je Phase und in Zeitnot, übersehene Taktik, verschenkte Gewinnstellungen, je mit Stellen."""
    res = _run(lambda cur, uid: mistakes.overview(cur, uid, f), f, user)
    return {"filters": f.as_json(), **(res or {"games": 0})}


@router.get("/tactics")
def get_tactics(
    f: Annotated[queries.Filters, Depends(filters)],
    user: Annotated[users.User, Depends(users.current_user)],
):
    """Taktik-Motive (L6) je Motiv und Richtung (verpasst/zugelassen), eigene und gegnerische Züge, mit Filtern."""
    res = _run(lambda cur, uid: tactic_facts.counts(cur, uid, f), f, user)
    if res is None:
        tc = tactic_facts.tc

        def empty():
            return {k: dict.fromkeys(tc.MOTIFS, 0) for k in tc.KINDS}

        res = {
            "rule_version": tc.TACTICS_VERSION,
            "motifs": list(tc.MOTIFS),
            "games": 0,
            "me": empty(),
            "opponent": empty(),
            "exploited": dict.fromkeys(tc.MOTIFS, 0),
            "per_100_games": None,
        }
    return {"filters": f.as_json(), **res}


@router.get("/endgames")
def get_endgames(
    f: Annotated[queries.Filters, Depends(filters)],
    user: Annotated[users.User, Depends(users.current_user)],
):
    """Endspiele (L7): je Typ Partien, Score (gegenüber allen Partien), Verwertung und Halten mit n, gleiche Filter."""
    res = _run(lambda cur, uid: endgames.overview(cur, uid, f), f, user)
    return {"filters": f.as_json(), **(res or endgames.empty_overview())}


# ───────── Bauernstruktur, Entwicklung und Zeitnot (L8)


@router.get("/structure")
def get_structure(
    f: Annotated[queries.Filters, Depends(filters)],
    user: Annotated[users.User, Depends(users.current_user)],
):
    """Bauernstruktur beim Verlassen des Buchs (Zug 10 bis 15): Merkmale und Strukturtypen mit Score."""
    res = _run(lambda cur, uid: structure.structure_stats(cur, uid, f), f, user)
    if res is None:
        res = {
            "rule_version": structure.RULE_VERSION,
            "games": 0,
            "score": None,
            "features": [
                {
                    "feature": k,
                    "label": structure.FEATURE_LABELS[k],
                    **{
                        s: {
                            "games": 0,
                            "share": None,
                            "score": None,
                            "games_without": 0,
                            "score_without": None,
                            "score_diff": None,
                            "avg_count": None,
                        }
                        for s in ("me", "opponent")
                    },
                }
                for k in structure.FEATURES
            ],
            "types": [],
        }
    return {"filters": f.as_json(), **res}


@router.get("/development")
def get_development(
    f: Annotated[queries.Filters, Depends(filters)],
    user: Annotated[users.User, Depends(users.current_user)],
):
    """Entwicklung in den ersten 20 Zügen: Figuren, Rochade, Damenausflug, Ergebnis nach Entwicklungsklasse."""
    res = _run(lambda cur, uid: structure.development_stats(cur, uid, f), f, user)
    if res is None:
        side = {
            "games": 0,
            "avg_score": None,
            "avg_undeveloped_10": None,
            "avg_castle_move": None,
            "castled_by_15": 0,
            "castled_share": None,
            "avg_full_dev_move": None,
            "early_queen_games": 0,
            "early_queen_share": None,
            "avg_repeat_moves": None,
        }
        res = {
            "rule_version": structure.RULE_VERSION,
            "me": side,
            "opponent": dict(side),
            "by_class": [
                {"class": c, "label": structure.DEV_LABELS[c], "games": 0, "score": None} for c in structure.DEV_CLASSES
            ],
            "compare": [
                {"key": k, "label": lb, "with": {"games": 0, "score": None}, "without": {"games": 0, "score": None}}
                for k, lb in (("castled", "Rochade bis Zug 15"), ("early_queen", "Damenausflug bis Zug 8"))
            ],
        }
    return {"filters": f.as_json(), **res}


@router.get("/time")
def get_time(
    f: Annotated[queries.Filters, Depends(filters)],
    user: Annotated[users.User, Depends(users.current_user)],
):
    """Zeitverbrauch je Phase und im Buch, Fehlerquote in Zeitnot (< 10 % der Grundzeit), Zeitüberschreitungen."""
    res = _run(lambda cur, uid: structure.time_stats(cur, uid, f), f, user)
    if res is None:
        empty = {"moves": 0, "inaccuracies": 0, "mistakes": 0, "blunders": 0, "error_rate": None, "blunder_rate": None}
        res = {
            "threshold": structure.PRESSURE,
            "games": 0,
            "games_with_clock": 0,
            "phases": {
                p: {"moves": 0, "seconds": 0.0, "avg_seconds_per_move": None, "share": None}
                for p in ("opening", "middlegame", "endgame")
            },
            "book": {"games": 0, "avg_share_of_base": None, "avg_seconds_per_move": None},
            "pressure": {"pressure": dict(empty), "normal": dict(empty)},
            "time_trouble_games": {"with": {"games": 0, "score": None}, "without": {"games": 0, "score": None}},
            "timeouts": {"lost": 0, "won": 0, "losses": 0, "lost_share_of_losses": None},
        }
    return {"filters": f.as_json(), **res}


# ───────── Eine Partie zum Durchgehen (L9c)


@router.get("/game/{game_key:path}")
def get_game(
    game_key: Annotated[str, Path(min_length=1, max_length=200)],
    user: Annotated[users.User, Depends(users.current_user)],
):
    """Eine eigene Partie mit allen Zügen (SAN/UCI) für die Analyse-Seite; fremde oder unbekannte 404.

    Wie ``/games`` ohne Gegnernamen. Zugklassen und Taktik-Motive liefert ``/api/analysis/game/{key}/moves``.
    """

    def run(cur, uid):
        row = cur.execute(
            "SELECT game_key, end_local, color, result, my_rating, opp_rating, time_class, opening, book_exit_ply, "
            "url, platform FROM v_game WHERE user_id = ? AND game_key = ?",
            [uid, game_key],
        ).fetchone()
        if row is None:
            return None
        moves = cur.execute(
            "SELECT ply, color, by_me, san, uci FROM fact_move WHERE user_id = ? AND game_key = ? ORDER BY ply",
            [uid, game_key],
        ).fetchall()
        k, end, color, result, my, opp, tc, op, bx, url, plat = row
        return {
            "game_key": k,
            "date": end.date().isoformat() if end else None,
            "color": color,
            "result": result,
            "my_rating": my,
            "opp_rating": opp,
            "time_class": tc,
            "opening": op,
            "book_exit_move": None if bx is None else bx // 2 + 1,
            "url": url,
            "platform": plat,
            "moves": [{"ply": p, "color": c, "by_me": me, "san": s, "uci": u} for p, c, me, s, u in moves],
        }

    res = _run(run, queries.Filters((), None, None, None, (), None, None), user)
    if res is None:
        raise HTTPException(404, "Partie nicht gefunden")
    return res
