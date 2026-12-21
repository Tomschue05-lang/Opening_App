"""Tests für stats.py (Lichess-Explorer): ohne Netz, mit Fake-Explorer bzw. gemocktem urlopen."""

import io
import json
import urllib.error

import pytest
from opening_trainer import stats
from opening_trainer.content import load_all


def _node(*moves):
    """Explorer-Antwort: moves = (san, uci, white, draws, black)."""
    ms = [{"san": s, "uci": u, "white": w, "draws": d, "black": b} for s, u, w, d, b in moves]
    return {"white": sum(m["white"] for m in ms), "draws": sum(m["draws"] for m in ms),
            "black": sum(m["black"] for m in ms), "moves": ms}


class FakeExplorer:
    source = "masters"

    def __init__(self, tree):
        self.tree = tree
        self.calls = []

    def fetch(self, ucis):
        self.calls.append(list(ucis))
        return self.tree.get(",".join(ucis), {"white": 0, "draws": 0, "black": 0, "moves": []})


class _Resp(io.BytesIO):
    def __enter__(self):
        return self

    def __exit__(self, *a):
        return False


@pytest.fixture
def no_sleep(monkeypatch):
    sleeps = []
    monkeypatch.setattr(stats.time, "sleep", sleeps.append)
    return sleeps


def test_helpers():
    assert stats._wdb({"white": 3}) == {"white": 3, "draws": 0, "black": 0}
    assert stats._total({"white": 1, "draws": 2, "black": 3}) == 6
    assert stats._total({}) == 0
    assert stats._san_line(["e7e5", "g1f3"], ["e2e4"]) == ["e5", "Nf3"]
    assert stats._fen([]).startswith("rnbqkbnr/pppppppp")


def test_explorer_source_und_cache(monkeypatch, no_sleep):
    seen = []

    def fake_urlopen(req, timeout):
        seen.append(req)
        return _Resp(json.dumps({"white": 1}).encode())

    monkeypatch.setattr(stats.urllib.request, "urlopen", fake_urlopen)
    ex = stats.Explorer()
    assert ex.source == "masters"
    assert ex.fetch(["e2e4"]) == {"white": 1}
    assert ex.fetch(["e2e4"]) == {"white": 1}  # aus dem Cache
    assert len(seen) == 1
    assert "explorer.lichess.ovh/masters" in seen[0].full_url
    assert "Authorization" not in seen[0].headers

    ex2 = stats.Explorer(token="abc")  # noqa: S106
    assert ex2.source == "lichess"
    ex2.fetch([])
    assert "/lichess" in seen[1].full_url and "variant=standard" in seen[1].full_url
    assert seen[1].get_header("Authorization") == "Bearer abc"


def test_explorer_rate_limit_und_retry(monkeypatch, no_sleep):
    answers = iter([
        urllib.error.HTTPError("u", 429, "slow", {}, None),
        urllib.error.URLError("down"),
        _Resp(b'{"white": 5}'),
    ])

    def fake_urlopen(req, timeout):
        a = next(answers)
        if isinstance(a, Exception):
            raise a
        return a

    monkeypatch.setattr(stats.urllib.request, "urlopen", fake_urlopen)
    assert stats.Explorer(delay=0).fetch(["e2e4"]) == {"white": 5}
    assert 61 in no_sleep  # 429: eine Minute warten


def test_explorer_http_fehler_und_aufgeben(monkeypatch, no_sleep):
    def boom(req, timeout):
        raise urllib.error.HTTPError("u", 500, "err", {}, None)

    monkeypatch.setattr(stats.urllib.request, "urlopen", boom)
    with pytest.raises(urllib.error.HTTPError):
        stats.Explorer(delay=0).fetch([])

    def down(req, timeout):
        raise TimeoutError

    monkeypatch.setattr(stats.urllib.request, "urlopen", down)
    with pytest.raises(RuntimeError, match="nicht erreichbar"):
        stats.Explorer(delay=0).fetch([])


def test_prefer_ipv4(monkeypatch):
    import socket

    orig = socket.getaddrinfo
    res = [(socket.AF_INET6, 1, 0, "", ("::1", 80)), (socket.AF_INET, 1, 0, "", ("1.2.3.4", 80))]
    monkeypatch.setattr(socket, "getaddrinfo", lambda *a, **k: list(res))
    try:
        stats._prefer_ipv4()
        assert socket.getaddrinfo("x", 80)[0][0] == socket.AF_INET
    finally:
        monkeypatch.setattr(socket, "getaddrinfo", orig)


def _opening(tmp_path):
    d = tmp_path / "content" / "t"
    d.mkdir(parents=True)
    (d / "opening.toml").write_text(
        'name = "Test"\nside = "white"\ndescription = "x"\n'
        '[[variations]]\nid = "a"\nfile = "a.pgn"\ntitle = "A"\nintro = "i"\n'
        '[[variations]]\nid = "b"\nfile = "b.pgn"\ntitle = "B"\nintro = "i"\n',
        encoding="utf-8")
    (d / "a.pgn").write_text("1. e4 e5 2. Nf3 Nc6 *\n", encoding="utf-8")
    (d / "b.pgn").write_text("1. e4 e5 2. Nf3 Nf6 *\n", encoding="utf-8")
    return tmp_path / "content", d


def test_root_moves_und_stats_from(tmp_path):
    content, d = _opening(tmp_path)
    o = load_all(content)["t"]
    assert stats.root_moves(o) == ["e2e4", "e7e5", "g1f3"]
    assert stats.root_moves(o, content) == ["e2e4", "e7e5", "g1f3"]
    toml = d / "opening.toml"
    toml.write_text('stats_from = "1. e4 e5"\n' + toml.read_text(encoding="utf-8"), encoding="utf-8")
    o = load_all(content)["t"]
    assert stats.root_moves(o, content) == ["e2e4", "e7e5"]


def test_opening_stats_und_write_all(tmp_path, monkeypatch):
    content, d = _opening(tmp_path)
    o = load_all(content)["t"]
    root = "e2e4,e7e5,g1f3"
    tree = {
        root: _node(("Nc6", "b8c6", 600, 200, 200), ("Nf6", "g8f6", 300, 100, 100), ("d6", "d7d6", 1, 0, 0)),
        root + ",b8c6": _node(("Bb5", "f1b5", 300, 100, 100), ("Bc4", "f1c4", 200, 50, 50)),
        root + ",g8f6": _node(("Nxe5", "f3e5", 200, 50, 50)),
    }
    ex = FakeExplorer(tree)
    res = stats.opening_stats(o, ex)
    assert res["source"] == "masters"
    assert res["root"] == ["e4", "e5", "Nf3"]
    assert res["games"] == 1501
    assert [m["san"] for m in res["moves"]] == ["Nc6", "Nf6"]  # d6 unter 1 %
    games = [ln["games"] for ln in res["lines"]]
    assert games == sorted(games, reverse=True)
    assert res["lines"][0]["moves"][0] == "Nc6"
    assert res["root_fen"] == stats._fen(["e2e4", "e7e5", "g1f3"])

    # write_all: Fake-Explorer einsetzen, nur gewünschte Openings schreiben
    monkeypatch.setattr(stats, "Explorer", lambda token=None: FakeExplorer(tree))
    monkeypatch.setattr(stats, "_prefer_ipv4", lambda: None)
    monkeypatch.delenv("LICHESS_TOKEN", raising=False)
    log = []
    stats.write_all(content, ["andere"], log.append)
    assert not (d / "stats.json").exists()
    stats.write_all(content, None, log.append)
    data = json.loads((d / "stats.json").read_text(encoding="utf-8"))
    assert data["games"] == 1501
    assert any(m.startswith("t: 1501 Partien") for m in log)
    monkeypatch.setenv("LICHESS_TOKEN", "tok")
    stats.write_all(content, ["t"], log.append)
    assert any("Lichess-Partien" in m for m in log)


def test_opening_stats_leer(tmp_path):
    content, _ = _opening(tmp_path)
    o = load_all(content)["t"]
    res = stats.opening_stats(o, FakeExplorer({}))
    assert res["games"] == 0 and res["moves"] == [] and res["lines"] == []


def test_opening_stats_fetch_budget_und_tiefe(tmp_path, monkeypatch):
    content, _ = _opening(tmp_path)
    o = load_all(content)["t"]
    monkeypatch.setattr(stats, "FETCH_BUDGET", 2)
    root = "e2e4,e7e5,g1f3"
    tree = {
        root: _node(("Nc6", "b8c6", 500, 0, 0), ("Nf6", "g8f6", 400, 0, 0)),
        root + ",b8c6": _node(("Bb5", "f1b5", 300, 0, 0)),
        root + ",g8f6": _node(("Nxe5", "f3e5", 300, 0, 0)),
    }
    res = stats.opening_stats(o, FakeExplorer(tree))
    assert res["lines"]
