# ruff: noqa: E501, B007
"""L3: Opening-Auswertungen und Winrates über das Warehouse (Filter, handgerechnete Werte, Tempo)."""

import itertools
import time
import uuid
from datetime import UTC, date, datetime
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from opening_trainer.app import CONTENT_DIR, create_app
from opening_trainer.warehouse import db, get_warehouse, queries, users

TZ = "Europe/Berlin"  # Winter UTC+1: 23:30 UTC ist schon der nächste lokale Tag

# (id, account, time_class, end UTC, color, result, my, opp, book_exit_ply, plies, opening)
G = [
    (
        "g1",
        "tom",
        "blitz",
        "2020-03-01 10:00",
        "w",
        "win",
        1500,
        1400,
        8,
        40,
        "Pirc",
    ),  # Sonntag, 11 Uhr, eigener Abzug... ply 8 gerade, Weiß = eigen
    (
        "g2",
        "tom",
        "blitz",
        "2020-03-01 23:30",
        "b",
        "loss",
        1500,
        1720,
        5,
        61,
        "Pirc",
    ),  # lokal 02.03. 00:30 Montag; Ply 5 ungerade, Schwarz = eigen
    (
        "g3",
        "tom",
        "bullet",
        "2020-03-02 08:15",
        "w",
        "draw",
        1450,
        1500,
        7,
        20,
        "Pirc",
    ),  # ply 7 ungerade, Weiß: Gegner wich ab
    ("g4", "tom", "rapid", "2020-03-03 17:00", "b", "win", 1400, 1400, None, 10, "Danish"),  # immer im Buch
    ("g5", "tom", "daily", "2020-03-04 12:00", "w", "loss", 1500, 1290, 4, 35, "Danish"),  # ply 4 gerade, Weiß: eigen
    (
        "g6",
        "zweit",
        "blitz",
        "2020-03-05 19:45",
        "b",
        "win",
        1480,
        1500,
        6,
        48,
        "Danish",
    ),  # ply 6 gerade, Schwarz: Gegner
    (
        "g7",
        "tom",
        "blitz",
        "2020-03-06 21:10",
        "w",
        "win",
        None,
        None,
        9,
        5,
        "Danish",
    ),  # ohne Ratings; ply 9 ungerade, Weiß: Gegner
]


def _dt(s):
    return datetime.strptime(s, "%Y-%m-%d %H:%M").replace(tzinfo=UTC)


def seed(wh, games=G):
    user = users.local_user()
    with wh.transaction() as cur:
        users.mirror_user(cur, user)
        cur.execute("UPDATE dim_user SET time_zone = ? WHERE user_id = ?", [TZ, user.user_id])
        accs = {}
        for name in sorted({g[1] for g in games}):
            accs[name] = users.link_account(cur, user.user_id, "chesscom", name)
        for cls in ("bullet", "blitz", "rapid", "daily"):
            cur.execute(
                "INSERT INTO dim_time_control (tc_id, time_class, base_seconds, increment_seconds, per_move, raw) VALUES (?, ?, 180, 0, false, ?)",
                [f"{cls}|x", cls, "x"],
            )
        for o in {g[10] for g in games}:
            cur.execute("INSERT INTO dim_opening VALUES (?, ?, ?, ?, ?, ?, ?)", [o, o, o, o, "A00", None, False])
        for i, (gid, acc, cls, end, color, res, my, opp, bx, plies, op) in enumerate(games):
            cur.execute(
                "INSERT INTO fact_game (user_id, game_key, account_id, end_time, color, result, termination, my_rating,"
                " opp_rating, tc_id, opening_id, book_exit_ply, plies, imported_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                [
                    user.user_id,
                    f"chesscom:{gid}",
                    accs[acc],
                    _dt(end),
                    color,
                    res,
                    "resignation",
                    my,
                    opp,
                    f"{cls}|x",
                    op,
                    bx,
                    plies,
                    _dt("2020-04-01 00:00"),
                ],
            )
    return user


@pytest.fixture
def wh(tmp_path):
    w = get_warehouse(db.default_path())
    seed(w)
    return w


@pytest.fixture
def client(wh):
    return TestClient(create_app(CONTENT_DIR, Path("nonexistent")))


def opening_rows(client, **params):
    r = client.get("/api/insights/openings", params=params)
    assert r.status_code == 200, r.text
    return r.json()


# ───────── handgerechnete Werte


def test_openings_unfiltered(client):
    d = opening_rows(client)
    assert d["total"] == {"games": 7, "wins": 4, "draws": 1, "losses": 2, "score": round(4.5 / 7, 4)}
    rows = {(r["opening"], r["color"]): r for r in d["openings"]}
    # Pirc: g1 (w), g3 (w), g2 (b)
    pw = rows[("Pirc", "w")]
    assert (pw["games"], pw["wins"], pw["draws"], pw["losses"], pw["score"]) == (2, 1, 1, 0, 0.75)
    assert pw["avg_elo_diff"] == 25.0  # (100 + -50) / 2
    assert pw["avg_book_exit_move"] == 4.5  # Zug 8//2+1 = 5 und 7//2+1 = 4
    assert pw["after_book"]["own_deviation"] == {"games": 1, "score": 1.0}  # g1
    assert pw["after_book"]["opponent_deviation"] == {"games": 1, "score": 0.5}  # g3
    pb = rows[("Pirc", "b")]
    assert (pb["games"], pb["losses"], pb["score"], pb["avg_elo_diff"]) == (1, 1, 0.0, -220.0)
    assert pb["after_book"]["own_deviation"] == {"games": 1, "score": 0.0}  # g2, ply 5, Schwarz
    # Danish Weiß: g5 (eigen, Niederlage), g7 (Gegner, Sieg, ohne Elo)
    dw = rows[("Danish", "w")]
    assert dw["games"] == 2 and dw["score"] == 0.5 and dw["avg_elo_diff"] == 210.0
    assert dw["after_book"]["own_deviation"] == {"games": 1, "score": 0.0}
    assert dw["after_book"]["opponent_deviation"] == {"games": 1, "score": 1.0}
    # Danish Schwarz: g4 (im Buch), g6 (Gegner wich ab, ply 6)
    db_ = rows[("Danish", "b")]
    assert db_["games"] == 2 and db_["avg_book_exit_move"] == 4.0  # nur g6: 6//2+1
    assert db_["after_book"]["own_deviation"] == {"games": 0, "score": None}
    assert db_["after_book"]["opponent_deviation"] == {"games": 1, "score": 1.0}
    assert [r["games"] for r in d["openings"]] == sorted((r["games"] for r in d["openings"]), reverse=True)
    assert d["total"]["games"] == 7 and d["total"]["wins"] == 4


def test_filters_in_response_and_empty_result(client):
    d = opening_rows(client, time_class="rapid", color="w")
    assert d["openings"] == [] and d["total"]["games"] == 0 and d["total"]["score"] is None
    assert d["filters"]["time_class"] == ["rapid"] and d["filters"]["color"] == "w"


def test_date_filter_uses_local_days(client):
    # g2 endet 23:30 UTC am 01.03. = 00:30 am 02.03. in Berlin
    assert opening_rows(client, to="2020-03-01")["total"]["games"] == 1  # nur g1
    assert opening_rows(client, **{"from": "2020-03-02", "to": "2020-03-02"})["total"]["games"] == 2  # g2, g3
    assert opening_rows(client, **{"from": "2020-03-06"})["total"]["games"] == 1


def test_account_filter(client):
    assert opening_rows(client, account="zweit")["total"]["games"] == 1
    assert opening_rows(client, account="chesscom:ZWEIT")["total"]["games"] == 1
    assert opening_rows(client, account=["zweit", "tom"])["total"]["games"] == 7
    assert opening_rows(client, account="chesscom:gibtsnicht")["total"]["games"] == 0


def test_winrate_elo_diff(client):
    b = client.get("/api/insights/winrate", params={"by": "elo_diff"}).json()["buckets"]
    games = {x["label"]: x["games"] for x in b}
    # Abstände: g1 +100, g2 -220, g3 -50, g4 0, g5 +210, g6 -20; g7 ohne Elo fehlt
    assert games == {
        "≤ -200": 1,
        "-200 bis -101": 0,
        "-100 bis -51": 0,
        "-50 bis -1": 2,
        "0 bis 49": 1,
        "50 bis 99": 0,
        "100 bis 199": 1,
        "≥ 200": 1,
    }
    assert (
        b[0]["score"] == 0.0 and b[-1]["score"] == 0.0 and b[3]["score"] == 0.75
    )  # Stufe -50..-1: g3 (Remis), g6 (Sieg)


def test_winrate_hour_weekday_length(client):
    h = {x["key"]: x for x in client.get("/api/insights/winrate", params={"by": "hour"}).json()["buckets"]}
    assert len(h) == 24
    assert h[11]["games"] == 1 and h[0]["games"] == 1 and h[9]["games"] == 1  # g1 11 Uhr, g2 00:30, g3 09:15
    w = {
        x["label"]: x["games"] for x in client.get("/api/insights/winrate", params={"by": "weekday"}).json()["buckets"]
    }
    assert w == {"Mo": 2, "Di": 1, "Mi": 1, "Do": 1, "Fr": 1, "Sa": 0, "So": 1}  # g2+g3 Montag
    n = {x["label"]: x["games"] for x in client.get("/api/insights/winrate", params={"by": "length"}).json()["buckets"]}
    # Züge: g1 20, g2 31, g3 10, g4 5, g5 18, g6 24, g7 3
    assert n == {"1–10": 3, "11–20": 2, "21–30": 1, "31–40": 1, "41–60": 0, "über 60": 0}


# ───────── jede Filterkombination gegen ein Referenzmodell


def reference(games, classes, color, d_from, d_to):
    from zoneinfo import ZoneInfo

    out = []
    for gid, _acc, cls, end, col, res, my, opp, bx, plies, op in games:
        local = _dt(end).astimezone(ZoneInfo(TZ)).date()
        if classes and cls not in classes:
            continue
        if color and col != color:
            continue
        if d_from and local < d_from:
            continue
        if d_to and local > d_to:
            continue
        out.append((op, col, res))
    return out


SUBSETS = [c for n in range(5) for c in itertools.combinations(queries.TIME_CLASSES, n)]  # 16 Teilmengen
RANGES = [(None, None), (date(2020, 3, 2), date(2020, 3, 4))]


@pytest.mark.parametrize("classes", SUBSETS, ids=lambda c: "+".join(c) or "alle")
@pytest.mark.parametrize("color", [None, "w", "b"])
@pytest.mark.parametrize("rng", RANGES, ids=["ohne-zeitraum", "zeitraum"])
def test_every_filter_combination(client, classes, color, rng):
    params = {"time_class": list(classes)}
    if color:
        params["color"] = color
    if rng[0]:
        params["from"], params["to"] = rng[0].isoformat(), rng[1].isoformat()
    d = opening_rows(client, **params)
    exp = reference(G, classes, color, *rng)
    assert d["total"]["games"] == len(exp)
    assert d["total"]["wins"] == sum(1 for e in exp if e[2] == "win")
    got = {(r["opening"], r["color"]): (r["games"], r["wins"], r["draws"], r["losses"]) for r in d["openings"]}
    want = {}
    for op, col, res in exp:
        g, w, dr, lo = want.get((op, col), (0, 0, 0, 0))
        want[(op, col)] = (g + 1, w + (res == "win"), dr + (res == "draw"), lo + (res == "loss"))
    assert got == want
    wr = client.get("/api/insights/winrate", params={**params, "by": "weekday"}).json()["buckets"]
    assert sum(b["games"] for b in wr) == len(exp)


# ───────── Validierung und leere Daten


@pytest.mark.parametrize(
    "params",
    [
        {"time_class": "classical"},
        {"color": "x"},
        {"from": "01.03.2020"},
        {"to": "morgen"},
        {"from": "2020-03-05", "to": "2020-03-01"},
        {"account": "a b;DROP"},
        {"account": "x" * 81},
        {"time_class": ["bullet", "blitz", "rapid", "daily", "bullet"]},
        {"account": ["a"] * 21},
    ],
)
def test_invalid_parameters_are_rejected(client, params):
    assert client.get("/api/insights/openings", params=params).status_code == 422


def test_invalid_by_is_rejected(client):
    assert client.get("/api/insights/winrate", params={"by": "farbe"}).status_code == 422
    assert client.get("/api/insights/winrate").status_code == 422


def test_sql_injection_is_inert(client):
    r = client.get("/api/insights/openings", params={"account": "tom' OR '1'='1"})
    assert r.status_code == 422  # Whitelist-Muster; selbst erlaubte Zeichen laufen nur als Parameter
    assert opening_rows(client, account="tom:or:1")["total"]["games"] == 0


def test_without_warehouse_file_results_are_empty(tmp_path):
    client = TestClient(create_app(CONTENT_DIR, Path("nonexistent")))
    assert not db.default_path().exists()
    d = client.get("/api/insights/openings").json()
    assert d["openings"] == [] and d["total"]["games"] == 0
    w = client.get("/api/insights/winrate", params={"by": "hour"}).json()
    assert len(w["buckets"]) == 24 and all(b["games"] == 0 for b in w["buckets"])
    assert not db.default_path().exists()  # Lesen legt keine Datei an


def test_other_users_games_are_not_counted(wh, client):
    other = uuid.uuid4()
    with wh.transaction() as cur:
        cur.execute("INSERT INTO dim_user VALUES (?, 'Fremd', now(), false, 'UTC')", [other])
        aid = users.link_account(cur, other, "chesscom", "fremd")
        cur.execute(
            "INSERT INTO fact_game (user_id, game_key, account_id, end_time, color, result, termination, tc_id,"
            " opening_id, plies, imported_at) VALUES (?, 'chesscom:x1', ?, now(), 'w', 'win', 'x', 'blitz|x', 'Pirc', 9, now())",
            [other, aid],
        )
    assert opening_rows(client)["total"]["games"] == 7


# ───────── Tempo


@pytest.mark.zeit
def test_ten_thousand_games_under_200_ms(wh, client):
    uid = users.local_user().user_id
    with wh.transaction() as cur:
        aid = cur.execute("SELECT account_id FROM dim_account LIMIT 1").fetchone()[0]
        for i in range(40):
            cur.execute(
                "INSERT INTO dim_opening VALUES (?, ?, ?, ?, ?, ?, ?)",
                [f"o{i}", f"Opening {i}", f"Opening {i}", f"Opening {i}", "B00", None, i % 3 == 0],
            )
        cur.execute(
            "INSERT INTO fact_game (user_id, game_key, account_id, end_time, color, result, termination, my_rating,"
            " opp_rating, tc_id, opening_id, book_exit_ply, plies, imported_at) "
            "SELECT ?, 'syn:' || i, ?, timestamptz '2020-01-01 00:00+00' + to_minutes((i * 137) % 400000), "
            "CASE WHEN i % 2 = 0 THEN 'w' ELSE 'b' END, "
            "CASE i % 3 WHEN 0 THEN 'win' WHEN 1 THEN 'draw' ELSE 'loss' END, 'resignation', "
            "1200 + i % 600, 1200 + (i * 7) % 600, "
            "CASE i % 4 WHEN 0 THEN 'bullet|x' WHEN 1 THEN 'blitz|x' WHEN 2 THEN 'rapid|x' ELSE 'daily|x' END, "
            "'o' || (i % 40), CASE WHEN i % 5 = 0 THEN NULL ELSE i % 20 END, 10 + i % 90, now() "
            "FROM range(10000) t(i)",
            [uid, aid],
        )
    assert opening_rows(client)["total"]["games"] == 10007
    params = {"time_class": ["blitz", "rapid"], "from": "2020-02-01", "to": "2020-09-01", "color": "w"}
    paths = [("/api/insights/openings", {}), *(("/api/insights/winrate", {"by": b}) for b in queries.WINRATE_BY)]
    worst = 0.0
    for path, extra in paths:
        for p in ({}, params):
            client.get(path, params={**p, **extra})  # warm
            t0 = time.perf_counter()
            r = client.get(path, params={**p, **extra})
            worst = max(worst, time.perf_counter() - t0)
            assert r.status_code == 200
    print(f"langste Antwort bei 10.000 Partien: {worst * 1000:.0f} ms")
    assert worst < 0.2


# ───────── L3b: Opening-Filter, Partienliste, chess.com-Sync


def test_opening_filter_and_combinations(client):
    d = opening_rows(client, opening="Pirc")
    assert d["total"]["games"] == 3 and {r["opening"] for r in d["openings"]} == {"Pirc"}
    assert d["filters"]["opening"] == "Pirc" and d["filters"]["opening_color"] is None
    assert opening_rows(client, opening="Danish", time_class="blitz")["total"]["games"] == 2  # g6, g7
    assert (
        opening_rows(client, opening="Danish", color="w", time_class=["blitz", "daily"])["total"]["games"] == 2
    )  # g5, g7
    d = opening_rows(client, opening="Pirc", opening_color="b")
    assert d["total"]["games"] == 1 and d["filters"]["opening_color"] == "b"
    assert opening_rows(client, opening="Gibtsnicht")["total"]["games"] == 0
    assert opening_rows(client, opening="x' OR '1'='1")["total"]["games"] == 0  # nur Parameter, keine Injektion
    w = client.get("/api/insights/winrate", params={"by": "weekday", "opening": "Pirc"}).json()
    assert w["filters"]["opening"] == "Pirc" and sum(b["games"] for b in w["buckets"]) == 3
    assert client.get("/api/insights/openings", params={"opening": "x" * 121}).status_code == 422


def test_games_list_sorting_paging_filter(client):
    r = client.get("/api/insights/games").json()
    assert r["total"] == 7 and r["limit"] == 50 and r["offset"] == 0
    keys = [g["game_key"] for g in r["games"]]
    assert keys == [f"chesscom:g{i}" for i in (7, 6, 5, 4, 3, 2, 1)]  # neueste zuerst
    g2 = next(g for g in r["games"] if g["game_key"] == "chesscom:g2")
    assert g2["date"] == "2020-03-02" and g2["color"] == "b" and g2["result"] == "loss"  # lokaler Tag
    assert (g2["opp_rating"], g2["my_rating"], g2["time_class"], g2["opening"]) == (1720, 1500, "blitz", "Pirc")
    assert g2["book_exit_move"] == 3  # Halbzug 5 -> Zug 3
    assert next(g for g in r["games"] if g["game_key"] == "chesscom:g4")["book_exit_move"] is None
    p = client.get("/api/insights/games", params={"limit": 3, "offset": 2}).json()
    assert p["total"] == 7 and [g["game_key"] for g in p["games"]] == keys[2:5]
    assert client.get("/api/insights/games", params={"offset": 99}).json()["games"] == []
    f = client.get("/api/insights/games", params={"opening": "Pirc", "time_class": "blitz"}).json()
    assert [g["game_key"] for g in f["games"]] == ["chesscom:g2", "chesscom:g1"] and f["total"] == 2
    assert f["filters"]["opening"] == "Pirc"
    assert client.get("/api/insights/games", params={"limit": 0}).status_code == 422
    assert client.get("/api/insights/games", params={"limit": 201}).status_code == 422


def test_games_list_has_no_opponent_names(client, wh):
    with wh.transaction() as cur:
        cur.execute("UPDATE fact_game SET opp_name = 'GeheimerGegner'")
    r = client.get("/api/insights/games")
    assert "GeheimerGegner" not in r.text and "opp_name" not in r.text


def test_games_empty_without_warehouse(tmp_path):
    c = TestClient(create_app(CONTENT_DIR, Path("nonexistent")))
    assert c.get("/api/insights/games").json()["games"] == []


def test_chesscom_sync_endpoint(client, monkeypatch):
    from opening_trainer import chesscom
    from opening_trainer.warehouse import api as wh_api

    monkeypatch.delenv("OPENING_TRAINER_OFFLINE")
    calls = []
    monkeypatch.setattr(chesscom, "fetch_archives", lambda u: ["2020-01", "2020-02"])
    monkeypatch.setattr(chesscom, "fetch_month", lambda u, m: calls.append((u, m)) or ([], False))
    assert client.get("/api/warehouse/chesscom/abc/sync").json() == {"state": "idle"}
    assert client.post("/api/warehouse/chesscom/a!/sync").status_code == 422
    r = client.post("/api/warehouse/chesscom/TomX/sync", params={"months": 0})
    assert r.status_code == 202 and r.json() == {"state": "running"}
    st = client.get("/api/warehouse/chesscom/tomx/sync").json()  # Hintergrund im TestClient fertig
    assert st["state"] == "done" and st["months_done"] == 2 and calls == [("tomx", "2020-01"), ("tomx", "2020-02")]
    assert st["result"]["games_new"] == 0
    # laufender Abruf -> 409
    wh_api._jobs[(str(users.local_user().user_id), "chesscom:busy1")] = {"state": "running"}
    assert client.post("/api/warehouse/chesscom/busy1/sync").status_code == 409

    # Fehler im Stand
    def boom(u):
        raise chesscom.UnknownUser("Konto oder Monat bei chess.com nicht gefunden")

    monkeypatch.setattr(chesscom, "fetch_archives", boom)
    client.post("/api/warehouse/chesscom/niemand/sync")
    st = client.get("/api/warehouse/chesscom/niemand/sync").json()
    assert st["state"] == "error" and "nicht gefunden" in st["message"]


def test_chesscom_sync_offline(client):
    assert client.post("/api/warehouse/chesscom/tomx/sync").status_code == 503


def test_game_detail_moves_and_ownership(client, wh):
    user = users.local_user()
    with wh.transaction() as cur:
        for ply, (san, uci) in enumerate([("e4", "e2e4"), ("d6", "d7d6")]):
            cur.execute(
                "INSERT INTO fact_move (user_id, game_key, ply, color, by_me, san, uci, fen_before, hash_before,"
                " hash_after, material_w, material_b, phase) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
                [user.user_id, "chesscom:g1", ply, "wb"[ply], ply == 0, san, uci, "x", 1, 2, 39, 39, "opening"],
            )
    r = client.get("/api/insights/game/chesscom:g1")
    assert r.status_code == 200, r.text
    g = r.json()
    assert (g["game_key"], g["date"], g["color"], g["result"], g["my_rating"], g["opp_rating"]) == (
        "chesscom:g1",
        "2020-03-01",
        "w",
        "win",
        1500,
        1400,
    )
    assert g["book_exit_move"] == 5 and g["opening"] == "Pirc"
    assert [(m["ply"], m["san"], m["uci"], m["by_me"]) for m in g["moves"]] == [
        (0, "e4", "e2e4", True),
        (1, "d6", "d7d6", False),
    ]
    assert "opp_name" not in r.text
    assert client.get("/api/insights/game/chesscom:gibtesnicht").status_code == 404


def test_game_detail_foreign_user_and_slash_key(client, wh):
    other = uuid.uuid4()
    with wh.transaction() as cur:
        cur.execute(
            "INSERT INTO dim_user (user_id, display_name, time_zone, created_at) VALUES (?, ?, ?, now())",
            [other, "Fremd", TZ],
        )
        acc = cur.execute("SELECT account_id FROM fact_game LIMIT 1").fetchone()[0]
        cur.execute(
            "INSERT INTO fact_game (user_id, game_key, account_id, end_time, color, result, termination, tc_id, opening_id, plies, imported_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
            [
                other,
                "https://x.test/game/1",
                acc,
                _dt("2020-03-01 10:00"),
                "w",
                "win",
                "resignation",
                "blitz|x",
                "Pirc",
                4,
                _dt("2020-04-01 00:00"),
            ],
        )
    assert client.get("/api/insights/game/https://x.test/game/1").status_code == 404  # gehört einem anderen Nutzer


def test_game_detail_empty_without_warehouse(tmp_path):
    c = TestClient(create_app(CONTENT_DIR, Path("nonexistent")))
    assert c.get("/api/insights/game/chesscom:g1").status_code == 404
