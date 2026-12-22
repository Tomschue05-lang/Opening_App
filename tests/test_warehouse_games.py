"""P11a: Warehouse-Endpunkt für „Meine Partien“ liefert dasselbe wie die direkte Zuordnung aus dem Zwischenspeicher."""

import pytest
from fastapi.testclient import TestClient
from opening_trainer import chesscom
from opening_trainer.app import CONTENT_DIR, create_app
from opening_trainer.warehouse import get_warehouse, importer
from test_warehouse import CLOCKS, DANISH, NAME, PIRC, POLYGLOT, T, raw, write_month

# Felder, die das Warehouse bewusst nicht hat (siehe queries.chesscom_games)
FEHLT = {"eco", "eco_url", "eco_name"}


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv(chesscom.CACHE_ENV, str(tmp_path / "cache"))
    write_month(
        "2020-02",
        [
            raw("p1", POLYGLOT, CLOCKS, res=("agreed", "agreed"), result="1/2-1/2"),
            raw("d1", DANISH, acc={"white": 88.5, "black": 70.1}),
            raw("v1", ["e4", "e5"], rules="chess960"),
        ],
    )
    write_month(
        "2020-03",
        [
            raw("b1", PIRC, me="b", res=("timeout", "win"), result="0-1", tc="60", cls="bullet", t=T + 100),
            raw("b2", PIRC, me="b", res=("win", "checkmated"), tc="600", cls="rapid", t=T + 200),
            raw("dy", ["d4", "d5"], tc="1/86400", cls="daily", clocks=["23:59:50", "20:00:00"], t=T + 300),
            raw("w1", ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6"], t=T + 400),
        ],
    )
    c = TestClient(create_app(CONTENT_DIR, tmp_path / "keine-eigenen"))
    importer.import_chesscom(NAME, cache=c.app.state.chesscom_cache, warehouse=get_warehouse())
    return c


def normiert(g):
    g = {k: v for k, v in g.items() if k not in FEHLT}
    g["me"] = {**g["me"], "name": g["me"]["name"].lower()}
    if g["left_repertoire_at"]:
        g["left_repertoire_at"] = {k: v for k, v in g["left_repertoire_at"].items() if k != "expected_all"}
    return g


def beide(client, **params):
    """Alt: direkt aus dem Zwischenspeicher zugeordnet (Weg A, nur noch Vergleichswert); neu: Warehouse-Endpunkt."""
    months = params.get("months", 6)
    classes = sorted(set((params.get("time_classes") or ",".join(chesscom.DEFAULT_TIME_CLASSES)).split(",")))
    window = chesscom.cached_months(NAME) if months == 0 else chesscom.month_window(months)
    games, _, _ = client.app.state.chesscom_cache.games(NAME, window, set(classes))
    alt = {"user": NAME, "months": months, "time_classes": classes, "count": len(games), "games": games}
    neu = client.get(f"/api/warehouse/chesscom/{NAME}/games", params=params)
    assert neu.status_code == 200, neu.text
    return alt, neu.json()


@pytest.mark.parametrize(
    "params",
    [{"months": 0}, {"months": 0, "time_classes": "bullet,blitz,rapid,daily"}, {"months": 0, "time_classes": "daily"}],
)
def test_gleich_wie_alter_weg(client, params):
    alt, neu = beide(client, **params)
    assert alt["count"] == neu["count"] > 0
    # Reihenfolge: nach end_time absteigend gleich; bei gleicher Endzeit ist sie nicht festgelegt
    assert [g["end_time"] for g in alt["games"]] == [g["end_time"] for g in neu["games"]]
    assert sorted((normiert(g) for g in alt["games"]), key=lambda g: g["id"]) == sorted(
        neu["games"], key=lambda g: g["id"]
    )
    for k in ("user", "months", "time_classes", "count"):
        assert alt[k] == neu[k]


def test_inhalt_der_zuordnung(client):
    _, neu = beide(client, months=0, time_classes="bullet,blitz,rapid,daily")
    by = {g["id"]: g for g in neu["games"]}
    assert set(by) == {"p1", "d1", "b1", "b2", "dy", "w1"}  # Variante fehlt
    assert any(g["opening"]["in_repertoire"] and g["opening"]["id"] for g in by.values())
    assert any(g["left_repertoire_at"] for g in by.values())
    assert any(g["theory_end"] is not None for g in by.values())
    assert by["d1"]["accuracies"] == {"me": 88.5, "opponent": 70.1}
    assert by["p1"]["accuracies"] is None
    assert [g["end_time"] for g in neu["games"]] == sorted((g["end_time"] for g in neu["games"]), reverse=True)


def test_monatsfenster_wie_alter_weg(client):
    # 2020 liegt weit zurück: ein Fenster der letzten Monate enthält nichts, der alte Weg meldet die Monate als fehlend
    alt, neu = beide(client, months=3)
    assert alt["games"] == neu["games"] == []
    assert neu["count"] == 0 and len(neu["missing_months"]) == 3


def test_standard_ohne_daily(client):
    alt, neu = beide(client, months=0)
    assert "daily" not in {g["time_class"] for g in neu["games"]}
    assert neu["time_classes"] == alt["time_classes"]


def test_fehler(client):
    assert client.get("/api/warehouse/chesscom/x/games").status_code == 400
    assert client.get(f"/api/warehouse/chesscom/{NAME}/games?time_classes=zug").status_code == 400
    assert client.get(f"/api/warehouse/chesscom/{NAME}/games?months=999").status_code == 422


def test_unbekanntes_konto_leer(client):
    d = client.get("/api/warehouse/chesscom/NieGesehen/games", params={"months": 0}).json()
    assert d["games"] == [] and d["count"] == 0


def test_etag_und_304(client):
    url = f"/api/warehouse/chesscom/{NAME}/games"
    r = client.get(url, params={"months": 0})
    etag = r.headers["etag"]
    assert etag
    assert client.get(url, params={"months": 0}, headers={"If-None-Match": etag}).status_code == 304
    # andere Filter -> anderer ETag
    assert client.get(url, params={"months": 0, "time_classes": "rapid"}).headers["etag"] != etag
    # gzip trägt denselben Inhalt
    z = client.get(url, params={"months": 0}, headers={"Accept-Encoding": "gzip"})
    assert z.headers["content-encoding"] == "gzip" and z.content == r.content  # httpx entpackt selbst


def test_etag_aendert_sich_bei_neuer_zuordnung(client):
    url = f"/api/warehouse/chesscom/{NAME}/games"
    etag = client.get(url, params={"months": 0}).headers["etag"]
    with get_warehouse().transaction() as cur:
        cur.execute("UPDATE fact_game SET book_exit_ply = 1 WHERE game_key = 'chesscom:d1'")
    r = client.get(url, params={"months": 0}, headers={"If-None-Match": etag})
    assert r.status_code == 200 and r.headers["etag"] != etag
    assert {g["id"]: g for g in r.json()["games"]}["d1"]["theory_end"] == 1


def test_import_nur_im_fenster(client):
    res = importer.import_chesscom(
        NAME, cache=client.app.state.chesscom_cache, warehouse=get_warehouse(), window=["2020-03"]
    )
    assert res.months == 1 and res.games_seen == 4  # b1, b2, dy, w1
