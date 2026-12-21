"""Meistgespielte Züge und Linien je Opening aus der Lichess-Eröffnungsdatenbank (JSON-API).

``trainer stats`` lädt die Zahlen einmal und speichert sie als ``content/<id>/stats.json``;
die App liest nur diese Datei und bleibt damit offline-fähig.

Quelle: ohne Token die Meisterdatenbank (explorer.lichess.ovh/masters, frei zugänglich),
mit ``LICHESS_TOKEN`` die Online-Partien auf Lichess (Blitz bis Klassisch, Elo 1600–2200).
"""

from __future__ import annotations

import heapq
import json
import os
import socket
import time
import tomllib
from datetime import date
from pathlib import Path

import chess
import httpx

from . import platform_client as pc
from .content import Opening, load_all

MASTERS = "https://explorer.lichess.ovh/masters"
LICHESS = "https://explorer.lichess.ovh/lichess"
LINE_PLIES = 6  # Länge der meistgespielten Linien ab der Ausgangsstellung
LINE_COUNT = 8
TOP_MOVES = 6
FETCH_BUDGET = 40  # höchstens so viele Abfragen pro Opening


class Explorer:
    def __init__(self, token: str | None = None, delay: float = 1.1):
        self.token = token
        self.delay = delay
        self.cache: dict[str, dict] = {}

    @property
    def source(self) -> str:
        return "lichess" if self.token else "masters"

    def fetch(self, ucis: list[str]) -> dict:
        key = ",".join(ucis)
        if key in self.cache:
            return self.cache[key]
        params = {"play": key, "moves": 12, "topGames": 0}
        if self.token:
            params |= {
                "variant": "standard",
                "speeds": "blitz,rapid,classical",
                "ratings": "1600,1800,2000,2200",
                "recentGames": 0,
            }
        url = LICHESS if self.token else MASTERS
        headers = {"Accept": "application/json"}
        if self.token:
            headers["Authorization"] = f"Bearer {self.token}"
        time.sleep(self.delay)
        try:
            r = pc.get(url, params=params, headers=headers, client_factory=lambda: _client())
        except pc.PlatformOffline:
            raise
        except pc.PlatformError as e:
            raise RuntimeError(f"Lichess-Explorer nicht erreichbar: {url} ({e})") from e
        if r.status_code == 429:
            raise RuntimeError(f"Lichess-Explorer nicht erreichbar: {url} (429)")
        r.raise_for_status()
        data = r.json()
        self.cache[key] = data
        return data


def _client() -> httpx.Client:
    return pc.new_client(pc.EXPLORER, accept="application/json")


def _prefer_ipv4() -> None:
    """IPv4 zuerst: Ohne funktionierendes IPv6 hängt die Verbindung sonst ca. 20 s pro Verbindung."""
    orig = socket.getaddrinfo

    def getaddrinfo(host, *args, **kwargs):
        res = orig(host, *args, **kwargs)
        return sorted(res, key=lambda r: r[0] != socket.AF_INET)

    socket.getaddrinfo = getaddrinfo


def _wdb(d: dict) -> dict:
    return {"white": d.get("white", 0), "draws": d.get("draws", 0), "black": d.get("black", 0)}


def _total(d: dict) -> int:
    return d.get("white", 0) + d.get("draws", 0) + d.get("black", 0)


def root_moves(o: Opening, content_dir: Path | None = None) -> list[str]:
    """Ausgangsstellung der Statistik (UCI): ``stats_from`` aus der opening.toml, sonst der gemeinsame
    Anfang aller Variationen."""
    if content_dir is not None:
        meta = tomllib.loads((content_dir / o.id / "opening.toml").read_text(encoding="utf-8"))
        if meta.get("stats_from"):
            from .content import _san_moves

            b = chess.Board()
            return [b.push_san(san).uci() for san in _san_moves(meta["stats_from"])]
    lines = [[m.uci for m in v.moves] for v in o.variations]
    if not lines:
        return []
    prefix = []
    for col in zip(*lines, strict=False):
        if any(x != col[0] for x in col):
            break
        prefix.append(col[0])
    return prefix


def _san_line(ucis: list[str], start: list[str]) -> list[str]:
    b = chess.Board()
    for u in start:
        b.push_uci(u)
    out = []
    for u in ucis:
        mv = chess.Move.from_uci(u)
        out.append(b.san(mv))
        b.push(mv)
    return out


def opening_stats(o: Opening, ex: Explorer, content_dir: Path | None = None) -> dict:
    root = root_moves(o, content_dir)
    data = ex.fetch(root)
    total = _total(data)
    moves = []
    for m in data.get("moves", [])[:TOP_MOVES]:
        n = _total(m)
        if total and n / total < 0.01:
            continue
        moves.append({"san": m["san"], "uci": m["uci"], "games": n, **_wdb(m)})

    # Meistgespielte Linien: Bestensuche nach Partienzahl. Weil die Zahl entlang einer Linie nur
    # abnimmt, kommen die häufigsten Stellungen in LINE_PLIES Tiefe zuerst aus der Warteschlange.
    # Die Datenbank zählt nach Stellung: Zugumstellungen (3.Sc3 oder 3.Sd2 ... 4.Sxe4) führen zur selben
    # Stellung mit denselben Zahlen. Jede Stellung erscheint deshalb nur einmal.
    lines: list[dict] = []
    seen: set[str] = set()

    def add(path: list[str], games: int, stats: dict) -> None:
        key = _fen(root + path).rsplit(" ", 2)[0]
        if key not in seen:
            seen.add(key)
            lines.append({"moves": _san_line(path, root), "games": games, **_wdb(stats)})

    fetches = 1
    heap: list[tuple[int, list[str], dict]] = [(-total, [], data)]
    nodes: dict[tuple[str, ...], dict] = {(): data}
    while heap and len(lines) < LINE_COUNT:
        neg, path, stats = heapq.heappop(heap)
        if len(path) == LINE_PLIES or (path and fetches >= FETCH_BUDGET):
            add(path, -neg, stats)
            continue
        node = nodes.get(tuple(path))
        if node is None:
            node = ex.fetch(root + path)
            fetches += 1
            nodes[tuple(path)] = node
        children = [m for m in node.get("moves", []) if _total(m) >= max(10, 0.002 * total)]
        if not children:
            if path:
                add(path, -neg, stats)
            continue
        for m in children[:4]:
            heapq.heappush(heap, (-_total(m), path + [m["uci"]], m))
    lines.sort(key=lambda line: -line["games"])

    return {
        "source": ex.source,
        "date": date.today().isoformat(),
        "root": _san_line(root, []),
        "root_fen": _fen(root),
        "games": total,
        **_wdb(data),
        "moves": moves,
        "lines": lines,
    }


def _fen(ucis: list[str]) -> str:
    b = chess.Board()
    for u in ucis:
        b.push_uci(u)
    return b.fen()


def write_all(content_dir: Path, only: list[str] | None = None, log=lambda m: print(m, flush=True)) -> None:
    token = os.environ.get("LICHESS_TOKEN") or None
    _prefer_ipv4()
    ex = Explorer(token)
    log(f"Quelle: {'Lichess-Partien (Elo 1600–2200)' if token else 'Meisterdatenbank'}")
    for o in load_all(content_dir).values():
        if only and o.id not in only:
            continue
        stats = opening_stats(o, ex, content_dir)
        (content_dir / o.id / "stats.json").write_text(
            json.dumps(stats, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
        )
        log(f"{o.id}: {stats['games']} Partien ab {' '.join(stats['root'])}, {len(stats['lines'])} Linien")
