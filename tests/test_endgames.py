"""L7: Endspiele. Typ und Signatur aus echten Stellungen, Eintritt in ganzen Partien, Speicherung im Worker (ohne und
mit Bewertung), Neuberechnung nach Regeländerung, Auswertung mit Filtern und API."""

import json
from pathlib import Path

import chess
import pytest
from fastapi.testclient import TestClient
from opening_trainer.accuracy import win_percent
from opening_trainer.app import CONTENT_DIR, create_app
from opening_trainer.warehouse import analysis as an
from opening_trainer.warehouse import endgames as eg
from opening_trainer.warehouse import importer, pgn_upload, queries, users
from test_analysis import FAKE, FakeEngine, _reset, book, q, rows, uid, worker  # noqa: F401

SANS = json.loads((Path(__file__).parent / "fixtures" / "endgame-games.json").read_text(encoding="utf-8"))

# ───────── Typ und Signatur aus echten Stellungen

POSITIONS = [  # FEN, Typ, Signatur aus Sicht von Weiß
    ("8/5pk1/6p1/8/8/6P1/5PK1/8 w - - 0 40", "pawn", "2P-2P"),
    ("8/5pk1/6p1/8/8/6P1/R4PK1/r7 w - - 0 40", "rook", "R+2P-R+2P"),
    ("8/5pk1/6p1/8/8/3B2P1/5PK1/6n1 w - - 0 40", "minor", "B+2P-N+2P"),
    ("8/5pk1/6p1/8/8/6P1/3Q1PK1/3q4 w - - 0 40", "queen", "Q+2P-Q+2P"),
    ("r7/5pk1/6p1/8/8/3B2P1/5PK1/R7 w - - 0 40", "mixed", "RB+2P-R+2P"),
    ("8/8/4k3/8/2B5/4K3/8/8 w - - 0 60", "minor", "B-K"),  # Läufer gegen nackten König: Figur, keine Bauern
]
FIVE = "r1b2rk1/5pp1/8/8/8/8/5PP1/R4RK1 w - - 0 30"  # 5 Figuren (3 Türme, ein Läufer): eine zu viel


@pytest.mark.parametrize(("fen", "typ", "sig"), POSITIONS)
def test_type_and_signature(fen, typ, sig):
    b = chess.Board(fen)
    assert eg.endgame_type(b) == typ
    assert eg.signature(b, chess.WHITE) == sig


def test_signature_from_black_side():
    b = chess.Board(POSITIONS[1][0])
    assert eg.signature(b, chess.BLACK) == "R+2P-R+2P"
    b = chess.Board(POSITIONS[2][0])
    assert eg.signature(b, chess.BLACK) == "N+2P-B+2P"


def test_not_an_endgame():
    five = chess.Board(FIVE)
    assert eg.piece_count(five) == 5 and eg.endgame_type(five) is None
    assert eg.endgame_type(chess.Board()) is None
    assert eg.endgame_type(chess.Board("8/8/4k3/8/8/4K3/8/8 w - - 0 60")) is None  # König gegen König
    four = chess.Board("r7/5pk1/6p1/8/8/3B2P1/5PK1/R1N5 w - - 0 40")  # 4 Figuren: Grenze zählt noch mit
    assert eg.piece_count(four) == 4 and eg.endgame_type(four) == "mixed"


# ───────── Eintritt in ganzen Partien (Zufallspartien mit Schlagzug-Vorliebe, alle Züge legal)


def positions(name):
    b, out = chess.Board(), []
    sans = SANS[name].split()
    for i, s in enumerate(sans):
        out.append((i, b.fen()))
        b.push_san(s)
    return out, len(sans)


@pytest.mark.parametrize(
    ("name", "typ", "ply", "sig"),
    [
        ("rook", "rook", 36, "RR+2P-RR+3P"),
        ("minor", "minor", 57, "BNN+3P-B+2P"),
        ("mixed", "mixed", 50, "RN+P-BB+2P".replace("+P", "+1P")),
        ("mixed2", "mixed", 37, "QRN+3P-N+2P"),
    ],
)
def test_find_entry(name, typ, ply, sig):
    pos, n = positions(name)
    e = eg.find_entry(pos, n, chess.WHITE)
    assert (e.type, e.ply, e.signature) == (typ, ply, sig)
    assert eg.piece_count(chess.Board(e.fen)) == eg.MAX_PIECES
    # der Zug davor hat noch mehr Figuren: der Eintritt ist der erste Halbzug im Endspiel
    assert eg.piece_count(chess.Board(pos[ply - 1][1])) > eg.MAX_PIECES
    black = eg.find_entry(pos, n, chess.BLACK)
    assert black.ply == e.ply and (black.my_material, black.opp_material) == (e.opp_material, e.my_material)


def test_entry_too_late_to_count():
    pos, n = positions("rook")
    assert eg.find_entry(pos, 36 + eg.MIN_PLIES, chess.WHITE) is not None  # genau MIN_PLIES Halbzüge danach
    assert eg.find_entry(pos, 36 + eg.MIN_PLIES - 1, chess.WHITE) is None


# ───────── Warehouse: Import, Worker, Auswertung


def pgn(white, black, result, name, date):
    return (
        f'[Event "x"]\n[White "{white}"]\n[Black "{black}"]\n[Result "{result}"]\n[UTCDate "{date}"]\n'
        f'[UTCTime "10:00:00"]\n[TimeControl "180+2"]\n\n{SANS[name]} {result}\n'
    )


SHORT = "1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0"
# (Spieler weiß, schwarz, Ergebnis, Partie, Datum, Bewertung bei Eintritt aus Sicht von Weiß)
SETUP = [
    ("Tester", "G", "1-0", "rook", "2020.01.01", 400),  # gewonnen und gewonnen: Verwertung
    ("Tester", "G", "0-1", "minor", "2020.01.02", 400),  # gewonnen, verloren
    ("Tester", "G", "1/2-1/2", "mixed", "2020.01.03", -400),  # verloren, Remis: gehalten
    ("Tester", "G", "0-1", "mixed2", "2020.01.04", -400),  # verloren, verloren
    ("G", "Tester", "0-1", "rook", "2020.01.05", 400),  # Schwarz: Weiß +4, also für mich verloren, Sieg: gehalten
]


@pytest.fixture
def wh(book):  # noqa: F811
    from opening_trainer.warehouse import get_warehouse

    bk, custom = book
    w = get_warehouse().open()
    text = "\n".join(pgn(a, b, r, n, d) for a, b, r, n, d, _ in SETUP)
    text += (
        f'\n[White "Tester"]\n[Black "G"]\n[Result "1-0"]\n[UTCDate "2020.01.06"]\n[UTCTime "10:00:00"]\n\n{SHORT}\n'
    )
    pgn_upload.import_pgn(
        text, "Tester", classifier=importer.Classifier(bk, CONTENT_DIR, custom), warehouse=w, user=users.local_user()
    )
    return w


def entry_fens(w):
    return {
        r[0]: r[1]
        for r in rows(
            w,
            "SELECT game_key, fen_before FROM fact_move m WHERE ply = "
            "(SELECT entry_ply FROM fact_endgame e WHERE e.game_key = m.game_key)",
        )
    }


def f(**kw):
    return queries.Filters(**kw)


def overview(w, flt=None):
    with w.cursor() as cur:
        return eg.overview(cur, uid(), flt or f())


def by_type(d):
    return {t["type"]: t for t in d["types"]}


def test_worker_without_and_with_evals(wh, q):  # noqa: F811
    with wh.cursor() as cur:
        assert len(eg.pending_games(cur, uid(), None)) == 6
        assert eg.users_pending(cur) == []  # nie analysiert: nichts startet von selbst
    # Durchgang „Endspiele“ ohne Engine und ohne Bewertungen: Typ und Score stehen, Verwertung/Halten noch nicht
    with wh.transaction() as cur:
        assert eg.compute_and_write(cur, uid(), eg.pending_games(cur, uid(), None)) == 5
    d = overview(wh)
    t = by_type(d)
    assert (t["rook"]["games"], t["minor"]["games"], t["mixed"]["games"]) == (2, 1, 2)
    assert t["pawn"]["games"] == t["queen"]["games"] == 0
    assert d["games_analysed"] == 6 and d["games_with_endgame"] == 5
    assert d["overall"] == {"games": 6, "score": round(3.5 / 6, 4)}
    assert all(x["evaluated"] == 0 and x["conversion"]["rate"] is None for x in d["types"])
    assert rows(wh, "SELECT count(*) FROM fact_endgame WHERE win_at_entry IS NOT NULL") == [(0,)]
    with wh.cursor() as cur:
        assert eg.pending_games(cur, uid(), None) == []  # ohne Bewertung wartet nichts, solange Durchgang 1 fehlt

    # Bewertungen: Durchgang 1 der Partien; die Eintrittsstellungen bekommen gewählte Werte
    for _, _, _, name, _, cp in SETUP:
        pos, _ = positions(name)
        entry = eg.find_entry(pos, len(pos), chess.WHITE)
        FakeEngine.overrides[entry.fen] = [cp, cp - 10, cp - 20]
    q.enqueue(an.JOB_KIND, str(uid()), {"scope": "all"})
    wk = worker(wh, q)
    try:
        wk.run()
    finally:
        wk.close()
    d = overview(wh)
    t = by_type(d)
    assert rows(wh, "SELECT count(*) FROM fact_endgame WHERE win_at_entry IS NULL") == [(0,)]
    w400 = win_percent(400)
    got = rows(wh, "SELECT signature, eval_cp, round(win_at_entry, 6) FROM fact_endgame ORDER BY game_key")
    assert sorted(got) == sorted(
        [  # 5 Zeilen: Weiß mit +400 / −400, Schwarz mit −400 (Vorzeichen gedreht)
            ("RR+2P-RR+3P", 400, round(w400, 6)),
            ("BNN+3P-B+2P", 400, round(w400, 6)),
            ("RN+1P-BB+2P", -400, round(100 - w400, 6)),
            ("QRN+3P-N+2P", -400, round(100 - w400, 6)),
            ("RR+3P-RR+2P", -400, round(100 - w400, 6)),
        ]
    )
    # Verwertung: rook (+400, Sieg), minor (+400, Niederlage)
    # Halten: mixed (−400: Remis, Niederlage), rook (−400, Sieg)
    assert t["rook"]["conversion"] == {"n": 1, "rate": 1.0, "low_n": True}
    assert t["rook"]["holding"] == {"n": 1, "rate": 1.0, "low_n": True}
    assert t["minor"]["conversion"] == {"n": 1, "rate": 0.0, "low_n": True}
    assert t["mixed"]["holding"] == {"n": 2, "rate": 0.5, "low_n": True}
    assert t["mixed"]["conversion"]["n"] == 0 and t["mixed"]["conversion"]["rate"] is None
    assert t["rook"]["evaluated"] == 2 and d["thresholds"] == {"winning": 75.0, "losing": 25.0}
    # Score je Typ gegenüber allen Partien
    assert t["rook"]["score"] == 1.0 and t["rook"]["vs_overall"] == round(1.0 - 3.5 / 6, 4)
    assert t["minor"]["score"] == 0.0 and t["mixed"]["score"] == 0.25
    with wh.cursor() as cur:
        assert eg.pending_games(cur, uid(), None) == [] and eg.users_pending(cur) == []


def test_rule_change_recomputes_without_engine(wh, q, monkeypatch):  # noqa: F811
    q.enqueue(an.JOB_KIND, str(uid()), {"scope": "all"})
    wk = worker(wh, q)
    try:
        assert wk.run_once().pass_no == 1  # Durchgang 1 schreibt die Endspiele der Partien gleich mit
        wk.run()
    finally:
        wk.close()
    assert rows(wh, "SELECT DISTINCT rule_version FROM fact_endgame_game") == [(eg.RULE_VERSION,)]
    assert rows(wh, "SELECT count(*) FROM fact_endgame") == [(5,)]
    calls = sum(FakeEngine.calls.values())
    monkeypatch.setattr(eg, "RULE_VERSION", "e-test")
    with wh.cursor() as cur:
        assert len(eg.pending_games(cur, uid(), None)) == 6 and eg.users_pending(cur) == [str(uid())]
    q.enqueue(an.JOB_KIND, str(uid()), {"scope": "all"})
    wk = worker(wh, q)
    try:
        first = wk.run_once()
        assert first.pass_no == 4 and first.games == 6
        wk.run()
    finally:
        wk.close()
    assert sum(FakeEngine.calls.values()) == calls  # keine Engine
    assert rows(wh, "SELECT DISTINCT rule_version FROM fact_endgame") == [("e-test",)]
    assert rows(wh, "SELECT count(*) FROM fact_endgame WHERE win_at_entry IS NULL") == [(0,)]  # Bewertung bleibt


def test_filters_and_user_isolation(wh):
    with wh.transaction() as cur:
        eg.compute_and_write(cur, uid(), [r[0] for r in cur.execute("SELECT game_key FROM fact_game").fetchall()])
    white = by_type(overview(wh, f(color="w")))
    assert (white["rook"]["games"], white["minor"]["games"], white["mixed"]["games"]) == (1, 1, 2)
    black = overview(wh, f(color="b"))
    assert by_type(black)["rook"]["games"] == 1 and black["overall"]["games"] == 1
    assert overview(wh, f(opening="gibt-es-nicht"))["games_with_endgame"] == 0
    # fremder Nutzer sieht nichts
    import uuid as _uuid

    with wh.cursor() as cur:
        other = eg.overview(cur, _uuid.uuid4(), f())
    assert other["games_with_endgame"] == 0 and other["overall"]["games"] == 0
    # Matrix: je Zeile genau eine Partie im Typ „rook“ pro Spielfarbe (Zählung stimmt mit der Rohtabelle)
    assert rows(wh, "SELECT type, count(*) FROM fact_endgame GROUP BY ALL ORDER BY 1") == [
        ("minor", 1),
        ("mixed", 2),
        ("rook", 2),
    ]


def test_late_entries_skipped_in_db(wh):
    # Partie, die 2 Halbzüge nach dem Eintritt endet: kein Endspiel (MIN_PLIES)
    with wh.transaction() as cur:
        gk = cur.execute("SELECT game_key FROM fact_game LIMIT 1").fetchone()[0]
        cur.execute("UPDATE fact_game SET plies = 3 WHERE game_key = ?", [gk])
        res = eg.compute(cur, uid(), [gk])
    assert res[gk].entry is None


def test_api(wh):
    with TestClient(create_app()) as c:
        r = c.get("/api/insights/endgames")
        assert r.status_code == 200
        d = r.json()
        assert d["rule_version"] == eg.RULE_VERSION and [t["type"] for t in d["types"]] == list(eg.TYPES)
        assert d["games_with_endgame"] == 0 and d["overall"]["games"] == 6  # noch nichts berechnet
        with wh.transaction() as cur:
            eg.compute_and_write(cur, uid(), eg.pending_games(cur, uid(), None))
        d = c.get("/api/insights/endgames", params={"color": "w", "time_class": "blitz"}).json()
        assert d["filters"]["color"] == "w" and d["games_with_endgame"] == 4
        assert c.get("/api/insights/endgames", params={"color": "x"}).status_code == 422
        assert c.get("/api/insights/endgames", params={"from": "2021-01-01", "to": "2020-01-01"}).status_code == 422


def test_api_without_warehouse(tmp_path, monkeypatch):
    monkeypatch.setenv("OPENING_TRAINER_DATA", str(tmp_path / "leer"))
    with TestClient(create_app()) as c:
        d = c.get("/api/insights/endgames").json()
    assert d["games_with_endgame"] == 0 and len(d["types"]) == 5 and d["overall"] == {"games": 0, "score": None}
