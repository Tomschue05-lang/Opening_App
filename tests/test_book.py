from pathlib import Path

import chess
import pytest
from fastapi.testclient import TestClient

from opening_trainer.app import CONTENT_DIR, create_app
from opening_trainer.book import Book, epd_of
from opening_trainer.content import load_all


@pytest.fixture(scope="module")
def book():
    return Book(CONTENT_DIR)


@pytest.fixture(scope="module")
def client():
    return TestClient(create_app(CONTENT_DIR, Path("nonexistent")))


def line(client, moves):
    r = client.post("/api/book/line", json={"moves": moves})
    assert r.status_code == 200, r.text
    return r.json()


def test_open_game_is_book_with_name(client):
    r = line(client, ["e4", "e5", "Nf3"])
    assert r["theory_end"] is None
    assert all(p["in_book"] for p in r["plies"])
    assert r["plies"][2]["name"]


def test_name_carries_while_in_book(client):
    r = line(client, ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6"])
    assert r["plies"][-1]["name"].startswith("Ruy Lopez")


def test_nonsense_leaves_book_early(client):
    r = line(client, ["h4", "h5", "a4", "a5", "Rh3"])
    assert r["theory_end"] is not None and r["theory_end"] <= 4
    assert r["plies"][r["theory_end"]]["in_book"] is False
    assert r["plies"][r["theory_end"]]["name"] == ""


def test_every_repertoire_position_is_book(book):
    count = 0
    with book.frozen():  # Dateien nur einmal prüfen statt bei jeder Abfrage (K9)
        for o in load_all(CONTENT_DIR, []).values():
            for v in o.variations:
                for m in v.moves:
                    hit = book.lookup(epd_of(chess.Board(m.fen_before)))
                    assert hit is not None and hit["in_repertoire"], f"{o.id}/{v.id} Zug {m.ply}"
                    count += 1
    assert count > 100


def test_repertoire_line_has_no_theory_end(client):
    o = next(iter(load_all(CONTENT_DIR, []).values()))
    v = o.variations[0]
    r = line(client, [m.san for m in v.moves])
    assert r["theory_end"] is None
    assert all(p["in_repertoire"] for p in r["plies"])


def test_transposition(client):
    a = line(client, ["c4", "Nf6", "Nf3"])
    b = line(client, ["Nf3", "Nf6", "c4"])
    assert a["theory_end"] is None and b["theory_end"] is None
    assert a["plies"][-1]["in_book"] and b["plies"][-1]["in_book"]
    assert a["plies"][-1]["name"] == b["plies"][-1]["name"]


def test_illegal_move_is_400(client):
    r = client.post("/api/book/line", json={"moves": ["e4", "e4"]})
    assert r.status_code == 400


def test_lookup_unknown_is_none(book):
    b = chess.Board()
    for san in ["h4", "h5", "a4", "a5", "Rh3"]:
        b.push_san(san)
    assert book.lookup(epd_of(b)) is None
