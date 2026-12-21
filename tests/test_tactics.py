"""Taktik-Motive (L6): Erkennung auf echten Stellungen (Testvektoren), Abtausch (SEE), ganze Partien, Worker, API."""

from __future__ import annotations

import json
from pathlib import Path

import chess
import chess.polyglot
import pytest
from fastapi.testclient import TestClient
from opening_trainer.app import create_app
from opening_trainer.warehouse import analysis as an
from opening_trainer.warehouse import analysis_api
from opening_trainer.warehouse import classify as cl
from opening_trainer.warehouse import tactic_facts as tf
from opening_trainer.warehouse import tactics as tc
from opening_trainer.warehouse.engine import MATE_CP, Line
from opening_trainer.warehouse.moves import material
from test_analysis import FAKE, FakeEngine, _reset, book, pgn_text, q, rows, uid, wh, worker  # noqa: F401

VECTORS = json.loads((Path(__file__).parent / "fixtures" / "tactic-vectors.json").read_text(encoding="utf-8"))


def _detect(v: dict) -> set[str]:
    kw: dict = {}
    if "line_cp" in v:
        kw["line"] = Line(1, v["line_cp"], None, tuple(v["pv"].split()), 18)
    if "prev_capture" in v:
        kw["prev_capture"] = (chess.parse_square(v["prev_capture"][0]), v["prev_capture"][1])
    if "played" in v:
        kw["played"] = v["played"]
    board = chess.Board(v["fen"])
    assert board.is_valid(), v["name"]
    ctx = tc.make_ctx(board, v["pv"].split(), **kw)
    assert len(ctx.pv) == len(v["pv"].split()), f"Linie nicht legal: {v['name']}"
    return {h.motif for h in tc.detect(ctx)}


def test_vectors_cover_every_motif_positive_and_negative():
    pos = {m for v in VECTORS for m in v.get("expect", [])}
    neg = {m for v in VECTORS for m in v.get("absent", [])}
    assert pos == set(tc.MOTIFS)
    assert set(tc.MOTIFS) - {"mate"} <= neg  # „Matt“ hat seine Gegenprobe im Grundreihen-Vektor
    assert "mate" in neg


@pytest.mark.parametrize("v", VECTORS, ids=[v["name"] for v in VECTORS])
def test_vector(v):
    got = _detect(v)
    assert set(v.get("expect", [])) <= got, f"fehlt: {set(v.get('expect', [])) - got}"
    assert not set(v.get("absent", [])) & got, f"zu viel: {set(v.get('absent', [])) & got}"


def test_detectors_documented_and_complete():
    assert set(tc.DETECTORS) == set(tc.MOTIFS)
    assert all((fn.__doc__ or "").strip().startswith("**") for fn in tc.DETECTORS.values())


# ───────── Abtausch und Bilanz


@pytest.mark.parametrize(
    ("fen", "uci", "want"),
    [
        ("4k3/8/8/3n4/8/8/8/3QK3 w - - 0 1", "d1d5", 300),  # ungedeckt
        ("4k3/8/4p3/3n4/8/8/8/3QK3 w - - 0 1", "d1d5", -600),  # Dame für Springer
        ("4k3/8/4p3/3n4/2P5/8/8/4K3 w - - 0 1", "c4d5", 200),  # Bauer schlägt, Bauer schlägt zurück
        ("4k3/8/4p3/3n4/2P5/8/8/3QK3 w - - 0 1", "c4d5", 300),  # … und die Dame noch einmal
        ("3rk3/8/8/3p4/8/8/3R4/3RK3 w - - 0 1", "d2d5", 100),  # Röntgen: zweiter Turm deckt durch
        ("4k3/8/8/3p4/4K3/8/8/8 w - - 0 1", "e4d5", 100),  # König schlägt ungedeckten Bauern
        ("8/8/2k5/3p4/8/8/8/3QK3 w - - 0 1", "d1d5", -800),  # König schlägt die Dame zurück
        ("8/8/2k5/3p4/8/8/3R4/3QK3 w - - 0 1", "d2d5", 100),  # … nicht, wenn die Dame dahinter deckt
        ("4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1", "e5d6", 100),  # en passant
    ],
)
def test_see(fen, uci, want):
    assert tc.see(chess.Board(fen), chess.Move.from_uci(uci)) == want


def test_line_gain_counts_pending_recapture_and_mate():
    b = chess.Board("4k3/8/4p3/3n4/8/8/8/3QK3 w - - 0 1")
    # Dxd5 allein: der Gegner schlägt noch zurück → −600
    assert tc.line_gain(b, [chess.Move.from_uci("d1d5")], 4) == -600
    mate = chess.Board("6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1")
    assert tc.line_gain(mate, [chess.Move.from_uci("a1a8")], 4) == MATE_CP


def test_illegal_or_garbage_pv_is_cut():
    ctx = tc.make_ctx(chess.Board(), ["e2e4", "e2e4", "zz"])
    assert len(ctx.pv) == 1
    assert tc.detect(tc.make_ctx(chess.Board(), [])) == []


# ───────── Ganze Partie (Zugklassen + Linien)


def _game(sans: str, lines_by_ply: dict[int, list[tuple]]):
    """Zeilen wie ``analysis.game_moves`` und ``lines_for``; nicht angegebene Stellungen: gespielter Zug, cp 0.
    Linie: (cp, mate, 'pv uci …')."""
    board = chess.Board()
    out, by_hash = [], {}
    for ply, san in enumerate(sans.split()):
        mv = board.parse_san(san)
        mw, mb = material(board)
        hb, fen = chess.polyglot.zobrist_hash(board), board.fen()
        board.push(mv)
        ha = chess.polyglot.zobrist_hash(board)
        out.append((an.MoveRow(ply, "w" if ply % 2 == 0 else "b", hb, ha, mw, mb), fen, mv.uci()))
        spec = lines_by_ply.get(ply, [(0, None, mv.uci())])
        by_hash[hb] = [Line(i + 1, cp, mate, tuple(pv.split()), 12) for i, (cp, mate, pv) in enumerate(spec)]
    by_hash.setdefault(chess.polyglot.zobrist_hash(board), [Line(1, 0, None, ("a7a6",), 12)])
    return out, by_hash.get


LEGAL = "e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1"
LEGAL_LINES = {
    9: [(50, None, "d6e5 d1f3"), (None, 2, "g4d1 c4f7 e8e7 c3d5")],  # 5...Bxd1?? ist Linie 2: Matt in 2
    10: [(None, 2, "c4f7 e8e7 c3d5"), (-400, None, "e1d1 d6e5")],
}


def _detect_game(sans: str, lines: dict):
    rows_, lines_for = _game(sans, lines)
    moves = [cl.GameMove(m, uci, fen) for m, fen, uci in rows_]
    classes = cl.classify_game(moves, lines_for, 0, None)
    return {c.ply: c.cls for c in classes}, tf.detect_game(rows_, classes, lines_for, lambda h: "v-test")


def test_game_allowed_mate_exploited():
    """Légal-Matt: 5...Lxd1?? lässt Matt in 2 zu, Weiß spielt 6.Lxf7+ → zugelassen und genutzt."""
    classes, hits = _detect_game(LEGAL + " Bxf7+", LEGAL_LINES)
    assert classes[9] == "blunder"
    allowed = [h for h in hits if h.ply == 9 and h.kind == "allowed"]
    assert {h.motif for h in allowed} == {"mate"}
    assert all(h.exploited for h in allowed) and allowed[0].pv.startswith("c4f7 e8e7 c3d5")
    assert allowed[0].gain_cp == MATE_CP and allowed[0].engine_version == "v-test"
    assert not [h for h in hits if h.ply == 10]  # 6.Lxf7+ war der beste Zug


def test_game_missed_mate_and_unexploited():
    """Weiß nimmt mit 6.Kxd1 die Dame zurück statt matt zu setzen → verpasst; 5...Lxd1 zugelassen, nicht genutzt."""
    classes, hits = _detect_game(LEGAL + " Kxd1", LEGAL_LINES)
    assert classes[10] in ("blunder", "missed")
    missed = [h for h in hits if h.ply == 10 and h.kind == "missed"]
    assert {h.motif for h in missed} == {"mate"} and missed[0].exploited is None
    allowed = [h for h in hits if h.ply == 9 and h.kind == "allowed"]
    assert allowed and not any(h.exploited for h in allowed)


def test_game_only_bad_moves_are_searched():
    """Derselbe Fehler mit kleinem Verlust (< MIN_SWING): keine Suche, auch wenn die Linie ein Motiv hat."""
    lines = {
        9: [(50, None, "d6e5 d1f3"), (150, None, "g4d1 c4f7 e8e7 c3d5")],
        10: [(None, 2, "c4f7 e8e7 c3d5"), (-400, None, "e1d1 d6e5")],
    }
    classes, hits = _detect_game(LEGAL + " Bxf7+", lines)
    assert classes[9] in ("inaccuracy", "good", "excellent")
    assert not [h for h in hits if h.ply == 9]


# ───────── Worker, Speicherung, Neuberechnung


def run_all(w_, q_):
    q_.enqueue(an.JOB_KIND, str(uid()), {"scope": "all"})
    wk = worker(w_, q_)
    try:
        return wk.run()
    finally:
        wk.close()


def test_worker_writes_tactic_markers(wh, q):  # noqa: F811
    run_all(wh, q)
    v1 = FAKE.version(*an.PASS1)
    assert rows(wh, "SELECT rule_version, engine_version, count(*) FROM fact_tactic_game GROUP BY ALL") == [
        (tc.TACTICS_VERSION, v1, 4)
    ]
    bad = rows(
        wh,
        "SELECT count(*) FROM fact_tactic t LEFT JOIN fact_move_class c USING (user_id, game_key, ply) "
        "WHERE c.class IS NULL OR c.class NOT IN ('mistake', 'blunder', 'missed')",
    )[0][0]
    assert bad == 0
    with wh.cursor() as cur:
        assert tf.pending_games(cur, uid(), None, v1, FAKE.version(*an.PASS2)) == []


def test_rule_change_redetects_without_engine(wh, q, monkeypatch):  # noqa: F811
    run_all(wh, q)
    calls = sum(FakeEngine.calls.values())
    monkeypatch.setattr(tc, "TACTICS_VERSION", "t-test")
    v1, v2 = FAKE.version(*an.PASS1), FAKE.version(*an.PASS2)
    with wh.cursor() as cur:
        assert len(tf.pending_games(cur, uid(), None, v1, v2)) == 4
        assert tf.users_pending(cur, v1, v2) == [str(uid())]
    analysis_api._enqueue_reclassify(q)
    assert q.pending((an.JOB_KIND,)) == 1
    wk = worker(wh, q)
    try:
        first = wk.run_once()
        assert first.pass_no == 3 and first.games == 4 and first.computed == 0
        wk.run()
    finally:
        wk.close()
    assert sum(FakeEngine.calls.values()) == calls
    assert rows(wh, "SELECT DISTINCT rule_version FROM fact_tactic_game") == [("t-test",)]


# ───────── API


@pytest.fixture
def client(wh):  # noqa: F811
    with TestClient(create_app()) as c:
        yield c


def _keys(w_):
    return [r[0] for r in rows(w_, "SELECT game_key FROM fact_game WHERE user_id = ? ORDER BY end_time", uid())]


def _fake_hits(w_):
    """Zwei Motive in die erste Partie schreiben (die Fake-Engine liefert Linien mit nur einem Zug)."""
    gk = _keys(w_)[0]
    hits = [
        tf.TacticRow(2, "fork", "missed", 500, "N", "a8 e8", "d5c7 e8d7 c7a8", None, "v"),
        tf.TacticRow(3, "hanging", "allowed", 300, "Q", "d5", "d1d5", True, "v"),
    ]
    with w_.transaction() as cur:
        tf.write(cur, uid(), {gk: hits}, FAKE.version(*an.PASS1))
    return gk


def test_api_tactics_counts(client, wh, q):  # noqa: F811
    empty = client.get("/api/insights/tactics").json()
    assert empty["games"] == 0 and empty["per_100_games"] is None
    assert set(empty["me"]["missed"]) == set(tc.MOTIFS) and set(empty["me"]) == set(tc.KINDS)
    run_all(wh, q)
    _fake_hits(wh)
    res = client.get("/api/insights/tactics").json()
    assert res["games"] == 4 and res["rule_version"] == tc.TACTICS_VERSION
    assert res["me"]["missed"]["fork"] == 1  # Halbzug 2 = Weiß = Tester
    assert res["opponent"]["allowed"]["hanging"] == 1 and res["exploited"]["hanging"] == 0
    assert res["per_100_games"]["missed"]["fork"] == 25.0
    black = client.get("/api/insights/tactics", params={"color": "b"}).json()
    assert black["games"] == 0 and black["me"]["missed"]["fork"] == 0
    assert client.get("/api/insights/tactics", params={"color": "x"}).status_code == 422


def test_api_tactics_without_warehouse():
    with TestClient(create_app()) as c:
        res = c.get("/api/insights/tactics").json()
    assert res["games"] == 0 and res["opponent"]["allowed"]["fork"] == 0


def test_api_game_moves_carry_tactics(client, wh, q):  # noqa: F811
    gk = _keys(wh)[0]
    live = client.get(f"/api/analysis/game/{gk}/moves").json()
    assert live["tactics_source"] == "live" and all(m["tactics"] == [] for m in live["moves"])
    run_all(wh, q)
    _fake_hits(wh)
    res = client.get(f"/api/analysis/game/{gk}/moves").json()
    assert res["tactics_source"] == "stored" and res["tactics_version"] == tc.TACTICS_VERSION
    by_ply = {m["ply"]: m["tactics"] for m in res["moves"]}
    assert by_ply[2] == [
        {
            "motif": "fork",
            "kind": "missed",
            "gain_cp": 500,
            "piece": "N",
            "targets": ["a8", "e8"],
            "pv": ["d5c7", "e8d7", "c7a8"],
            "exploited": None,
        }
    ]
    assert by_ply[3][0]["exploited"] is True and by_ply[0] == []
