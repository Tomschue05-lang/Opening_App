"""PGN-Upload (Task L2): Partien aus einer PGN-Datei ins Warehouse, Kontotyp ``upload``.

- **Limits:** höchstens ``MAX_BYTES`` (20 MB), ``MAX_GAMES`` (10.000) Partien, ``ing.MAX_PLIES`` (600) Halbzüge je
  Partie;
  kein ZIP, nur Text. Der Aufrufer prüft die Größe beim Lesen (``read_limited``); ``candidates`` prüft die Zahl, bevor
  etwas geschrieben wird (``UploadTooLarge``).
- **Spieler:** Der Nutzer gibt seinen Namen an (so, wie er in den PGN-Köpfen ``White``/``Black`` steht, ohne Beachtung
  der Groß-/Kleinschreibung). Partien ohne diesen Namen zählen als übersprungen und werden nicht abgelegt, damit
  ein Tippfehler das Warehouse nicht füllt. Das Konto ``upload/<name>`` entsteht mit dem Nutzer.
- **Schlüssel:** ``upload:<SHA-256 (32 Zeichen)>`` über Weiß, Schwarz, Datum, Uhrzeit, Ergebnis und die Züge in SAN:
  Dieselbe
  Partie ergibt beim erneuten Hochladen (auch anders formatiert) denselben Schlüssel, nichts wird doppelt angelegt.
  Eine Partie, die auch über Lichess kommt, liegt unter beiden Schlüsseln (kein Abgleich zwischen Quellen).
- **Fehlende Angaben:** Ohne Datum wird die Partie übersprungen (``no_date``), weil Zeitauswertungen sonst falsch
  wären; ohne ``TimeControl`` ist die Zeitklasse ``unknown``; ``*`` (unbeendet) wird übersprungen.
"""

from __future__ import annotations

import hashlib
import io
import re
from collections.abc import AsyncIterator
from datetime import UTC, datetime

import chess.pgn

from . import importer as ing
from . import moves

PLATFORM = "upload"
MAX_BYTES = 20 * 1024 * 1024
MAX_GAMES = 10_000
MAX_NAME = 64
RESULTS = {"1-0": "w", "0-1": "b", "1/2-1/2": "d"}


class UploadError(Exception):
    pass


class UploadTooLarge(UploadError):
    pass


def check_player(name: str | None) -> str:
    name = " ".join((name or "").split())
    if not name or len(name) > MAX_NAME:
        raise ValueError(f"Spielername angeben (1–{MAX_NAME} Zeichen)")
    return name


async def read_limited(chunks: AsyncIterator[bytes], limit: int | None = None) -> bytes:
    """Liest den Body, bricht ab, sobald ``limit`` überschritten ist (ohne den Rest zu lesen)."""
    limit = MAX_BYTES if limit is None else limit
    buf = bytearray()
    async for chunk in chunks:
        buf += chunk
        if len(buf) > limit:
            raise UploadTooLarge(f"Datei größer als {limit // (1024 * 1024)} MB")
    return bytes(buf)


def decode(data: bytes) -> str:
    if data[:4] == b"PK\x03\x04" or b"\x00" in data[:4096]:
        raise UploadError("Nur PGN-Text, keine ZIP- oder Binärdatei")
    return data.decode("utf-8-sig", errors="replace")


def _date(h: chess.pgn.Headers) -> datetime | None:
    date = h.get("UTCDate") or h.get("Date") or ""
    time = h.get("UTCTime") or h.get("Time") or "00:00:00"
    for t in (time, "00:00:00"):
        try:
            return datetime.strptime(f"{date} {t}", "%Y.%m.%d %H:%M:%S").replace(tzinfo=UTC)
        except ValueError:
            continue
    return None


def game_id(h: chess.pgn.Headers, sans: list[str]) -> str:
    core = "\x1f".join(
        [
            h.get("White", ""),
            h.get("Black", ""),
            h.get("UTCDate") or h.get("Date", ""),
            h.get("UTCTime") or h.get("Time", ""),
            h.get("Result", ""),
            " ".join(sans),
        ]
    )
    return hashlib.sha256(core.encode("utf-8")).hexdigest()[:32]


def _elo(h: chess.pgn.Headers, key: str) -> int | None:
    v = h.get(key, "")
    return int(v) if re.fullmatch(r"\d{1,4}", v) else None


def candidate(game: chess.pgn.Game, player: str, fetched_at: datetime) -> ing.Candidate:
    h = game.headers
    pgn = game.accept(chess.pgn.StringExporter(headers=True, variations=False, comments=True))
    _, sans, board, why = ing.read_moves(pgn)
    if game.errors:  # unzulässiger Zug: der Export enthält nur den Teil davor
        why = "unparseable"
    # Die ID auch bei Fehlern aus den Köpfen und Zügen bilden, soweit lesbar.
    c = ing.Candidate(
        game_id=game_id(h, sans or [m.uci() for m in game.mainline_moves()]),
        format="pgn",
        payload=pgn,
        fetched_at=fetched_at,
    )
    white, black = h.get("White", ""), h.get("Black", "")
    mine = {"white": white, "black": black}
    key = player.casefold()
    side = "white" if white.casefold() == key else "black" if black.casefold() == key else None
    if side is None:
        c.skip, c.store_skipped = "not_a_player", False
        return c
    if why or board is None:
        c.skip = why or "unparseable"
        return c
    result = RESULTS.get(h.get("Result", ""))
    if result is None:
        c.skip = "unfinished"
        return c
    end = _date(h)
    if end is None:
        c.skip = "no_date"
        return c
    other = "black" if side == "white" else "white"
    c.pgn, c.sans, c.side = pgn, sans, "w" if side == "white" else "b"
    c.result = "draw" if result == "d" else "win" if result == c.side else "loss"
    c.termination = ing.termination_of(board, h.get("Termination"), c.result)
    c.start_time = c.end_time = end
    c.my_rating = _elo(h, "WhiteElo" if side == "white" else "BlackElo")
    c.opp_rating = _elo(h, "WhiteElo" if other == "white" else "BlackElo")
    c.opp_name = mine[other] or None
    site = h.get("Site", "")
    c.url = site if site.startswith(("https://", "http://")) else None
    c.time_control = h.get("TimeControl", "") if h.get("TimeControl", "-") != "-" else ""
    tc = moves.parse_time_control(c.time_control)
    c.time_class = ing.time_class_of(tc)
    c.eco, c.eco_name = h.get("ECO", ""), h.get("Opening", "")
    return c


def candidates(text: str, player: str, *, max_games: int | None = None) -> list[ing.Candidate]:
    """Alle Partien des Textes als ``Candidate``; mehr als ``max_games`` -> ``UploadTooLarge``."""
    max_games = MAX_GAMES if max_games is None else max_games
    fetched = datetime.now(UTC)
    out: list[ing.Candidate] = []
    stream = io.StringIO(text)
    while True:
        try:
            game = chess.pgn.read_game(stream)
        except Exception as e:  # noqa: BLE001 (python-chess wirft bei kaputten Köpfen selten)
            raise UploadError("Kein lesbares PGN") from e
        if game is None:
            break
        if len(out) >= max_games:
            raise UploadTooLarge(f"Mehr als {max_games} Partien in einer Datei")
        out.append(candidate(game, player, fetched))
    return out


def import_pgn(text: str, player: str, *, classifier: ing.Classifier, warehouse=None, user=None) -> ing.IngestResult:
    """PGN-Text für ``player`` importieren. Idempotent: dieselbe Datei ein zweites Mal ändert nichts."""
    player = check_player(player)
    cands = candidates(text, player)  # zuerst prüfen (Limit), dann schreiben
    return ing.ingest(cands, platform=PLATFORM, account=player, classifier=classifier, warehouse=warehouse, user=user)
