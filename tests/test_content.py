from dataclasses import replace
from pathlib import Path

import chess
from fastapi.testclient import TestClient
from opening_trainer.app import create_app
from opening_trainer.content import (
    Issue,
    Opening,
    build_tree,
    check_plan_shapes,
    load_all,
    load_opening,
    parse_variation_pgn,
    validate,
)

CONTENT = Path(__file__).resolve().parents[1] / "content"

PGN = """[Event "Test"]

1. e4 d6 { Idee zu d6. [%cal Gd6e5] [%csl Ye5] [%hint Ein Bauernzug.] }
( 1... e5 { Auch gut. } ) ( 1... f6? { Schwächt den König. [%cal Re8f7] } 2. d4 e5 )
2. d4 Nf6 { Greift e4 an. Tipp: Greif e4 an. } *
"""


def test_parse_comments_hints_shapes_alternatives():
    issues: list[Issue] = []
    moves = parse_variation_pgn(PGN, "test", issues)
    assert not issues
    assert [m.san for m in moves] == ["e4", "d6", "d4", "Nf6"]
    d6 = moves[1]
    assert d6.color == "b"
    assert d6.comment == "Idee zu d6."
    assert d6.hint == "Ein Bauernzug."
    assert d6.arrows == [["d6", "e5", "plan"]]
    assert d6.marks == ["e5"]
    assert [(a.san, a.verdict, a.comment) for a in d6.alternatives] == [
        ("e5", "ok", "Auch gut."),
        ("f6", "bad", "Schwächt den König."),
    ]
    assert d6.alternatives[1].arrows == [["e8", "f7", "threat"]]
    assert d6.alternatives[1].line == ["d4", "e5"]
    assert moves[3].hint == "Greif e4 an."
    assert moves[3].comment == "Greift e4 an."


def test_illegal_move_is_reported():
    issues: list[Issue] = []
    parse_variation_pgn("1. e4 e5 2. Ke3 *", "x", issues)
    assert any(i.level == "error" for i in issues)


def test_shipped_content_has_no_errors():
    assert [str(i) for i in validate(CONTENT) if i.level == "error"] == []


def test_tree_merges_shared_prefixes_and_keeps_both_answers():
    o = load_all(CONTENT)["pirc"]
    tree = build_tree(o.variations, "b")
    assert [c["san"] for c in tree["children"]] == ["e4"]  # alle schwarzen Linien beginnen mit 1.e4
    # Nach 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Be3 erlaubt das Repertoire Bg7 und c6
    node = tree
    for san in ["e4", "d6", "d4", "Nf6", "Nc3", "g6", "Be3"]:
        node = next(c for c in node["children"] if c["san"] == san)
    assert {c["san"] for c in node["children"]} >= {"Bg7", "c6"}
    ends = []

    def walk(n):
        ends.extend(n["ends"])
        for c in n["children"]:
            walk(c)

    walk(tree)
    assert len(ends) == sum(v.side == "b" for v in o.variations)


def test_api():
    client = TestClient(create_app(CONTENT, Path("/nonexistent")))
    r = client.get("/api/openings").json()
    assert {o["id"] for o in r["openings"]} >= {"pirc", "danish-gambit"}
    assert client.get("/api/openings/danish-gambit").json()["side"] == "w"
    assert client.get("/api/openings/nope").status_code == 404
    m = client.get("/api/mixed", params={"opening": "danish-gambit"}).json()
    assert m["counts"] == {"w": 12, "b": 0}


def test_plan_shapes_are_checked_against_final_position():
    board = chess.Board()
    board.push_san("e4")
    # richtig: weißer Läufer f1 nach c4, Feld markieren
    assert check_plan_shapes(board, "w", "Lc4 zielt auf f7 [%cal Gf1c4] [%csl Gf7]") == []
    # durch Figuren hindurch ist erlaubt (Idee, kein Zug)
    assert check_plan_shapes(board, "w", "Ld1 nach h5 [%cal Gd1h5]") == []
    # leeres Feld, falsche Seite, unmögliche Richtung
    assert "keine Figur" in check_plan_shapes(board, "w", "x [%cal Gd4d5]")[0]
    assert "gehört nicht Weiß" in check_plan_shapes(board, "w", "x [%cal Gb8c6]")[0]
    assert "kann nicht" in check_plan_shapes(board, "w", "x [%cal Gf1f3]")[0]
    # Rochade als Königspfeil
    assert check_plan_shapes(chess.Board(), "b", "lange Rochade [%cal Re8c8]") == []


def test_shipped_content_has_valid_plan_arrows():
    errors = [i for i in validate(CONTENT) if i.level == "error"]
    assert not errors, "\n".join(map(str, errors))


def test_overview_blocks_and_diagram_checks(tmp_path):
    from opening_trainer.content import load_overview

    md = tmp_path / "overview.md"
    md.write_text(
        "> Merksatz\n\n## Idee\nText.\n\n```brett\nzüge: 1.e4 e5 2.f4\n"
        "pfeile: [%cal Gf4e5,Rd8h4] [%csl Ye5]\ntext: Bild\n```\n\n## Mehr\n- Punkt\n",
        encoding="utf-8",
    )
    issues: list[Issue] = []
    blocks = load_overview(md, "x", "w", issues)
    assert not issues
    assert [b["type"] for b in blocks] == ["text", "board", "text"]
    board = blocks[1]
    assert board["last_move"] == ["f2", "f4"] and board["caption"] == "Bild" and board["orientation"] == "w"
    # grüner Pfeil von einer schwarzen Figur und ein illegaler Zug werden gemeldet
    md.write_text("```brett\nzüge: 1.e4 e5\npfeile: [%cal Ge5e4]\n```\n```brett\nzüge: 1.e5\n```\n", encoding="utf-8")
    issues = []
    load_overview(md, "x", "w", issues)
    assert len(issues) == 2 and all(i.level == "error" for i in issues)


def test_every_opening_has_an_overview():
    for o in load_all(CONTENT).values():
        assert o.guide, f"{o.id} hat keine overview.md"


def _quiz_content(tmp_path, quiz: str) -> Path:
    folder = tmp_path / "content" / "t"
    folder.mkdir(parents=True)
    (folder / "v.pgn").write_text(
        "1. e4 { Idee. [%hint Bauer.] } e5 2. Nf3 { Idee. [%hint Springer.] } Nc6 *", encoding="utf-8"
    )
    (folder / "opening.toml").write_text(
        'name = "T"\nside = "white"\n[[variations]]\nid = "v"\nfile = "v.pgn"\ntitle = "V"\n'
        f'intro = "Intro."\nquiz = "{quiz}"\n[variations.summary]\nwhy = "Weil."\n',
        encoding="utf-8",
    )
    return tmp_path / "content"


def test_quiz_field_is_loaded_and_checked(tmp_path):
    ok = _quiz_content(tmp_path / "a", "Wohin zieht der Lf1? [%cal Gf1c4]")
    assert load_all(ok)["t"].variations[0].quiz == "Wohin zieht der Lf1? [%cal Gf1c4]"
    assert not [i for i in validate(ok) if i.level == "error"]
    # Pfeil von einer schwarzen Figur, kein Pfeil, keine Frage
    assert any(
        "gehört nicht Weiß" in i.message
        for i in validate(_quiz_content(tmp_path / "b", "Frage? [%cal Gc6e5]"))
        if i.level == "error"
    )
    assert any(
        "Lösung" in i.message for i in validate(_quiz_content(tmp_path / "c", "Nur eine Frage?")) if i.level == "error"
    )
    assert any(
        "ohne Frage" in i.message for i in validate(_quiz_content(tmp_path / "d", "[%cal Gf1c4]")) if i.level == "error"
    )


def test_shipped_quizzes_exist_across_openings():
    quizzes = [(o.id, v.id) for o in load_all(CONTENT).values() for v in o.variations if v.quiz]
    assert len(quizzes) >= 12 and len({o for o, _ in quizzes}) >= 8


def test_tree_weights_from_stats():
    data = load_all(CONTENT)
    o = data["alien-gambit"]
    side = o.variations[0].side
    plain = build_tree(o.variations, side)
    assert "weight" not in plain["children"][0]  # ohne stats keine Gewichte
    tree = build_tree(o.variations, side, {o.id: o.stats})
    found = []

    def walk(n):
        if len(n["children"]) >= 2 and all("weight" in c for c in n["children"]):
            found.append(n)
        for c in n["children"]:
            walk(c)

    walk(tree)
    assert found, "mindestens eine gewichtete Verzweigung erwartet"
    for n in found:
        assert abs(sum(c["weight"] for c in n["children"]) - 1) < 0.01


def test_tree_weights_fallback_without_data():
    o = load_all(CONTENT)["pirc"]
    tree = build_tree(o.variations, "b", {"pirc": {}})
    assert "weight" not in str(tree)


def test_mixed_api_has_weights_key_additive():
    client = TestClient(create_app(CONTENT, Path("/nonexistent")))
    r = client.get("/api/mixed").json()
    assert set(r) >= {"trees", "counts", "variations"}


def _opening(tmp_path, meta: str, **pgns: str) -> tuple[Opening, list[Issue]]:
    d = tmp_path / "test"
    d.mkdir()
    toml = [f'name = "Test"\nside = "white"\n{meta}\n']
    for vid, pgn in pgns.items():
        (d / f"{vid}.pgn").write_text(pgn, encoding="utf-8")
        toml.append(f'[[variations]]\nid = "{vid}"\nfile = "{vid}.pgn"\ntitle = "{vid}"\n')
    (d / "opening.toml").write_text("\n".join(toml), encoding="utf-8")
    issues: list[Issue] = []
    return load_opening(d, issues), issues


def _line(o: Opening) -> list[str]:
    return [m["san"] for m in o.overview()["line"]]


def test_tree_line_is_the_common_start(tmp_path):
    o, issues = _opening(tmp_path, "", a="1. d4 d5 2. Bf4 Nf6 *", b="1. d4 Nf6 2. Bf4 g6 *")
    assert not [i for i in issues if i.level == "error"]
    assert _line(o) == ["d4"]
    # eigene Linien aus gespielten Partien verschieben das Opening nicht
    own = replace(o.variations[1], id="eigen", custom=True, moves=parse_variation_pgn("1. e4 c5 *", "x", []))
    o.variations.append(own)
    assert _line(o) == ["d4"]


def test_tree_position_overrides_the_common_start(tmp_path):
    o, issues = _opening(tmp_path, 'position = "1.d4 d5 2.Bf4"', a="1. d4 d5 2. Bf4 Nf6 *", b="1. d4 Nf6 2. Bf4 g6 *")
    assert not [i for i in issues if i.level == "error"]
    assert _line(o) == ["d4", "d5", "Bf4"]
    board = chess.Board()
    for m in o.overview()["line"]:
        assert board.san(chess.Move.from_uci(m["uci"])) == m["san"]
        board.push_uci(m["uci"])
    assert o.overview()["fen"] == board.fen()


def test_tree_position_must_match_a_variation(tmp_path):
    o, issues = _opening(tmp_path, 'position = "1.e4 e5"', a="1. d4 d5 2. Bf4 Nf6 *", b="1. d4 Nf6 2. Bf4 g6 *")
    assert any("position" in i.message for i in issues if i.level == "error")
    assert _line(o) == ["d4"]


def test_opening_without_variations_has_no_place_in_the_tree(tmp_path):
    o, _ = _opening(tmp_path, "")
    assert _line(o) == [] and o.overview()["fen"] == ""


def test_every_opening_has_its_own_place_in_the_tree():
    # Der Baum zeigt je Stellung ein Opening: Ein zweites an derselben Stelle wäre dort nicht zu finden.
    # Nach 1.e4 oder 1.d4 allein darf keins stehen, sonst verdeckt es den Weg zu allen anderen.
    places: dict[tuple[str, ...], str] = {}
    for o in load_all(CONTENT).values():
        place = tuple(m.san for m in o.root_moves())
        assert place and place not in (("e4",), ("d4",)), f"{o.id}: position fehlt"
        assert place not in places, f"{o.id} und {places[place]} stehen beide nach {' '.join(place)}"
        places[place] = o.id
