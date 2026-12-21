from pathlib import Path

from fastapi.testclient import TestClient

from opening_trainer import about
from opening_trainer.accounts import api as accounts_api
from opening_trainer.app import CONTENT_DIR, create_app


def get(monkeypatch, commit):
    about.commit.cache_clear()
    if commit is None:
        monkeypatch.delenv(about.COMMIT_ENV, raising=False)
        monkeypatch.setattr(about, "_git_head", lambda: None)
    else:
        monkeypatch.setenv(about.COMMIT_ENV, commit)
    r = TestClient(create_app(CONTENT_DIR, Path("nonexistent"))).get("/api/about")
    about.commit.cache_clear()
    return r


def test_about_commit_from_env(monkeypatch):
    sha = "ab" * 20
    d = get(monkeypatch, sha).json()
    assert d["commit"] == sha
    assert d["source_url"] == f"{about.REPO_URL}/tree/{sha}"
    assert d["repo_url"] == about.REPO_URL
    assert d["version"]


def test_about_without_commit(monkeypatch):
    d = get(monkeypatch, None).json()
    assert d["commit"] is None
    assert d["source_url"] == about.REPO_URL


def test_about_rejects_non_hash(monkeypatch):
    assert get(monkeypatch, "<script>").json()["commit"] is None


def test_about_is_public():
    assert accounts_api.is_public("/api/about")
