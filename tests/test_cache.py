import shutil
from pathlib import Path

from fastapi.testclient import TestClient
from opening_trainer import content
from opening_trainer.app import CONTENT_DIR, create_app
from opening_trainer.cache import content_signature


def make(tmp_path):
    dst = tmp_path / "content"
    shutil.copytree(CONTENT_DIR, dst)
    app = create_app(dst, Path("nonexistent"))
    return dst, app, TestClient(app)


def test_repeated_calls_use_cache(tmp_path):
    _, app, c = make(tmp_path)
    for url in ("/api/openings", "/api/openings/pirc", "/api/mixed", "/api/mixed"):
        assert c.get(url).status_code == 200
    assert app.state.content_cache.loads == 1


def test_changed_pgn_is_visible(tmp_path):
    dst, app, c = make(tmp_path)
    before = c.get("/api/openings/pirc").content
    pgn = next((dst / "pirc").glob("*.pgn"))
    pgn.write_text(pgn.read_text(encoding="utf-8") + "\n", encoding="utf-8")
    pgn.write_text(pgn.read_text(encoding="utf-8") + " ", encoding="utf-8")
    c.get("/api/openings/pirc")
    assert app.state.content_cache.loads == 2
    assert c.get("/api/openings/pirc").content == before  # Inhalt gleich, aber frisch geladen


def test_removed_opening_disappears(tmp_path):
    dst, app, c = make(tmp_path)
    n = len(c.get("/api/openings").json()["openings"])
    shutil.rmtree(dst / "pirc")
    assert len(c.get("/api/openings").json()["openings"]) == n - 1
    assert c.get("/api/openings/pirc").status_code == 404


def test_gzip_for_large_responses(tmp_path):
    _, _, c = make(tmp_path)
    r = c.get("/api/mixed", headers={"accept-encoding": "gzip"})
    assert r.headers["content-encoding"] == "gzip"
    assert r.json()["trees"]


def test_signature_sees_nested_files_and_ignores_missing_folders(tmp_path):
    (tmp_path / "a" / "b").mkdir(parents=True)
    (tmp_path / "a" / "b" / "x.pgn").write_text("1", encoding="utf-8")
    first = content_signature(tmp_path, None, tmp_path / "fehlt")
    assert [(Path(p).name, size) for p, _, size in first] == [("x.pgn", 1)]
    (tmp_path / "a" / "neu.toml").write_text("", encoding="utf-8")
    assert content_signature(tmp_path) != first


def test_only_the_changed_opening_is_parsed_again(tmp_path, monkeypatch):
    dst = tmp_path / "content"
    for oid in ("pirc", "owen"):
        shutil.copytree(CONTENT_DIR / oid, dst / oid)
    parsed = []
    monkeypatch.setattr(content, "_load_cached", content._load_cached.app_cache)
    monkeypatch.setattr(content, "_loaded", {})
    original = content.load_opening
    monkeypatch.setattr(content, "load_opening", lambda f, i: parsed.append(f.name) or original(f, i))
    first = content.load_all(dst)
    first["pirc"].variations.clear()  # Änderungen am Ergebnis dürfen den Cache nicht treffen
    assert sorted(parsed) == ["owen", "pirc"]
    assert content.load_all(dst)["pirc"].variations

    toml = dst / "pirc" / "opening.toml"
    toml.write_text(toml.read_text(encoding="utf-8") + "\n# neu\n", encoding="utf-8")
    content.load_all(dst)
    assert sorted(parsed) == ["owen", "pirc", "pirc"]

    content._loaded.clear()  # wie nach einem Neustart: alles kommt von der Platte
    assert content.load_all(dst)["pirc"].variations
    assert len(parsed) == 3
    for f in (tmp_path / "daten" / "inhalte-cache").iterdir():
        f.write_bytes(b"kaputt")
    content._loaded.clear()
    assert content.load_all(dst)["owen"].variations
    assert len(parsed) == 5
