"""H5: chess.com-Anbindung. Keine echten Netzaufrufe, alles über httpx.MockTransport."""

import json
import os
from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient
from opening_trainer import chesscom, chesscom_cache
from opening_trainer.app import CONTENT_DIR, create_app

NAME = "TestSpieler"
MONTH = "2020-03"
T = 1583000000  # 2020-02-29/03-01 UTC


def pgn(moves: str, result="1-0", extra=""):
    head = f'[Event "Live Chess"]\n[Site "Chess.com"]\n[Date "2020.03.01"]\n[Result "{result}"]\n'
    return f"{head}{extra}\n\n{moves} {result}\n"


def game(
    uuid,
    moves,
    white=NAME,
    black="gegner",
    wres="win",
    bres="resigned",
    rules="chess",
    tc="blitz",
    result="1-0",
    extra="",
    acc=None,
    t=T,
):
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
    game(
        "w1",
        DANISH + " d5 6. Bxd5 Nf6",
        acc={"white": 91.2, "black": 80.0},
        extra='[ECO "C21"]\n[ECOUrl "https://www.chess.com/openings/Danish-Gambit-Accepted"]',
    ),
    game("d1", "1. Nf3 d5 2. g3 Nf6 3. Bg2 e6", wres="agreed", bres="agreed", result="1/2-1/2"),
    game("l1", "1. Nf3 d5 2. g3 Nf6 3. Bg2 e6", wres="resigned", bres="win", result="0-1"),
    game("f1", "1. e4 e5 2. Nf3 Nc6", rules="chess960"),
    game("b1", "1. e4 d6 2. d4 Nf6 3. Nc3 g6", white="gegner", black=NAME, wres="resigned", bres="win", result="0-1"),
    game("dy", "1. e4 e5 2. d4 d6", tc="daily"),
]
ARCHIVES = {
    "archives": [
        f"https://api.chess.com/pub/player/{NAME.lower()}/games/2020/03",
        f"https://api.chess.com/pub/player/{NAME.lower()}/games/2020/02",
    ]
}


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
        chesscom,
        "_client",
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
    return chesscom.classify(
        {"moves": moves, "side": side, "eco_name": ""}, book, rep or chesscom.load_repertoire(CONTENT_DIR)
    )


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


def _classify_str(moves: str, side: str, without: tuple[str, ...] = ()):
    from opening_trainer.book import Book

    ms = [m for m in moves.split()]
    rep = [r for r in chesscom.load_repertoire(CONTENT_DIR) if r.id not in without]
    return chesscom.classify({"moves": ms, "side": side, "eco_name": "", "eco": ""}, Book(CONTENT_DIR), rep)


def test_classify_scans_content_files_only_once(monkeypatch):
    from opening_trainer.book import Book

    calls = []
    original = Book._signature
    monkeypatch.setattr(Book, "_signature", lambda self: calls.append(1) or original(self))
    _classify_str("e4 c6 Nf3 d5 d3", "b")
    assert len(calls) == 1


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
    c = _classify_str("b4 e5 Bb2 Bxb4", "w", ("sokolsky",))  # Polnisch: hier nicht im Repertoire
    assert c["opening"]["in_repertoire"] is False
    assert c["opening"]["name"] == "Polish Opening"


def test_family_other_side_not_assigned():
    # Weiß spielt gegen Caro-Kann: nicht dem Schwarz-Opening zuordnen
    c = _classify_str("e4 c6 d4 d5 e5 Bf5 Nf3", "w")
    assert c["opening"]["id"] != "caro-kann"


def test_white_opening_of_the_family_gets_the_game():
    # Seit dem Ausbau (Y3) hat Weiß eigene Openings gegen Sizilianisch und Caro-Kann
    c = _classify_str("e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6", "w")
    assert c["opening"]["id"] == "sicilian-open" and c["opening"]["in_repertoire"]
    c = _classify_str("e4 c6 Bc4 d5 exd5 cxd5", "w")
    assert c["opening"]["id"] == "caro-kann-advance"


def test_sub_opening_takes_family_without_own_parent():
    # Weiß gegen Sizilianisch/Caro-Kann ohne eigenes Weiß-Eltern-Opening: das Unter-Opening (Alapin, Alien Gambit)
    # bekommt die Familie, die Abweichung zeigt den eigenen Zug
    # van-geet auch weg: 1.Sc3 d5 2.e4 c6 geht in Caro-Kann über und zählt sonst zur Familie
    without = ("sicilian-open", "sicilian-rossolimo", "caro-kann-advance", "kings-indian-attack", "van-geet")
    c = _classify_str("e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6", "w", without)
    assert c["opening"]["id"] == "sicilian-alapin" and c["opening"]["in_repertoire"]
    c = _classify_str("e4 c6 Bc4 d5 exd5 cxd5", "w", without)
    assert c["opening"]["id"] == "alien-gambit"
    assert c["left_repertoire_at"]["who"] == "me"


def test_sub_opening_wins_a_tie_only_from_its_own_position():
    # 3...Sxe4 verlässt Petrow und Stafford-Gambit an derselben Stelle: Die Partie bleibt beim Eltern-Opening
    c = _classify_str("e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Qe7", "b")
    assert c["opening"]["id"] == "petrov"
    c = _classify_str("e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6", "b")
    assert c["opening"]["id"] == "stafford-gambit"
    # Das Unter-Opening steht im Alphabet vor dem Eltern-Opening
    c = _classify_str("d4 d5 Nc3 Nf6 Bf4 c5", "w")
    assert c["opening"]["id"] == "jobava-london"


# ───────── Profilbild

AVATAR_URL = "https://images.chesscomfiles.com/uploads/v1/user/123.abc.200x200o.def.jpg"
JPEG = b"\xff\xd8\xff" + b"bild" * 20


@pytest.fixture
def pics(net, monkeypatch):
    """Profil und Bildserver; die Werte im Rückgabe-Dict stellt der Test um."""
    state = {"calls": [], "avatar": AVATAR_URL, "status": 200, "type": "image/jpeg", "body": JPEG, "down": False}

    def handler(req: httpx.Request):
        state["calls"].append(str(req.url))
        if state["down"]:
            raise httpx.ConnectError("weg", request=req)
        if req.url.host == "images.chesscomfiles.com":
            headers = {"Content-Type": state["type"], "Location": "https://boese.example.com/x.jpg"}
            return httpx.Response(state["status"], content=state["body"], headers=headers)
        assert req.url.host == "api.chess.com"
        if "nobody" in req.url.path:
            return httpx.Response(404)
        return httpx.Response(
            200, json={"username": NAME.lower(), **({"avatar": state["avatar"]} if state["avatar"] else {})}
        )

    monkeypatch.setattr(chesscom, "_client", lambda: httpx.Client(transport=httpx.MockTransport(handler)))
    return state


def avatar(client, user=NAME, **kw):
    return client.get(f"/api/chesscom/{user}/avatar", **kw)


def expire_avatar():
    path = chesscom.cache_dir(NAME) / chesscom.AVATAR_FILE
    old = path.stat().st_mtime - chesscom.AVATAR_MAX_AGE_S - 60
    os.utime(path, (old, old))


def test_avatar_headers_cache_and_etag(client, pics):
    r = avatar(client)
    assert r.status_code == 200 and r.content == JPEG
    assert r.headers["content-type"] == "image/jpeg"
    assert r.headers["cache-control"] == "private, max-age=86400"
    n = len(pics["calls"])
    assert n == 2  # Profil und Bild
    r2 = avatar(client, headers={"If-None-Match": r.headers["etag"]})
    assert r2.status_code == 304 and r2.headers["etag"] == r.headers["etag"]
    assert len(pics["calls"]) == n  # aus dem Zwischenspeicher
    assert chesscom_cache.known_users() == []  # ein Bild allein ist kein Konto mit Partien
    expire_avatar()
    assert avatar(client).status_code == 200 and len(pics["calls"]) == n + 2


def test_avatar_stale_on_network_error(client, pics):
    assert avatar(client).status_code == 200
    expire_avatar()
    pics["down"] = True
    r = avatar(client)
    assert r.status_code == 200 and r.content == JPEG
    pics["down"], pics["status"] = False, 503
    assert avatar(client).content == JPEG


def test_avatar_network_error_without_cache_502(client, pics):
    pics["down"] = True
    assert avatar(client).status_code == 502


@pytest.mark.parametrize(
    "url",
    [
        None,
        "https://boese.example.com/a.jpg",
        "http://images.chesscomfiles.com/a.jpg",
        "https://images.chesscomfiles.com.boese.example.com/a.jpg",
        "https://images.chesscomfiles.com@boese.example.com/a.jpg",
        "https://user@images.chesscomfiles.com/a.jpg",
        "https://images.chesscomfiles.com:8443/a.jpg",
        "https://[kaputt/a.jpg",
        123,
    ],
)
def test_avatar_foreign_url_never_fetched(client, pics, url):
    pics["avatar"] = url
    assert avatar(client).status_code == 404
    assert [httpx.URL(u).host for u in pics["calls"]] == ["api.chess.com"]
    assert avatar(client).status_code == 404 and len(pics["calls"]) == 1  # auch „kein Bild“ wird gemerkt


@pytest.mark.parametrize(
    "change",
    [
        {"type": "image/svg+xml", "body": b"<svg xmlns='http://www.w3.org/2000/svg'/>"},
        {"type": "image/jpeg", "body": b"<svg/>"},
        {"type": "text/html"},
        {"status": 302},  # Weiterleitung auf fremden Host wird nicht verfolgt
        {"status": 404},
        {"body": b"\xff\xd8\xff" + b"0" * (512 * 1024)},
    ],
)
def test_avatar_unusable_image_404(client, pics, change):
    pics.update(change)
    assert avatar(client).status_code == 404
    assert len(pics["calls"]) == 2


@pytest.mark.parametrize(
    ("kind", "head"),
    [
        ("image/png", b"\x89PNG\r\n\x1a\n"),
        ("image/gif", b"GIF89a"),
        ("image/webp", b"RIFF0000WEBP"),
    ],
)
def test_avatar_other_image_types(client, pics, kind, head):
    pics["type"], pics["body"] = kind, head + b"x" * 10
    r = avatar(client)
    assert r.status_code == 200 and r.headers["content-type"] == kind


def test_avatar_unknown_and_invalid_user(client, pics):
    assert avatar(client, "nobody1").status_code == 404
    assert not chesscom.cache_dir("nobody1").exists()
    assert avatar(client, "ab").status_code == 400
