"""chess.com: eigene Partien laden (öffentliche API), zwischenspeichern und Openings zuordnen.

Nur lesender Zugriff auf ``https://api.chess.com/pub/player/<name>/…``, ohne Login. Der Benutzername wird
per Muster geprüft, es gibt keine freien URLs. Anfragen laufen über ``platform_client``
(nacheinander, Backoff, Breaker).
"""

from __future__ import annotations

import contextlib
import io
import json
import os
import re
import tempfile
import time
from collections import Counter
from contextlib import suppress
from dataclasses import dataclass, field
from datetime import UTC, datetime
from pathlib import Path

import chess
import chess.pgn
import httpx

from . import platform_client as pc
from .book import Book, epd_of, epd_of_fen
from .content import load_all
from .opening_names import family_of, in_family, matches_any

API = "https://api.chess.com/pub/player"
USER_AGENT = pc.USER_AGENT
USER_RE = re.compile(r"^[A-Za-z0-9_-]{3,25}$")
MONTH_RE = re.compile(r"^\d{4}-(0[1-9]|1[0-2])$")
ARCHIVE_RE = re.compile(r"/games/(\d{4})/(0[1-9]|1[0-2])/?$")
TIME_CLASSES = ("bullet", "blitz", "rapid", "daily")
DEFAULT_TIME_CLASSES = ("bullet", "blitz", "rapid")  # alle außer Daily
MIN_REPERTOIRE_PLIES = 3
AVATAR_TYPES = ("image/jpeg", "image/png", "image/gif", "image/webp")  # kein SVG
AVATAR_MAX_BYTES = 512 * 1024
AVATAR_MAX_AGE_S = 7 * 24 * 3600
AVATAR_FILE = "avatar.img"  # leer = Konto ohne (brauchbares) Bild
CACHE_ENV = "OPENING_TRAINER_CACHE"

DRAW_RESULTS = {"agreed", "repetition", "stalemate", "insufficient", "50move", "timevsinsufficient"}

_sleep = time.sleep  # in Tests ersetzbar


class ChesscomError(Exception):
    """Netzwerk- oder Antwortfehler (HTTP 502)."""


class ChesscomOffline(ChesscomError):
    """Netzzugriffe abgeschaltet (OPENING_TRAINER_OFFLINE)."""


class InvalidUser(ValueError):
    """Benutzername passt nicht zum Muster (HTTP 400)."""


class UnknownUser(ChesscomError):
    """Konto oder Monat existiert bei chess.com nicht (HTTP 404)."""


# ───────── Prüfung und Zwischenspeicher


def check_user(user: str) -> str:
    if not USER_RE.fullmatch(user or ""):
        raise InvalidUser("Ungültiger Benutzername (3–25 Zeichen: Buchstaben, Ziffern, _ und -)")
    return user


def check_month(month: str) -> str:
    if not MONTH_RE.fullmatch(month or ""):
        raise ValueError("Ungültiger Monat, erwartet JJJJ-MM")
    return month


def cache_root() -> Path:
    env = os.environ.get(CACHE_ENV)
    return Path(env) if env else Path.home() / ".cache" / "opening-trainer" / "chesscom"


def cache_dir(user: str) -> Path:
    return cache_root() / check_user(user).lower()


def current_month() -> str:
    return datetime.now(UTC).strftime("%Y-%m")


def month_window(months: int, now: str | None = None) -> list[str]:
    """Die letzten ``months`` Kalendermonate inklusive des laufenden, älteste zuerst."""
    y, m = (int(x) for x in (now or current_month()).split("-"))
    out = []
    for _ in range(months):
        out.append(f"{y:04d}-{m:02d}")
        m -= 1
        if m == 0:
            y, m = y - 1, 12
    return out[::-1]


def cached_months(user: str) -> list[str]:
    d = cache_dir(user)
    if not d.exists():
        return []
    return sorted(p.stem for p in d.glob("*.json") if MONTH_RE.fullmatch(p.stem))


def read_cached_month(user: str, month: str) -> list[dict] | None:
    path = cache_dir(user) / f"{check_month(month)}.json"
    if not path.exists():
        return None
    try:
        return json.loads(path.read_text(encoding="utf-8"))["games"]
    except (OSError, ValueError, KeyError):
        return None


# ───────── HTTP


def _client() -> httpx.Client:
    return pc.new_client(pc.CHESSCOM)


def _get_json(url: str) -> dict:
    """GET über den Plattform-Client (seriell, Backoff bei 429/5xx). 404 -> UnknownUser, sonst ChesscomError."""
    if not url.startswith(API + "/"):
        raise ChesscomError("Nur api.chess.com ist erlaubt")
    try:
        r = pc.get(url, client_factory=lambda: _client(), sleep=lambda s: _sleep(s))
    except pc.PlatformOffline as e:
        raise ChesscomOffline(str(e)) from e
    except pc.PlatformError as e:
        raise ChesscomError(str(e)) from e
    if r.status_code == 429:
        raise ChesscomError("chess.com begrenzt die Anfragen (429), bitte später erneut versuchen")
    if r.status_code in (404, 410):
        raise UnknownUser("Konto oder Monat bei chess.com nicht gefunden")
    if r.status_code != 200:
        raise ChesscomError(f"chess.com antwortet mit Status {r.status_code}")
    try:
        return r.json()
    except ValueError as e:
        raise ChesscomError("Unlesbare Antwort von chess.com") from e


def fetch_archives(user: str) -> list[str]:
    """Alle Monate (``JJJJ-MM``, älteste zuerst), in denen das Konto Partien hat."""
    check_user(user)
    data = _get_json(f"{API}/{user.lower()}/games/archives")
    months = []
    for url in data.get("archives", []):
        m = ARCHIVE_RE.search(str(url))
        if m:
            months.append(f"{m.group(1)}-{m.group(2)}")
    return sorted(set(months))


def fetch_month(user: str, month: str, force: bool = False) -> tuple[list[dict], bool]:
    """Partien eines Monats (rohe API-Objekte) und ob sie aus dem Zwischenspeicher kamen.

    Abgeschlossene Monate werden nie neu geladen. Der laufende Monat wird bei jedem Aufruf neu geholt;
    wurde ein Monat noch während er lief gespeichert, wird er einmal nach seinem Ende ergänzt.
    """
    check_user(user)
    check_month(month)
    path = cache_dir(user) / f"{month}.json"
    if path.exists() and not force:
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
            if data.get("complete"):
                return data["games"], True
        except (OSError, ValueError, KeyError):
            pass
    y, m = month.split("-")
    data = _get_json(f"{API}/{user.lower()}/games/{y}/{m}")
    games = data.get("games", [])
    path.parent.mkdir(parents=True, exist_ok=True)
    blob = {
        "month": month,
        "fetched_at": datetime.now(UTC).isoformat(timespec="seconds"),
        "complete": month < current_month(),
        "games": games,
    }
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(blob, ensure_ascii=False), encoding="utf-8")
    tmp.replace(path)
    return games, False


# ───────── Profilbild


def fetch_profile(user: str) -> dict:
    """Öffentliches Profil (``/pub/player/<name>``)."""
    check_user(user)
    data = _get_json(f"{API}/{user.lower()}")
    if not isinstance(data, dict):
        raise ChesscomError("Unlesbare Antwort von chess.com")
    return data


def avatar_type(data: bytes) -> str | None:
    """Bildtyp anhand der ersten Bytes; ``None``, wenn es kein erlaubtes Bild ist."""
    if data.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if data.startswith((b"GIF87a", b"GIF89a")):
        return "image/gif"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    return None


def _avatar_url(value: object) -> str | None:
    """Nur ``https://images.chesscomfiles.com/…``; alles andere wird nie abgerufen."""
    if not isinstance(value, str):
        return None
    try:
        url = httpx.URL(value)
    except httpx.InvalidURL:
        return None
    if url.scheme != "https" or url.host != pc.CHESSCOM_IMAGES or url.port is not None or url.userinfo:
        return None
    return str(url)


def _download_avatar(url: str) -> bytes | None:
    """``None``, wenn das Bild nicht taugt (Status, Typ, Größe); ``ChesscomError`` bei Netzfehler, 429 und 5xx.

    Weiterleitungen folgt der Client nicht."""
    data = bytearray()
    try:
        with pc.stream(url, client_factory=lambda: _client(), sleep=lambda s: _sleep(s)) as r:
            if r.status_code == 429 or r.status_code >= 500:
                raise ChesscomError(f"chess.com antwortet mit Status {r.status_code}")
            kind = r.headers.get("content-type", "").split(";")[0].strip().lower()
            if r.status_code != 200 or kind not in AVATAR_TYPES:
                return None
            for chunk in r.iter_bytes(65536):
                data += chunk
                if len(data) > AVATAR_MAX_BYTES:
                    return None
    except pc.PlatformOffline as e:
        raise ChesscomOffline(str(e)) from e
    except (pc.PlatformError, httpx.HTTPError) as e:
        raise ChesscomError(f"Profilbild nicht ladbar: {type(e).__name__}") from e
    image = bytes(data)
    return image if avatar_type(image) else None


def _write_atomic(path: Path, data: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=path.name + ".", suffix=".tmp")
    try:
        with os.fdopen(fd, "wb") as f:
            f.write(data)
        os.replace(tmp, path)
    finally:
        Path(tmp).unlink(missing_ok=True)


def fetch_avatar(user: str) -> bytes | None:
    """Profilbild aus dem Zwischenspeicher (7 Tage gültig) oder von chess.com; ``None``: kein Bild.

    Bei Netzfehlern gilt der alte Stand, auch wenn er abgelaufen ist."""
    path = cache_dir(user) / AVATAR_FILE
    old: bytes | None = None
    fresh = False
    with contextlib.suppress(OSError):
        old = path.read_bytes()
        fresh = time.time() - path.stat().st_mtime < AVATAR_MAX_AGE_S
    if old and not avatar_type(old):
        old, fresh = None, False
    if old is not None and fresh:
        return old or None
    try:
        url = _avatar_url(fetch_profile(user).get("avatar"))
        data = _download_avatar(url) if url else None
    except UnknownUser:
        raise
    except ChesscomError:
        if old is None:
            raise
        return old or None
    with suppress(OSError):  # ohne Zwischenspeicher trotzdem ausliefern
        _write_atomic(path, data or b"")
    return data


# ───────── Partie lesen


def _eco_name(eco_url: str) -> str:
    """„…/openings/Sicilian-Defense-Najdorf-Variation-6.Be3…“ -> „Sicilian Defense Najdorf Variation“."""
    slug = eco_url.rstrip("/").rsplit("/", 1)[-1]
    parts = []
    for p in slug.split("-"):
        if re.match(r"^\d", p):  # ab dem ersten Zugfragment abschneiden
            break
        parts.append(p)
    return " ".join(parts)


def parse_game(g: dict, user: str) -> dict | None:
    """Eine rohe chess.com-Partie -> Kurzform; ``None`` bei Varianten, fehlendem PGN oder fremdem Konto."""
    if g.get("rules") != "chess" or not g.get("pgn"):
        return None
    white, black = g.get("white") or {}, g.get("black") or {}
    name = user.lower()
    if str(white.get("username", "")).lower() == name:
        side, me, opp = "w", white, black
    elif str(black.get("username", "")).lower() == name:
        side, me, opp = "b", black, white
    else:
        return None
    try:
        game = chess.pgn.read_game(io.StringIO(g["pgn"]))
    except Exception:  # noqa: BLE001 (kaputtes PGN: Partie überspringen)
        return None
    if game is None or game.errors or "FEN" in game.headers or game.headers.get("Variant", "Chess") != "Chess":
        return None
    board = game.board()
    moves = []
    for mv in game.mainline_moves():
        moves.append(board.san(mv))
        board.push(mv)
    code = me.get("result", "")
    result = "win" if code == "win" else "draw" if code in DRAW_RESULTS else "loss"
    end_time = int(g.get("end_time") or 0)
    acc = g.get("accuracies")
    accuracies = None
    if isinstance(acc, dict) and "white" in acc and "black" in acc:
        mine, theirs = ("white", "black") if side == "w" else ("black", "white")
        accuracies = {"me": acc[mine], "opponent": acc[theirs]}
    eco_url = game.headers.get("ECOUrl", "")
    url = str(g.get("url", ""))
    return {
        "id": str(g.get("uuid") or url),
        "url": url,
        "date": datetime.fromtimestamp(end_time, UTC).strftime("%Y-%m-%d") if end_time else "",
        "end_time": end_time,
        "side": side,
        "me": {"name": me.get("username", ""), "rating": me.get("rating")},
        "opponent": {"name": opp.get("username", ""), "rating": opp.get("rating")},
        "result": result,
        "time_class": g.get("time_class", ""),
        "time_control": g.get("time_control", ""),
        "moves": moves,
        "accuracies": accuracies,
        "eco": game.headers.get("ECO", ""),
        "eco_url": eco_url,
        "eco_name": _eco_name(eco_url) if eco_url else "",
    }


def parse_games(raw: list[dict], user: str) -> list[dict]:
    return [p for g in raw if (p := parse_game(g, user))]


# ───────── Zuordnung zum Repertoire


@dataclass
class RepOpening:
    id: str
    name: str
    side: str
    parent: str = ""
    own_from: int = 0  # Halbzüge bis zur eigenen Grundstellung (``position``), 0 = nicht angegeben
    positions: set[str] = field(default_factory=set)
    # EPD vor dem Zug -> [(SAN, Variation-ID)]
    moves: dict[str, list[tuple[str, str]]] = field(default_factory=dict)
    ends: set[str] = field(default_factory=set)  # EPD der Endstellungen der Variationen
    _families: set[str] | None = field(default=None, repr=False)  # Buchfamilien, träge berechnet


def load_repertoire(content_dir: Path, custom_dir: Path | None = None) -> list[RepOpening]:
    out = []
    for o in load_all(content_dir, [], custom_dir).values():
        r = RepOpening(o.id, o.name, o.side, o.parent, len(o.position))
        for v in o.variations:
            for m in v.moves:
                before = epd_of_fen(m.fen_before)
                r.positions.add(before)
                r.moves.setdefault(before, []).append((m.san, v.id))
            if v.moves:
                b = chess.Board(v.moves[-1].fen_before)
                b.push_uci(v.moves[-1].uci)
                r.positions.add(epd_of(b))
                r.ends.add(epd_of(b))
        out.append(r)
    return out


def _positions(moves: list[str]) -> list[str]:
    """EPD vor dem ersten Zug und nach jedem Halbzug (Länge = Züge + 1)."""
    b = chess.Board()
    out = [epd_of(b)]
    for san in moves:
        b.push_san(san)
        out.append(epd_of(b))
    return out


def rep_families(r: RepOpening, book: Book) -> set[str]:
    """Buchnamen, die zum Opening gehören (Präfixe, siehe ``in_family``).

    Normale Openings: die eigene (englische) Namensfamilie und die Familien der Endstellungen ihrer Variationen.
    Unter-Openings mit „Familie: Name“ (z. B. „Sicilian Defense: Alapin Variation“): nur ihr voller Name und die
    vollen Buchnamen ihrer Endstellungen, sonst würde das ganze Eltern-Opening ihnen zufallen.
    """
    if r._families is None:
        sub = ":" in r.name
        fams = {r.name if sub else family_of(r.name)}
        for epd in r.ends:
            hit = book.lookup(epd)
            if hit and hit["name"]:
                name = hit["name"]
                if not sub:
                    name = family_of(name)
                elif not matches_any(name, {family_of(r.name)}):
                    continue
                fams.add(name)
        fams.discard("")
        r._families = fams
    return r._families


def classify(game: dict, book: Book, repertoire: list[RepOpening]) -> dict:
    """Siehe ``_classify``; prüft die Inhaltsdateien einmal je Partie statt bei jeder der vielen Buchabfragen."""
    with book.frozen():
        return _classify(game, book, repertoire)


def _classify(game: dict, book: Book, repertoire: list[RepOpening]) -> dict:  # noqa: C901 (Bestand, Aufteilen wäre ein Umbau)
    """Ordnet eine Partie einem Opening zu und findet Theorie-Ende und Abweichung vom Repertoire.

    Rückgabe: ``opening`` {id, name, family, full_name, eco, in_repertoire}, ``theory_end`` (Index des ersten
    Halbzugs außerhalb des Buchs oder None) und ``left_repertoire_at`` (None oder {ply, played, expected,
    expected_all, who, variation}). ``full_name`` ist der genaueste englische Name (Buch, sonst chess.com), ``eco``
    sein ECO-Code; beide nutzt das Warehouse (L1).
    """
    moves = game["moves"]
    side = game["side"]
    try:
        info = book.line(moves)
    except ValueError:
        info = {"plies": [], "theory_end": None}
    pos = _positions(moves)

    best: tuple[int, RepOpening] | None = None
    best_rank = (0, 0)
    short: list[tuple[int, RepOpening]] = []
    for r in repertoire:
        if r.side != side:
            continue
        n = 0
        while n < len(moves) and pos[n + 1] in r.positions:
            n += 1
        if n < MIN_REPERTOIRE_PLIES:
            short.append((n, r))
            continue
        # Mehr Halbzüge gewinnt; bei Gleichstand das Unter-Opening, aber erst ab seiner eigenen Grundstellung
        rank = (n, 1 if not r.parent else 2 if n >= r.own_from else 0)
        if best is None or rank > best_rank:
            best, best_rank = (n, r), rank

    full, eco = "", ""
    for p in info["plies"]:
        if p["name"]:
            full, eco = p["name"], p.get("eco", "")
    if not full and game.get("eco_name"):
        full, eco = game["eco_name"], game.get("eco", "")
    family = family_of(full)

    if best is None and full:
        # Frühe Abweichung: gehört die Familie zu einem Repertoire-Opening derselben Seite, zählt die Partie dazu
        # (so erscheint dasselbe Opening nie zugleich mit englischem Familien- und Repertoire-Namen).
        for n, r in short:
            if matches_any(full, rep_families(r, book)) and (
                best is None or n > best[0] or (n == best[0] and not r.parent and best[1].parent)
            ):
                best = (n, r)
    if best is None and full:
        # Sonst fällt die Familie an ein Unter-Opening dieser Seite (z. B. Weiß gegen Caro-Kann ohne Alien Gambit
        # → Alien Gambit, verlassen beim eigenen Abweichen), statt als „nicht im Repertoire“ daneben zu stehen.
        for n, r in short:
            if r.parent and in_family(full, family_of(r.name)) and (best is None or n > best[0]):
                best = (n, r)

    left = None
    if best is not None:
        n, r = best
        if n < len(moves):
            options = r.moves.get(pos[n], [])
            who = "me" if (n % 2 == 0) == (side == "w") else "opponent"
            left = {
                "ply": n,
                "played": moves[n],
                "expected": options[0][0] if options else None,
                "expected_all": sorted({s for s, _ in options}),
                "who": who,
                "variation": options[0][1] if options else None,
            }
        opening = {"id": r.id, "name": r.name, "family": family, "full_name": full, "eco": eco, "in_repertoire": True}
    else:
        opening = {
            "id": None,
            "name": family or "Unbekannt",
            "family": family,
            "full_name": full,
            "eco": eco,
            "in_repertoire": False,
        }
    return {"opening": opening, "theory_end": info["theory_end"], "left_repertoire_at": left}


def classified_games(
    user: str,
    months: list[str],
    time_classes: set[str],
    book: Book,
    content_dir: Path,
    custom_dir: Path | None = None,
) -> tuple[list[dict], list[str]]:
    """Aus dem Zwischenspeicher gelesene, zugeordnete Partien (neueste zuerst) und fehlende Monate.

    Die Zuordnung je Monat wird zwischengespeichert (chesscom_cache, I18)."""
    from .chesscom_cache import shared_cache  # spät: chesscom_cache importiert dieses Modul

    games, missing, _ = shared_cache(book, content_dir, custom_dir).games(user, months, time_classes)
    return games, missing


def _tally(items: list[dict]) -> dict:
    c = Counter(g["result"] for g in items)
    return {"games": len(items), "wins": c["win"], "draws": c["draw"], "losses": c["loss"]}


def summarize(games: list[dict]) -> dict:
    """Je Opening und Seite: Partien, Ergebnisse, mittleres Theorie-Ende, häufigste Abweichungen."""
    groups: dict[tuple, list[dict]] = {}
    for g in games:
        o = g["opening"]
        groups.setdefault((o["id"] or "name:" + o["name"], g["side"]), []).append(g)
    total = len(games)
    rows = []
    for (_, side), items in groups.items():
        o = items[0]["opening"]
        ends = [g["theory_end"] if g["theory_end"] is not None else len(g["moves"]) for g in items]
        dev: Counter = Counter()
        for g in items:
            left = g["left_repertoire_at"]
            if left and left["expected"]:
                dev[(left["ply"], left["played"], left["expected"], left["who"], left["variation"])] += 1
        top = sorted(dev.items(), key=lambda kv: (-kv[1], kv[0][0]))[:5]
        rows.append(
            {
                "opening_id": o["id"],
                "name": o["name"],
                "side": side,
                "in_repertoire": o["in_repertoire"],
                **_tally(items),
                "share": round(len(items) / total, 4) if total else 0.0,
                "avg_theory_end": round(sum(ends) / len(ends), 1),
                "deviations": [
                    {"ply": ply, "played": pl, "expected": ex, "who": who, "variation": var, "count": n}
                    for (ply, pl, ex, who, var), n in top
                ],
            }
        )
    rows.sort(key=lambda r: (-r["games"], r["name"]))
    return {
        "total": _tally(games),
        "by_side": {s: _tally([g for g in games if g["side"] == s]) for s in ("w", "b")},
        "openings": rows,
    }
