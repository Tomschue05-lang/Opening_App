"""I1: Genauigkeit im Opening dauerhaft speichern und ohne Browser rechnen."""

import json
import threading
from pathlib import Path

import chess
import pytest
from fastapi.testclient import TestClient
from opening_trainer import accuracy as A
from opening_trainer import chesscom
from opening_trainer.app import CONTENT_DIR, create_app

ROOT = Path(__file__).resolve().parents[1]
VECTORS = json.loads((ROOT / "frontend" / "src" / "lib" / "accuracy-vectors.json").read_text(encoding="utf-8"))
NAME = "Fantasie_Spieler"


@pytest.fixture
def cache(tmp_path, monkeypatch):
    monkeypatch.setenv(chesscom.CACHE_ENV, str(tmp_path / "cache"))
    return tmp_path / "cache"


@pytest.fixture
def client(cache):
    return TestClient(create_app(CONTENT_DIR, Path("nonexistent")))


def res(gid, acc=90.0, n=2):
    return {"id": gid, "accuracy": acc, "perMove": [{"ply": 2 * i, "san": "e4", "acc": acc} for i in range(n)]}


# ───────── gleiche Formel wie das Frontend (gemeinsame Testvektoren)


def test_vectors_version_matches_frontend():
    assert VECTORS["version"] == A.ACCURACY_VERSION
    assert VECTORS["max_opening_moves"] == A.MAX_OPENING_MOVES
    ts = (ROOT / "frontend" / "src" / "lib" / "accuracy.ts").read_text(encoding="utf-8")
    assert f"ACCURACY_VERSION = '{A.ACCURACY_VERSION}'" in ts
    queue_ts = (ROOT / "frontend" / "src" / "lib" / "accuracy-queue.ts").read_text(encoding="utf-8")
    assert f"ACCURACY_DEPTH = {A.ACCURACY_DEPTH};" in queue_ts
    assert f"movetime: {A.MOVETIME_MS}, fresh: true" in queue_ts


def test_formula_vectors():
    for cp, w in VECTORS["win_percent"]:
        assert A.win_percent(cp) == pytest.approx(w, abs=1e-9)
    for s, v in VECTORS["cp_from_score"]:
        assert A.cp_from_score(**s) == v
    for a, b, r in VECTORS["move_accuracy"]:
        assert A.move_accuracy(a, b) == pytest.approx(r, abs=1e-9)
    for xs, r in VECTORS["game_accuracy"]:
        assert A.game_accuracy(xs) == pytest.approx(r, abs=1e-9)
    for n, side, te, r in VECTORS["opening_plies"]:
        assert A.opening_plies(["x"] * n, side, te) == r


def test_game_vectors_through_analyse_game():
    """Ganze Partien: dieselben Halbzüge, Stellungen und Ergebnisse wie im Frontend."""
    for g in VECTORS["games"]:
        board, fens = chess.Board(), {}
        fens[0] = board.fen()
        for i, san in enumerate(g["moves"]):
            board.push_san(san)
            fens[i + 1] = board.fen()
        by_fen = {fens[int(i)]: cp for i, cp in g["evals"].items()}
        seen = []

        def evaluate(fen, seen=seen, by_fen=by_fen):
            seen.append(fen)
            return by_fen[fen]

        r = A.analyse_game({"id": "x", "moves": g["moves"], "side": g["side"], "theory_end": g["theoryEnd"]}, evaluate)
        assert [fens[i] for i in g["needed"]] == seen
        assert r["accuracy"] == pytest.approx(g["expected"]["accuracy"], abs=1e-9)
        assert [m["ply"] for m in r["perMove"]] == g["plies"]
        assert [m["san"] for m in r["perMove"]] == [m["san"] for m in g["expected"]["perMove"]]
        for a, b in zip(r["perMove"], g["expected"]["perMove"], strict=False):
            assert a["acc"] == pytest.approx(b["acc"], abs=1e-9)


# ───────── Speicher


def test_save_and_read_roundtrip(cache):
    assert A.read_analysis(NAME) == {}
    assert A.save_results(NAME, [res("a"), res("b", 50)]) == (2, 2)
    assert A.save_results(NAME, [res("b", 60), res("c")]) == (2, 3)
    got = A.read_analysis(NAME)
    assert set(got) == {"a", "b", "c"} and got["b"]["accuracy"] == 60
    assert got["a"]["v"] == A.ACCURACY_VERSION
    path = cache / NAME.lower() / "analysis.json"
    assert path.exists() and not list(path.parent.glob("*.tmp"))


def test_other_versions_are_ignored_and_dropped(cache):
    A.save_results(NAME, [res("a")], version="alt")
    assert A.read_analysis(NAME) == {}
    assert set(A.read_analysis(NAME, version="alt")) == {"a"}
    A.save_results(NAME, [res("b")])
    data = json.loads((cache / NAME.lower() / "analysis.json").read_text(encoding="utf-8"))
    assert set(data["results"]) == {"b"}


def test_broken_file_reads_empty(cache):
    d = cache / NAME.lower()
    d.mkdir(parents=True)
    (d / "analysis.json").write_text("{kaputt", encoding="utf-8")
    assert A.read_analysis(NAME) == {}
    A.save_results(NAME, [res("a")])
    assert set(A.read_analysis(NAME)) == {"a"}


@pytest.mark.parametrize(
    "bad",
    [
        {"id": "", "accuracy": 1, "perMove": []},
        {"id": "x" * 201, "accuracy": 1, "perMove": []},
        {"id": "a", "accuracy": 101, "perMove": []},
        {"id": "a", "accuracy": float("nan"), "perMove": []},
        {"id": "a", "accuracy": 50, "perMove": [{"ply": 0, "san": "e4", "acc": 50}] * 16},
        {"id": "a", "accuracy": 50, "perMove": [{"ply": -1, "san": "e4", "acc": 50}]},
        {"id": "a", "accuracy": 50, "perMove": [{"ply": 0, "san": "x" * 11, "acc": 50}]},
    ],
)
def test_invalid_results_rejected(cache, bad):
    with pytest.raises(A.InvalidResult):
        A.save_results(NAME, [bad])


@pytest.mark.parametrize("user", ["../etc", "..", "a/b", "a\\b", "C:", "ab", "x" * 26, "nämlich"])
def test_path_tricks_rejected(cache, user):
    with pytest.raises(chesscom.InvalidUser):
        A.analysis_path(user)
    with pytest.raises(chesscom.InvalidUser):
        A.save_results(user, [res("a")])
    assert not any(cache.parent.rglob("analysis.json"))


def test_concurrent_writes_keep_everything(cache):
    def write(k):
        for i in range(10):
            A.save_results(NAME, [res(f"{k}-{i}")])

    threads = [threading.Thread(target=write, args=(k,)) for k in range(4)]
    for t in threads:
        t.start()
    for t in threads:
        t.join()
    assert len(A.read_analysis(NAME)) == 40


# ───────── API


def test_api_roundtrip(client):
    r = client.get(f"/api/chesscom/{NAME}/analysis")
    assert r.status_code == 200 and r.json()["results"] == {} and r.json()["version"] == A.ACCURACY_VERSION
    r = client.post(f"/api/chesscom/{NAME}/analysis", json={"version": A.ACCURACY_VERSION, "results": [res("g1")]})
    assert r.status_code == 200, r.text
    assert r.json() == {"saved": 1, "total": 1}
    got = client.get(f"/api/chesscom/{NAME.lower()}/analysis").json()
    assert got["count"] == 1 and got["results"]["g1"]["accuracy"] == 90


def test_api_rejects_wrong_version_and_limits(client):
    url = f"/api/chesscom/{NAME}/analysis"
    assert client.post(url, json={"version": "alt", "results": [res("a")]}).status_code == 409
    many = [res(f"g{i}", n=0) for i in range(A.MAX_RESULTS_PER_REQUEST + 1)]
    assert client.post(url, json={"version": A.ACCURACY_VERSION, "results": many}).status_code == 422
    bad = {**res("a"), "accuracy": 150}
    assert client.post(url, json={"version": A.ACCURACY_VERSION, "results": [bad]}).status_code == 422
    long = [res("a", n=A.MAX_OPENING_MOVES + 1)]
    assert client.post(url, json={"version": A.ACCURACY_VERSION, "results": long}).status_code == 422
    big = json.dumps({"version": A.ACCURACY_VERSION, "results": [res("a")], "pad": "x" * (A.MAX_BODY_BYTES + 1)})
    r = client.post(url, content=big, headers={"content-type": "application/json"})
    assert r.status_code == 413


def test_api_invalid_name(client):
    assert client.get("/api/chesscom/a.b/analysis").status_code == 400
    r = client.post("/api/chesscom/a..b/analysis", json={"version": A.ACCURACY_VERSION, "results": []})
    assert r.status_code == 400


# ───────── Analyse ohne Browser (mit Schein-Engine)


class FakeEngine:
    instances = 0

    def __init__(self):
        FakeEngine.instances += 1

    def evaluate(self, fen):
        return 20 if " w " in fen else 30

    def close(self):
        pass

    def kill(self):
        pass


def test_run_analysis_parallel_with_cache_and_errors():
    games = [{"id": f"g{i}", "moves": ["e4", "e5", "Nf3", "Nc6"], "side": "w", "theory_end": 2} for i in range(12)]
    games.append({"id": "kaputt", "moves": ["e4", "Ke7xx"], "side": "b", "theory_end": None})
    got, errors = [], []
    A.run_analysis(games, 4, got.append, lambda g, e: errors.append(g["id"]), engine_factory=FakeEngine)
    assert sorted(r["id"] for r in got) == sorted(f"g{i}" for i in range(12))
    assert errors == ["kaputt"]
    assert all(r["perMove"][0]["san"] == "e4" for r in got)


def test_run_analysis_engine_failure_raises():
    def broken():
        raise A.EngineError("kaputt")

    with pytest.raises(A.EngineError):
        A.run_analysis(
            [{"id": "a", "moves": ["e4"], "side": "w", "theory_end": 0}], 2, lambda r: None, engine_factory=broken
        )


def test_evaluate_without_legal_moves_needs_no_engine():
    eng = A.UciEngine.__new__(A.UciEngine)  # ohne Prozess: Matt und Patt werden vorher erkannt
    mate = chess.Board()
    for san in ["f3", "e5", "g4", "Qh4#"]:
        mate.push_san(san)
    assert eng.evaluate(mate.fen()) == -10000
    assert eng.evaluate("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1") == 0


def test_real_engine_matches_browser_settings():
    """Läuft nur, wenn Node und das npm-Paket stockfish da sind: Startstellung leicht für Weiß."""
    try:
        node, js = A.find_engine()
    except A.EngineError:
        pytest.skip("Node oder Stockfish-WASM fehlt")
    eng = A.UciEngine(node, js)
    try:
        v = eng.evaluate(chess.STARTING_FEN)
        black = eng.evaluate("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1")
    finally:
        eng.close()
    assert 0 <= v <= 80 and 0 <= black <= 80  # beide aus Sicht von Weiß
