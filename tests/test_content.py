from pathlib import Path

from fastapi.testclient import TestClient

from opening_trainer.app import create_app
from opening_trainer.content import Issue, build_tree, load_all, parse_variation_pgn, validate

CONTENT = Path(__file__).resolve().parents[1] / "content"

PGN = """[Event "Test"]

1. e4 d6 { Idee zu d6. [%cal Gd6e5] [%csl Ye5] [%hint Ein Bauernzug.] }
( 1... e5 { Auch gut. } ) ( 1... f6? { Schwächt den König. } )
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
    assert m["counts"] == {"w": 2, "b": 0}
