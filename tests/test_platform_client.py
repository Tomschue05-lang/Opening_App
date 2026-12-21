"""P9: gemeinsamer Plattform-Client. Keine echten Netzaufrufe: httpx.MockTransport, eigene Uhr, eigener Schlaf."""

import threading

import httpx
import pytest
from opening_trainer import platform_client as pc

URL = "https://api.chess.com/pub/player/x/games/archives"
LI = "https://lichess.org/api/games/user/x"


class Clock:
    """Künstliche Uhr: ``sleep`` rückt sie vor und merkt sich die Wartezeiten."""

    def __init__(self):
        self.t = 1000.0
        self.slept: list[float] = []

    def now(self):
        return self.t

    def sleep(self, s):
        self.slept.append(s)
        self.t += s


@pytest.fixture
def clock(monkeypatch):
    monkeypatch.delenv("OPENING_TRAINER_OFFLINE", raising=False)
    c = Clock()
    monkeypatch.setattr(pc, "_now", c.now)
    monkeypatch.setattr(pc, "_random", lambda: 0.0)  # kein Jitter, damit die Werte genau sind
    pc.reset()
    return c


def factory(handler):
    return lambda: httpx.Client(transport=httpx.MockTransport(handler))


def test_token_bucket_spitze_und_rate(clock):
    pc.configure(pc.CHESSCOM, rate=2.0, burst=2)
    ok = factory(lambda req: httpx.Response(200, json={}))
    for _ in range(4):
        pc.get(URL, client_factory=ok, sleep=clock.sleep)
    # 2 sofort (Spitze), dann je 0,5 s Abstand bei 2 Anfragen pro Sekunde
    assert clock.slept == [0.5, 0.5]


def test_token_bucket_fuellt_sich_wieder(clock):
    pc.configure(pc.CHESSCOM, rate=1.0, burst=1)
    ok = factory(lambda req: httpx.Response(200))
    pc.get(URL, client_factory=ok, sleep=clock.sleep)
    clock.t += 5
    pc.get(URL, client_factory=ok, sleep=clock.sleep)
    assert clock.slept == []


def test_backoff_beachtet_retry_after(clock):
    pc.configure(pc.CHESSCOM, rate=0.0, max_attempts=4)
    answers = iter([httpx.Response(429, headers={"Retry-After": "7"}), httpx.Response(503),
                    httpx.Response(200, json={"ok": 1})])
    r = pc.get(URL, client_factory=factory(lambda req: next(answers)), sleep=clock.sleep)
    assert r.json() == {"ok": 1}
    assert clock.slept == [7.0, 4.0]  # Retry-After genau; 5xx: base_wait 2 * 2**1


def test_backoff_ohne_retry_after_und_deckel(clock):
    pc.configure(pc.CHESSCOM, rate=0.0, max_attempts=3, rate_limit_wait=20.0, max_wait=30.0)
    r = pc.get(URL, client_factory=factory(lambda req: httpx.Response(429)), sleep=clock.sleep)
    assert r.status_code == 429  # nach allen Versuchen die letzte Antwort
    assert clock.slept == [20.0, 30.0]  # 20*1, 20*2 gedeckelt auf 30
    pc.configure(pc.CHESSCOM, rate=0.0, max_attempts=2)
    clock.slept.clear()
    pc.get(URL, client_factory=factory(lambda req: httpx.Response(429, headers={"Retry-After": "999"})),
           sleep=clock.sleep)
    assert clock.slept == [30.0]


def test_netzfehler_wird_wiederholt_dann_fehler(clock):
    pc.configure(pc.CHESSCOM, rate=0.0, max_attempts=3)
    calls = []

    def boom(req):
        calls.append(1)
        raise httpx.ConnectError("down")

    with pytest.raises(pc.PlatformNetworkError):
        pc.get(URL, client_factory=factory(boom), sleep=clock.sleep)
    assert len(calls) == 3 and clock.slept == [2.0, 4.0]


def test_404_ist_kein_fehler_des_hosts(clock):
    pc.configure(pc.CHESSCOM, rate=0.0, breaker_threshold=2)
    for _ in range(5):
        r = pc.get(URL, client_factory=factory(lambda req: httpx.Response(404)), sleep=clock.sleep)
        assert r.status_code == 404


def test_circuit_breaker_oeffnet_und_schliesst(clock):
    pc.configure(pc.CHESSCOM, rate=0.0, max_attempts=1, breaker_threshold=3, breaker_cooldown=60.0)
    state = {"code": 500, "calls": 0}

    def handler(req):
        state["calls"] += 1
        return httpx.Response(state["code"])

    f = factory(handler)
    for _ in range(3):
        assert pc.get(URL, client_factory=f, sleep=clock.sleep).status_code == 500
    with pytest.raises(pc.CircuitOpen) as e:
        pc.get(URL, client_factory=f, sleep=clock.sleep)
    assert state["calls"] == 3 and 0 < e.value.retry_in <= 60  # offen: kein Netzzugriff
    # anderer Host bleibt unberührt
    assert pc.get(LI, client_factory=f, sleep=clock.sleep).status_code == 500
    clock.t += 61  # Abkühlzeit vorbei: eine Probe darf durch, Erfolg schließt
    state["code"] = 200
    assert pc.get(URL, client_factory=f, sleep=clock.sleep).status_code == 200
    assert pc.get(URL, client_factory=f, sleep=clock.sleep).status_code == 200


def test_circuit_breaker_probe_scheitert_oeffnet_neu(clock):
    pc.configure(pc.CHESSCOM, rate=0.0, max_attempts=1, breaker_threshold=1, breaker_cooldown=10.0)
    f = factory(lambda req: httpx.Response(502))
    pc.get(URL, client_factory=f, sleep=clock.sleep)
    with pytest.raises(pc.CircuitOpen):
        pc.get(URL, client_factory=f, sleep=clock.sleep)
    clock.t += 11
    assert pc.get(URL, client_factory=f, sleep=clock.sleep).status_code == 502  # Probe
    with pytest.raises(pc.CircuitOpen):
        pc.get(URL, client_factory=f, sleep=clock.sleep)


def test_seriell_je_host(clock):
    pc.configure(pc.CHESSCOM, rate=0.0)
    active, peak, lock = [0], [0], threading.Lock()

    def handler(req):
        with lock:
            active[0] += 1
            peak[0] = max(peak[0], active[0])
        threading.Event().wait(0.02)
        with lock:
            active[0] -= 1
        return httpx.Response(200)

    f = factory(handler)
    ts = [threading.Thread(target=lambda: pc.get(URL, client_factory=f, sleep=clock.sleep)) for _ in range(6)]
    [t.start() for t in ts]
    [t.join() for t in ts]
    assert peak[0] == 1


def test_sperre_haelt_waehrend_stream_und_ist_je_host(clock):
    pc.configure(pc.LICHESS, rate=0.0)
    pc.configure(pc.CHESSCOM, rate=0.0)
    ok = factory(lambda req: httpx.Response(200, text="a\nb\n"))
    with pc.stream(LI, client_factory=ok) as r:
        assert list(r.iter_lines()) == ["a", "b"]
        got = []
        t = threading.Thread(target=lambda: (pc.get(LI, client_factory=ok), got.append("li")))
        t.start()
        t.join(0.1)
        assert t.is_alive() and not got  # gleicher Host wartet auf das Ende des Streams
        pc.get(URL, client_factory=ok)  # anderer Host läuft
    t.join(2)
    assert got == ["li"]


def test_offline(clock, monkeypatch):
    monkeypatch.setenv("OPENING_TRAINER_OFFLINE", "1")
    calls = []
    f = factory(lambda req: calls.append(1) or httpx.Response(200))
    with pytest.raises(pc.PlatformOffline):
        pc.get(URL, client_factory=f)
    with pytest.raises(pc.PlatformOffline), pc.stream(URL, client_factory=f):
        pass
    assert calls == []


def test_user_agent_generisch_und_gemeinsam():
    c = pc.new_client(pc.LICHESS, accept="application/x-ndjson")
    assert c.headers["user-agent"] == pc.USER_AGENT and c.headers["accept"] == "application/x-ndjson"
    assert not c.follow_redirects
    assert "@" not in pc.USER_AGENT and pc.USER_AGENT.startswith("Opening-Trainer")


def test_retry_after_datum_und_unsinn():
    assert pc.retry_after(httpx.Response(429, headers={"Retry-After": "abc"})) is None
    assert pc.retry_after(httpx.Response(429)) is None
    assert pc.retry_after(httpx.Response(429, headers={"Retry-After": "Wed, 21 Oct 2015 07:28:00 GMT"})) == 0.0


def test_circuit_breaker_verlorene_probe_sperrt_nicht_dauerhaft(clock):
    pc.configure(pc.CHESSCOM, rate=0.0, max_attempts=1, breaker_threshold=1, breaker_cooldown=10.0)
    fail = factory(lambda req: httpx.Response(500))
    pc.get(URL, client_factory=fail, sleep=clock.sleep)  # öffnet den Breaker
    clock.t += 11

    def boom():
        raise RuntimeError("Client kaputt vor der Anfrage")

    with pytest.raises(RuntimeError):  # Probe beginnt, endet aber nie mit record()
        pc.get(URL, client_factory=boom, sleep=clock.sleep)
    with pytest.raises(pc.CircuitOpen):  # direkt danach: Probe läuft noch
        pc.get(URL, client_factory=fail, sleep=clock.sleep)
    clock.t += 11  # nach der Abkühlzeit gilt die Probe als verloren
    ok = factory(lambda req: httpx.Response(200, json={}))
    assert pc.get(URL, client_factory=ok, sleep=clock.sleep).status_code == 200
