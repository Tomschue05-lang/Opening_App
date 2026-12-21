"""Eigene Linien aus „Meine Partien“ (I6): erzeugen, speichern, laden, validieren, löschen."""

import shutil
from pathlib import Path

import chess
import pytest
from fastapi.testclient import TestClient
from opening_trainer import custom_lines
from opening_trainer.app import CONTENT_DIR, create_app
from opening_trainer.content import load_all, validate


class Fake:
    """Quelle mit festem Verhalten: erster legaler Zug in UCI-Sortierung."""

    def __init__(self, name="fake", answer=True):
        self.name = name
        self.answer = answer
        self.calls = 0
        self.closed = False

    def __call__(self, board):
        self.calls += 1
        if not self.answer:
            return None
        return sorted(board.legal_moves, key=lambda m: m.uci())[0]

    def close(self):
        self.closed = True


def gap():
    """Pirc-Linie bis zu einem Gegnerzug, der vom Repertoire abweicht: (opening, variation, SAN-Liste)."""
    o = load_all(CONTENT_DIR, [])["pirc"]
    v = next(v for v in o.variations if v.side == "b" and len(v.moves) > 6)
    j = next(m.ply for m in v.moves if m.ply >= 2 and m.color == "w")
    board = chess.Board(v.moves[j].fen_before)
    alt = next(m for m in sorted(board.legal_moves, key=lambda m: m.uci()) if m.uci() != v.moves[j].uci)
    return o, v, [m.san for m in v.moves[:j]] + [board.san(alt)]


@pytest.fixture
def env(tmp_path):
    content = tmp_path / "content"
    shutil.copytree(CONTENT_DIR, content)
    custom = tmp_path / "eigene"
    src = {"list": [Fake("fake")]}
    app = create_app(content, Path("nonexistent"), custom_dir=custom, line_sources=lambda data: src["list"])
    return content, custom, app, TestClient(app), src


def test_create_saves_pgn_and_meta(tmp_path):
    o, v, moves = gap()
    res = custom_lines.create_line(tmp_path, o, moves, [Fake("stockfish")], v.id, count=3)
    assert res["created"] and res["source"] == "stockfish"
    pgn = tmp_path / "pirc" / f"{res['id']}.pgn"
    meta = tmp_path / "pirc" / f"{res['id']}.json"
    assert pgn.exists() and meta.exists()
    text = pgn.read_text(encoding="utf-8")
    assert "[%cal G" in text and text.count("[%cal") == 1
    issues = []
    loaded = load_all(CONTENT_DIR, issues, tmp_path)["pirc"]
    line = next(x for x in loaded.variations if x.custom)
    assert line.group == custom_lines.GROUP_ID and line.side == "b"
    assert line.start == len(moves) - 1
    assert len(line.moves) == len(moves) + custom_lines.ANSWER_PLIES
    assert line.moves[-1].color == "b"  # endet mit eigenem Zug
    assert line.moves[len(moves)].arrows  # Pfeil auf der Antwort
    assert "3×" in line.intro and line.title.startswith("Gegen ")
    assert any(g.id == custom_lines.GROUP_ID and g.name == "Aus deinen Partien" for g in loaded.groups)


def test_same_gap_is_not_duplicated(tmp_path):
    o, v, moves = gap()
    a = custom_lines.create_line(tmp_path, o, moves, [Fake()], v.id)
    b = custom_lines.create_line(tmp_path, o, moves, [Fake()], v.id)
    assert a["id"] == b["id"] and not b["created"]
    assert len(list((tmp_path / "pirc").glob("*.pgn"))) == 1


def test_source_order_falls_through(tmp_path):
    o, v, moves = gap()
    none1, none2, eng = Fake("repertoire", False), Fake("lichess", False), Fake("stockfish")
    res = custom_lines.create_line(tmp_path, o, moves, [none1, none2, eng], v.id)
    assert res["source"] == "stockfish" and none1.calls and none2.calls


def test_repertoire_source_wins_when_position_is_known():
    data = load_all(CONTENT_DIR, [])
    v = data["pirc"].variations[0]
    rep = custom_lines.RepertoireSource(data)
    rep.prefer = "pirc"
    board = chess.Board(v.moves[1].fen_before)
    assert rep(board).uci() == v.moves[1].uci  # Pirc: 1...d6, nicht 1...e5 aus anderen Openings


def test_explorer_source_picks_most_played_and_turns_off_on_error(monkeypatch):
    monkeypatch.delenv("OPENING_TRAINER_OFFLINE", raising=False)
    ex = custom_lines.ExplorerSource(
        fetch=lambda fen: {
            "moves": [
                {"uci": "e2e4", "white": 5, "draws": 1, "black": 2},
                {"uci": "d2d4", "white": 20, "draws": 10, "black": 5},
            ]
        }
    )
    assert ex(chess.Board()).uci() == "d2d4"

    def boom(fen):
        raise OSError("kein Netz")

    off = custom_lines.ExplorerSource(fetch=boom)
    assert off(chess.Board()) is None and off.off
    few = custom_lines.ExplorerSource(fetch=lambda fen: {"moves": [{"uci": "e2e4", "white": 1}]})
    assert few(chess.Board()) is None  # zu wenige Partien


def test_no_answer_and_wrong_side(tmp_path):
    o, v, moves = gap()
    with pytest.raises(custom_lines.NoAnswer):
        custom_lines.create_line(tmp_path, o, moves, [Fake(answer=False)], v.id)
    with pytest.raises(custom_lines.LineError):
        custom_lines.create_line(tmp_path, o, moves[:-1], [Fake()], v.id)  # endet mit eigenem Zug
    with pytest.raises(custom_lines.LineError):
        custom_lines.create_line(tmp_path, o, moves[:-1] + ["Ke8"], [Fake()], v.id)  # illegal


def test_path_safety(tmp_path):
    for oid, lid in (
        ("..", "p-0123456789"),
        ("pirc", "../x"),
        ("pirc", "p-0123456789/../../a"),
        ("a/b", "p-0123456789"),
    ):
        with pytest.raises(custom_lines.LineError):
            custom_lines.line_path(tmp_path, oid, lid)
    assert custom_lines.line_path(tmp_path, "pirc", "p-0123456789").name == "p-0123456789.pgn"


def test_api_create_load_mixed_delete(env):
    content, custom, app, c, src = env
    _, v, moves = gap()
    r = c.post("/api/custom-lines", json={"opening": "pirc", "variation": v.id, "moves": moves, "count": 2})
    assert r.status_code == 200, r.text
    lid = r.json()["id"]
    assert src["list"][0].closed
    o = c.get("/api/openings/pirc").json()
    line = next(x for x in o["variations"] if x["id"] == lid)
    assert line["custom"] is True and line["group"] == custom_lines.GROUP_ID
    assert any(g["id"] == custom_lines.GROUP_ID for g in o["groups"])
    mixed = c.get(f"/api/mixed?variations=pirc/{lid}").json()
    assert mixed["counts"]["b"] == 1
    # Neustart: neue App liest die Linie wieder
    app2 = create_app(content, Path("nonexistent"), custom_dir=custom, line_sources=lambda d: [Fake()])
    assert any(x["id"] == lid for x in TestClient(app2).get("/api/openings/pirc").json()["variations"])
    # Löschen
    assert c.delete(f"/api/custom-lines/pirc/{lid}").status_code == 200
    assert c.delete(f"/api/custom-lines/pirc/{lid}").status_code == 404
    assert c.delete("/api/custom-lines/pirc/..%2F..%2Fx").status_code in (400, 404)
    o = c.get("/api/openings/pirc").json()
    assert not any(x.get("custom") for x in o["variations"])
    assert not any(g["id"] == custom_lines.GROUP_ID for g in o["groups"])


def test_api_errors(env):
    _, _, _, c, src = env
    _, v, moves = gap()
    assert c.post("/api/custom-lines", json={"opening": "gibtsnicht", "moves": moves}).status_code == 404
    assert c.post("/api/custom-lines", json={"opening": "pirc", "moves": moves[:-1]}).status_code == 400
    src["list"] = [Fake(answer=False)]
    assert c.post("/api/custom-lines", json={"opening": "pirc", "moves": moves}).status_code == 503


def test_cache_sees_new_and_deleted_lines(env):
    _, custom, app, c, _ = env
    c.get("/api/openings/pirc")
    loads = app.state.content_cache.loads
    _, v, moves = gap()
    lid = c.post("/api/custom-lines", json={"opening": "pirc", "moves": moves}).json()["id"]
    assert any(x["id"] == lid for x in c.get("/api/openings/pirc").json()["variations"])
    assert app.state.content_cache.loads == loads + 1


def test_new_line_counts_as_repertoire_in_book(env):
    _, _, app, c, _ = env
    _, v, moves = gap()
    before = c.post("/api/book/line", json={"moves": moves}).json()["plies"][-1]["in_repertoire"]
    assert before is False
    c.post("/api/custom-lines", json={"opening": "pirc", "moves": moves})
    after = c.post("/api/book/line", json={"moves": moves}).json()["plies"][-1]["in_repertoire"]
    assert after is True


def test_validate_checks_custom_lines_as_warnings(tmp_path):
    o, v, moves = gap()
    res = custom_lines.create_line(tmp_path, o, moves, [Fake()], v.id)
    issues = validate(CONTENT_DIR, tmp_path)
    assert not [i for i in issues if i.level == "error"]
    assert not [i for i in issues if str(tmp_path) in i.where]
    # Kaputter Pfeil: Warnung mit Pfad, kein Fehler
    pgn = tmp_path / "pirc" / f"{res['id']}.pgn"
    text = pgn.read_text(encoding="utf-8")
    import re

    pgn.write_text(re.sub(r"\[%cal G\w{4}\]", "[%cal Ga1h8]", text), encoding="utf-8")
    issues = validate(CONTENT_DIR, tmp_path)
    mine = [i for i in issues if str(pgn) in i.where]
    assert mine and all(i.level == "warning" for i in mine)
    assert not [i for i in issues if i.level == "error"]
    # Illegaler Zug: Linie wird nicht geladen, nur gewarnt
    pgn.write_text("1. e4 e5 2. Ke3 Ke6 *\n", encoding="utf-8")
    issues = []
    loaded = load_all(CONTENT_DIR, issues, tmp_path)["pirc"]
    assert not any(x.custom for x in loaded.variations)
    assert any(str(pgn) in i.where and i.level == "warning" for i in issues)


def test_san_de_and_label():
    assert custom_lines.san_de("Nf3") == "Sf3"
    assert custom_lines.san_de("O-O-O") == "0-0-0"
    assert custom_lines.san_de("e8=Q+") == "e8=D+"
    assert custom_lines.move_label(0, "e4") == "1.e4"
    assert custom_lines.move_label(7, "Nc6") == "4...Sc6"


def test_continue_line_is_four_to_six_plies_and_ends_on_own_move():
    def always_first(b):
        return next(iter(b.legal_moves))

    for asked in (1, 3, 5, 8, 20):
        out, _ = custom_lines.continue_line(chess.Board(), [always_first], plies=asked)
        assert len(out) == 5  # 4–6 Halbzüge, endet mit eigenem Zug
    out, _ = custom_lines.continue_line(chess.Board(), [always_first])
    assert len(out) == 5
