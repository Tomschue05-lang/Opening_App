"""L4/P3: Job-System (Lease, Neustart, Fairness), Analyse-Worker (Dedupe, kritische Stellungen, Umfang),
Browser-Beiträge (Plausibilität), Status-API. Ohne echte Engine (FakeEngine); ein markierter Integrationstest
rechnet mit nativem Stockfish oder WASM, wenn vorhanden."""

import os
import shutil
import threading
import time
import uuid
from collections import Counter
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta

import chess
import chess.polyglot
import pytest
from fastapi.testclient import TestClient
from opening_trainer import accuracy, cli, jobs
from opening_trainer.app import CONTENT_DIR, create_app
from opening_trainer.book import Book
from opening_trainer.warehouse import analysis as an
from opening_trainer.warehouse import analysis_api, get_warehouse, importer, pgn_upload, users
from opening_trainer.warehouse import engine as eng
from opening_trainer.warehouse.engine import EngineSpec, Line

# ───────── Hilfen


class FakeEngine:
    """Deterministische Bewertung aus dem Hash; zählt jede gerechnete Stellung in ``calls``."""

    calls: Counter = Counter()
    lock = threading.Lock()
    overrides: dict[str, list[int]] = {}  # FEN -> cp je MultiPV-Rang (Sicht von Weiß)

    def analyse(self, fen, depth, multipv):
        board = chess.Board(fen)
        term = eng.terminal_lines(board)
        if term is not None:
            return term
        with FakeEngine.lock:
            FakeEngine.calls[(chess.polyglot.zobrist_hash(board), depth)] += 1
        moves = sorted(m.uci() for m in board.legal_moves)[:multipv]
        base = FakeEngine.overrides.get(fen)
        cps = base or [int(chess.polyglot.zobrist_hash(board) % 61) - 30 - 5 * i for i in range(len(moves))]
        return [Line(i + 1, cps[i], None, (m,), depth, 100) for i, m in enumerate(moves)]

    def close(self):
        pass


@dataclass(frozen=True)
class FakeSpec(EngineSpec):
    def start(self):
        return FakeEngine()


FAKE = FakeSpec("native", ("fake",), None, "sf0", "Fake-Engine")


@pytest.fixture(autouse=True)
def _reset(monkeypatch):
    FakeEngine.calls = Counter()
    FakeEngine.overrides = {}
    monkeypatch.setattr(analysis_api, "engine_provider", lambda: (FAKE, None))
    monkeypatch.setattr(an, "contrib_bucket", an.TokenBucket(*an.CONTRIB_RATE))
    monkeypatch.setattr(analysis_api, "IDLE_S", 0.0)
    yield
    analysis_api.runner.shutdown()
    jobs.close_all()


GAMES = {  # Datum -> Züge (Weiß = Tester)
    "2020.01.01": "1. e4 e5 2. Nf3 Nc6 1-0",
    "2020.01.02": "1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 1-0",
    "2020.01.03": "1. d4 d5 2. c4 1-0",
    "2020.01.04": "1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0",
}


def pgn_text(games=GAMES, white="Tester"):
    out = []
    for date, moves in games.items():
        out.append(
            f'[Event "x"]\n[White "{white}"]\n[Black "Gegner"]\n[Result "1-0"]\n[UTCDate "{date}"]\n'
            f'[UTCTime "10:00:00"]\n[TimeControl "180+2"]\n\n{moves}\n'
        )
    return "\n".join(out)


@pytest.fixture(scope="module")
def book(tmp_path_factory):
    custom = tmp_path_factory.mktemp("eigene")
    return Book(CONTENT_DIR, custom_dir=custom), custom


@pytest.fixture
def wh(book):
    bk, custom = book
    w = get_warehouse().open()
    pgn_upload.import_pgn(
        pgn_text(),
        "Tester",
        classifier=importer.Classifier(bk, CONTENT_DIR, custom),
        warehouse=w,
        user=users.local_user(),
    )
    return w


@pytest.fixture
def q():
    return jobs.get_queue()


def uid():
    return users.local_user().user_id


def rows(w, sql, *args):
    with w.cursor() as cur:
        return cur.execute(sql, list(args)).fetchall()


def all_positions(w):
    """Alle Stellungen der Partien des Nutzers (vor jedem Zug und die Endstellungen)."""
    with w.cursor() as cur:
        keys = [r[0] for r in cur.execute("SELECT game_key FROM fact_game").fetchall()]
        per = an.game_positions(cur, uid(), keys)
    return {h for p in per.values() for h in p}


def worker(w, q, owner=None):
    return an.AnalysisWorker(w, q, FAKE, processes=2, owner=owner)


# ───────── Job-System


def test_enqueue_dedupe_and_lifecycle(q):
    j, new = q.enqueue("analysis", "u1", {"scope": "all"})
    j2, new2 = q.enqueue("analysis", "u1", {"scope": "latest500"})
    assert new and not new2 and j2.id == j.id and j2.payload == {"scope": "latest500"}
    assert q.pending() == 1
    got = q.claim("w1", ("analysis",))
    assert got.id == j.id and got.status == "running" and got.owner == "w1" and got.lease_until > jobs.utcnow()
    assert q.claim("w2", ("analysis",)) is None  # schon vergeben
    assert not q.heartbeat(j.id, "w2")  # fremder Besitzer
    assert q.heartbeat(j.id, "w1", progress={"pass": 1})
    assert q.requeue(j.id, "w1")
    assert q.get(j.id).status == "queued"
    assert q.claim("w2", ("analysis",)).id == j.id
    assert not q.complete(j.id, "w1")
    assert q.complete(j.id, "w2", {"pass": 2})
    done = q.get(j.id)
    assert done.status == "done" and done.finished_at and done.progress == {"pass": 2}
    assert q.latest("analysis", "u1").id == j.id
    j3, new3 = q.enqueue("analysis", "u1")  # beendet: neuer Job
    assert new3 and j3.id != j.id


def test_lease_expiry_and_restart(q):
    j, _ = q.enqueue("analysis", "u1")
    q.claim("host:1:1", ("analysis",), lease_s=60)
    later = jobs.utcnow() + timedelta(seconds=61)
    assert q.recover(later) == 1
    back = q.get(j.id)
    assert back.status == "queued" and back.attempts == 1 and back.owner is None
    # Neustart auf demselben Rechner: Prozess tot -> sofort zurück, ohne auf die Lease zu warten
    q.claim(f"{jobs.socket.gethostname()}:999999999:1", ("analysis",), lease_s=3600)
    assert q.recover() == 1 and q.get(j.id).status == "queued"
    # eigener, lebender Prozess bleibt
    q.claim(jobs.owner_id(), ("analysis",), lease_s=3600)
    assert q.recover() == 0 and q.get(j.id).status == "running"


def test_max_attempts_and_fail(q):
    j, _ = q.enqueue("analysis", "u1", max_attempts=2)
    q.claim("a", ("analysis",))
    assert q.fail(j.id, "a", "kaputt")
    assert q.get(j.id).status == "queued" and q.get(j.id).error == "kaputt"
    q.claim("a", ("analysis",), lease_s=1)
    assert q.recover(jobs.utcnow() + timedelta(seconds=5)) == 1
    f = q.get(j.id)
    assert f.status == "failed" and f.attempts == 2 and f.error == "Lease abgelaufen"
    j2, _ = q.enqueue("other", "u1")
    q.claim("a", ("other",))
    q.fail(j2.id, "a", "nein", retry=False)
    assert q.get(j2.id).status == "failed"


def test_fairness_round_robin(q):
    for k in "123":
        q.enqueue("analysis", "A", key=k)
    q.enqueue("analysis", "B")
    q.enqueue("analysis", "C")
    order = []
    t = jobs.utcnow()
    for i in range(5):
        j = q.claim("w", ("analysis",), now=t + timedelta(seconds=i))
        order.append(j.user_id)
        q.complete(j.id, "w")
    assert order == ["A", "B", "C", "A", "A"]


def test_fairness_with_requeue(q):
    """Ein Nutzer mit viel Arbeit (Job geht nach jedem Paket zurück) lässt andere dazwischen."""
    a, _ = q.enqueue("analysis", "A")
    t = jobs.utcnow()
    assert q.claim("w", ("analysis",), now=t).user_id == "A"
    q.enqueue("analysis", "B")
    q.requeue(a.id, "w")
    assert q.claim("w", ("analysis",), now=t + timedelta(seconds=1)).user_id == "B"


def test_claim_race_single_winner(q):
    q.enqueue("analysis", "u1")
    won = []
    barrier = threading.Barrier(6)

    def grab(i):
        barrier.wait()
        if q.claim(f"w{i}", ("analysis",)):
            won.append(i)

    ts = [threading.Thread(target=grab, args=(i,)) for i in range(6)]
    for t in ts:
        t.start()
    for t in ts:
        t.join()
    assert len(won) == 1


def test_jobs_url_env(tmp_path, monkeypatch):
    url = f"sqlite:///{tmp_path / 'x' / 'j.sqlite'}"
    monkeypatch.setenv(jobs.URL_ENV, url)
    assert jobs.default_url() == url and jobs.get_queue().url == url
    assert (tmp_path / "x" / "j.sqlite").exists()


# ───────── Kritische Stellungen


def mv(ply, hb, ha, mw=39, mb=39):
    return an.MoveRow(ply, "w" if ply % 2 == 0 else "b", hb, ha, mw, mb)


def lines(*cps):
    return [Line(i + 1, cp, None, ("e2e4",), 12) for i, cp in enumerate(cps)]


def test_critical_plies():
    # MultiPV-Linien aus Sicht von Weiß, beste Linie für die Seite am Zug zuerst
    evals = {
        1: lines(0, -10),
        2: lines(300),
        3: lines(300, 290),
        4: lines(250, 700),
        5: lines(250),
        6: lines(240),
        7: lines(230),
    }
    moves = [
        mv(0, 1, 2),  # Weiß: 0 -> +300, Sprung der Gewinnchance
        mv(1, 2, 3),  # nichts
        mv(2, 3, 4),  # nichts (300 -> 250, bester gegen zweitbesten nur 10 cp)
        mv(3, 4, 5),  # Schwarz: nur ein Zug hält (250 gegen 700 aus Sicht von Weiß)
        mv(4, 5, 6),  # Weiß: zwei Halbzüge später 3 Punkte weniger -> Opfer
        mv(5, 6, 7, mw=36),
        mv(6, 7, 8, mw=36),  # ohne Bewertung danach und ohne ply 8: nichts
    ]
    assert an.critical_plies(moves, evals) == {0: ["jump"], 3: ["only_move"], 4: ["sacrifice"]}


def test_critical_mate_scores():
    evals = {1: [Line(1, None, 3, ("d1h5",), 12)], 2: lines(0)}
    assert an.critical_plies([mv(0, 1, 2)], evals) == {0: ["jump"]}


# ───────── Worker


def test_worker_dedupe_and_passes(wh, q):
    q.enqueue(an.JOB_KIND, str(uid()), {"scope": "all"})
    w = worker(wh, q)
    try:
        assert w.run() >= 2
    finally:
        w.close()
    pos = all_positions(wh)
    d1 = {h for (h, d), n in FakeEngine.calls.items() if d == 120}
    mated = chess.Board("r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4")
    assert d1 == pos - {chess.polyglot.zobrist_hash(mated)}  # Matt rechnet keine Engine
    assert all(n == 1 for n in FakeEngine.calls.values())  # keine Stellung doppelt
    v1, v2 = FAKE.version(*an.PASS1), FAKE.version(*an.PASS2)
    assert v1 == "sf0-native-k120-mpv2-f1" and v2 == "sf0-native-k500-mpv3-f1"
    n1 = rows(wh, "SELECT count(DISTINCT position_hash) FROM fact_eval WHERE engine_version = ?", v1)[0][0]
    assert n1 == len(pos)
    assert rows(wh, "SELECT max(multipv) FROM fact_eval WHERE engine_version = ?", v1)[0][0] == 2
    assert rows(wh, "SELECT DISTINCT source FROM fact_eval") == [("server",)]
    marks = rows(wh, "SELECT pass, count(*) FROM fact_analysis_game GROUP BY pass ORDER BY pass")
    assert marks == [(1, 4), (2, 4)]
    crit = rows(wh, "SELECT count(DISTINCT position_hash) FROM fact_eval WHERE engine_version = ?", v2)[0][0]
    assert crit == len({h for (h, d) in FakeEngine.calls if d == 500}) and crit > 0
    assert rows(wh, "SELECT max(multipv) FROM fact_eval WHERE engine_version = ?", v2)[0][0] == 3
    # Matt: Endstellung ohne Engine, mate = 0, cp +10000 (Weiß hat gewonnen)
    mate = rows(wh, "SELECT cp, mate, best_move, depth FROM fact_eval WHERE mate = 0")
    assert mate == [(10000, 0, None, 0)]
    assert q.latest(an.JOB_KIND, str(uid())).status == "done"

    # zweiter Lauf (neuer Job): nichts neu
    before = sum(FakeEngine.calls.values())
    q.enqueue(an.JOB_KIND, str(uid()), {"scope": "all"})
    w = worker(wh, q)
    try:
        w.run()
    finally:
        w.close()
    assert sum(FakeEngine.calls.values()) == before


def test_shared_evals_across_users(wh, q, book):
    """Gleiche Stellungen eines anderen Nutzers werden nicht neu gerechnet (fact_eval ist geteilt)."""
    q.enqueue(an.JOB_KIND, str(uid()), {"scope": "all"})
    w = worker(wh, q)
    w.run()
    first = sum(FakeEngine.calls.values())
    other = users.User(uuid.uuid4(), "B", datetime.now(UTC), "UTC", is_local=False)
    bk, custom = book
    pgn_upload.import_pgn(
        pgn_text({"2021.01.01": GAMES["2020.01.02"]}),
        "Tester",
        classifier=importer.Classifier(bk, CONTENT_DIR, custom),
        warehouse=wh,
        user=other,
    )
    q.enqueue(an.JOB_KIND, str(other.user_id), {"scope": "all"})
    w.run()
    w.close()
    assert sum(FakeEngine.calls.values()) == first
    assert rows(wh, "SELECT count(*) FROM fact_analysis_game WHERE user_id = ?", other.user_id)[0][0] == 2


def test_scope_newest_first(wh, q, monkeypatch):
    monkeypatch.setattr(an, "CHUNK_GAMES", {1: 1, 2: 1})
    q.enqueue(an.JOB_KIND, str(uid()), {"scope": "all", "limit": 2})
    w = worker(wh, q)
    first = w.run_once()
    assert first.pass_no == 1 and first.games == 1 and first.remaining
    keys = [r[0] for r in rows(wh, "SELECT game_key FROM fact_analysis_game")]
    newest = rows(wh, "SELECT game_key FROM fact_game ORDER BY end_time DESC LIMIT 2")
    assert keys == [newest[0][0]]
    w.run()
    w.close()
    got = {r[0] for r in rows(wh, "SELECT game_key FROM fact_analysis_game")}
    assert got == {r[0] for r in newest}
    assert an.scope_limit("latest500") == 500 and an.scope_limit("all") is None
    assert an.scope_limit("all", 50) == 50 and an.scope_limit("latest500", 900) == 500


def test_resume_after_crash(wh, q, monkeypatch):
    """Abbruch mitten im Paket: die Lease läuft ab, ein neuer Worker macht weiter, nichts doppelt."""
    monkeypatch.setattr(an, "CHUNK_GAMES", {1: 1, 2: 1})
    j, _ = q.enqueue(an.JOB_KIND, str(uid()), {"scope": "all"})
    w = worker(wh, q, owner="alt:1:1")
    w.run_once()  # ein Paket fertig
    w.close()
    q.claim("alt:1:1", (an.JOB_KIND,), lease_s=1)  # „abgestürzt“ mit dem Job in der Hand
    assert q.get(j.id).status == "running"
    time.sleep(1.1)
    w2 = worker(wh, q)
    w2.run()
    w2.close()
    assert q.get(j.id).status == "done" and q.get(j.id).attempts == 1
    assert all(n == 1 for n in FakeEngine.calls.values())
    assert rows(wh, "SELECT pass, count(*) FROM fact_analysis_game GROUP BY pass ORDER BY 1") == [(1, 4), (2, 4)]


def test_lost_lease_discards_chunk(wh, q, monkeypatch):
    j, _ = q.enqueue(an.JOB_KIND, str(uid()), {"scope": "all"})
    w = worker(wh, q)
    monkeypatch.setattr(q, "heartbeat", lambda *a, **k: False)
    res = w.run_once()
    w.close()
    assert res.remaining and rows(wh, "SELECT count(*) FROM fact_analysis_game")[0][0] == 0
    assert rows(wh, "SELECT count(*) FROM fact_eval")[0][0] == 0


def test_engine_error_fails_job(wh, q):
    class Broken(FakeEngine):
        def analyse(self, fen, depth, multipv):
            raise ValueError("kaputt")

    j, _ = q.enqueue(an.JOB_KIND, str(uid()), {"scope": "all"})
    w = an.AnalysisWorker(wh, q, FAKE, factory=Broken, processes=1)
    with pytest.raises(ValueError):
        w.run_once()
    w.close()
    err = q.get(j.id).error
    assert q.get(j.id).status == "queued" and "Details im Server-Log" in err and "kaputt" not in err


def test_engine_pool_replaces_crashed_engine():
    made = []

    class Flaky(FakeEngine):
        def __init__(self):
            made.append(self)
            self.crash = len(made) == 1

        def analyse(self, fen, depth, multipv):
            if self.crash:
                raise chess.engine.EngineTerminatedError("weg")
            return super().analyse(fen, depth, multipv)

    pool = an.EnginePool(Flaky, 1)
    out = pool.evaluate([(1, chess.STARTING_FEN)], 12, 2)
    pool.close()
    assert len(made) == 2 and len(out[1]) == 2


# ───────── Status und Einstellung


def test_status_and_eta(wh, q):
    st = an.status(wh, uid(), "all", FAKE, None, 2)
    assert st["state"] == "idle" and st["games"] == {"total": 4, "pass1": 0, "pass2": 0, "analysed": 0}
    assert st["positions"]["total"] > 0 and st["positions"]["evaluated"] == 0 and st["eta_seconds"] > 0
    assert st["engine"]["versions"]["pass1"] == "sf0-native-k120-mpv2-f1"
    q.enqueue(an.JOB_KIND, str(uid()), {"scope": "all"})
    w = worker(wh, q)
    w.run()
    w.close()
    st = an.status(wh, uid(), "all", FAKE, q.latest(an.JOB_KIND, str(uid())), 2, w.rates)
    assert st["state"] == "done" and st["games"]["analysed"] == 4 and st["eta_seconds"] == 0
    assert st["positions"]["evaluated"] == st["positions"]["total"]
    none = an.status(wh, uid(), "all", None, None, 2, engine_error="fehlt")
    assert none["engine"] == {"available": False, "error": "fehlt"} and none["games"]["analysed"] == 4


def test_status_without_warehouse(tmp_path):
    from opening_trainer.warehouse import Warehouse

    st = an.status(Warehouse(tmp_path / "nichts.duckdb"), uuid.uuid4(), "latest500", FAKE, None, 1)
    assert st["games"]["total"] == 0 and st["eta_seconds"] is None


def test_scope_setting():
    from opening_trainer.accounts import local

    local.ensure_local_user()
    assert an.get_scope(uid()) == "latest500"
    an.set_scope(uid(), "all")
    assert an.get_scope(uid()) == "all"
    an.set_scope(uid(), "latest500")
    assert an.get_scope(uid()) == "latest500"
    with pytest.raises(ValueError):
        an.set_scope(uid(), "alles")
    assert an.get_scope(uuid.uuid4()) == "latest500"


# ───────── API


@pytest.fixture
def client(wh):
    with TestClient(create_app()) as c:
        yield c


def wait_done(c, timeout=20):
    end = time.monotonic() + timeout
    while time.monotonic() < end:
        st = c.get("/api/analysis/status").json()
        if st["state"] in ("done", "failed") and not st["worker"]["running"]:
            return st
        time.sleep(0.05)
    raise AssertionError(st)


def test_api_start_and_status(client):
    st = client.get("/api/analysis/status").json()
    assert st["state"] == "idle" and st["scope"] == "latest500" and st["games"]["total"] == 4
    assert st["engine"]["name"] == "Fake-Engine"
    r = client.post("/api/analysis/start", json={"scope": "all"})
    assert r.status_code == 202 and r.json()["scope"] == "all"
    st = wait_done(client)
    assert st["state"] == "done" and st["games"]["analysed"] == 4 and st["worker"]["error"] is None
    assert an.get_scope(uid()) == "all"
    assert client.post("/api/analysis/start", json={"scope": "alles"}).status_code == 422
    assert client.post("/api/analysis/start").status_code == 202  # ohne Body: gespeicherter Umfang
    assert wait_done(client)["scope"] == "all"


def test_api_engine_missing(client, monkeypatch):
    def missing():
        raise eng.EngineUnavailable("kein Stockfish")

    monkeypatch.setattr(analysis_api, "engine_provider", missing)
    assert client.post("/api/analysis/start").status_code == 503
    st = client.get("/api/analysis/status").json()
    assert st["engine"] == {"available": False, "error": "Stockfish ist nicht verfügbar. Bitte Installation prüfen."}


def test_worker_off(client, monkeypatch):
    monkeypatch.setenv(analysis_api.WORKER_ENV, "off")
    assert client.post("/api/analysis/start").status_code == 202
    st = client.get("/api/analysis/status").json()
    assert st["state"] == "queued" and not st["worker"]["running"]


def test_api_stop_and_continue(client, q, monkeypatch):
    """Anhalten beendet auch einen laufenden Auftrag; ein neuer Start macht weiter."""
    monkeypatch.setenv(analysis_api.WORKER_ENV, "off")
    client.post("/api/analysis/start", json={"scope": "all"})
    job = q.claim("rechner:1:1", (an.JOB_KIND,))
    st = client.post("/api/analysis/stop").json()
    assert st["state"] == "failed" and st["job"]["error"] == jobs.CANCELLED
    assert not q.heartbeat(job.id, "rechner:1:1")  # der Worker verwirft sein Paket
    assert not q.requeue(job.id, "rechner:1:1")
    monkeypatch.delenv(analysis_api.WORKER_ENV)
    client.post("/api/analysis/start")
    assert wait_done(client)["games"]["analysed"] == 4


def test_api_status_scope(client):
    assert client.get("/api/analysis/status?scope=all").json()["scope"] == "all"
    assert client.get("/api/analysis/status").json()["scope"] == "latest500"  # nichts gespeichert


def test_api_single_game(client, wh, monkeypatch):
    """Eine Partie sofort: nur sie wird gerechnet, mit Klassen und Genauigkeit beider Seiten."""
    monkeypatch.setattr(an, "SINGLE_STEP", 3)
    schreib, eintraege = an.write_results, []
    monkeypatch.setattr(an, "write_results", lambda *a, **k: (eintraege.append(len(a[3])), schreib(*a, **k))[1])
    key = rows(wh, "SELECT game_key FROM fact_game ORDER BY end_time DESC LIMIT 1")[0][0]
    url = f"/api/analysis/game/{key}"
    assert client.get(url + "/moves").json()["state"] is None
    assert client.post(url).status_code == 202
    end = time.monotonic() + 20
    while (res := client.get(url + "/moves").json())["state"] != "done" and time.monotonic() < end:
        time.sleep(0.05)
    assert res["state"] == "done" and res["source"] == "stored" and set(res["accuracy"]) == {"w", "b"}
    assert rows(wh, "SELECT DISTINCT game_key FROM fact_analysis_game") == [(key,)]
    assert eintraege == [0, 0, 1, 1]  # 8 Stellungen in zwei Schritten (3, 5), dann die Einträge beider Durchgänge
    assert client.get("/api/analysis/status").json()["state"] == "idle"  # der große Lauf hat nicht begonnen
    assert client.post("/api/analysis/game/gibtsnicht").status_code == 404


def test_runner_picks_up_job_while_stopping(client, monkeypatch):
    """Ein Auftrag, der kommt, während der Thread gerade endet, bleibt nicht liegen."""
    closing, go = threading.Event(), threading.Event()
    orig = an.AnalysisWorker.close

    def slow(self):
        orig(self)
        closing.set()
        go.wait(10)

    monkeypatch.setattr(an.AnalysisWorker, "close", slow)
    client.post("/api/analysis/start", json={"scope": "latest500"})
    assert closing.wait(20)
    client.post("/api/analysis/start", json={"scope": "all"})
    go.set()
    assert wait_done(client)["state"] == "done"


def test_warmup_keeps_engines_ready(client, wh, monkeypatch):
    """Vorwärmen startet die Engines einmal, der nächste Auftrag nutzt denselben Worker."""
    monkeypatch.setattr(analysis_api, "IDLE_S", 30.0)
    assert client.post("/api/analysis/warmup").json() == {"started": True}
    end = time.monotonic() + 10
    while not analysis_api.runner.worker and time.monotonic() < end:
        time.sleep(0.02)
    worker = analysis_api.runner.worker
    assert client.get("/api/analysis/status").json()["state"] == "idle"  # Vorwärmen rechnet nichts
    client.post("/api/analysis/start", json={"scope": "all"})
    while (st := client.get("/api/analysis/status").json())["state"] != "done" and time.monotonic() < end + 10:
        time.sleep(0.05)
    assert st["games"]["analysed"] == 4
    assert analysis_api.runner.worker is worker and analysis_api.runner.running()
    analysis_api.runner.shutdown()
    assert not analysis_api.runner.running()


def test_resume_on_startup(wh, q):
    q.enqueue(an.JOB_KIND, str(uid()), {"scope": "all"})
    with TestClient(create_app()) as c:
        assert wait_done(c)["games"]["analysed"] == 4


# ───────── Browser-Beiträge


def contrib_item(board, **kw):
    m = sorted(board.legal_moves, key=lambda x: x.uci())[0].uci()
    d = {
        "position_hash": str(chess.polyglot.zobrist_hash(board)),
        "fen": board.fen(),
        "depth": 12,
        "multipv": 1,
        "cp": 25,
        "pv": [m],
    }
    d.update(kw)
    return d


def test_contrib_local_off(client):
    r = client.post(
        "/api/analysis/contrib", json={"engine_version": "sf19lite-d12-mpv2-f1", "evals": [contrib_item(chess.Board())]}
    )
    assert r.status_code == 403


def test_contrib_checks(client, wh, monkeypatch):
    monkeypatch.setenv(an.CONTRIB_ENV, "1")
    start = chess.Board()
    after_e4 = chess.Board()
    after_e4.push_san("e4")
    stranger = chess.Board("8/8/8/4k3/8/8/4K3/4R3 w - - 0 1")
    evals = [
        contrib_item(start),  # 0 ok
        contrib_item(after_e4, cp=None, mate=-3),  # 1 ok (Matt-Wert)
        contrib_item(start, position_hash="123"),  # 2 Hash passt nicht
        contrib_item(stranger),  # 3 nicht in meinen Partien
        contrib_item(start, cp=20000),  # 4 Wertebereich
        contrib_item(start, depth=30),  # 5 falsche Tiefe
        contrib_item(start, pv=["e2e5"]),  # 6 illegal
        contrib_item(start, mate=2),  # 7 cp und mate
        contrib_item(start, fen="kaputt"),  # 8
        contrib_item(start, multipv=3),  # 9 MultiPV zu groß für d12-mpv2
    ]
    r = client.post("/api/analysis/contrib", json={"engine_version": "sf19lite-d12-mpv2-f1", "evals": evals})
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["accepted"] == 2
    assert [x["index"] for x in body["rejected"]] == list(range(2, 10))
    assert "FEN" in body["rejected"][0]["reason"] and "Partien" in body["rejected"][1]["reason"]
    got = rows(wh, "SELECT user_id, engine_version, cp, mate FROM fact_eval_contrib ORDER BY mate NULLS FIRST")
    assert got == [(uid(), "sf19lite-d12-mpv2-f1", 25, None), (uid(), "sf19lite-d12-mpv2-f1", None, -3)]
    assert rows(wh, "SELECT count(*) FROM fact_eval")[0][0] == 0  # nie in die gemeinsame Tabelle
    # gleiche Bewertung nochmal: idempotent
    assert (
        client.post(
            "/api/analysis/contrib", json={"engine_version": "sf19lite-d12-mpv2-f1", "evals": evals[:1]}
        ).json()["accepted"]
        == 1
    )
    assert rows(wh, "SELECT count(*) FROM fact_eval_contrib")[0][0] == 2
    bad = client.post("/api/analysis/contrib", json={"engine_version": "sf19-native-d12-mpv2-f1", "evals": evals[:1]})
    assert bad.status_code == 422
    assert (
        client.post("/api/analysis/contrib", json={"engine_version": "sf19lite-d12-mpv2-f1", "evals": []}).status_code
        == 422
    )


def test_contrib_rate_limit(client, monkeypatch):
    monkeypatch.setenv(an.CONTRIB_ENV, "1")
    monkeypatch.setattr(an, "contrib_bucket", an.TokenBucket(3, 0.0))
    body = {"engine_version": "sf19lite-d12-mpv2-f1", "evals": [contrib_item(chess.Board())] * 2}
    assert client.post("/api/analysis/contrib", json=body).status_code == 200
    assert client.post("/api/analysis/contrib", json=body).status_code == 429


def test_token_bucket_refills():
    b = an.TokenBucket(10, 1.0)
    assert b.take("u", 10, now=0) and not b.take("u", 1, now=0)
    assert b.take("u", 5, now=5) and not b.take("u", 1, now=5)
    assert b.take("v", 1, now=5)


def test_contrib_enabled_defaults(monkeypatch):
    monkeypatch.delenv(an.CONTRIB_ENV, raising=False)
    assert not an.contrib_enabled()
    monkeypatch.setenv(an.CONTRIB_ENV, "1")
    assert an.contrib_enabled()
    monkeypatch.setenv(an.CONTRIB_ENV, "0")
    assert not an.contrib_enabled()


# ───────── Engine-Wahl und Befehl


def test_engine_detect_env(monkeypatch, tmp_path):
    monkeypatch.setenv(eng.STOCKFISH_ENV, str(tmp_path / "gibtsnicht"))
    with pytest.raises(eng.EngineUnavailable):
        eng.detect()
    monkeypatch.delenv(eng.STOCKFISH_ENV)
    monkeypatch.setenv("PATH", str(tmp_path))
    monkeypatch.setattr(accuracy, "find_engine", lambda: (_ for _ in ()).throw(accuracy.EngineError("kein Node")))
    with pytest.raises(eng.EngineUnavailable, match="kein Node"):
        eng.detect()
    monkeypatch.setattr(accuracy, "find_engine", lambda: ("/usr/bin/node", tmp_path / "sf.js"))
    spec = eng.detect()
    assert spec.kind == "wasm" and spec.version(12, 2) == "sf19lite-k12-mpv2-f1"
    assert spec.version(18, 3) == "sf19lite-k18-mpv3-f1" and spec.cwd == str(tmp_path)
    assert 1 <= eng.default_processes() <= 4


def test_engine_never_hangs():
    """Matt in 1 mit MultiPV 3 erreicht eine feste Tiefe nie: Die Knoten begrenzen den Lauf."""
    try:
        spec = eng.detect()
    except eng.EngineUnavailable:
        pytest.skip("keine Engine gefunden")
    e = spec.start()
    try:
        lines = e.analyse("1n2kb1r/p4ppp/4q3/4p1B1/4P3/8/PPP2PPP/2KR4 w k - 0 17", 20, 3)
    finally:
        e.close()
    assert lines[0].mate == 1 and lines[0].best_move == "d1d8" and len(lines) == 3


def test_terminal_lines():
    mate = chess.Board("rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3")
    assert eng.terminal_lines(mate) == [Line(1, -10000, 0, (), 0)]
    stale = chess.Board("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1")
    assert eng.terminal_lines(stale) == [Line(1, 0, None, (), 0)]
    assert eng.terminal_lines(chess.Board()) is None


def test_cli_analyse(wh, monkeypatch, capsys):
    monkeypatch.setattr(eng, "detect", lambda: FAKE)
    wh.close()  # der Befehl öffnet selbst (eigener Prozess in echt)
    monkeypatch.setattr("sys.argv", ["trainer", "analyse", "run", "--max", "2", "--scope", "all", "--jobs", "2"])
    with pytest.raises(SystemExit) as e:
        cli.main()
    assert e.value.code == 0
    out = capsys.readouterr().out
    assert "Fake-Engine, 2 Prozesse, Umfang all, höchstens 2 Partien" in out and "Durchgang 2: 2 Partien" in out
    monkeypatch.setattr("sys.argv", ["trainer", "analyse", "status"])
    with pytest.raises(SystemExit) as e:
        cli.main()
    out = capsys.readouterr().out
    assert e.value.code == 0 and "Partien: 2/4 fertig" in out and "Umfang: all" in out


def test_cli_analyse_without_warehouse(monkeypatch, capsys):
    monkeypatch.setattr("sys.argv", ["trainer", "analyse", "status"])
    with pytest.raises(SystemExit) as e:
        cli.main()
    assert e.value.code == 0 and "Noch kein Warehouse" in capsys.readouterr().out


# ───────── Integration mit echter Engine (nativ oder WASM), sonst übersprungen


def _real_spec():
    try:
        return eng.detect()
    except eng.EngineUnavailable:
        return None


@pytest.mark.engine
def test_integration_real_engine():
    if not (os.environ.get(eng.STOCKFISH_ENV) or shutil.which("stockfish") or shutil.which("node")):
        pytest.skip("keine Engine (OPENING_TRAINER_STOCKFISH, stockfish im PATH oder Node mit WASM)")
    spec = _real_spec()
    if spec is None:
        pytest.skip("keine Engine gefunden")
    e = spec.start()
    try:
        out = e.analyse(chess.STARTING_FEN, 120, 2)
        again = e.analyse(chess.STARTING_FEN, 120, 2)
        mate = e.analyse("6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1", 12, 1)
    finally:
        e.close()
    assert [x.multipv for x in out] == [1, 2] and all(x.depth >= 12 for x in out)
    assert abs(out[0].cp) < 150 and out[0].best_move in {m.uci() for m in chess.Board().legal_moves}
    assert out == again  # Threads = 1, ucinewgame: reproduzierbar
    assert mate[0].mate == 1 and mate[0].best_move == "d1d8"
    assert spec.version(12, 2).endswith("-k12-mpv2-f1")


# ───────── L14: Registry der Durchgänge


def test_pass_values_are_stable():
    from opening_trainer.warehouse.passes import Pass

    assert [int(p) for p in Pass] == [1, 2, 3, 4, 5]  # gespeichert in fact_analysis_game.pass und im Job-Fortschritt
    assert (Pass.ENGINE_FAST, Pass.ENGINE_DEEP, Pass.CLASSIFY, Pass.ENDGAMES, Pass.STRUCTURE) == (1, 2, 3, 4, 5)


def test_registry_order_and_completeness():
    from opening_trainer.warehouse.passes import Pass, engineless_passes

    reg = engineless_passes()
    assert [p.pass_no for p in reg] == [Pass.CLASSIFY, Pass.ENDGAMES, Pass.STRUCTURE]
    assert [p.before_engine for p in reg] == [True, False, False]  # Zugklassen vor, der Rest nach der Engine
    assert len({p.pass_no for p in reg}) == len(reg)
    assert not {p.pass_no for p in reg} & {Pass.ENGINE_FAST, Pass.ENGINE_DEEP}
    assert all(p.label and "{games}" in p.cli_text for p in reg)


def test_fake_pass_needs_no_change_in_chunk(wh, q):
    """Eine zusätzliche Auswertung ohne Engine läuft allein durch einen Registry-Eintrag (nach Engine und Struktur)."""
    from opening_trainer.warehouse.passes import EnginelessPass, engineless_passes

    todo = ["g1", "g2"]
    ran: list[list[str]] = []
    fake = EnginelessPass(
        99,
        "Fake",
        "  Fake: {games}",
        False,  # type: ignore[arg-type]
        lambda cur, uid_, limit, v1, v2, n: list(todo),
        lambda cur, v1, v2: ["u"],
        lambda cur, uid_, games, v1, v2: (ran.append(list(games)), todo.clear(), len(games))[2],
    )
    q.enqueue(an.JOB_KIND, str(uid()), {"scope": "all"})
    w = worker(wh, q)
    w.passes = lambda: (*engineless_passes(), fake)  # type: ignore[method-assign]
    seen = []
    w.on_chunk = lambda r: seen.append(r.pass_no)
    try:
        w.run()
    finally:
        w.close()
    assert ran == [["g1", "g2"]] and seen[-1] == 99 and seen.count(99) == 1
    assert q.latest(an.JOB_KIND, str(uid())).status == "done"
