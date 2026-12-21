"""I18: Zuordnungs-Cache für „Meine Partien“ (Platte + Speicher, Invalidierung, ETag/304)."""

import json
import os
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from opening_trainer import chesscom, chesscom_cache
from opening_trainer.app import CONTENT_DIR, create_app
from opening_trainer.book import Book

NAME = "CacheSpieler"
MONTH = "2020-03"
T = 1583000000


def raw_game(uuid, moves, tc="blitz", t=T):
    pgn = f'[Event "Live Chess"]\n[Result "1-0"]\n\n{moves} 1-0\n'
    return {
        "url": f"https://www.chess.com/game/live/{uuid}",
        "uuid": uuid,
        "pgn": pgn,
        "time_class": tc,
        "time_control": "180",
        "rules": "chess",
        "end_time": t,
        "white": {"username": NAME, "rating": 1500, "result": "win"},
        "black": {"username": "gegner", "rating": 1480, "result": "resigned"},
    }


DANISH = "1. e4 e5 2. d4 exd4 3. c3 dxc3 4. Bc4 cxb2 5. Bxb2 d5"


def write_month(month, games, fetched="2020-04-01T00:00:00+00:00"):
    path = chesscom.cache_dir(NAME) / f"{month}.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps({"month": month, "fetched_at": fetched, "complete": True, "games": games}), encoding="utf-8"
    )
    return path


@pytest.fixture
def env(tmp_path, monkeypatch):
    monkeypatch.setenv(chesscom.CACHE_ENV, str(tmp_path / "cache"))
    custom = tmp_path / "eigene"
    custom.mkdir()
    write_month(MONTH, [raw_game("a", DANISH), raw_game("b", "1. d4 d5", tc="rapid")])
    return custom


def new_cache(custom):
    return chesscom_cache.ClassifiedCache(Book(CONTENT_DIR, custom_dir=custom), CONTENT_DIR, custom, workers=1)


def test_hit_from_memory_and_disk(env):
    c = new_cache(env)
    games, missing, key = c.games(NAME, [MONTH, "2020-02"], {"blitz", "rapid"})
    assert [g["id"] for g in games] and missing == ["2020-02"] and c.computed == 1
    g = next(g for g in games if g["id"] == "a")
    assert g["opening"]["in_repertoire"] and g["moves"][0] == "e4"
    assert chesscom_cache.classified_path(NAME, MONTH).exists()
    # Speicher-Treffer
    assert c.games(NAME, [MONTH], {"blitz"})[0][0]["id"] == "a" and c.computed == 1
    # Neuer Prozess (neuer Cache): Treffer von der Platte, gleicher Schlüssel, gleiche Daten
    c2 = new_cache(env)
    games2, _, key2 = c2.games(NAME, [MONTH, "2020-02"], {"blitz", "rapid"})
    assert c2.computed == 0 and key2 == key and games2 == games


def test_time_class_filter_and_order(env):
    write_month(MONTH, [raw_game("x", "1. e4 e5", t=T), raw_game("y", "1. e4 c5", t=T + 10, tc="bullet")])
    games, _, _ = new_cache(env).games(NAME, [MONTH], {"blitz", "bullet"})
    assert [g["id"] for g in games] == ["y", "x"]
    assert [g["id"] for g in new_cache(env).games(NAME, [MONTH], {"blitz"})[0]] == ["x"]


def test_changed_month_file_recomputes(env):
    c = new_cache(env)
    _, _, k1 = c.games(NAME, [MONTH], {"blitz"})
    write_month(MONTH, [raw_game("a", DANISH), raw_game("c", "1. e4 c5")])
    games, _, k2 = c.games(NAME, [MONTH], {"blitz"})
    assert k2 != k1 and {g["id"] for g in games} == {"a", "c"} and c.parsed == 2


def test_rewritten_month_with_same_games_is_a_hit(env):
    """sync schreibt den laufenden Monat neu (anderes fetched_at): gleiche Partien, keine Neuberechnung."""
    c = new_cache(env)
    _, _, k1 = c.games(NAME, [MONTH], {"blitz"})
    path = write_month(MONTH, [raw_game("a", DANISH), raw_game("b", "1. d4 d5", tc="rapid")], fetched="2020-05-01")
    os.utime(path, ns=(1, 1))
    _, _, k2 = c.games(NAME, [MONTH], {"blitz"})
    assert k2 == k1 and c.computed == 1


def test_changed_content_reclassifies_without_parsing(env):
    c = new_cache(env)
    _, _, k1 = c.games(NAME, [MONTH], {"blitz"})
    (env / "notiz.txt").write_text("geändert", encoding="utf-8")
    _, _, k2 = c.games(NAME, [MONTH], {"blitz"})
    assert k2 != k1 and c.computed == 2 and c.parsed == 1  # nur neu zugeordnet, nicht neu gelesen


def test_changed_code_hash_recomputes(env, monkeypatch):
    c = new_cache(env)
    _, _, k1 = c.games(NAME, [MONTH], {"blitz"})
    monkeypatch.setattr(chesscom_cache, "code_hash", lambda: "anderer-code")
    _, _, k2 = new_cache(env).games(NAME, [MONTH], {"blitz"})
    assert k2 != k1
    c3 = new_cache(env)
    c3.games(NAME, [MONTH], {"blitz"})
    assert c3.computed == 0  # neuer Stand liegt jetzt auf der Platte


def test_code_hash_covers_sources():
    h = chesscom_cache.code_hash()
    assert len(h) == 40 and h == chesscom_cache.code_hash()
    assert "chesscom.py" in chesscom_cache.CODE_FILES and "book.py" in chesscom_cache.CODE_FILES


def test_same_result_as_direct_classification(env):
    book = Book(CONTENT_DIR, custom_dir=env)
    rep = chesscom.load_repertoire(CONTENT_DIR, env)
    games, _, _ = new_cache(env).games(NAME, [MONTH], {"blitz", "rapid"})
    for g in games:
        parsed = {k: v for k, v in g.items() if k not in ("opening", "theory_end", "left_repertoire_at")}
        assert {**parsed, **chesscom.classify(parsed, book, rep)} == g


def test_known_users(env):
    assert chesscom_cache.known_users() == [NAME.lower()]


def test_etag_and_304(env):
    client = TestClient(create_app(CONTENT_DIR, Path("nonexistent"), custom_dir=env))
    url = f"/api/chesscom/{NAME}/games"
    r = client.get(url, params={"months": 0, "time_classes": "bullet,blitz,rapid,daily"})
    assert r.status_code == 200 and r.json()["count"] == 2
    etag = r.headers["etag"]
    r2 = client.get(
        url, params={"months": 0, "time_classes": "bullet,blitz,rapid,daily"}, headers={"If-None-Match": etag}
    )
    assert r2.status_code == 304 and r2.content == b"" and r2.headers["etag"] == etag
    # Andere Filter: anderer ETag
    r3 = client.get(url, params={"months": 0, "time_classes": "blitz"}, headers={"If-None-Match": etag})
    assert r3.status_code == 200 and r3.json()["count"] == 1
    # Neue Partie im Monat: anderer ETag
    write_month(MONTH, [raw_game("a", DANISH), raw_game("b", "1. d4 d5", tc="rapid"), raw_game("c", "1. e4 c5")])
    r4 = client.get(
        url, params={"months": 0, "time_classes": "bullet,blitz,rapid,daily"}, headers={"If-None-Match": etag}
    )
    assert r4.status_code == 200 and r4.json()["count"] == 3 and r4.headers["etag"] != etag
    # summary ebenso
    s = client.get(f"/api/chesscom/{NAME}/summary", params={"months": 0})
    assert s.status_code == 200
    assert (
        client.get(
            f"/api/chesscom/{NAME}/summary", params={"months": 0}, headers={"If-None-Match": s.headers["etag"]}
        ).status_code
        == 304
    )


def test_gzip_bytes(env):
    client = TestClient(create_app(CONTENT_DIR, Path("nonexistent"), custom_dir=env))
    r = client.get(f"/api/chesscom/{NAME}/games", params={"months": 0}, headers={"Accept-Encoding": "gzip"})
    assert r.headers.get("content-encoding") == "gzip" and r.json()["count"] == 2


def test_analysis_etag_changes_after_save(env):
    client = TestClient(create_app(CONTENT_DIR, Path("nonexistent"), custom_dir=env))
    url = f"/api/chesscom/{NAME}/analysis"
    r = client.get(url)
    etag = r.headers["etag"]
    assert r.json()["count"] == 0
    assert client.get(url, headers={"If-None-Match": etag}).status_code == 304
    body = {
        "version": r.json()["version"],
        "results": [{"id": "a", "accuracy": 90, "perMove": [{"ply": 0, "san": "e4", "acc": 90}]}],
    }
    assert client.post(url, json=body).status_code == 200
    r2 = client.get(url, headers={"If-None-Match": etag})
    assert r2.status_code == 200 and r2.json()["count"] == 1 and r2.headers["etag"] != etag


def test_raw_memo_is_bounded(tmp_path):
    chesscom_cache._raw_memo.clear()
    f = tmp_path / "raw.json"
    for i in range(chesscom_cache._RAW_MEMO_MAX + 10):
        f.write_text(json.dumps({"games": [{"n": i}]}), encoding="utf-8")
        os.utime(f, ns=(i + 1, i + 1))
        chesscom_cache.raw_fingerprint(f, f.stat())
    assert len(chesscom_cache._raw_memo) == chesscom_cache._RAW_MEMO_MAX
    chesscom_cache._raw_memo.clear()
