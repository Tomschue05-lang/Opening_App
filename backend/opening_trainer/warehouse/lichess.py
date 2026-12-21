"""Lichess-Import (Task L2) über die öffentliche API ``GET https://lichess.org/api/games/user/{name}``.

- **Format:** NDJSON (``Accept: application/x-ndjson``), eine Partie je Zeile, gestreamt gelesen. Parameter:
  ``pgnInJson`` (PGN mit ``%clk`` und Opening im JSON), ``clocks``, ``opening``, ``evals`` (vorhandene Bewertungen für
  L4), ``accuracy``, ``sort=asc`` (älteste zuerst: bricht der Abruf ab, ist der Cursor trotzdem richtig).
  ``raw_game.payload`` ist das JSON der Partie unverändert.
- **Inkrementell:** ``since`` = ``dim_account.sync_cursor`` (createdAt der neuesten gesehenen Partie) minus
  ``OVERLAP`` (ein Tag: Partien, die beim letzten Abruf noch liefen). Doppelte erkennt ``raw_game``. Nicht erfasst:
  Fernpartien (Daily), die vor dem Cursor begannen und erst danach endeten; ``full=True`` holt alles neu.
- **Höflich:** höchstens ein Abruf gleichzeitig im Prozess (``_lock``), kein Parallelbetrieb; bei 429 eine Minute
  warten und einmal wiederholen, danach Abbruch mit Meldung (``LichessError``). Bereits geschriebene Gruppen bleiben.
- **Zeitklassen:** ultraBullet und bullet -> bullet, blitz -> blitz, rapid und classical -> rapid, correspondence ->
  daily (Migration 0003); die Klasse der Quelle steht in ``dim_time_control.platform_class``.
- **Offline:** ``OPENING_TRAINER_OFFLINE`` schaltet jeden Abruf ab (``LichessOffline``).
"""

from __future__ import annotations

import json
import os
import re
import threading
import time
import uuid
from collections.abc import Iterator
from datetime import UTC, datetime, timedelta

import httpx

from . import ingest as ing
from . import moves
from .db import Warehouse, get_warehouse
from .users import User, account_id_for, local_user

API = "https://lichess.org/api/games/user"
USER_AGENT = "opening-trainer"
USER_RE = re.compile(r"^[A-Za-z0-9_-]{2,30}$")
PLATFORM = "lichess"
OVERLAP = timedelta(days=1)
RATE_WAIT = 60.0  # Sekunden nach 429
TIMEOUT = httpx.Timeout(15.0, read=60.0)
SPEED_CLASS = {"ultrabullet": "bullet", "bullet": "bullet", "blitz": "blitz", "rapid": "rapid",
               "classical": "rapid", "correspondence": "daily"}
STATUS_UNFINISHED = {"created", "started", "aborted", "noStart"}

_lock = threading.Lock()  # ein Abruf auf einmal


class LichessError(Exception):
    pass


class UnknownLichessUser(LichessError):
    pass


class LichessOffline(LichessError):
    pass


def check_user(name: str) -> str:
    if not USER_RE.fullmatch(name or ""):
        raise ValueError("Ungültiger Lichess-Name (2–30 Zeichen: Buchstaben, Ziffern, _ und -)")
    return name.lower()


def _client() -> httpx.Client:
    return httpx.Client(headers={"User-Agent": USER_AGENT, "Accept": "application/x-ndjson"}, timeout=TIMEOUT,
                        follow_redirects=False)


def _sleep(seconds: float) -> None:
    time.sleep(seconds)


def params(since: datetime | None, limit: int | None = None) -> dict[str, str]:
    p = {"pgnInJson": "true", "clocks": "true", "opening": "true", "evals": "true", "accuracy": "true",
         "literate": "false", "sort": "asc"}
    if since is not None:
        p["since"] = str(int(since.timestamp() * 1000))
    if limit:
        p["max"] = str(limit)
    return p


def stream_games(name: str, since: datetime | None = None, limit: int | None = None) -> Iterator[tuple[str, dict]]:
    """Zeilen der NDJSON-Antwort als ``(Rohtext, Objekt)``; Zeilen ohne gültiges JSON-Objekt werden übergangen."""
    if os.environ.get("OPENING_TRAINER_OFFLINE"):
        raise LichessOffline("Netzzugriffe sind abgeschaltet (OPENING_TRAINER_OFFLINE)")
    url = f"{API}/{check_user(name)}"
    with _lock:
        try:
            with _client() as client:
                for attempt in (0, 1):
                    with client.stream("GET", url, params=params(since, limit)) as r:
                        if r.status_code == 429 and attempt == 0:
                            _sleep(RATE_WAIT)
                            continue
                        if r.status_code == 429:
                            raise LichessError("Lichess begrenzt die Anfragen (429), bitte in einigen Minuten erneut")
                        if r.status_code == 404:
                            raise UnknownLichessUser("Konto bei Lichess nicht gefunden")
                        if r.status_code != 200:
                            raise LichessError(f"Lichess antwortet mit Status {r.status_code}")
                        for line in r.iter_lines():
                            if not line.strip():
                                continue
                            try:
                                obj = json.loads(line)
                            except ValueError:
                                continue
                            if isinstance(obj, dict):
                                yield line, obj
                        return
        except httpx.HTTPError as e:
            raise LichessError(f"Lichess nicht erreichbar: {type(e).__name__}") from e


def candidate(line: str, g: dict, name: str, fetched_at: datetime) -> ing.Candidate | None:
    """Eine Lichess-Partie -> ``Candidate``; ``None`` ohne ID (nicht ablegbar)."""
    gid = str(g.get("id") or "")
    if not gid:
        return None
    c = ing.Candidate(game_id=gid, format="json", payload=line, fetched_at=fetched_at,
                      created_at=ing.utc(g.get("createdAt")))
    variant = str(g.get("variant") or "standard")
    players = g.get("players") or {}
    names = {s: str(((players.get(s) or {}).get("user") or {}).get("name", "")).lower() for s in ("white", "black")}
    if g.get("status") in STATUS_UNFINISHED:
        c.skip = "unfinished"
        return c
    if variant != "standard":
        c.skip = f"variant:{variant.lower()}"
        return c
    if name not in names.values():
        c.skip = "not_a_player"
        return c
    pgn = g.get("pgn")
    if not pgn:
        c.skip = "no_pgn"
        return c
    _, sans, board, why = ing.read_moves(pgn)
    if why or board is None:
        c.skip = why or "unparseable"
        return c
    me, opp = ("white", "black") if names["white"] == name else ("black", "white")
    winner = g.get("winner")
    c.result = "draw" if winner not in ("white", "black") else "win" if winner == me else "loss"
    c.pgn, c.sans, c.side = pgn, sans, "w" if me == "white" else "b"
    c.termination = ing.termination_of(board, g.get("status"), c.result)
    c.url = f"https://lichess.org/{gid}"
    c.start_time, c.end_time = ing.utc(g.get("createdAt")), ing.utc(g.get("lastMoveAt")) or ing.utc(g.get("createdAt"))
    if c.end_time is None:
        c.skip = "no_date"
        return c
    mine, theirs = players.get(me) or {}, players.get(opp) or {}
    c.my_rating, c.opp_rating = _int(mine.get("rating")), _int(theirs.get("rating"))
    ai = f"KI Stufe {theirs['aiLevel']}" if theirs.get("aiLevel") else None
    c.opp_name = (theirs.get("user") or {}).get("name") or ai
    c.rated = g["rated"] if isinstance(g.get("rated"), bool) else None
    speed = str(g.get("speed") or "")
    clock = g.get("clock") or {}
    if isinstance(clock.get("initial"), int):
        c.time_control = f"{clock['initial']}+{clock.get('increment', 0)}"
    elif isinstance(g.get("daysPerTurn"), int):
        c.time_control = f"1/{g['daysPerTurn'] * 86400}"
    c.time_class = SPEED_CLASS.get(speed.lower()) or ing.time_class_of(moves.parse_time_control(c.time_control))
    c.platform_class = speed or None
    c.acc_me, c.acc_opp = _float(mine.get("accuracy")), _float(theirs.get("accuracy"))
    opening = g.get("opening") or {}
    c.eco, c.eco_name = str(opening.get("eco") or ""), str(opening.get("name") or "")
    return c


def _int(x: object) -> int | None:
    return x if isinstance(x, int) and not isinstance(x, bool) else None


def _float(x: object) -> float | None:
    return float(x) if isinstance(x, (int, float)) and not isinstance(x, bool) else None


def cursor_of(wh: Warehouse, user_id: uuid.UUID, name: str) -> datetime | None:
    with wh.cursor() as cur:
        row = cur.execute("SELECT sync_cursor FROM dim_account WHERE account_id = ?",
                          [account_id_for(user_id, PLATFORM, name)]).fetchone()
    return row[0] if row else None


def import_lichess(
    username: str,
    *,
    classifier: ing.Classifier,
    warehouse: Warehouse | None = None,
    user: User | None = None,
    full: bool = False,
    limit: int | None = None,
    result: ing.IngestResult | None = None,
) -> ing.IngestResult:
    """Neue Partien des Lichess-Kontos für den Nutzer laden (inkrementell, ``full`` = alles) und importieren."""
    name = check_user(username)
    wh = warehouse or get_warehouse()
    user_id = user.user_id if user else local_user().user_id
    cursor = None if full else cursor_of(wh, user_id, name)
    since = cursor - OVERLAP if cursor else None
    fetched = datetime.now(UTC)

    def candidates() -> Iterator[ing.Candidate]:
        for line, g in stream_games(name, since, limit):
            c = candidate(line, g, name, fetched)
            if c is not None:
                yield c

    return ing.ingest(candidates(), platform=PLATFORM, account=name, classifier=classifier, warehouse=wh,
                      user=user, result=result or ing.IngestResult(PLATFORM, name))
