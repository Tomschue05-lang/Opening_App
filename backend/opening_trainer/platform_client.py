"""Ein gemeinsamer HTTP-Client für externe Schach-Plattformen (Task P9).

Alle Abrufe bei chess.com, Lichess und dem Lichess-Explorer laufen hier durch, damit die Regeln der Plattformen
an einer Stelle und für jeden Host gleich gelten:

- **Eine Grenze je Host:** ``concurrency`` Anfragen gleichzeitig (chess.com und Lichess: eine), gültig für alle
  Threads im Prozess. Die Sperre wird für die ganze Anfrage gehalten, auch beim Warten zwischen Wiederholungen
  und solange eine gestreamte Antwort gelesen wird.
- **Token-Bucket** je Host: ``rate`` Anfragen pro Sekunde, Spitze bis ``burst`` (``rate = 0``: unbegrenzt).
- **Backoff** bei 429 und 5xx sowie bei Netzfehlern: ``Retry-After`` (Sekunden) wird eingehalten, sonst
  exponentiell bzw. fester Wert bei 429, jeweils mit Jitter, gedeckelt auf ``max_wait``.
- **Circuit-Breaker:** nach ``breaker_threshold`` fehlgeschlagenen Anfragen in Folge ist der Host
  ``breaker_cooldown`` Sekunden offen (``CircuitOpen``, ohne Netzzugriff); danach darf eine Probe durch.
- **Ein User-Agent** für alle, generisch und ohne persönliche Daten.
- **Offline:** ``OPENING_TRAINER_OFFLINE`` schaltet jeden Abruf ab (``PlatformOffline``).

Anwendungsfehler wie 404 sind keine Störung des Hosts und zählen für den Breaker nicht. ``stream`` liefert die
Antwort ungelesen (NDJSON), ``get`` liest sie ganz. Beide geben auch nach ausgeschöpften Wiederholungen die letzte
Antwort zurück, auch bei 429 oder 5xx: Der Aufrufer entscheidet über seine Meldung.
"""

from __future__ import annotations

import contextlib
import os
import random
import threading
import time
from collections.abc import Callable, Iterator, Mapping
from contextlib import contextmanager
from dataclasses import dataclass, replace
from email.utils import parsedate_to_datetime
from typing import Any

import httpx

USER_AGENT = "Opening-Trainer (+https://github.com/Tomschue05-lang/Opening_App)"
OFFLINE_ENV = "OPENING_TRAINER_OFFLINE"

IPV6_ENV = "OPENING_TRAINER_IPV6"
CHESSCOM = "api.chess.com"
CHESSCOM_IMAGES = "images.chesscomfiles.com"  # nur Profilbilder
LICHESS = "lichess.org"
EXPLORER = "explorer.lichess.ovh"


class PlatformError(Exception):
    """Basis aller Fehler dieses Moduls."""


class PlatformOffline(PlatformError):
    """``OPENING_TRAINER_OFFLINE`` ist gesetzt."""


class CircuitOpen(PlatformError):
    """Der Host ist nach wiederholten Fehlern vorübergehend gesperrt; ``retry_in`` Sekunden bis zur nächsten Probe."""

    def __init__(self, host: str, retry_in: float):
        super().__init__(f"{host} antwortet wiederholt nicht, nächster Versuch in {int(retry_in) + 1} s")
        self.host = host
        self.retry_in = retry_in


class PlatformNetworkError(PlatformError):
    """Verbindung, Zeitüberschreitung o. Ä. auch nach allen Wiederholungen (``__cause__`` = httpx-Fehler)."""


@dataclass(frozen=True)
class HostConfig:
    """Regeln eines Hosts. Alle Zeiten in Sekunden."""

    concurrency: int = 1
    rate: float = 1.0  # Token je Sekunde, 0 = unbegrenzt
    burst: int = 1
    max_attempts: int = 3  # Versuche insgesamt, 1 = keine Wiederholung
    base_wait: float = 2.0  # Backoff bei 5xx/Netzfehler: base_wait * 2**(Versuch-1)
    rate_limit_wait: float = 2.0  # 429 ohne Retry-After: rate_limit_wait * Versuch
    max_wait: float = 30.0  # Deckel für jede Wartezeit (auch Retry-After)
    jitter: float = 0.25  # Zuschlag bis zu diesem Anteil der Wartezeit (nicht bei Retry-After)
    breaker_threshold: int = 5
    breaker_cooldown: float = 60.0
    connect_timeout: float = 15.0
    read_timeout: float = 15.0


#: Standardwerte je Host. chess.com: seriell, großzügig; Lichess bittet um eine Anfrage zugleich und eine Minute
#: Pause nach 429; der Explorer ist langsamer und wird nur von Skripten und der Maia-Zugwahl genutzt.
DEFAULTS: dict[str, HostConfig] = {
    CHESSCOM: HostConfig(rate=2.0, burst=2, max_attempts=4, rate_limit_wait=2.0, max_wait=30.0, read_timeout=15.0),
    CHESSCOM_IMAGES: HostConfig(rate=2.0, burst=2, max_attempts=2, max_wait=10.0),
    LICHESS: HostConfig(
        rate=1.0, burst=1, max_attempts=2, rate_limit_wait=60.0, max_wait=120.0, jitter=0.1, read_timeout=60.0
    ),
    EXPLORER: HostConfig(
        rate=0.9,
        burst=1,
        max_attempts=5,
        base_wait=5.0,
        rate_limit_wait=61.0,
        max_wait=120.0,
        jitter=0.1,
        read_timeout=30.0,
    ),
}
FALLBACK = HostConfig()

# Hooks für Tests (Uhr, Schlaf, Zufall); die Module der Plattformen reichen ihr eigenes ``sleep`` je Aufruf durch.
_now: Callable[[], float] = time.monotonic
_random: Callable[[], float] = random.random


def _sleep(seconds: float) -> None:
    time.sleep(seconds)


class _Host:
    """Laufender Zustand eines Hosts: Sperre, Bucket, Breaker."""

    def __init__(self, name: str, cfg: HostConfig):
        self.name = name
        self.cfg = cfg
        self.slots = threading.BoundedSemaphore(max(1, cfg.concurrency))
        self.state = threading.Lock()  # schützt Bucket und Breaker, nie über ein Netz oder einen Schlaf gehalten
        self.tokens = float(cfg.burst)
        self.stamp = _now()
        self.failures = 0
        self.open_until = 0.0
        self.probing = False
        self.probe_started = 0.0

    # Token-Bucket
    def take_token(self) -> float:
        """Nimmt ein Token und gibt die Wartezeit zurück, die der Aufrufer danach noch einhalten muss."""
        if self.cfg.rate <= 0:
            return 0.0
        with self.state:
            now = _now()
            self.tokens = min(float(self.cfg.burst), self.tokens + (now - self.stamp) * self.cfg.rate)
            self.stamp = now
            self.tokens -= 1.0
            return 0.0 if self.tokens >= 0 else -self.tokens / self.cfg.rate

    # Circuit-Breaker
    def check_breaker(self) -> None:
        with self.state:
            if self.failures < self.cfg.breaker_threshold:
                return
            now = _now()
            left = self.open_until - now
            # Eine Probe, die nie mit record() endet (z. B. Fehler vor der Anfrage), gilt nach der Abkühlzeit als
            # verloren; sonst bliebe der Host für immer gesperrt.
            stale = self.probing and now - self.probe_started > self.cfg.breaker_cooldown
            if left > 0 or (self.probing and not stale):
                raise CircuitOpen(self.name, max(left, 0.0))
            self.probing = True  # halboffen: genau eine Probe
            self.probe_started = now

    def record(self, ok: bool) -> None:
        with self.state:
            self.probing = False
            if ok:
                self.failures = 0
                return
            self.failures += 1
            if self.failures >= self.cfg.breaker_threshold:
                self.open_until = _now() + self.cfg.breaker_cooldown


_hosts: dict[str, _Host] = {}
_overrides: dict[str, HostConfig] = {}
_registry = threading.Lock()


def config(host: str) -> HostConfig:
    return _overrides.get(host) or DEFAULTS.get(host) or FALLBACK


def configure(host: str, **changes: Any) -> HostConfig:
    """Werte eines Hosts ändern (Betrieb, Tests). Setzt den Zustand dieses Hosts zurück."""
    cfg = replace(config(host), **changes)
    with _registry:
        _overrides[host] = cfg
        _hosts.pop(host, None)
    return cfg


def reset(*, throttle: bool = True) -> None:
    """Alle Hosts auf Standard und frischen Zustand. ``throttle=False``: ohne Token-Bucket (für Tests)."""
    with _registry:
        _overrides.clear()
        _hosts.clear()
        if not throttle:
            for h in (*DEFAULTS, ""):
                _overrides[h] = replace(config(h) if h else FALLBACK, rate=0.0)


def _host(name: str) -> _Host:
    with _registry:
        h = _hosts.get(name)
        if h is None:
            h = _hosts[name] = _Host(name, config(name))
        return h


def host_of(url: str) -> str:
    return httpx.URL(url).host


def new_client(host: str | None = None, *, accept: str | None = None) -> httpx.Client:
    """Ein httpx-Client mit gemeinsamem User-Agent, Timeouts des Hosts und ohne Weiterleitungen."""
    cfg = config(host or "")
    headers = {"User-Agent": USER_AGENT}
    if accept:
        headers["Accept"] = accept
    # httpx probiert ohne „Happy Eyeballs“ erst IPv6: Ist IPv6 nur scheinbar da (Verbindung versandet), wartet jede
    # Verbindung bis zum Timeout (gemessen ca. 24 s, ein Sync dauerte so über eine Minute). Darum IPv4, außer
    # OPENING_TRAINER_IPV6=1 (reine IPv6-Netze).
    transport = None if os.environ.get(IPV6_ENV) == "1" else httpx.HTTPTransport(local_address="0.0.0.0")  # noqa: S104
    return httpx.Client(
        headers=headers,
        timeout=httpx.Timeout(cfg.connect_timeout, read=cfg.read_timeout),
        follow_redirects=False,
        transport=transport,
    )


def retry_after(r: httpx.Response) -> float | None:
    """``Retry-After`` als Sekunden (Zahl oder HTTP-Datum); ``None``, wenn fehlt oder unlesbar."""
    raw = r.headers.get("Retry-After", "").strip()
    if not raw:
        return None
    with contextlib.suppress(ValueError):
        return max(float(raw), 0.0)
    try:
        when = parsedate_to_datetime(raw)
        return max(when.timestamp() - time.time(), 0.0)
    except (TypeError, ValueError):
        return None


def _wait_for(cfg: HostConfig, attempt: int, r: httpx.Response | None) -> float:
    """Wartezeit nach Versuch ``attempt`` (ab 1). ``Retry-After`` gilt genau (nur gedeckelt), sonst mit Jitter."""
    if r is not None and r.status_code == 429:
        ra = retry_after(r)
        if ra is not None:
            return min(ra, cfg.max_wait)
        base = cfg.rate_limit_wait * attempt
    else:
        ra = retry_after(r) if r is not None else None
        if ra is not None:
            return min(ra, cfg.max_wait)
        base = cfg.base_wait * 2 ** (attempt - 1)
    return min(base * (1 + cfg.jitter * _random()), cfg.max_wait)


def _retryable(status: int) -> bool:
    return status == 429 or status >= 500


@contextmanager
def stream(
    url: str,
    *,
    method: str = "GET",
    params: Mapping[str, str | int | float | bool | None] | None = None,
    headers: Mapping[str, str] | None = None,
    accept: str | None = None,
    client_factory: Callable[[], httpx.Client] | None = None,
    sleep: Callable[[float], None] | None = None,
    max_attempts: int | None = None,
) -> Iterator[httpx.Response]:
    """Anfrage mit allen Regeln; liefert die (ungelesene) Antwort, die Sperre bleibt bis zum Ende des ``with``.

    Raises ``PlatformOffline``, ``CircuitOpen``, ``PlatformNetworkError``. HTTP-Fehlerstatus kommen als Antwort zurück.
    """
    if os.environ.get(OFFLINE_ENV):
        raise PlatformOffline(f"Netzzugriffe sind abgeschaltet ({OFFLINE_ENV})")
    name = host_of(url)
    host = _host(name)
    cfg = host.cfg
    attempts = max(1, max_attempts if max_attempts is not None else cfg.max_attempts)
    pause = sleep or (lambda s: _sleep(s))
    host.check_breaker()
    make_client = client_factory or (lambda: new_client(name, accept=accept))
    with host.slots, make_client() as client:
        for attempt in range(1, attempts + 1):
            wait = host.take_token()
            if wait > 0:
                pause(wait)
            last = attempt == attempts
            cm = client.stream(method, url, params=params, headers=dict(headers) if headers else None)
            try:
                r = cm.__enter__()
            except httpx.HTTPError as e:
                if last:
                    host.record(False)
                    raise PlatformNetworkError(f"{name} nicht erreichbar: {type(e).__name__}") from e
                pause(_wait_for(cfg, attempt, None))
                continue
            if _retryable(r.status_code) and not last:
                delay = _wait_for(cfg, attempt, r)
                cm.__exit__(None, None, None)
                pause(delay)
                continue
            host.record(not _retryable(r.status_code))
            try:
                yield r
            finally:
                cm.__exit__(None, None, None)
            return


def get(url: str, **kwargs) -> httpx.Response:
    """Wie ``stream``, liest aber den ganzen Körper; die Antwort ist danach frei verwendbar."""
    try:
        with stream(url, **kwargs) as r:
            r.read()
            return r
    except httpx.HTTPError as e:  # Lesefehler mitten im Körper
        raise PlatformNetworkError(f"{host_of(url)} nicht erreichbar: {type(e).__name__}") from e
