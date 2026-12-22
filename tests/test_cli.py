"""Tests für cli.py: validate gegen die echten Inhalte, chesscom-analyze mit Fakes (kein Server, kein Netz)."""

import sys

import pytest
from opening_trainer import accuracy, chesscom, cli


def run(monkeypatch, *argv):
    monkeypatch.setattr(sys, "argv", ["trainer", *argv])
    with pytest.raises(SystemExit) as e:
        cli.main()
    return e.value.code


def test_validate_echte_inhalte(monkeypatch, capsys):
    assert run(monkeypatch, "validate") == 0
    out = capsys.readouterr().out
    assert "0 Fehler" in out and "Variationen" in out


def test_validate_fehler_gibt_1(monkeypatch, capsys, tmp_path):
    (tmp_path / "x").mkdir()
    toml = 'name = "X"\nside = "white"\n[[variations]]\nid = "a"\nfile = "fehlt.pgn"\n'
    (tmp_path / "x" / "opening.toml").write_text(toml, encoding="utf-8")
    monkeypatch.setattr(cli, "CONTENT_DIR", tmp_path)
    assert run(monkeypatch, "validate") == 1
    assert "fehlt" in capsys.readouterr().out


def test_dispatch_stats_book_serve(monkeypatch):
    from opening_trainer import book, stats

    got = {}
    monkeypatch.setattr(stats, "write_all", lambda d, only: got.update(only=only))
    assert run(monkeypatch, "stats", "pirc") == 0
    assert got["only"] == ["pirc"]
    assert run(monkeypatch, "stats") == 0
    assert got["only"] is None

    class FakeBook:
        def __init__(self, *a, **k):
            pass

        def stats(self):
            return "buchstats"

    monkeypatch.setattr(book, "Book", FakeBook)
    monkeypatch.setattr(book, "update_data", lambda: ["a.tsv", "b.tsv"])
    assert cli.cmd_book(type("A", (), {"update": True})()) == 0
    assert cli.cmd_book(type("A", (), {"update": False})()) == 0

    monkeypatch.setattr(cli, "cmd_serve", lambda a: got.update(serve=(a.host, a.port, a.api_only)) or 0)
    assert run(monkeypatch, "--port", "9000", "--api-only") == 0
    assert got["serve"] == ("127.0.0.1", 9000, True)
    assert run(monkeypatch, "serve", "--host", "192.168.0.5") == 0
    assert got["serve"][0] == "192.168.0.5"


def test_ensure_frontend(monkeypatch, tmp_path, capsys):
    monkeypatch.setattr(cli, "FRONTEND_DIST", tmp_path)
    monkeypatch.setattr(cli.shutil, "which", lambda n: None)
    assert cli.ensure_frontend() is False
    assert "npm wurde nicht gefunden" in capsys.readouterr().err

    monkeypatch.setattr(cli.shutil, "which", lambda n: "/usr/bin/npm")
    calls = []
    monkeypatch.setattr(cli, "needs_npm_ci", lambda fe: True)
    monkeypatch.setattr(cli.subprocess, "run", lambda cmd, **k: calls.append(cmd))
    assert cli.ensure_frontend() is True
    assert [c[1] for c in calls] == ["ci", "run"]

    (tmp_path / "index.html").write_text("x")
    calls.clear()
    assert cli.ensure_frontend() is True and not calls


def test_cmd_serve(monkeypatch, capsys):
    import uvicorn

    started = {}
    monkeypatch.setattr(uvicorn, "run", lambda *a, **k: started.update(k))
    monkeypatch.setattr(cli, "ensure_frontend", lambda: True)
    timers = []

    class T:
        def __init__(self, *a):
            timers.append(a)

        def start(self):
            timers.append("start")

    monkeypatch.setattr(cli.threading, "Timer", T)
    ns = type("A", (), dict(host="127.0.0.1", port=8123, no_browser=False, reload=True, api_only=False))()
    assert cli.cmd_serve(ns) == 0
    assert started["port"] == 8123 and started["reload"] is True and started["reload_dirs"]
    assert "start" in timers
    ns.no_browser, ns.reload = True, False
    timers.clear()
    assert cli.cmd_serve(ns) == 0 and not timers
    assert started["reload_dirs"] is None
    monkeypatch.setattr(cli, "ensure_frontend", lambda: False)
    assert cli.cmd_serve(ns) == 1


def test_analyze_ungueltiger_nutzer_und_klasse(monkeypatch, capsys):
    assert run(monkeypatch, "chesscom-analyze", "../böse") == 2
    assert run(monkeypatch, "chesscom-analyze", "hans", "--time-classes", "blitz,quatsch") == 2
    assert "quatsch" in capsys.readouterr().err


def test_analyze_sync_fehler(monkeypatch, capsys):
    def boom(user):
        raise chesscom.ChesscomError("kaputt")

    monkeypatch.setattr(chesscom, "fetch_archives", boom)
    assert run(monkeypatch, "chesscom-analyze", "hans") == 1
    assert "kaputt" in capsys.readouterr().err

    monkeypatch.setattr(chesscom, "fetch_archives", lambda u: ["2020-01", "2020-02"])

    def month_boom(u, m):
        raise chesscom.ChesscomError("monat")

    monkeypatch.setattr(chesscom, "fetch_month", month_boom)
    assert run(monkeypatch, "chesscom-analyze", "hans") == 1
    assert "Monat 2020-01" in capsys.readouterr().err


def _patch_games(monkeypatch, games, missing=()):
    monkeypatch.setattr(chesscom, "fetch_archives", lambda u: ["2020-01", "2020-02"])
    monkeypatch.setattr(chesscom, "fetch_month", lambda u, m: ([{}, {}], m == "2020-02"))
    monkeypatch.setattr(chesscom, "cached_months", lambda u: ["2020-01", "2020-02"])
    monkeypatch.setattr(chesscom, "month_window", lambda n: ["2020-02"])
    monkeypatch.setattr(chesscom, "classified_games", lambda *a, **k: (games, list(missing)))


def test_analyze_nichts_offen(monkeypatch, capsys):
    _patch_games(monkeypatch, [{"id": "a"}])
    monkeypatch.setattr(accuracy, "read_analysis", lambda u: {"a": {}})
    assert run(monkeypatch, "chesscom-analyze", "hans", "--months", "1") == 0
    out = capsys.readouterr().out
    assert "1 Partien, davon 1 schon analysiert, 0 offen" in out
    assert "Monat 1 von 1" in out


def test_analyze_no_sync_hinweis_und_engine_fehler(monkeypatch, capsys):
    _patch_games(monkeypatch, [{"id": "a"}], missing=["2019-12"])
    monkeypatch.setattr(accuracy, "read_analysis", lambda u: {})

    def no_engine():
        raise accuracy.EngineError("keine Engine")

    monkeypatch.setattr(accuracy, "find_engine", no_engine)
    assert run(monkeypatch, "chesscom-analyze", "hans", "--no-sync") == 1
    cap = capsys.readouterr()
    assert "1 Monate fehlen" in cap.out and "keine Engine" in cap.err


def test_analyze_lauf_mit_ergebnissen_und_abbruch(monkeypatch, capsys, tmp_path):
    games = [{"id": str(i)} for i in range(3)]
    _patch_games(monkeypatch, games)
    monkeypatch.setattr(accuracy, "read_analysis", lambda u: {})
    monkeypatch.setattr(accuracy, "find_engine", lambda: ("node", tmp_path / "sf.js"))
    saved = []
    monkeypatch.setattr(accuracy, "save_results", lambda u, r: saved.extend(r))

    def fake_run(rest, jobs, on_result, on_error, engine_factory):
        assert jobs == 2 and len(rest) == 2  # --limit 2
        on_result({"id": "0"})
        on_error(rest[1], ValueError("x"))

    monkeypatch.setattr(accuracy, "run_analysis", fake_run)
    assert run(monkeypatch, "chesscom-analyze", "hans", "--no-sync", "--limit", "2", "--jobs", "2") == 0
    assert saved == [{"id": "0"}]
    assert "1 übersprungen" in capsys.readouterr().out

    saved.clear()

    def interrupted(rest, jobs, on_result, on_error, engine_factory):
        on_result({"id": "0"})
        raise KeyboardInterrupt

    monkeypatch.setattr(accuracy, "run_analysis", interrupted)
    assert run(monkeypatch, "chesscom-analyze", "hans", "--no-sync") == 130
    assert saved == [{"id": "0"}]
    assert "Abgebrochen" in capsys.readouterr().out

    saved.clear()

    def engine_dies(rest, jobs, on_result, on_error, engine_factory):
        on_result({"id": "0"})
        raise accuracy.EngineError("Engine beendet")

    monkeypatch.setattr(accuracy, "run_analysis", engine_dies)
    assert run(monkeypatch, "chesscom-analyze", "hans", "--no-sync") == 1
    assert saved == [{"id": "0"}]
    assert "Engine beendet" in capsys.readouterr().err
