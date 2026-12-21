# ruff: noqa: E501
"""L8: Bauernstruktur, Entwicklung und Zeitnot (Regeln auf echten Stellungen, handgerechnete Werte, API, Worker)."""

from dataclasses import dataclass
from datetime import UTC, datetime

import chess
import pytest
from fastapi.testclient import TestClient
from opening_trainer import jobs
from opening_trainer.app import CONTENT_DIR, create_app
from opening_trainer.book import Book
from opening_trainer.warehouse import analysis as an
from opening_trainer.warehouse import classify as cl
from opening_trainer.warehouse import db, get_warehouse, importer, pgn_upload, queries, users
from opening_trainer.warehouse import engine as eng
from opening_trainer.warehouse import structure as st

SQ = chess.parse_square


def board_after(sans: str) -> chess.Board:
    b = chess.Board()
    for san in sans.split():
        b.push_san(san)
    return b


def feats(fen: str, color: chess.Color) -> dict:
    return {
        k: (n, [chess.square_name(s) for s in sq]) for k, (n, sq) in st.pawn_features(chess.Board(fen), color).items()
    }


# ───────── Merkmale auf echten Stellungen


def test_iqp_and_islands():
    # Damengambit-Abtausch: Weiß ohne c- und e-Bauern -> d4 isoliert (IQP), drei Inseln; Schwarz zwei Inseln
    fen = "rnbqkb1r/pp3ppp/4pn2/3p4/3P4/2N2N2/PP3PPP/R1BQKB1R w KQkq - 0 7"
    w, b = feats(fen, chess.WHITE), feats(fen, chess.BLACK)
    assert w["isolated"] == (1, ["d4"]) and w["iqp"] == (1, ["d4"]) and w["islands"][0] == 3
    assert "passed" not in w and "backward" not in w and "doubled" not in w
    assert "isolated" not in b and b["islands"][0] == 2
    # derselbe Isolani auf der c-Linie ist kein IQP
    c_file = "rnbqkb1r/pp3ppp/4pn2/8/2P5/2N2N2/P4PPP/R1BQKB1R w KQkq - 0 7"
    assert "iqp" not in feats(c_file, chess.WHITE) and feats(c_file, chess.WHITE)["isolated"] == (2, ["a2", "c4"])


def test_backward_pawn_needs_attacked_stop_square():
    fen = "4k3/8/8/2p1p3/2P1P3/3P4/8/4K3 w - - 0 1"
    w, b = feats(fen, chess.WHITE), feats(fen, chess.BLACK)
    assert w["backward"] == (1, ["d3"]) and "isolated" not in w and "islands" not in w
    assert b["isolated"] == (2, ["c5", "e5"]) and b["islands"][0] == 2 and "backward" not in b
    # ohne den schwarzen Bauern e5 wird d4 nur noch von c5 kontrolliert: weiter rückständig; ohne beide nicht mehr
    assert "backward" in feats("4k3/8/8/2p5/2P1P3/3P4/8/4K3 w - - 0 1", chess.WHITE)
    assert "backward" not in feats("4k3/8/8/8/2P1P3/3P4/8/4K3 w - - 0 1", chess.WHITE)


def test_doubled_and_passed():
    w = feats("4k3/8/8/8/8/P7/P1P5/4K3 w - - 0 1", chess.WHITE)
    assert w["doubled"] == (1, ["a2", "a3"]) and w["passed"][0] == 3 and w["isolated"][0] == 3
    three = feats("4k3/8/8/8/P7/P7/P7/4K3 w - - 0 1", chess.WHITE)
    assert three["doubled"] == (2, ["a2", "a3", "a4"])
    # Bauer auf der Nachbarlinie vor ihm (g7) hält h5 auf; Schwarz g7 hat h5 ebenfalls vor sich (aus seiner Sicht)
    assert "passed" not in feats("4k3/6p1/8/7P/8/8/8/4K3 w - - 0 1", chess.WHITE)
    assert "passed" not in feats("4k3/6p1/8/7P/8/8/8/4K3 w - - 0 1", chess.BLACK)


def test_passed_pawn_directions():
    # weißer Bauer d5 mit schwarzem Bauern e7 daneben und vor ihm: nicht frei; ohne e7 frei
    assert "passed" not in feats("4k3/4p3/8/3P4/8/8/8/4K3 w - - 0 1", chess.WHITE)
    assert feats("4k3/8/8/3P4/8/8/8/4K3 w - - 0 1", chess.WHITE)["passed"] == (1, ["d5"])
    # schwarzer Freibauer wird von unten nach oben gezählt
    assert feats("4k3/8/8/8/8/3p4/8/4K3 w - - 0 1", chess.BLACK)["passed"] == (1, ["d3"])
    assert "passed" not in feats("4k3/8/8/8/8/3p4/4P3/4K3 w - - 0 1", chess.BLACK)


def test_hanging_pawns():
    fen = "rnbqkb1r/pp2pppp/5n2/8/2PP4/2N2N2/P4PPP/R1BQKB1R b KQkq - 0 7"
    assert feats(fen, chess.WHITE)["hanging"] == (2, ["c4", "d4"])
    # schwarzer d-Bauer: nicht mehr hängend (Gegner kann auf der d-Linie angreifen)
    assert "hanging" not in feats("rnbqkb1r/pp2pppp/3p1n2/8/2PP4/2N2N2/P4PPP/R1BQKB1R b KQkq - 0 7", chess.WHITE)
    # Bauer auf b: Kette statt hängender Bauern
    assert "hanging" not in feats("rnbqkb1r/pp2pppp/5n2/8/2PP4/2N2N2/PP3PPP/R1BQKB1R b KQkq - 0 7", chess.WHITE)


@pytest.mark.parametrize(
    "moves, expected",
    [
        ("e4 c6 d4 d5 e5", "caro_kann"),
        ("e4 e6 d4 d5 e5", "french_advance"),
        ("e4 c6 d4 d5 e5 Bf5 Nf3 e6", "caro_kann"),  # gleiche Bauern wie Französisch plus c6: Caro-Kann
        ("d4 d5 c4 c6", "slav"),
        ("d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5", "kings_indian"),
        ("e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6", "sicilian"),
        ("e4 e5 Nf3 Nc6", None),
        ("d4 d5 c4 c6 e3", "slav"),  # der e-Bauer auf e3 ändert nichts
        ("d4 d5 c4 c6 cxd5 cxd5", None),  # Abtausch: das c6/d5-Paar ist weg
        ("e4 c6 d4 d5 exd5 cxd5", None),  # Tauschvariante: kein c6/d5-Paar
    ],
)
def test_structure_types(moves, expected):
    assert st.structure_type(board_after(moves)) == expected


def test_snapshot_ply():
    assert st.snapshot_ply(None, 40) == 30 and st.snapshot_ply(6, 40) == 20 and st.snapshot_ply(24, 40) == 24
    assert st.snapshot_ply(50, 40) == 30 and st.snapshot_ply(None, 25) == 25 and st.snapshot_ply(28, 25) == 25
    assert st.snapshot_ply(10, 19) is None


# ───────── Entwicklung


def own(sans: str, color: str) -> list[tuple[str, str]]:
    b, out = chess.Board(), []
    for san in sans.split():
        mv = b.parse_san(san)
        if b.turn == (color == "w"):
            out.append((san, mv.uci()))
        b.push(mv)
    return out


ITALIAN = "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Bb3 a6 Be3 Bb6 Nbd2 Re8 Re1 h6"
QUEEN = "e4 Nf6 Qf3 Ng8 Qg3 Nf6 Qe3 Ng8 Qf3 Nf6 Qg3 Ng8 Qe3 Nf6 Qd3 Ng8 Qe3 Nf6 Qd3 Ng8"


def test_development_good_game():
    d = st.development(own(ITALIAN, "w"), "w")
    assert d == {
        "undeveloped_10": 0,
        "castle_move": 6,
        "full_dev_move": 9,
        "early_queen_moves": 0,
        "repeat_moves": 1,
        "score": 95,
    }
    assert st.dev_class(9) == "early" and st.dev_class(11) == "late" and st.dev_class(None) == "unfinished"


def test_development_bad_game():
    w = st.development(own(QUEEN, "w"), "w")
    assert w == {
        "undeveloped_10": 4,
        "castle_move": None,
        "full_dev_move": None,
        "early_queen_moves": 7,
        "repeat_moves": 0,
        "score": 17,
    }
    b = st.development(own(QUEEN, "b"), "b")  # Springer pendelt: g8 verlassen, dann 9 Wiederholungszüge
    assert b["undeveloped_10"] == 3 and b["repeat_moves"] == 9 and b["score"] == 29


def test_development_edge_cases():
    assert st.development([], "w")["undeveloped_10"] == 4
    assert (
        st.development_score({"undeveloped_10": 4, "castle_move": None, "early_queen_moves": 1, "repeat_moves": 9}) == 2
    )
    assert (
        st.development_score({"undeveloped_10": 0, "castle_move": 16, "early_queen_moves": 0, "repeat_moves": 0}) == 80
    )
    # Dame nach Entwicklung (nur 1 Leichtfigur zu Hause) ist kein früher Ausflug
    late_q = own("e4 e5 Nf3 Nc6 Bc4 Nf6 Nc3 Bc5 Qe2 d6", "w")
    assert st.development(late_q, "w")["early_queen_moves"] == 0 and st.development(late_q, "w")["undeveloped_10"] == 1


# ───────── Partien im Warehouse


def pgn(white, black, sans, spends, tc, result, term, date, *, base=None):
    """PGN mit %clk: ``spends`` je Halbzug in Sekunden (Weiß und Schwarz abwechselnd, wie ``sans``)."""
    clk = {True: base, False: base}
    parts = []
    for i, san in enumerate(sans.split()):
        text = f"{i // 2 + 1}. " if i % 2 == 0 else ""
        if base is not None:
            clk[i % 2 == 0] -= spends[i]
            m, s = divmod(clk[i % 2 == 0], 60)
            text += f"{san} {{ [%clk 0:{m:02d}:{s:02d}] }} "
        else:
            text += f"{san} "
        parts.append(text)
    return (
        f'[Event "x"]\n[Site "https://example.org/{white}{date}"]\n[White "{white}"]\n[Black "{black}"]\n'
        f'[Result "{result}"]\n[UTCDate "2020.03.0{date}"]\n[UTCTime "12:00:00"]\n[TimeControl "{tc}"]\n'
        f'[Termination "{term}"]\n\n{"".join(parts)}{result}\n\n'
    )


CARO = "e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 Ne7 O-O Nd7 Nbd2 h6 Nb3 Nb6 Bd3 Bxd3 Qxd3 Qd7 Re1 Rc8 Bd2 Ng6"
TARRASCH = "d4 d5 c4 e6 Nc3 c5 cxd5 exd5 Nf3 Nc6 g3 Nf6 Bg2 Be7 O-O O-O Bg5 cxd4 Nxd4 h6 Be3 Re8 Nxc6 bxc6"
BLACK_SPENDS = [4] * 8 + [29, 30, 5, 2]  # Schwarz: Zeit je Zug; vor Zug 11 bleiben 9 s (< 10 % von 100 s)

G1 = pgn(
    "Gegner",
    "tester",
    CARO,
    [x for pair in zip([3] * 12, BLACK_SPENDS, strict=True) for x in pair],
    "100+0",
    "1-0",
    "Time forfeit",
    1,
    base=100,
)
G2 = pgn("tester", "Gegner2", ITALIAN, [6] * 20, "180+0", "1-0", "Normal", 2, base=180)
G3 = pgn("Gegner3", "tester", TARRASCH, [], "300", "1-0", "Normal", 3)


@pytest.fixture
def wh(tmp_path):
    return get_warehouse(db.default_path()).open()


@pytest.fixture
def seeded(wh, tmp_path):
    clf = importer.Classifier(Book(CONTENT_DIR, custom_dir=tmp_path / "eigene"), CONTENT_DIR, tmp_path / "eigene")
    res = pgn_upload.import_pgn(G1 + G2 + G3, "tester", classifier=clf, warehouse=wh)
    assert res.games_new == 3
    user = users.local_user()
    with wh.transaction() as cur:
        # festes Buch-Ende, damit Momentaufnahme und Buch-Zeit nicht vom Inhalt abhängen
        for suffix, ply in (("Gegner1", 6), ("tester2", 8), ("Gegner33", 20)):
            cur.execute("UPDATE fact_game SET book_exit_ply = ? WHERE url LIKE ?", [ply, f"%{suffix}"])
        g1 = cur.execute("SELECT game_key FROM fact_game WHERE url LIKE '%Gegner1'").fetchone()[0]
        classes = {
            1: "book",
            3: "book",
            5: "mistake",
            7: "good",
            9: "inaccuracy",
            11: "best",
            13: "good",
            15: "good",
            17: "good",
            19: "blunder",
            21: "blunder",
            23: "mistake",
        }  # Schwarz: Zug k = Halbzug 2k-1
        for ply, c in classes.items():
            cur.execute(
                "INSERT INTO fact_move_class (user_id, game_key, ply, class, rule_version, classified_at) "
                "VALUES (?, ?, ?, ?, ?, ?)",
                [user.user_id, g1, ply, c, cl.CLASSIFY_VERSION, datetime.now(UTC)],
            )
    return wh, user


def compute_all(wh, user):
    with wh.transaction() as cur:
        keys = [r[0] for r in cur.execute("SELECT game_key FROM fact_game").fetchall()]
        return st.compute_and_write(cur, user.user_id, keys)


def test_clocks_imported(seeded):
    wh, user = seeded
    with wh.cursor() as cur:
        spent = cur.execute(
            "SELECT sum(time_spent_ms) FROM fact_move WHERE by_me AND game_key IN "
            "(SELECT game_key FROM fact_game WHERE url LIKE '%Gegner1')"
        ).fetchone()[0]
        none = cur.execute(
            "SELECT count(*) FROM fact_move WHERE clock_ms IS NOT NULL AND game_key IN "
            "(SELECT game_key FROM fact_game WHERE url LIKE '%Gegner33')"
        ).fetchone()[0]
    assert spent == sum(BLACK_SPENDS) * 1000 and none == 0


def test_compute_write_idempotent(seeded):
    wh, user = seeded
    assert compute_all(wh, user) == 3
    snapshot = []
    for _ in range(2):  # zweiter Lauf ersetzt, doppelt nichts
        compute_all(wh, user)
        with wh.cursor() as cur:
            snapshot.append(
                [
                    cur.execute(f"SELECT count(*) FROM {t}").fetchone()[0]  # noqa: S608
                    for t in ("fact_structure_game", "fact_structure", "fact_development")
                ]
            )
    assert snapshot[0] == snapshot[1] and snapshot[0][0] == 3 and snapshot[0][2] == 6
    with wh.cursor() as cur:
        assert (
            cur.execute(
                "SELECT count(*) FROM fact_structure_game WHERE rule_version = ?", [st.RULE_VERSION]
            ).fetchone()[0]
            == 3
        )
        types = dict(
            cur.execute(
                "SELECT g.url, s.structure_type FROM fact_structure_game s JOIN fact_game g USING (game_key)"
            ).fetchall()
        )
    assert sorted(v for v in types.values() if v) == ["caro_kann"]
    with wh.cursor() as cur:
        assert st.pending_games(cur, user.user_id, None) == []


def test_structure_stats(seeded):
    wh, user = seeded
    compute_all(wh, user)
    with wh.cursor() as cur:
        r = st.structure_stats(cur, user.user_id, queries.Filters())
    by = {x["feature"]: x for x in r["features"]}
    assert r["games"] == 3 and r["score"] == pytest.approx(1 / 3, abs=1e-3)
    # Tarrasch (ich = Schwarz, verloren): Isolani d5 ist meiner, drei Inseln meine, zwei Inseln gegnerisch
    assert by["iqp"]["me"]["games"] == 1 and by["iqp"]["me"]["score"] == 0.0 and by["iqp"]["me"]["score_without"] == 0.5
    assert by["iqp"]["me"]["score_diff"] == -0.5 and by["iqp"]["opponent"]["games"] == 0
    assert by["islands"]["me"]["games"] == 1 and by["islands"]["me"]["avg_count"] == 3.0
    assert by["islands"]["opponent"]["games"] == 1 and by["islands"]["opponent"]["avg_count"] == 2.0
    assert by["hanging"]["me"]["games"] == 0 and by["hanging"]["me"]["score"] is None
    assert r["types"] == [{"type": "caro_kann", "label": "Caro-Kann-Kette", "color": "b", "games": 1, "score": 0.0}]
    # Filter: nur Weiß -> nur die Italienische Partie (keine Merkmale)
    with wh.cursor() as cur:
        w = st.structure_stats(cur, user.user_id, queries.Filters(color="w"))
    assert w["games"] == 1 and all(x["me"]["games"] == 0 for x in w["features"]) and w["types"] == []


def test_development_stats(seeded):
    wh, user = seeded
    compute_all(wh, user)
    with wh.cursor() as cur:
        r = st.development_stats(cur, user.user_id, queries.Filters())
    me, opp = r["me"], r["opponent"]
    assert me["games"] == 3 and me["avg_score"] == 82.0 and me["avg_undeveloped_10"] == 0.67
    assert me["castled_by_15"] == 2 and me["avg_castle_move"] == 7.0 and me["avg_full_dev_move"] == 9.0
    assert me["early_queen_games"] == 0 and me["avg_repeat_moves"] == 0.67
    assert opp["avg_score"] == 87.0 and opp["castled_by_15"] == 3 and opp["avg_castle_move"] == 6.7
    by = {c["class"]: c for c in r["by_class"]}
    assert by["early"] == {"class": "early", "label": st.DEV_LABELS["early"], "games": 1, "score": 1.0}
    assert by["unfinished"]["games"] == 2 and by["unfinished"]["score"] == 0.0 and by["late"]["score"] is None
    cmp = {c["key"]: c for c in r["compare"]}
    assert cmp["castled"]["with"] == {"games": 2, "score": 0.5} and cmp["castled"]["without"] == {
        "games": 1,
        "score": 0.0,
    }
    assert cmp["early_queen"]["with"]["games"] == 0 and cmp["early_queen"]["without"]["games"] == 3


def test_time_stats(seeded):
    wh, user = seeded
    with wh.cursor() as cur:
        r = st.time_stats(cur, user.user_id, queries.Filters())
    assert r["threshold"] == 0.1 and r["games"] == 3 and r["games_with_clock"] == 2
    assert sum(p["moves"] for p in r["phases"].values()) == 22
    assert sum(p["seconds"] for p in r["phases"].values()) == pytest.approx(sum(BLACK_SPENDS) + 60)
    assert sum(p["share"] or 0 for p in r["phases"].values()) == pytest.approx(1.0, abs=1e-3)
    # Buch: Schwarz Halbzüge 1, 3, 5 = 3 Züge à 4 s von 100 s; Weiß Halbzüge 0, 2, 4, 6 = 4 Züge à 6 s von 180 s
    assert r["book"]["games"] == 2 and r["book"]["avg_share_of_base"] == pytest.approx((0.12 + 24 / 180) / 2, abs=1e-4)
    assert r["book"]["avg_seconds_per_move"] == 5.0
    # Zeitnot: Restzeit vor Zug 11 und 12 der Partie 1 unter 10 s; sonst sind Zug 3–10 klassifiziert (ohne Buch)
    p, n = r["pressure"]["pressure"], r["pressure"]["normal"]
    assert (p["moves"], p["inaccuracies"], p["mistakes"], p["blunders"]) == (2, 0, 1, 1)
    assert p["error_rate"] == 1.0 and p["blunder_rate"] == 0.5
    assert (n["moves"], n["inaccuracies"], n["mistakes"], n["blunders"]) == (8, 1, 1, 1)
    assert n["error_rate"] == 0.25
    assert r["time_trouble_games"] == {"with": {"games": 1, "score": 0.0}, "without": {"games": 1, "score": 1.0}}
    assert r["timeouts"] == {"lost": 1, "won": 0, "losses": 2, "lost_share_of_losses": 0.5}


def test_time_stats_filters_and_empty(seeded):
    wh, user = seeded
    with wh.cursor() as cur:
        w = st.time_stats(cur, user.user_id, queries.Filters(color="w"))
        none = st.time_stats(cur, user.user_id, queries.Filters(time_classes=("daily",)))
    assert w["games"] == 1 and w["pressure"]["pressure"]["moves"] == 0 and w["timeouts"]["lost"] == 0
    assert (
        none["games"] == 0
        and none["book"]["avg_share_of_base"] is None
        and none["timeouts"]["lost_share_of_losses"] is None
    )


def test_time_ignores_daily(wh):
    user = users.local_user()
    with wh.transaction() as cur:
        users.mirror_user(cur, user)
        aid = users.link_account(cur, user.user_id, "chesscom", "x")
        cur.execute("INSERT INTO dim_time_control VALUES ('daily|1/86400', 'daily', 86400, 0, true, '1/86400', NULL)")
        cur.execute("INSERT INTO dim_opening VALUES ('o', 'o', 'o', 'o', 'A00', NULL, false)")
        cur.execute(
            "INSERT INTO fact_game (user_id, game_key, account_id, end_time, color, result, termination, tc_id, "
            "opening_id, plies, imported_at) VALUES (?, 'k', ?, now(), 'w', 'loss', 'timeout', 'daily|1/86400', 'o', 30, now())",
            [user.user_id, aid],
        )
    with wh.cursor() as cur:
        r = st.time_stats(cur, user.user_id, queries.Filters())
    assert r["games"] == 0 and r["timeouts"]["lost"] == 0


# ───────── Worker und API


class QuietEngine:
    def analyse(self, fen, depth, multipv):
        board = chess.Board(fen)
        term = eng.terminal_lines(board)
        if term is not None:
            return term
        mv = sorted(m.uci() for m in board.legal_moves)[:multipv]
        return [eng.Line(i + 1, 10 - i, None, (m,), depth, 100) for i, m in enumerate(mv)]

    def close(self):
        pass


@dataclass(frozen=True)
class QuietSpec(eng.EngineSpec):
    def start(self):
        return QuietEngine()


def test_pending_and_version(seeded):
    wh, user = seeded
    with wh.cursor() as cur:
        assert len(st.pending_games(cur, user.user_id, None)) == 3
        assert len(st.pending_games(cur, user.user_id, 1)) == 1  # Umfang „neueste“
        assert st.users_pending(cur) == []  # noch nie gerechnet: normaler Auftrag, kein Neustart nötig
    compute_all(wh, user)
    with wh.cursor() as cur:
        assert st.pending_games(cur, user.user_id, None) == [] and st.users_pending(cur) == []
    with wh.transaction() as cur:
        cur.execute("UPDATE fact_structure_game SET rule_version = 'alt'")
    with wh.cursor() as cur:
        assert len(st.pending_games(cur, user.user_id, None)) == 3  # veraltete Regelversion -> neu rechnen
        assert st.users_pending(cur) == [str(user.user_id)]


def test_worker_runs_structure_pass_last(seeded):
    wh, user = seeded
    assert wh.schema_version >= 8
    q = jobs.get_queue()
    q.enqueue(an.JOB_KIND, str(user.user_id), {"scope": "all"})
    w = an.AnalysisWorker(wh, q, QuietSpec("native", ("fake",), None, "sf0", "Quiet"), processes=1)
    seen = []
    w.on_chunk = lambda r: seen.append((r.pass_no, r.games))
    try:
        w.run()
    finally:
        w.close()
    assert seen[-1] == (5, 3) and {p for p, _ in seen} >= {1, 2, 5} and seen.index((5, 3)) == len(seen) - 1
    with wh.cursor() as cur:
        assert (
            cur.execute(
                "SELECT count(*) FROM fact_structure_game WHERE rule_version = ?", [st.RULE_VERSION]
            ).fetchone()[0]
            == 3
        )
        assert cur.execute("SELECT count(*) FROM fact_development").fetchone()[0] == 6
    assert q.latest(an.JOB_KIND, str(user.user_id)).status == "done"


@pytest.fixture
def client(seeded):
    wh, user = seeded
    compute_all(wh, user)
    return TestClient(create_app())


def test_api_endpoints(client):
    s = client.get("/api/insights/structure").json()
    assert (
        s["games"] == 3
        and {f["feature"] for f in s["features"]} == set(st.FEATURES)
        and s["rule_version"] == st.RULE_VERSION
    )
    assert s["filters"]["color"] is None
    d = client.get("/api/insights/development", params={"color": "b", "time_class": ["bullet", "blitz"]}).json()
    assert d["filters"]["color"] == "b" and d["me"]["games"] == 2 and d["filters"]["time_class"] == ["bullet", "blitz"]
    t = client.get("/api/insights/time", params={"from": "2020-03-01", "to": "2020-03-01"}).json()
    assert t["games"] == 1 and t["timeouts"]["lost"] == 1
    for path in ("structure", "development", "time"):
        assert client.get(f"/api/insights/{path}", params={"from": "2021-01-01", "to": "2020-01-01"}).status_code == 422
        assert client.get(f"/api/insights/{path}", params={"color": "x"}).status_code == 422


def test_api_without_warehouse():
    c = TestClient(create_app())
    assert c.get("/api/insights/structure").json()["games"] == 0
    assert all(f["me"]["games"] == 0 for f in c.get("/api/insights/structure").json()["features"])
    d = c.get("/api/insights/development").json()
    assert d["me"]["games"] == 0 and len(d["by_class"]) == 3 and len(d["compare"]) == 2
    t = c.get("/api/insights/time").json()
    assert t["games_with_clock"] == 0 and set(t["phases"]) == {"opening", "middlegame", "endgame"}
