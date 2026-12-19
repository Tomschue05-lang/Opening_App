import shutil
from pathlib import Path

from fastapi.testclient import TestClient

from opening_trainer.app import CONTENT_DIR, create_app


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
