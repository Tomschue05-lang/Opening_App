"""L5: Zugklassen. Testvektoren je Klasse (echte Stellungen, gewählte Bewertungen), ganze Partien (Opfer,
Zurückschlagen, Geschenk des Gegners), Speicherung im Worker, Neuberechnung nach Regeländerung, API und Zählung
mit Filtern."""

import json
import uuid
from datetime import UTC, datetime
from pathlib import Path

import chess
import chess.polyglot
import pytest
from fastapi.testclient import TestClient
from opening_trainer.accuracy import win_percent
from opening_trainer.app import CONTENT_DIR, create_app
from opening_trainer.warehouse import analysis as an
from opening_trainer.warehouse import analysis_api, importer, pgn_upload, users
from opening_trainer.warehouse import classify as cl
from opening_trainer.warehouse import move_classes as mc
from opening_trainer.warehouse.engine import Line, terminal_lines
from opening_trainer.warehouse.moves import material
from test_analysis import FAKE, FakeEngine, _reset, book, pgn_text, q, rows, uid, wh, worker  # noqa: F401

VECTORS = json.loads((Path(__file__).parent / "fixtures" / "move-class-vectors.json").read_text(encoding="utf-8"))


def _lines(spec):
    if spec is None:
        return None
    return [Line(i + 1, cp, mate, (u,) if u else (), 12) for i, (cp, mate, u) in enumerate(spec)]


# ───────── Testvektoren je Klasse


def test_vectors_cover_every_class():
    assert VECTORS["version"] == cl.CLASSIFY_VERSION
    assert {v["expect"] for v in VECTORS["moves"]} - {None} == set(cl.CLASSES)


@pytest.mark.parametrize("v", VECTORS["moves"], ids=[v["name"] for v in VECTORS["moves"]])
def test_vector(v):
    board = chess.Board(v["fen"])
    after = None if v["after"] is None else [Line(1, v["after"][0], v["after"][1], (), 12)]
    res = cl.classify_move(
        cl.MoveInput(
            ply=0 if board.turn == chess.WHITE else 1,
            color="w" if board.turn == chess.WHITE else "b",
            uci=v["uci"],
            fen_before=v["fen"],
            lines_before=_lines(v["before"]),
            lines_after=after,
            in_book=v.get("in_book", False),
            sacrifice=v.get("sacrifice", False),
            opp_gift=v.get("opp_gift"),
            recapture=v.get("recapture", False),
        )
    )
    if v["expect"] is None:
        assert res is None
        return
    assert res is not None and res.cls == v["expect"], (res, v["name"])
    if res.cls != "book":
        assert 0 <= res.win_before <= 100 and 0 <= res.win_after <= 100 and res.loss >= 0
        assert res.best_move == v["before"][0][2]


def test_thresholds_ordered_and_shared_with_l4():
    assert 0 < cl.BEST_TIE < cl.EXCELLENT < cl.INACCURACY < cl.MISTAKE < cl.BLUNDER
    assert cl.LOSING < 50 < cl.WINNING and cl.BRILLIANT_MIN_AFTER <= cl.BRILLIANT_MAX_BEFORE
    assert cl.ONLY_MOVE_GAP == an.ONLY_MOVE_GAP  # gleiche Regel wie die Auswahl kritischer Stellungen


def test_loss_is_never_negative():
    c = cl.classify_move(
        cl.MoveInput(0, "w", "g1f3", chess.STARTING_FEN, _lines([[30, None, "e2e4"]]), [Line(1, 80, None, (), 12)])
    )
    assert c.cls == "excellent" and c.loss == 0  # Engine-Rauschen: nachher besser als vorher


# ───────── Ganze Partien


def game(sans: str, lines_by_ply: dict[int, list]):
    """GameMoves und lines_for aus einer Zugfolge; nicht angegebene Stellungen: gespielter Zug = beste Linie, cp 0."""
    board = chess.Board()
    moves, by_hash = [], {}
    tokens = sans.split()
    for ply, san in enumerate(tokens):
        mv = board.parse_san(san)
        mw, mb = material(board)
        hb = chess.polyglot.zobrist_hash(board)
        fen = board.fen()
        board.push(mv)
        ha = chess.polyglot.zobrist_hash(board)
        row = an.MoveRow(ply, "w" if ply % 2 == 0 else "b", hb, ha, mw, mb)
        moves.append(cl.GameMove(row, mv.uci(), fen))
        by_hash[hb] = _lines(lines_by_ply.get(ply, [[0, None, mv.uci()], [0, None, None]]))
    by_hash[chess.polyglot.zobrist_hash(board)] = terminal_lines(board) or [Line(1, 0, None, (), 12)]
    return moves, by_hash.get


def test_game_legal_mate_brilliant_and_critical():
    """Légal-Matt: 5.Sxe5 opfert die Dame (Bilanz −8 nach 2 Halbzügen) und ist der beste Zug → brillant."""
    moves, lines_for = game(
        "e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#",
        {
            8: [[250, None, "f3e5"], [40, None, "h2h3"]],
            9: [[250, None, "d6e5"], [400, None, "g4f3"]],
            10: [[None, 2, "c4f7"], [-500, None, "c3d1"]],
            11: [[None, 1, "e8e7"]],
            12: [[None, 1, "c3d5"], [300, None, "e5g6"]],
        },
    )
    got = [c.cls for c in cl.classify_game(moves, lines_for, book_exit_ply=4, rep_exit_ply=None)]
    assert got == ["book"] * 4 + ["best"] * 4 + [
        "brilliant",
        "blunder",
        "critical",
        "best",
        "critical",
    ]  # …Lxd1?? ist ab c2 (chess.com-Schwellen) ein Patzer


def test_game_recapture_is_not_only_move():
    lines = {3: [[0, None, "d8d5"], [150, None, "g8f6"]]}
    moves, lines_for = game("e4 d5 exd5 Qxd5", lines)
    assert cl.classify_game(moves, lines_for, 0, None)[3].cls == "best"
    # dieselben Werte ohne Schlagen davor wären „einziger Zug“
    m = moves[3]
    alone = cl.classify_move(cl.MoveInput(3, "b", m.uci, m.fen_before, _lines(lines[3]), lines_for(m.row.hash_after)))
    assert alone.cls == "only_move"


def test_game_missed_after_opponent_gift():
    """Der Gegner verschenkt ≥ 20 Prozentpunkte (3...Sf6?), der Zug danach gibt es zurück → verpasst."""
    moves, lines_for = game(
        "e4 e5 Qh5 Nf6 Nc3",
        {
            3: [[30, None, "b8c6"], [40, None, "d7d6"]],
            4: [[280, None, "h5e5"], [30, None, "b1c3"]],
        },
    )
    res = cl.classify_game(moves, lines_for, 0, None)
    assert win_percent(-30) - win_percent(-280) >= cl.BLUNDER and win_percent(280) < cl.WINNING
    assert [c.cls for c in res][3:] == ["blunder", "missed"]  # Geschenk des Gegners ist ab c2 ein Patzer


def test_book_rules():
    assert cl.in_book(3, 4, None, 10) and not cl.in_book(4, 4, None, 10)
    assert cl.in_book(9, None, None, 10)  # ganze Partie im Buch
    assert cl.in_book(5, 4, 6, 10) and not cl.in_book(6, 4, 6, 10)  # Repertoire reicht weiter als das Buch


def test_game_without_evals_only_book():
    moves, _ = game("e4 e5 Nf3", {})
    assert [c.cls for c in cl.classify_game(moves, lambda h: None, 2, None)] == ["book", "book"]


# ───────── Worker, Speicherung, Neuberechnung


def run_all(w_, q_):
    q_.enqueue(an.JOB_KIND, str(uid()), {"scope": "all"})
    wk = worker(w_, q_)
    try:
        return wk, wk.run()
    finally:
        wk.close()


def test_worker_writes_classes_after_pass2(wh, q):  # noqa: F811
    run_all(wh, q)
    v1 = FAKE.version(*an.PASS1)
    marks = rows(wh, "SELECT rule_version, engine_version, count(*) FROM fact_move_class_game GROUP BY ALL")
    assert marks == [(cl.CLASSIFY_VERSION, v1, 4)]
    plies = rows(wh, "SELECT count(*) FROM fact_move")[0][0]
    n, classes = rows(wh, "SELECT count(*), list(DISTINCT class) FROM fact_move_class")[0]
    assert n == plies and set(classes) <= set(cl.CLASSES)
    # Buchzüge: vor book_exit_ply, ohne Gewinnchance
    bad = rows(
        wh,
        "SELECT count(*) FROM fact_move_class c JOIN fact_game g USING (user_id, game_key) "
        "WHERE (c.class = 'book') <> (c.ply < coalesce(g.book_exit_ply, g.plies) "
        "OR c.ply < coalesce(g.rep_exit_ply, -1))",
    )[0][0]
    assert bad == 0
    assert rows(wh, "SELECT count(*) FROM fact_move_class WHERE class = 'book' AND win_before IS NOT NULL")[0][0] == 0
    # Matt am Ende (4.Dxf7#): Gewinnchance danach 100
    assert rows(
        wh,
        "SELECT win_after FROM fact_move_class c JOIN fact_move m USING (user_id, game_key, ply) WHERE m.san = 'Qxf7#'",
    ) in ([(100.0,)], [(None,)])
    st = an.status(wh, uid(), "all", FAKE, None, 2)
    assert st["games"]["analysed"] == 4


def test_rule_change_reclassifies_without_engine(wh, q, monkeypatch):  # noqa: F811
    run_all(wh, q)
    calls = sum(FakeEngine.calls.values())
    monkeypatch.setattr(cl, "CLASSIFY_VERSION", "c-test")
    with wh.cursor() as cur:
        v1, v2 = FAKE.version(*an.PASS1), FAKE.version(*an.PASS2)
        assert len(mc.pending_games(cur, uid(), None, v1, v2)) == 4
        assert mc.users_pending(cur, v1, v2) == [str(uid())]
    analysis_api._enqueue_reclassify(q)  # beim Hochfahren: Job für betroffene Nutzer
    assert q.pending((an.JOB_KIND,)) == 1
    wk = worker(wh, q)
    try:
        first = wk.run_once()
        assert first.pass_no == 3 and first.games == 4 and first.computed == 0
        wk.run()
    finally:
        wk.close()
    assert sum(FakeEngine.calls.values()) == calls  # keine Engine
    assert rows(wh, "SELECT DISTINCT rule_version FROM fact_move_class") == [("c-test",)]
    assert rows(wh, "SELECT DISTINCT rule_version FROM fact_move_class_game") == [("c-test",)]


# ───────── API


@pytest.fixture
def client(wh):  # noqa: F811
    with TestClient(create_app()) as c:
        yield c


def keys(w_):
    return [r[0] for r in rows(w_, "SELECT game_key FROM fact_game WHERE user_id = ? ORDER BY end_time", uid())]


def test_api_game_moves(client, wh, q, book):  # noqa: F811
    gk = keys(wh)[3]  # Partie mit Matt
    live = client.get(f"/api/analysis/game/{gk}/moves").json()
    assert live["source"] == "live" and live["rule_version"] == cl.CLASSIFY_VERSION
    assert {m["class"] for m in live["moves"]} <= {"book", None}  # noch keine Bewertungen
    run_all(wh, q)
    res = client.get(f"/api/analysis/game/{gk}/moves").json()
    assert res["source"] == "stored" and len(res["moves"]) == 7
    assert [m["ply"] for m in res["moves"]] == list(range(7))
    assert all(m["class"] in cl.CLASSES for m in res["moves"])
    last = res["moves"][-1]
    assert last["san"] == "Qxf7#" and last["by_me"] and (last["class"] == "book" or last["win_after"] == 100)
    # fremde und unbekannte Partien: 404
    other = users.User(uuid.uuid4(), "B", datetime.now(UTC), "UTC", is_local=False)
    bk, custom = book
    pgn_upload.import_pgn(
        pgn_text({"2021.01.01": "1. f4 e5 1-0"}),
        "Tester",
        classifier=importer.Classifier(bk, CONTENT_DIR, custom),
        warehouse=wh,
        user=other,
    )
    foreign = rows(wh, "SELECT game_key FROM fact_game WHERE user_id = ?", other.user_id)[0][0]
    assert client.get(f"/api/analysis/game/{foreign}/moves").status_code == 404
    assert client.get("/api/analysis/game/gibt-es-nicht/moves").status_code == 404
    assert client.get("/api/analysis/game/" + "x" * 201 + "/moves").status_code == 422
    assert client.get("/api/analysis/status").json()["games"]["classified"] == 4


def test_api_move_class_counts(client, wh, q):  # noqa: F811
    empty = client.get("/api/insights/move-classes").json()
    assert empty["games"] == 0 and set(empty["me"]) == set(cl.CLASSES)
    run_all(wh, q)
    res = client.get("/api/insights/move-classes").json()
    total = rows(wh, "SELECT count(*) FROM fact_move_class")[0][0]
    mine = rows(
        wh, "SELECT count(*) FROM fact_move_class c JOIN fact_move m USING (user_id, game_key, ply) WHERE m.by_me"
    )[0][0]
    assert res["games"] == 4 and res["moves"] == {"me": mine, "opponent": total - mine}
    assert sum(res["me"].values()) == mine and res["rule_version"] == cl.CLASSIFY_VERSION
    black = client.get("/api/insights/move-classes", params={"color": "b"}).json()
    assert black["games"] == 0 and black["filters"]["color"] == "b"
    blitz = client.get("/api/insights/move-classes", params=[("time_class", "blitz")]).json()
    assert blitz["games"] == 4
    assert client.get("/api/insights/move-classes", params={"color": "x"}).status_code == 422


def test_api_move_class_counts_without_warehouse():
    with TestClient(create_app()) as c:
        res = c.get("/api/insights/move-classes").json()
    assert res["games"] == 0 and res["moves"] == {"me": 0, "opponent": 0}


def test_engine_missing_still_serves_stored(client, wh, q, monkeypatch):  # noqa: F811
    run_all(wh, q)
    from opening_trainer.warehouse import engine as eng

    def boom():
        raise eng.EngineUnavailable("weg")

    monkeypatch.setattr(analysis_api, "engine_provider", boom)
    gk = keys(wh)[0]
    res = client.get(f"/api/analysis/game/{gk}/moves").json()
    assert res["source"] == "stored"
