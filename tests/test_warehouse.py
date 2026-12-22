"""L1: Data-Warehouse (DuckDB): Migrationen, lokaler Nutzer, idempotenter Import, Halbzüge, Filter-Abfragen."""

import json
import uuid
from pathlib import Path

import chess
import chess.polyglot
import httpx
import pytest
from fastapi.testclient import TestClient
from opening_trainer import chesscom, chesscom_cache, cli
from opening_trainer.app import CONTENT_DIR, create_app
from opening_trainer.book import Book
from opening_trainer.warehouse import WarehouseError, WarehouseLocked, db, get_warehouse, importer, moves, users

NAME = "WhSpieler"
T = 1583000000  # 2020-02-29/03-01 UTC


def pgn(sans, clocks=None, result="1-0", headers=""):
    parts = []
    for i, san in enumerate(sans):
        num = f"{i // 2 + 1}. " if i % 2 == 0 else f"{i // 2 + 1}... "
        clk = f" {{[%clk {clocks[i]}]}}" if clocks else ""
        parts.append(f"{num}{san}{clk}")
    return (
        f'[Event "Live Chess"]\n[Result "{result}"]\n[UTCDate "2020.03.01"]\n[UTCTime "10:00:00"]\n{headers}\n'
        f"{' '.join(parts)} {result}\n"
    )


def raw(
    uid,
    sans,
    clocks=None,
    me="w",
    res=("win", "resigned"),
    tc="180+2",
    cls="blitz",
    t=T,
    rules="chess",
    acc=None,
    result="1-0",
    headers="",
):
    opp = "gegner"
    white, black = (NAME, opp) if me == "w" else (opp, NAME)
    g = {
        "url": f"https://www.chess.com/game/live/{uid}",
        "uuid": uid,
        "pgn": pgn(sans, clocks, result, headers),
        "time_class": cls,
        "time_control": tc,
        "rules": rules,
        "end_time": t,
        "rated": True,
        "white": {"username": white, "rating": 1500, "result": res[0]},
        "black": {"username": black, "rating": 1450, "result": res[1]},
    }
    if acc:
        g["accuracies"] = acc
    return g


def write_month(month, games, user=NAME):
    path = chesscom.cache_dir(user) / f"{month}.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps({"month": month, "fetched_at": "2020-04-01T12:00:00+00:00", "complete": True, "games": games}),
        encoding="utf-8",
    )


# 1. e4 d5 2. e5 f5 3. Ke2 Kf7: die Testfolge der Polyglot-Spezifikation (mit En-passant-Feld)
POLYGLOT = ["e4", "d5", "e5", "f5", "Ke2", "Kf7"]
POLYGLOT_HASHES = [
    0x463B96181691FC9C,
    0x823C9B50FD114196,
    0x0756B94461C50FB0,
    0x662FAFB965DB29D4,
    0x22A48B5A8E47FF78,
    0x652A607CA3F242C1,
    0x00FDD303C946BDD9,
]
CLOCKS = ["0:03:01.9", "0:03:01.5", "0:02:55", "0:03:00", "0:02:56.5", "0:02:59"]
DANISH = ["e4", "e5", "d4", "exd4", "c3", "dxc3", "Bc4", "cxb2", "Bxb2", "d5"]
PIRC = ["e4", "d6", "d4", "Nf6", "Nc3", "g6"]


@pytest.fixture(scope="module")
def book(tmp_path_factory):
    custom = tmp_path_factory.mktemp("eigene")
    return Book(CONTENT_DIR, custom_dir=custom), custom


@pytest.fixture
def env(tmp_path, monkeypatch, book):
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
        ],
    )
    bk, custom = book
    cache = chesscom_cache.ClassifiedCache(bk, CONTENT_DIR, custom, workers=1)
    return get_warehouse(tmp_path / "wh.duckdb"), cache


def run(env):
    wh, cache = env
    return importer.import_chesscom(NAME, cache=cache, warehouse=wh)


def dump(wh):
    with wh.cursor() as cur:
        return {t: sorted(map(repr, cur.execute(f"SELECT * FROM {t}").fetchall())) for t in db.TABLES}  # noqa: S608 (t stammt aus db.TABLES)


# ───────── Schema


def test_migration_on_empty_db(tmp_path):
    wh = get_warehouse(tmp_path / "leer.duckdb").open()
    assert wh.schema_version == len(db.migrations()) >= 2
    with wh.cursor() as cur:
        versions = [r[0] for r in cur.execute("SELECT version FROM schema_version ORDER BY 1").fetchall()]
        tables = {r[0] for r in cur.execute("SELECT table_name FROM duckdb_tables()").fetchall()}
        views = {r[0] for r in cur.execute("SELECT view_name FROM duckdb_views() WHERE NOT internal").fetchall()}
    assert versions == list(range(1, wh.schema_version + 1))
    assert set(db.TABLES) <= tables and {"v_game", "v_move"} <= views
    assert all(n == 0 for n in wh.counts().values())
    # erneutes Öffnen wendet nichts doppelt an
    db.close_all()
    wh2 = get_warehouse(tmp_path / "leer.duckdb").open()
    with wh2.cursor() as cur:
        assert cur.execute("SELECT count(*) FROM schema_version").fetchone()[0] == len(versions)


def test_newer_schema_is_refused(tmp_path):
    wh = get_warehouse(tmp_path / "neu.duckdb").open()
    with wh.transaction() as cur:
        cur.execute("INSERT INTO schema_version VALUES (999, 'zukunft', now())")
    db.close_all()
    with pytest.raises(WarehouseError, match="999"):
        get_warehouse(tmp_path / "neu.duckdb").open()


def test_locked_file_gives_clear_error(tmp_path, monkeypatch):
    def locked(*a, **k):
        raise db.duckdb.IOException('IO Error: Could not set lock on file "x": Conflicting lock is held')

    monkeypatch.setattr(db.duckdb, "connect", locked)
    with pytest.raises(WarehouseLocked, match="anderen Prozess"):
        get_warehouse(tmp_path / "gesperrt.duckdb").open()


# ───────── Nutzer


def test_local_user_is_stable_in_file(tmp_path):
    u1 = users.local_user()
    assert users.local_user_path().exists() and users.local_user().user_id == u1.user_id
    assert users.current_user().user_id == u1.user_id
    wh = get_warehouse(tmp_path / "a.duckdb")
    with wh.transaction() as cur:
        assert users.ensure_local_user(cur) == u1.user_id
        assert users.ensure_local_user(cur) == u1.user_id
        assert cur.execute("SELECT count(*), bool_and(is_local) FROM dim_user").fetchone() == (1, True)
    # Neues Warehouse (Neuaufbau): gleiche ID, weil sie in local-user.json steht
    with get_warehouse(tmp_path / "b.duckdb").transaction() as cur:
        assert users.ensure_local_user(cur) == u1.user_id


def test_account_link_is_idempotent(tmp_path):
    with get_warehouse(tmp_path / "a.duckdb").transaction() as cur:
        uid = users.ensure_local_user(cur)
        a1 = users.link_account(cur, uid, "chesscom", "Hans")
        assert users.link_account(cur, uid, "chesscom", "hans") == a1
        other = users.link_account(cur, uuid.uuid4(), "chesscom", "hans")  # frei verknüpfbar
        assert other != a1 and cur.execute("SELECT count(*) FROM dim_account").fetchone()[0] == 2


# ───────── Import


def test_import_counts_and_idempotency(env):
    wh, _ = env
    r = run(env)
    assert (r.months, r.games_seen, r.raw_new, r.games_new, r.skipped) == (2, 6, 6, 5, 1)
    plies = len(POLYGLOT) + len(DANISH) + 2 * len(PIRC) + 2
    assert r.moves_new == plies
    c = wh.counts()
    assert (c["dim_user"], c["dim_account"], c["raw_game"], c["fact_game"], c["fact_move"]) == (1, 1, 6, 5, plies)
    assert c["dim_time_control"] == 4  # blitz|180+2 (zweimal), bullet|60, rapid|600, daily|1/86400
    with wh.cursor() as cur:
        assert cur.execute("SELECT status, skip_reason FROM raw_game WHERE platform_game_id = 'v1'").fetchone() == (
            "skipped",
            "variant:chess960",
        )
        assert (
            cur.execute("SELECT count(*) FROM (SELECT DISTINCT user_id, game_key, ply FROM fact_move)").fetchone()[0]
            == plies
        )
        last = cur.execute("SELECT last_import FROM dim_account").fetchone()[0]
    assert last is not None
    before = dump(wh)
    r2 = run(env)
    assert (r2.raw_new, r2.games_new, r2.moves_new, r2.games_updated) == (0, 0, 0, 0) and not r2.changed
    assert dump(wh) == before  # nichts verändert, auch last_import nicht


def test_new_month_is_added_incrementally(env):
    wh, _ = env
    run(env)
    write_month("2020-04", [raw("n1", ["e4", "c5"], t=T + 99999)])
    r = run(env)
    assert (r.months, r.raw_new, r.games_new, r.moves_new) == (3, 1, 1, 2)
    assert wh.counts()["fact_game"] == 6


def test_game_fields(env):
    wh, _ = env
    run(env)
    with wh.cursor() as cur:
        cur.execute("SELECT * FROM v_game WHERE game_key = 'chesscom:d1'")
        g = dict(zip([d[0] for d in cur.description], cur.fetchone(), strict=False))
        p1 = cur.execute(
            "SELECT termination, result, score, start_time FROM v_game WHERE game_key = 'chesscom:p1'"
        ).fetchone()
        b1 = cur.execute(
            "SELECT color, result, termination, time_class, base_seconds FROM v_game WHERE game_key = 'chesscom:b1'"
        ).fetchone()
        dy = cur.execute("SELECT base_seconds, increment_seconds FROM v_game WHERE game_key = 'chesscom:dy'").fetchone()
    assert g["color"] == "w" and g["result"] == "win" and g["termination"] == "resignation" and g["score"] == 1.0
    assert (g["my_rating"], g["opp_rating"], g["rating_diff"]) == (1500, 1450, 50) and g["opp_name"] == "gegner"
    assert (g["my_accuracy"], g["opp_accuracy"]) == (88.5, 70.1)
    assert (g["time_class"], g["base_seconds"], g["increment_seconds"], g["time_control"]) == ("blitz", 180, 2, "180+2")
    assert g["in_repertoire"] and g["rep_opening_id"] in ("danish-gambit", "center-game")
    assert g["opening_name"] and g["eco"] and g["opening_family"]
    assert g["plies"] == len(DANISH) and g["end_time"].timestamp() == T and str(g["end_time"].tzinfo) == "UTC"
    end = chess.Board()
    for san in DANISH:
        end.push_san(san)
    assert g["final_fen"] == end.fen()
    assert p1[:3] == ("agreement", "draw", 0.5) and p1[3].hour == 10
    assert b1 == ("b", "win", "timeout", "bullet", 60)
    assert dy == (86400, 0)


def test_moves_hash_clock_material(env):
    wh, _ = env
    run(env)
    with wh.cursor() as cur:
        rows = cur.execute(
            "SELECT ply, color, by_me, san, uci, fen_before, hash_before, hash_after, clock_ms, "
            "time_spent_ms, material_w, material_b, phase FROM fact_move "
            "WHERE game_key = 'chesscom:p1' ORDER BY ply"
        ).fetchall()
        danish = cur.execute(
            "SELECT material_w, material_b, my_material_balance, piece, is_capture FROM v_move "
            "WHERE game_key = 'chesscom:d1' ORDER BY ply"
        ).fetchall()
        daily = cur.execute(
            "SELECT clock_ms, time_spent_ms FROM fact_move WHERE game_key = 'chesscom:dy' ORDER BY ply"
        ).fetchall()
    assert [r[3] for r in rows] == POLYGLOT and [r[4] for r in rows][:2] == ["e2e4", "d7d5"]
    assert [r[1] for r in rows] == ["w", "b"] * 3 and [r[2] for r in rows] == [True, False] * 3
    assert rows[0][5] == chess.STARTING_FEN
    # Stellungs-Hash vor/nach dem Zug = Polyglot-Testvektoren
    assert [r[6] for r in rows] == POLYGLOT_HASHES[:-1] and [r[7] for r in rows] == POLYGLOT_HASHES[1:]
    # Uhr (180+2): verbraucht = vorige Restzeit (anfangs 180 s) + 2 s − Restzeit
    assert [r[8] for r in rows] == [181900, 181500, 175000, 180000, 176500, 179000]
    assert [r[9] for r in rows] == [100, 500, 8900, 3500, 500, 3000]
    assert all(r[10:] == (39, 39, "opening") for r in rows)
    # Material vor dem Zug: nach 2...exd4 fehlt Weiß ein Bauer
    assert danish[4][:3] == (38, 39, -1) and danish[3][3:] == ("P", True) and danish[8][3] == "B"
    # Daily: Zeit je Zug beginnt neu
    assert daily == [(86390000, 10000), (72000000, 14400000)]


def test_winrate_by_opening_filtered_by_time_classes(env):
    wh, _ = env
    run(env)
    uid = users.local_user().user_id
    q = (
        "SELECT opening, color, count(*) AS games, avg(score) AS score, count(*) FILTER (WHERE result = 'win') "
        "FROM v_game WHERE user_id = ? AND list_contains(?, time_class) GROUP BY ALL ORDER BY games DESC, opening"
    )
    with wh.cursor() as cur:
        both = cur.execute(q, [uid, ["bullet", "rapid"]]).fetchall()
        bullet = cur.execute(q, [uid, ["bullet"]]).fetchall()
        all_ = cur.execute(q, [uid, ["bullet", "blitz", "rapid", "daily"]]).fetchall()
    assert len(both) == 1 and both[0][1:] == ("b", 2, 0.5, 1) and "Pirc" in both[0][0]
    assert bullet[0][2:] == (1, 1.0, 1)  # b1: Gegner verliert auf Zeit
    assert sum(r[2] for r in all_) == 5


def test_reclassification_updates_only_assignment(env):
    wh, _ = env
    run(env)
    with wh.transaction() as cur:
        cur.execute("UPDATE fact_game SET opening_id = 'alt', book_exit_ply = 99 WHERE game_key = 'chesscom:d1'")
    r = run(env)
    assert r.games_updated == 1 and r.games_new == 0
    with wh.cursor() as cur:
        assert cur.execute(
            "SELECT opening_id <> 'alt', book_exit_ply IS DISTINCT FROM 99 FROM fact_game "
            "WHERE game_key = 'chesscom:d1'"
        ).fetchone() == (True, True)


def test_failed_import_changes_nothing(env, monkeypatch):
    wh, _ = env

    def boom(*a, **k):
        raise RuntimeError("kaputt")

    monkeypatch.setattr(moves, "replay", boom)
    with pytest.raises(RuntimeError):
        run(env)
    assert all(n == 0 for t, n in wh.counts().items() if t not in ("dim_user", "dim_account"))


# ───────── Halbzug-Hilfen


def test_time_control_and_termination():
    assert moves.parse_time_control("180+2") == moves.TimeControl("180+2", 180, 2, False)
    assert moves.parse_time_control("600").base_seconds == 600
    assert moves.parse_time_control("1/259200") == moves.TimeControl("1/259200", 259200, 0, True)
    assert moves.parse_time_control("-").base_seconds is None
    assert moves.termination("win", "checkmated") == "checkmate"
    assert moves.termination("timevsinsufficient", "timevsinsufficient") == "timeout_vs_insufficient"
    assert moves.termination("50move", "50move") == "fifty_moves"
    assert moves.termination("kingofthehill", "win") == "other"


def test_phase_rule():
    assert moves.phase_of(chess.Board()) == "opening"
    assert moves.phase_of(chess.Board("4k3/8/8/8/8/8/4P3/R3K2R w KQ - 0 1"), "opening") == "endgame"
    # Weiß hat Leichtfiguren und Dame entwickelt: Grundreihe dünn -> Mittelspiel
    b = chess.Board("r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/2NP1N2/PPP1QPPP/R3K2R b KQkq - 0 1")
    assert moves.phase_of(b) == "middlegame"
    assert moves.phase_of(chess.Board(), "middlegame") == "middlegame"  # nie zurück


def test_replay_without_clocks_and_hash_matches_polyglot():
    rp = moves.replay("kein pgn", POLYGLOT, moves.parse_time_control("60"))
    assert [m[7] for m in rp.moves] == [None] * 6 and not rp.clocks
    assert rp.moves[-1][6] == chess.polyglot.zobrist_hash(chess.Board(rp.final_fen))


def test_skip_reasons():
    assert importer.skip_reason({"rules": "chess960"}, NAME) == "variant:chess960"
    assert importer.skip_reason({"rules": "chess", "pgn": ""}, NAME) == "no_pgn"
    g = raw("x", ["e4"], headers='[SetUp "1"]\n[FEN "8/8/8/8/8/8/8/K6k w - - 0 1"]')
    assert importer.skip_reason(g, NAME) == "custom_start"
    assert importer.skip_reason(raw("y", ["e4"]), "jemand") == "not_a_player"


# ───────── App und Befehl


@pytest.fixture
def net(tmp_path, monkeypatch):
    monkeypatch.delenv("OPENING_TRAINER_OFFLINE", raising=False)
    monkeypatch.setenv(chesscom.CACHE_ENV, str(tmp_path / "cache"))
    month = {"games": [raw("s1", DANISH), raw("s2", PIRC, me="b", res=("resigned", "win"), result="0-1")]}

    def handler(req: httpx.Request):
        if req.url.path.endswith("/games/archives"):
            return httpx.Response(
                200, json={"archives": [f"https://api.chess.com/pub/player/{NAME.lower()}/games/2020/03"]}
            )
        return httpx.Response(200, json=month)

    monkeypatch.setattr(chesscom, "_client", lambda: httpx.Client(transport=httpx.MockTransport(handler)))


def _warte(client, url):
    for _ in range(100):
        st = client.get(url).json()
        if st["state"] != "running":
            return st
    raise AssertionError("Job läuft noch")


def test_sync_imports_into_warehouse(net):
    client = TestClient(create_app(CONTENT_DIR, Path("nonexistent")))
    url = f"/api/warehouse/chesscom/{NAME}/sync"
    assert client.post(url, params={"months": 0}).status_code == 202
    st = _warte(client, url)  # Hintergrund-Task ist im TestClient schon gelaufen
    assert st["state"] == "done" and st["months_done"] == st["months_total"] == 1
    wh = get_warehouse(db.default_path())
    assert wh.counts()["fact_game"] == 2 and wh.counts()["fact_move"] == len(DANISH) + len(PIRC)


def test_sync_reports_import_error(net, monkeypatch):
    def boom(*a, **k):
        raise importer.WarehouseError("Warehouse kaputt")

    monkeypatch.setattr(importer, "import_chesscom", boom)
    client = TestClient(create_app(CONTENT_DIR, Path("nonexistent")))
    url = f"/api/warehouse/chesscom/{NAME}/sync"
    assert client.post(url, params={"months": 0}).status_code == 202
    assert _warte(client, url)["state"] == "error"


def test_cli_import_and_stats(env, monkeypatch, capsys, book):
    monkeypatch.setattr(importer, "default_cache", lambda content_dir: env[1])
    ns = type("A", (), {})
    a = ns()
    a.wh_cmd, a.user = "stats", None
    assert cli.cmd_warehouse(a) == 0 and "Noch kein Warehouse" in capsys.readouterr().out
    a.wh_cmd = "import"
    assert cli.cmd_warehouse(a) == 0
    assert f"{NAME.lower()}: 6 Partien im Zwischenspeicher, 5 neu" in capsys.readouterr().out
    a.user = NAME
    assert cli.cmd_warehouse(a) == 0 and ", 0 neu (" in capsys.readouterr().out
    a.wh_cmd = "stats"
    assert cli.cmd_warehouse(a) == 0
    out = capsys.readouterr().out
    assert "fact_game" in out and f"Konto chesscom/{NAME.lower()}: 5 Partien" in out
    a.wh_cmd, a.user = "import", "unbekannt1"
    assert cli.cmd_warehouse(a) == 1
