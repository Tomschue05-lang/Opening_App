"""L2: Lichess-Import und PGN-Upload ins Warehouse (ohne Netz: HTTP gemockt, Daten aus tests/fixtures/)."""

from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient
from opening_trainer import cli, platform_client
from opening_trainer.app import CONTENT_DIR, create_app
from opening_trainer.book import Book
from opening_trainer.warehouse import api as wh_api
from opening_trainer.warehouse import db, get_warehouse, importer, lichess, pgn_upload, users

FIX = Path(__file__).parent / "fixtures"
NDJSON = (FIX / "lichess_games.ndjson").read_text(encoding="utf-8")
UPLOAD = (FIX / "upload.pgn").read_text(encoding="utf-8")


@pytest.fixture
def classifier(tmp_path):
    return importer.Classifier(Book(CONTENT_DIR, custom_dir=tmp_path / "eigene"), CONTENT_DIR, tmp_path / "eigene")


@pytest.fixture
def wh(tmp_path):
    return get_warehouse(tmp_path / "wh.duckdb").open()


def test_client_headers():
    c = lichess.__dict__["_client"]()
    assert c.headers["accept"] == "application/x-ndjson" and c.headers["user-agent"] == platform_client.USER_AGENT
    assert not c.follow_redirects


@pytest.fixture
def net(monkeypatch):
    """Lichess-Mock: ``net.calls`` sammelt die Abfragen, ``net.handler`` lässt sich ersetzen."""
    monkeypatch.delenv("OPENING_TRAINER_OFFLINE", raising=False)
    monkeypatch.setattr(lichess, "_sleep", lambda s: state["slept"].append(s))
    state = {"calls": [], "slept": [], "status": [200]}

    def handler(req: httpx.Request):
        state["calls"].append(req)
        code = state["status"].pop(0) if len(state["status"]) > 1 else state["status"][0]
        if code != 200:
            return httpx.Response(code)
        return httpx.Response(200, text=NDJSON, headers={"content-type": "application/x-ndjson"})

    monkeypatch.setattr(lichess, "_client", lambda: httpx.Client(transport=httpx.MockTransport(handler)))
    return type("Net", (), state)


def dump(wh):
    with wh.cursor() as cur:
        return {
            t: sorted(map(repr, cur.execute(f"SELECT * FROM {t}").fetchall()))  # noqa: S608
            for t in db.TABLES
        }


def query(wh, sql, *args):
    with wh.cursor() as cur:
        return cur.execute(sql, list(args)).fetchall()


# ───────── Lichess


def test_lichess_import(net, wh, classifier):
    res = lichess.import_lichess("LiTester", classifier=classifier, warehouse=wh)
    assert (res.seen, res.raw_new, res.games_new, res.skipped) == (6, 6, 5, 1)
    assert res.skip_reasons == {"variant": 1}
    req = net.calls[0]
    assert req.url.path == "/api/games/user/litester"
    assert "since" not in req.url.params
    assert req.url.params["clocks"] == "true" and req.url.params["opening"] == "true"

    rows = {
        r[0]: r
        for r in query(
            wh,
            "SELECT game_key, platform, account, color, result, termination, time_class, "
            "(SELECT platform_class FROM dim_time_control t WHERE t.tc_id = v_game.tc_id), "
            "time_control, my_rating, opp_rating, my_accuracy, url, "
            "opening, eco FROM v_game",
        )
    }
    assert set(rows) == {f"lichess:{i}" for i in ("aaaa1111", "bbbb2222", "dddd4444", "eeee5555", "ffff6666")}
    a = rows["lichess:aaaa1111"]
    assert (
        a[1:]
        == (
            "lichess",
            "litester",
            "w",
            "win",
            "resignation",
            "blitz",
            "blitz",
            "180+2",
            1500,
            1450,
            91.0,
            "https://lichess.org/aaaa1111",
            a[13],
            "B07",
        )
        and "Pirc" in a[13]
    )
    assert rows["lichess:bbbb2222"][3:6] == ("b", "loss", "checkmate")
    assert rows["lichess:dddd4444"][5:8] == ("agreement", "bullet", "ultraBullet")  # ultraBullet -> bullet
    assert rows["lichess:eeee5555"][4:8] == ("win", "timeout", "rapid", "classical")  # classical -> rapid
    assert rows["lichess:ffff6666"][6:9] == ("daily", "correspondence", "1/259200")
    # Variante bleibt als Rohpartie, ausgewertet wird sie nicht
    assert query(wh, "SELECT status, skip_reason FROM raw_game WHERE game_key = 'lichess:cccc3333'") == [
        ("skipped", "variant:crazyhouse")
    ]
    # Uhrzeit je Halbzug aus dem PGN (%clk)
    with_clock = "SELECT count(*) FROM fact_move WHERE game_key = 'lichess:aaaa1111' AND clock_ms IS NOT NULL"
    assert query(wh, with_clock)[0][0] == 6
    cursor = query(wh, "SELECT sync_cursor FROM dim_account WHERE platform = 'lichess'")[0][0]
    assert cursor.timestamp() == 1583000000 + 5000


def test_lichess_incremental_and_idempotent(net, wh, classifier):
    lichess.import_lichess("litester", classifier=classifier, warehouse=wh)
    before = dump(wh)
    res = lichess.import_lichess("litester", classifier=classifier, warehouse=wh)
    assert not res.changed and res.games_new == 0
    since = int(net.calls[1].url.params["since"])
    assert since == 1583000000000 + 5000000 - 24 * 3600 * 1000  # Cursor minus ein Tag Überlappung
    assert dump(wh) == before
    lichess.import_lichess("litester", classifier=classifier, warehouse=wh, full=True)
    assert "since" not in net.calls[2].url.params and dump(wh) == before


def test_lichess_429_waits_once_then_gives_up(net, wh, classifier):
    net.status[:] = [429, 200]
    res = lichess.import_lichess("litester", classifier=classifier, warehouse=wh)
    assert len(net.slept) == 1 and 60.0 <= net.slept[0] <= 66.0 and res.games_new == 5  # 60 s plus Jitter
    net.status[:] = [429]
    with pytest.raises(lichess.LichessError, match="429"):
        lichess.import_lichess("andere", classifier=classifier, warehouse=wh)
    assert len(query(wh, "SELECT 1 FROM fact_game")) == 5  # nichts Neues


def test_lichess_errors_and_offline(net, wh, classifier, monkeypatch):
    net.status[:] = [404]
    with pytest.raises(lichess.UnknownLichessUser):
        lichess.import_lichess("niemand", classifier=classifier, warehouse=wh)
    net.status[:] = [500]
    with pytest.raises(lichess.LichessError, match="500"):
        lichess.import_lichess("niemand", classifier=classifier, warehouse=wh)
    with pytest.raises(ValueError):
        lichess.import_lichess("../x", classifier=classifier, warehouse=wh)
    monkeypatch.setenv("OPENING_TRAINER_OFFLINE", "1")
    with pytest.raises(lichess.LichessOffline):
        lichess.import_lichess("litester", classifier=classifier, warehouse=wh)


# ───────── PGN-Upload


def test_upload_import_and_idempotency(wh, classifier):
    res = pgn_upload.import_pgn(UPLOAD, "  upspieler ", classifier=classifier, warehouse=wh)
    # 5 Partien: 2 gespielt, Chess960 und 'TimeControl -' (dritte gültige) ; Fremde nicht abgelegt
    assert (res.seen, res.games_new, res.skipped, res.raw_new) == (5, 3, 2, 4)
    assert res.skip_reasons == {"variant": 1, "not_a_player": 1}
    rows = query(
        wh,
        "SELECT game_key, account, platform, color, result, termination, time_class, my_rating, "
        "opp_rating, opp_name, eco FROM v_game ORDER BY end_time, game_key",
    )
    assert {r[2] for r in rows} == {"upload"} and {r[1] for r in rows} == {"upspieler"}
    by_color = {(r[3], r[4], r[5], r[6]) for r in rows}
    assert ("w", "win", "resignation", "blitz") in by_color
    assert ("b", "loss", "checkmate", "rapid") in by_color  # Name ohne Beachtung der Schreibweise
    assert ("w", "draw", "agreement", "unknown") in by_color  # ohne TimeControl
    assert all(r[0].startswith("upload:") and len(r[0]) == len("upload:") + 32 for r in rows)
    stray = "SELECT count(*) FROM raw_game WHERE platform = 'upload' AND skip_reason = 'not_a_player'"
    assert query(wh, stray)[0][0] == 0
    before = dump(wh)
    again = pgn_upload.import_pgn(UPLOAD, "UpSpieler", classifier=classifier, warehouse=wh)
    assert not again.changed and again.games_new == 0
    assert dump(wh) == before


def test_upload_rejects_bad_input(classifier, wh):
    with pytest.raises(ValueError):
        pgn_upload.import_pgn(UPLOAD, "  ", classifier=classifier, warehouse=wh)
    with pytest.raises(pgn_upload.UploadError):
        pgn_upload.decode(b"PK\x03\x04zip")
    with pytest.raises(pgn_upload.UploadTooLarge):
        pgn_upload.candidates(UPLOAD, "UpSpieler", max_games=2)
    assert wh.counts()["raw_game"] == 0


def test_upload_illegal_move_and_plies_limit(classifier, wh, monkeypatch):
    bad = '[White "X"]\n[Black "Y"]\n[Result "1-0"]\n[Date "2020.01.01"]\n\n1. e4 e5 2. Ke5 1-0\n'
    monkeypatch.setattr(importer, "MAX_PLIES", 2)
    long = '[White "X"]\n[Black "Y"]\n[Result "1-0"]\n[Date "2020.01.02"]\n\n1. e4 e5 2. Nf3 1-0\n'
    res = pgn_upload.import_pgn(bad + "\n" + long, "x", classifier=classifier, warehouse=wh)
    assert res.games_new == 0 and res.skip_reasons == {"unparseable": 1, "too_long": 1}


# ───────── Sichten über alle Quellen


def test_views_across_sources_and_per_account(net, wh, classifier):
    lichess.import_lichess("litester", classifier=classifier, warehouse=wh)
    pgn_upload.import_pgn(UPLOAD, "UpSpieler", classifier=classifier, warehouse=wh)
    uid = users.local_user().user_id
    allg = query(wh, "SELECT platform, count(*) FROM v_game WHERE user_id = ? GROUP BY ALL ORDER BY 1", uid)
    assert allg == [("lichess", 5), ("upload", 3)]
    one = query(wh, "SELECT count(*) FROM v_game WHERE user_id = ? AND account = 'litester'", uid)
    assert one == [(5,)]
    sql = "SELECT count(*) FROM v_game WHERE user_id = ? AND list_contains(['bullet', 'daily'], time_class)"
    both = query(wh, sql, uid)
    assert both == [(2,)]
    assert query(wh, "SELECT count(*) FROM v_move WHERE user_id = ?", uid)[0][0] > 40


# ───────── API und CLI


@pytest.fixture
def client(net):
    return TestClient(create_app(CONTENT_DIR, Path("nonexistent")))


def test_api_lichess_sync_background(client):
    assert client.get("/api/warehouse/lichess/litester/sync").json() == {"state": "idle"}
    r = client.post("/api/warehouse/lichess/LiTester/sync")
    assert r.status_code == 202 and r.json() == {"state": "running"}
    st = client.get("/api/warehouse/lichess/litester/sync").json()  # der Hintergrund ist im TestClient fertig
    assert st["state"] == "done" and st["result"]["games_new"] == 5
    acc = client.get("/api/warehouse/accounts").json()
    assert acc[0]["platform"] == "lichess" and acc[0]["games"] == 5 and acc[0]["sync_cursor"]
    assert client.post("/api/warehouse/lichess/a/sync").status_code == 422


def test_api_lichess_conflict_error_and_offline(client, net, monkeypatch):
    wh_api._jobs[(str(users.local_user().user_id), "busy1")] = {"state": "running"}
    assert client.post("/api/warehouse/lichess/busy1/sync").status_code == 409
    net.status[:] = [404]
    client.post("/api/warehouse/lichess/niemand/sync")
    st = client.get("/api/warehouse/lichess/niemand/sync").json()
    assert st["state"] == "error" and "nicht gefunden" in st["message"]
    monkeypatch.setenv("OPENING_TRAINER_OFFLINE", "1")
    assert client.post("/api/warehouse/lichess/litester/sync").status_code == 503


def test_api_upload(client):
    r = client.post(
        "/api/warehouse/upload", params={"player": "UpSpieler"}, content=UPLOAD, headers={"content-type": "text/plain"}
    )
    assert r.status_code == 200 and r.json()["games_new"] == 3 and r.json()["platform"] == "upload"
    again = client.post("/api/warehouse/upload", params={"player": "UpSpieler"}, content=UPLOAD).json()
    assert again["games_new"] == 0 and again["raw_new"] == 0
    assert client.get("/api/warehouse/accounts").json()[0]["games"] == 3
    assert client.post("/api/warehouse/upload", content=UPLOAD).status_code == 422  # ohne Spielername
    assert client.post("/api/warehouse/upload", params={"player": "x"}, content=b"PK\x03\x04..").status_code == 422


def test_api_upload_size_and_game_limits(client, monkeypatch):
    monkeypatch.setattr(pgn_upload, "MAX_BYTES", 1000)
    big = ("x" * 1500).encode()
    # Content-Length ist bekannt
    assert client.post("/api/warehouse/upload", params={"player": "a"}, content=big).status_code == 413

    def chunks():  # ohne Content-Length (chunked): das Limit greift beim Lesen
        for _ in range(5):
            yield b"y" * 400

    assert client.post("/api/warehouse/upload", params={"player": "a"}, content=chunks()).status_code == 413
    monkeypatch.setattr(pgn_upload, "MAX_BYTES", 20 * 1024 * 1024)
    monkeypatch.setattr(pgn_upload, "MAX_GAMES", 2)
    assert client.post("/api/warehouse/upload", params={"player": "UpSpieler"}, content=UPLOAD).status_code == 413
    assert get_warehouse(db.default_path()).counts()["raw_game"] == 0  # nichts geschrieben


def test_cli_lichess_and_pgn(net, monkeypatch, capsys, tmp_path):
    ns = type("A", (), {})
    a = ns()
    a.wh_cmd, a.user, a.lichess, a.pgn, a.player, a.full, a.max = "import", None, "LiTester", None, None, False, 0
    assert cli.cmd_warehouse(a) == 0
    assert "lichess/litester: 6 Partien gelesen, 5 neu" in capsys.readouterr().out
    a.lichess, a.pgn = None, str(FIX / "upload.pgn")
    assert cli.cmd_warehouse(a) == 2 and "--player" in capsys.readouterr().err
    a.player = "UpSpieler"
    assert cli.cmd_warehouse(a) == 0
    assert "upload/upspieler: 5 Partien gelesen, 3 neu" in capsys.readouterr().out
    a.pgn = str(tmp_path / "fehlt.pgn")
    assert cli.cmd_warehouse(a) == 1
