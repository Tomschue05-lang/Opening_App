"""H5: chess.com-Anbindung. Keine echten Netzaufrufe, alles über httpx.MockTransport."""

import json
from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient

from opening_trainer import chesscom
from opening_trainer.app import CONTENT_DIR, create_app

NAME = "TestSpieler"
MONTH = "2020-03"
T = 1583000000  # 2020-02-29/03-01 UTC


def pgn(moves: str, result="1-0", extra=""):
    return (
        '[Event "Live Chess"]\n[Site "Chess.com"]\n[Date "2020.03.01"]\n[Result "%s"]\n%s\n\n%s %s\n'
        % (result, extra, moves, result)
    )


def game(uuid, moves, white=NAME, black="gegner", wres="win", bres="resigned", rules="chess", tc="blitz",
         result="1-0", extra="", acc=None, t=T):
    g = {
        "url": f"https://www.chess.com/game/live/{uuid}",
        "uuid": uuid,
        "pgn": pgn(moves, result, extra),
        "time_class": tc,
        "time_control": "180+2",
        "rules": rules,
        "end_time": t,
        "white": {"username": white, "rating": 1500, "result": wres},
        "black": {"username": black, "rating": 1480, "result": bres},
    }
    if acc:
        g["accuracies"] = acc
    return g


DANISH = "1. e4 e5 2. d4 exd4 3. c3 dxc3 4. Bc4 cxb2 5. Bxb2"
GAMES = [
    game("w1", DANISH + " d5 6. Bxd5 Nf6", acc={"white": 91.2, "black": 80.0}, extra='[ECO "C21"]\n[ECOUrl "https://www.chess.com/openings/Danish-Gambit-Accepted"]'),
    game("d1", "1. Nf3 d5 2. g3 Nf6 3. Bg2 e6", wres="agreed", bres="agreed", result="1/2-1/2"),
    game("l1", "1. Nf3 d5 2. g3 Nf6 3. Bg2 e6", wres="resigned", bres="win", result="0-1"),
    game("f1", "1. e4 e5 2. Nf3 Nc6", rules="chess960"),
    game("b1", "1. e4 d6 2. d4 Nf6 3. Nc3 g6", white="gegner", black=NAME, wres="resigned", bres="win", result="0-1"),
    game("dy", "1. e4 e5 2. d4 d6", tc="daily"),
]
ARCHIVES = {"archives": [f"https://api.chess.com/pub/player/{NAME.lower()}/games/2020/03",
                         f"https://api.chess.com/pub/player/{NAME.lower()}/games/2020/02"]}


@pytest.fixture
def net(tmp_path, monkeypatch):
    """Mock-Netz mit Aufrufzähler; Cache im tmp_path."""
    monkeypatch.setenv(chesscom.CACHE_ENV, str(tmp_path / "cache"))
    monkeypatch.delenv("OPENING_TRAINER_OFFLINE", raising=False)
    monkeypatch.setattr(chesscom, "_sleep", lambda s: None)
    state = {"calls": [], "429": 0, "ua": set()}

    def handler(req: httpx.Request):
        state["calls"].append(str(req.url))
        state["ua"].add(req.headers["user-agent"])
        path = req.url.path
        if state["429"] > 0:
            state["429"] -= 1
            return httpx.Response(429, headers={"Retry-After": "1"})
        if "nobody" in path:
            return httpx.Response(404, json={"message": "not found"})
        if path.endswith("/games/archives"):
            return httpx.Response(200, json=ARCHIVES)
        if path.endswith("/games/2020/03"):
            return httpx.Response(200, json={"games": GAMES})
        if path.endswith("/games/2020/02"):
            return httpx.Response(200, json={"games": []})
        return httpx.Response(404)

    monkeypatch.setattr(
        chesscom, "_client",
        lambda: httpx.Client(transport=httpx.MockTransport(handler), headers={"User-Agent": chesscom.USER_AGENT}),
    )
    return state


@pytest.fixture
def client(net):
    return TestClient(create_app(CONTENT_DIR, Path("nonexistent")))


def sync(client, months=0, user=NAME):
    r = client.post(f"/api/chesscom/{user}/sync", json={"months": months})
    assert r.status_code == 200, r.text
    return [json.loads(x) for x in r.text.splitlines()]


def games(client, **q):
    r = client.get(f"/api/chesscom/{NAME}/games", params={"months": 0, **q})
    assert r.status_code == 200, r.text
    return {g["id"]: g for g in r.json()["games"]}


def test_archives_and_user_agent(net):
    assert chesscom.fetch_archives(NAME) == ["2020-02", "2020-03"]
    assert net["ua"] == {chesscom.USER_AGENT}
    assert net["calls"][0] == f"https://api.chess.com/pub/player/{NAME.lower()}/games/archives"


def test_invalid_name_400(client):
    for bad in ("ab", "a" * 26, "a$b%c", "x.y.z"):
        assert client.get(f"/api/chesscom/{bad}/status").status_code in (400, 404)
    assert client.get("/api/chesscom/ab/status").status_code == 400
    assert client.get("/api/chesscom/a b c/games").status_code == 400
    assert client.post("/api/chesscom/ab/sync", json={}).status_code == 400


def test_unknown_user_404(client):
    assert client.get("/api/chesscom/nobody1/status").status_code == 404
    assert client.post("/api/chesscom/nobody1/sync", json={}).status_code == 404


def test_status(client):
    r = client.get(f"/api/chesscom/{NAME}/status").json()
    assert r["exists"] and r["months_total"] == 2 and r["cached_count"] == 0
    sync(client)
    assert client.get(f"/api/chesscom/{NAME}/status").json()["cached_months"] == ["2020-02", "2020-03"]


def test_sync_stream_and_cache_never_reloads_closed_months(client, net):
    ev = sync(client)
    assert [e["type"] for e in ev] == ["start", "progress", "progress", "done"]
    assert ev[1]["index"] == 1 and ev[1]["total"] == 2 and ev[1]["cached"] is False
    n = len(net["calls"])
    ev2 = sync(client)
    assert all(e.get("cached") for e in ev2 if e["type"] == "progress")
    assert len(net["calls"]) == n + 1  # nur das Archiv, keine Monate
    assert (chesscom.cache_dir(NAME) / "2020-03.json").exists()


def test_current_month_is_reloaded(net):
    cur = chesscom.current_month()
    # laufender Monat: jedes Mal neu
    import opening_trainer.chesscom as c
    c._get_json_orig = c._get_json
    seen = []
    c._get_json = lambda url: (seen.append(url), {"games": []})[1]
    try:
        c.fetch_month(NAME, cur)
        c.fetch_month(NAME, cur)
    finally:
        c._get_json = c._get_json_orig
    assert len(seen) == 2


def test_rate_limit_retry(net):
    net["429"] = 2
    assert chesscom.fetch_archives(NAME) == ["2020-02", "2020-03"]
    net["429"] = 99
    with pytest.raises(chesscom.ChesscomError):
        chesscom.fetch_archives(NAME)


def test_results_variants_and_filters(client):
    sync(client)
    g = games(client)
    assert "f1" not in g  # Chess960
    assert "dy" not in g  # Daily standardmäßig aus
    assert g["w1"]["result"] == "win" and g["d1"]["result"] == "draw" and g["l1"]["result"] == "loss"
    assert g["b1"]["side"] == "b" and g["b1"]["result"] == "win"
    assert "dy" in games(client, time_classes="daily,blitz")
    assert client.get(f"/api/chesscom/{NAME}/games?time_classes=foo").status_code == 400
    assert client.get(f"/api/chesscom/{NAME}/games?months=999").status_code == 422


def test_game_fields(client):
    sync(client)
    g = games(client)["w1"]
    assert g["moves"][:3] == ["e4", "e5", "d4"] and g["side"] == "w"
    assert g["me"] == {"name": NAME, "rating": 1500}
    assert g["opponent"]["name"] == "gegner"
    assert g["accuracies"] == {"me": 91.2, "opponent": 80.0}
    assert g["eco"] == "C21" and g["eco_name"] == "Danish Gambit Accepted"
    assert g["date"] == "2020-02-29" or g["date"] == "2020-03-01"
    assert g["url"].startswith("https://www.chess.com/game/")


def test_assignment_to_repertoire(client):
    sync(client)
    g = games(client)["w1"]
    assert g["opening"]["id"] in ("danish-gambit", "center-game") and g["opening"]["in_repertoire"]
    assert g["theory_end"] is None or isinstance(g["theory_end"], int)
    # Seite muss passen: Schwarz-Partie (Pirc) nie einem Weiß-Opening zugeordnet
    b = games(client)["b1"]
    assert b["opening"]["id"] in ("pirc", None)
    # Nicht-Repertoire: Ruy Lopez als Weiß, mit Namen aus dem Buch
    d = games(client)["d1"]
    assert not d["opening"]["in_repertoire"] and d["opening"]["name"]
    assert d["left_repertoire_at"] is None


def _classify(side, moves, rep=None):
    from opening_trainer.book import Book
    book = Book(CONTENT_DIR)
    return chesscom.classify({"moves": moves, "side": side, "eco_name": ""}, book, rep or chesscom.load_repertoire(CONTENT_DIR))


def test_deviation_me_and_opponent():
    me = _classify("w", ["e4", "e5", "d4", "exd4", "Nf3"])
    assert me["opening"]["id"] in ("danish-gambit", "center-game")
    assert me["left_repertoire_at"]["who"] == "me"
    assert me["left_repertoire_at"]["played"] == "Nf3" and me["left_repertoire_at"]["ply"] == 4
    assert me["left_repertoire_at"]["expected"]
    opp = _classify("w", ["e4", "e5", "d4", "d6"])
    assert opp["left_repertoire_at"]["who"] == "opponent"
    assert opp["left_repertoire_at"]["ply"] == 3


def test_summary(client):
    sync(client)
    s = client.get(f"/api/chesscom/{NAME}/summary", params={"months": 0}).json()
    assert s["total"]["games"] == 4  # w1, d1, l1, b1
    assert s["by_side"]["w"]["games"] == 3 and s["by_side"]["b"]["games"] == 1
    rows = {(r["name"], r["side"]): r for r in s["openings"]}
    ruy = next(r for r in s["openings"] if not r["in_repertoire"] and r["side"] == "w")
    assert ruy["games"] == 2 and ruy["draws"] == 1 and ruy["losses"] == 1 and ruy["wins"] == 0
    assert abs(sum(r["share"] for r in s["openings"]) - 1) < 0.01
    assert rows


def test_games_without_sync_lists_missing(client):
    r = client.get(f"/api/chesscom/{NAME}/games", params={"months": 2}).json()
    assert r["count"] == 0 and len(r["missing_months"]) == 2


# ───────── Einheitliche englische Opening-Namen (I19)


def _classify_str(moves: str, side: str):
    from opening_trainer.book import Book

    ms = [m for m in moves.split()]
    rep = chesscom.load_repertoire(CONTENT_DIR)
    return chesscom.classify({"moves": ms, "side": side, "eco_name": "", "eco": ""}, Book(CONTENT_DIR), rep)


def test_early_deviation_in_family_goes_to_repertoire():
    # 1.e4 c6 2.Nf3 d5: nach 2.Sf3 ist die Linie nicht mehr im Caro-Kann-Repertoire, die Familie schon
    c = _classify_str("e4 c6 Nf3 d5 d3", "b")
    assert c["opening"]["id"] == "caro-kann"
    assert c["opening"]["name"] == "Caro-Kann Defense"
    assert c["opening"]["in_repertoire"] is True
    assert c["left_repertoire_at"] is not None


def test_foreign_family_keeps_english_family_name():
    c = _classify_str("e4 e6 d4 d5 e5", "b")
    assert c["opening"]["id"] == "french"
    c = _classify_str("e4 e5 Nf3 Nc6 Bb5 a6", "b")  # Spanisch: nicht im Repertoire
    assert c["opening"]["in_repertoire"] is False
    assert c["opening"]["name"] == "Ruy Lopez"


def test_family_other_side_not_assigned():
    # Weiß spielt gegen Caro-Kann: nicht dem Schwarz-Opening zuordnen
    c = _classify_str("e4 c6 d4 d5 e5 Bf5 Nf3", "w")
    assert c["opening"]["id"] != "caro-kann"


def test_sub_opening_takes_family_without_own_parent():
    # Weiß gegen Sizilianisch/Caro-Kann ohne eigenes Weiß-Eltern-Opening: das Unter-Opening (Alapin, Alien Gambit)
    # bekommt die Familie, die Abweichung zeigt den eigenen Zug
    c = _classify_str("e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6", "w")
    assert c["opening"]["id"] == "sicilian-alapin" and c["opening"]["in_repertoire"]
    c = _classify_str("e4 c6 Bc4 d5 exd5 cxd5", "w")
    assert c["opening"]["id"] == "alien-gambit"
    assert c["left_repertoire_at"]["who"] == "me"
