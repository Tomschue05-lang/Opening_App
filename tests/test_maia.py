"""Tests für Maia (D2) mit einem gefälschten maia2/torch, laufen ohne PyTorch."""

import random
import sys
import types
from collections import Counter
from pathlib import Path

import chess
import pytest
from fastapi.testclient import TestClient
from opening_trainer import maia
from opening_trainer.app import CONTENT_DIR, create_app

RUY = ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4", "Nf6", "O-O", "Be7"]  # 10 Halbzüge


def fen_after(sans):
    b = chess.Board()
    for s in sans:
        b.push_san(s)
    return b.fen()


@pytest.fixture
def fake_maia(monkeypatch, tmp_path):
    """Setzt gefälschte Module maia2 und torch ein; zeichnet Aufrufe auf."""
    calls = {"load": [], "infer": []}

    def from_pretrained(type, device, save_root):
        calls["load"].append((type, device, save_root))
        print("Downloading ...")  # maia2 schreibt nach stdout
        return object()

    def inference_each(m, prepared, fen, elo_self, elo_oppo):
        calls["infer"].append((fen, elo_self, elo_oppo))
        board = chess.Board(fen)
        if board.is_game_over():
            raise ValueError("no legal moves")
        legal = sorted(m.uci() for m in board.legal_moves)
        weights = [0.5**i for i in range(len(legal))]
        total = sum(weights) + 0.1
        probs = {u: w / total for u, w in zip(legal, weights, strict=False)}
        probs["a1a8"] = 0.1 / total  # illegal, muss herausgefiltert werden
        return dict(sorted(probs.items(), key=lambda x: -x[1])), 0.42

    model_mod = types.ModuleType("maia2.model")
    model_mod.from_pretrained = from_pretrained
    inf_mod = types.ModuleType("maia2.inference")
    inf_mod.prepare = lambda: ["prepared"]
    inf_mod.inference_each = inference_each
    pkg = types.ModuleType("maia2")
    pkg.model, pkg.inference = model_mod, inf_mod
    torch_mod = types.ModuleType("torch")
    torch_mod.set_num_threads = lambda n: None
    torch_mod.load = lambda *a, **k: None

    monkeypatch.setitem(sys.modules, "maia2", pkg)
    monkeypatch.setitem(sys.modules, "maia2.model", model_mod)
    monkeypatch.setitem(sys.modules, "maia2.inference", inf_mod)
    monkeypatch.setitem(sys.modules, "torch", torch_mod)
    monkeypatch.setattr(maia, "PY_OK", True)
    monkeypatch.setenv(maia.MODEL_DIR_ENV, str(tmp_path / "models"))
    maia.reset()
    yield calls
    maia.reset()


@pytest.fixture
def no_maia(monkeypatch):
    monkeypatch.setitem(sys.modules, "maia2", None)
    maia.reset()
    yield
    maia.reset()


@pytest.fixture
def client():
    return TestClient(create_app(CONTENT_DIR, Path("nonexistent")))


# --- choose -------------------------------------------------------------------

PROBS = [("e2e4", 0.5), ("d2d4", 0.3), ("c2c4", 0.15), ("g1f3", 0.045), ("a2a3", 0.005)]


def test_choose_temperature_zero_is_argmax():
    rng = random.Random(1)
    assert all(maia.choose(PROBS, 0, rng) == "e2e4" for _ in range(20))


def test_choose_temperature_one_follows_distribution_and_drops_rare():
    rng = random.Random(7)
    counts = Counter(maia.choose(PROBS, 1.0, rng) for _ in range(5000))
    assert "a2a3" not in counts  # unter 1 %
    assert 0.45 < counts["e2e4"] / 5000 < 0.56
    assert 0.25 < counts["d2d4"] / 5000 < 0.35


def test_choose_only_top_eight():
    probs = [(f"m{i}", 0.1) for i in range(10)]
    rng = random.Random(3)
    picked = {maia.choose(probs, 1.0, rng) for _ in range(2000)}
    assert picked == {f"m{i}" for i in range(8)}


def test_choose_restrict_reweights():
    rng = random.Random(5)
    counts = Counter(maia.choose(PROBS, 1.0, rng, restrict=["d2d4", "c2c4"]) for _ in range(3000))
    assert set(counts) == {"d2d4", "c2c4"}
    assert 0.6 < counts["d2d4"] / 3000 < 0.73  # 0.3 / 0.45
    assert maia.choose(PROBS, 0, rng, restrict=["c2c4", "a2a3"]) == "c2c4"
    # seltene Repertoire-Antwort bleibt erlaubt
    assert maia.choose(PROBS, 1.0, rng, restrict=["a2a3"]) == "a2a3"


def test_choose_restrict_without_overlap_is_uniform():
    rng = random.Random(9)
    counts = Counter(maia.choose(PROBS, 1.0, rng, restrict=["h2h4", "b2b4"]) for _ in range(2000))
    assert set(counts) == {"h2h4", "b2b4"}
    assert 0.4 < counts["h2h4"] / 2000 < 0.6


def test_choose_book_uniform_and_weighted():
    rng = random.Random(2)
    counts = Counter(maia.choose_book(["e7e5", "c7c5"], 1.0, rng)[0] for _ in range(2000))
    assert 0.4 < counts["e7e5"] / 2000 < 0.6
    uci, dist = maia.choose_book(["e7e5", "c7c5"], 0, rng, weights={"e7e5": 1, "c7c5": 3})
    assert uci == "c7c5"
    assert dist == [("c7c5", 0.75), ("e7e5", 0.25)]


def test_ply_and_clamp():
    assert maia.ply_of(chess.Board()) == 0
    assert maia.ply_of(chess.Board(fen_after(["e4"]))) == 1
    assert maia.ply_of(chess.Board(fen_after(RUY))) == 10
    assert maia.clamp_elo(800) == 1100
    assert maia.clamp_elo(2500) == 2000
    assert maia.clamp_elo(1549.6) == 1550


# --- available / predict --------------------------------------------------------


def test_available_without_package(no_maia):
    ok, reason = maia.available()
    assert not ok
    assert "--extra maia" in reason


def test_predict_loads_once_filters_illegal_and_clamps(fake_maia, capsys):
    fen = fen_after(RUY)
    r1 = maia.predict(fen, 2500, 900)
    r2 = maia.predict(fen, 1500, 1500)
    assert len(fake_maia["load"]) == 1
    typ, device, root = fake_maia["load"][0]
    assert (typ, device) == ("rapid", "cpu") and root.endswith("models")
    assert fake_maia["infer"][0][1:] == (2000, 1100)  # elo_self = Maia (am Zug), elo_oppo = Lernender
    legal = {m.uci() for m in chess.Board(fen).legal_moves}
    assert all(u in legal for u, _ in r1["probs"])
    assert "a1a8" not in dict(r1["probs"])
    assert r1["win_prob"] == 0.42 and r1 == r2
    assert "Downloading" not in capsys.readouterr().out  # stdout bleibt sauber


def test_predict_rejects_mate():
    with pytest.raises(ValueError):
        maia.predict(fen_after(["f3", "e5", "g4", "Qh4#"]), 1500, 1500)


# --- Endpunkte -------------------------------------------------------------------


def test_status_without_maia(client, no_maia):
    r = client.get("/api/maia/status").json()
    assert r["available"] is False and r["reason"]
    assert (r["elo_min"], r["elo_max"]) == (1100, 2000)


def test_status_with_maia(client, fake_maia):
    assert client.get("/api/maia/status").json()["available"] is True


def test_move_without_maia_is_503(client, no_maia):
    r = client.post("/api/maia/move", json={"fen": fen_after(RUY), "elo": 1500})
    assert r.status_code == 503
    assert "uv run --extra maia trainer" in r.json()["detail"]


def test_move_with_maia(client, fake_maia):
    r = client.post("/api/maia/move", json={"fen": fen_after(RUY), "elo": 1500, "elo_self": 1300, "temperature": 0})
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["source"] == "maia"
    assert d["uci"] == d["probs"][0]["uci"]
    assert d["san"] == chess.Board(fen_after(RUY)).san(chess.Move.from_uci(d["uci"]))
    assert len(d["probs"]) == 5 and {"uci", "san", "p"} <= set(d["probs"][0])
    assert d["win_prob"] == 0.42
    assert fake_maia["infer"][-1][1:] == (1500, 1300)


def test_move_with_maia_restrict(client, fake_maia):
    body = {"fen": fen_after(RUY), "restrict": ["Re1", "d2d3"], "seed": 4}
    for _ in range(10):
        d = client.post("/api/maia/move", json=body).json()
        assert d["uci"] in {"f1e1", "d2d3"}
        assert d["source"] == "repertoire"


def test_move_before_ply_10_never_uses_maia(client, no_maia):
    fen = fen_after(["e4"])
    r = client.post("/api/maia/move", json={"fen": fen})
    assert r.status_code == 200
    assert r.json()["source"] == "book-needed" and r.json()["uci"] is None

    d = client.post("/api/maia/move", json={"fen": fen, "restrict": ["e7e5", "c5"], "seed": 1}).json()
    assert d["source"] == "repertoire" and d["uci"] in {"e7e5", "c7c5"}
    assert d["win_prob"] is None
    assert {p["uci"] for p in d["probs"]} == {"e7e5", "c7c5"}

    d = client.post(
        "/api/maia/move",
        json={"fen": fen, "restrict": ["e7e5", "c7c5"], "weights": {"c7c5": 1}, "temperature": 0},
    ).json()
    assert d["uci"] == "c7c5" and d["san"] == "c5"


def test_move_before_ply_10_does_not_call_maia(client, fake_maia):
    client.post("/api/maia/move", json={"fen": fen_after(["e4", "e5"]), "restrict": ["g1f3"]})
    assert fake_maia["infer"] == [] and fake_maia["load"] == []


@pytest.mark.parametrize(
    "body",
    [
        {"fen": "kein fen"},
        {"fen": fen_after(["f3", "e5", "g4", "Qh4#"])},
        {"fen": fen_after(["e4"]), "restrict": ["e2e4"]},
        {"fen": fen_after(["e4"]), "restrict": []},
        {"fen": fen_after(["e4"]), "temperature": 5},
    ],
)
def test_move_bad_requests(client, no_maia, body):
    assert client.post("/api/maia/move", json=body).status_code in (400, 422)


def test_status_has_loading_flags(client, fake_maia):
    r = client.get("/api/maia/status").json()
    assert r["loading"] is False and r["ready"] is False


def test_warmup_loads_model(client, fake_maia):
    assert client.post("/api/maia/warmup").json() == {"ok": True}  # Hintergrundaufgabe läuft im TestClient sofort
    assert client.get("/api/maia/status").json()["ready"] is True


def test_warmup_without_maia(client, no_maia):
    assert client.post("/api/maia/warmup").json() == {"ok": False}


def test_load_error_is_retried_after_timeout_and_by_warmup(fake_maia, monkeypatch):
    """Ein Ladefehler sperrt Maia nicht dauerhaft (O2)."""
    import opening_trainer.maia as m

    boom = {"on": True}
    real = m._load_predictor

    def flaky():
        if boom["on"]:
            raise OSError("Netz weg")
        return real()

    monkeypatch.setattr(m, "_load_predictor", flaky)
    fen = fen_after(RUY)
    with pytest.raises(RuntimeError):
        m.predict(fen, 1500, 1500)
    ok, why = m.available()
    assert not ok and "Maia konnte nicht geladen werden" in why and "Netz weg" not in why
    boom["on"] = False
    with pytest.raises(RuntimeError):  # innerhalb der Wartezeit noch gesperrt
        m.predict(fen, 1500, 1500)
    # nach Ablauf der Wartezeit klappt es von selbst
    m._engine.error_at -= m.RETRY_AFTER_S + 1
    assert m.available()[0]
    assert m.predict(fen, 1500, 1500)["probs"]


def test_warmup_retries_immediately_after_error(fake_maia, monkeypatch):
    import opening_trainer.maia as m

    m._engine.error, m._engine.error_at = "Maia konnte nicht geladen werden: x", __import__("time").monotonic()
    assert not m.available()[0]
    m.warmup()
    assert m.is_ready() and m.available()[0]


def test_verify_weights_richtiger_und_falscher_hash(tmp_path, monkeypatch):
    import hashlib

    f = tmp_path / "rapid_model.pt"
    f.write_bytes(b"dummy")
    monkeypatch.setenv(maia.SHA256_ENV, hashlib.sha256(b"dummy").hexdigest())
    maia.verify_weights(f, "rapid")  # wirft nicht
    monkeypatch.setenv(maia.SHA256_ENV, "0" * 64)
    with pytest.raises(RuntimeError, match="falsche SHA-256"):
        maia.verify_weights(f, "rapid")


def test_verify_weights_ohne_hash_verweigert(tmp_path, monkeypatch):
    monkeypatch.delenv(maia.SHA256_ENV, raising=False)
    f = tmp_path / "blitz_model.pt"
    f.write_bytes(b"x")
    with pytest.raises(RuntimeError, match="Keine Prüfsumme"):
        maia.verify_weights(f, "blitz")


def test_verified_torch_load_blockiert_manipulierte_datei(tmp_path, monkeypatch):
    f = tmp_path / "rapid_model.pt"
    f.write_bytes(b"manipuliert")
    loaded = []
    torch_stub = types.SimpleNamespace(load=lambda p, *a, **k: loaded.append(p))
    original = torch_stub.load
    monkeypatch.delenv(maia.SHA256_ENV, raising=False)
    with maia._verified_torch_load(torch_stub), pytest.raises(RuntimeError):
        torch_stub.load(f)
    assert loaded == []
    assert torch_stub.load is original  # wiederhergestellt


def test_lokale_gewichtsdatei_passt_zur_konstante():
    f = Path.home() / ".cache" / "opening-trainer" / "maia2" / "rapid_model.pt"
    if not f.exists():
        pytest.skip("keine lokale Gewichtsdatei")
    maia.verify_weights(f, "rapid")
