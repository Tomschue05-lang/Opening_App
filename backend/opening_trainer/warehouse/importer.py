"""Der eine Importweg ins Warehouse (L1, L2, L12): chess.com, Lichess und PGN-Upload.

Jede Quelle liefert ``Candidate``-Objekte (Rohdaten + gelesene Felder oder ein ``skip``-Grund); ``ingest`` schreibt sie
idempotent ins Warehouse. Der chess.com-Import (``import_chesscom``) liest die Monatsdateien von
``chesscom.fetch_month`` (``<cache>/<name>/<JJJJ-MM>.json``), nutzt ``chesscom_cache.ClassifiedCache`` (I18) für
``chesscom.parse_game`` und ``chesscom.classify`` und übergibt die Partien als Kandidaten. Aus dem PGN kommen die
Uhrzeiten und Hashes (``moves.replay``).

Der Import gleicht ab statt blind anzuhängen und ist damit idempotent:

- Rohpartie fehlt in ``raw_game`` -> anlegen, eindeutig je ``(platform, platform_game_id)`` und ohne ``user_id``.
  Ausgewertet wird nur Standardschach ab der Startstellung; alles andere bleibt dort mit ``status = 'skipped'`` und
  Grund (``skip_reason``), damit nichts verloren geht.
- Partie fehlt in ``fact_game`` -> Partie und alle Halbzüge anlegen (``user_id`` + ``game_key`` eindeutig).
- Partie vorhanden, aber Zuordnung geändert (neues Repertoire, eigene Linie, neuer Zuordnungscode) -> nur die
  Zuordnungsspalten aktualisieren.
- Sonst nichts: Ein zweiter Import ändert keine Zeile (auch ``dim_account.last_import`` nicht).

Jede Gruppe von ``batch`` Partien läuft in einer eigenen Transaktion: Bricht ein langer Abruf ab (Netz, 429), bleibt
alles bis zur letzten Gruppe samt ``dim_account.sync_cursor`` erhalten. Der chess.com-Import nimmt eine einzige
Gruppe: Bricht er ab, bleibt das Warehouse wie vorher.
"""

from __future__ import annotations

import hashlib
import io
import json
import logging
import time
import uuid
from collections.abc import Callable, Iterable
from dataclasses import asdict, dataclass, field
from datetime import UTC, datetime
from pathlib import Path

import chess
import chess.pgn
import duckdb

from .. import chesscom, chesscom_cache
from ..book import Book
from . import moves
from .db import Warehouse, get_warehouse
from .users import User, ensure_local_user, link_account, mirror_user

log = logging.getLogger(__name__)

SOURCE = "chesscom"

BATCH = 500
MAX_PLIES = 600  # längere Partien werden nicht ausgewertet (Skip 'too_long')


RAW_COLUMNS = (
    "platform",
    "platform_game_id",
    "game_key",
    "format",
    "payload",
    "status",
    "skip_reason",
    "fetched_at",
    "imported_at",
)
CLASS_COLUMNS = (
    "opening_id",
    "book_exit_ply",
    "rep_exit_ply",
    "rep_exit_by",
    "rep_exit_played",
    "rep_exit_expected",
    "rep_exit_variation",
)
GAME_COLUMNS = (
    "user_id",
    "game_key",
    "account_id",
    "url",
    "start_time",
    "end_time",
    "color",
    "result",
    "termination",
    "my_rating",
    "opp_rating",
    "opp_name",
    "rated",
    "tc_id",
    *CLASS_COLUMNS,
    "plies",
    "my_accuracy",
    "opp_accuracy",
    "final_fen",
    "imported_at",
)
MOVE_COLUMNS = ("user_id", "game_key", "ply", "color", "by_me", *moves.MOVE_COLUMNS[2:])
TC_COLUMNS = ("tc_id", "time_class", "base_seconds", "increment_seconds", "per_move", "raw", "platform_class")
OPENING_COLUMNS = ("opening_id", "display_name", "name", "family", "eco", "rep_opening_id", "in_repertoire")


@dataclass
class ImportResult:
    user: str  # Name des chess.com-Kontos
    user_id: str = ""
    account_id: str = ""
    months: int = 0
    games_seen: int = 0  # Rohpartien im Zwischenspeicher
    raw_new: int = 0
    games_new: int = 0
    moves_new: int = 0
    games_updated: int = 0  # neu zugeordnet
    skipped: int = 0  # nicht ausgewertet: Varianten, eigene Startstellung, kaputtes PGN, ohne ID
    seconds: float = 0.0

    @property
    def changed(self) -> bool:
        return bool(self.raw_new or self.games_new or self.games_updated)

    def as_dict(self) -> dict:
        return asdict(self)


def default_cache(content_dir: Path) -> chesscom_cache.ClassifiedCache:
    """Zuordnungs-Cache wie in der App: Repertoire aus ``content_dir`` plus eigene Linien (I6)."""
    from ..book import Book
    from ..custom_lines import lines_dir

    custom = lines_dir()
    return chesscom_cache.shared_cache(Book(content_dir, custom_dir=custom), content_dir, custom)


# ───────── Hilfen


def _int(x: object) -> int | None:
    return x if isinstance(x, int) and not isinstance(x, bool) else None


def _num(x: object) -> float | None:
    return float(x) if isinstance(x, (int, float)) and not isinstance(x, bool) else None


def _time(value: object) -> datetime | None:
    if isinstance(value, str) and value:
        try:
            t = datetime.fromisoformat(value)
        except ValueError:
            return None
        return t if t.tzinfo else t.replace(tzinfo=UTC)
    if _int(value):
        return datetime.fromtimestamp(value, UTC)  # type: ignore[arg-type]
    return None


def _read_month(user: str, month: str) -> tuple[list[dict], datetime | None]:
    """Rohpartien und Abrufzeit einer Monatsdatei (wie von ``chesscom.fetch_month`` geschrieben)."""
    path = chesscom.cache_dir(user) / f"{chesscom.check_month(month)}.json"
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return [], None
    if not isinstance(data, dict) or not isinstance(data.get("games"), list):
        return [], None
    return [g for g in data["games"] if isinstance(g, dict)], _time(data.get("fetched_at"))


STANDARD_START = chess.STARTING_FEN.split(" ")[0]


def skip_reason(g: dict, user: str) -> str:
    """Warum ``chesscom.parse_game`` die Partie nicht auswertet (nur Standardschach ab Startstellung)."""
    if g.get("rules") != "chess":
        return f"variant:{g.get('rules') or 'unknown'}"
    pgn = g.get("pgn")
    if not pgn:
        return "no_pgn"
    setup = g.get("initial_setup")
    if (setup and str(setup).split(" ")[0] != STANDARD_START) or '[SetUp "1"]' in pgn or "[FEN " in pgn:
        return "custom_start"
    names = {str((g.get(c) or {}).get("username", "")).lower() for c in ("white", "black")}
    if user.lower() not in names:
        return "not_a_player"
    return "unparseable"


def opening_row(game: dict) -> tuple:
    """Zeile für ``dim_opening`` aus der Zuordnung (``classify``); die ID ist ein Hash über die Werte."""
    o = game.get("opening") or {}
    values = (
        o.get("name") or "Unbekannt",
        o.get("full_name") or None,
        o.get("family") or None,
        o.get("eco") or None,
        o.get("id") or None,
        bool(o.get("in_repertoire")),
    )
    oid = hashlib.sha1(json.dumps(values, ensure_ascii=False).encode(), usedforsecurity=False).hexdigest()[:16]
    return (oid, *values)


def classification(game: dict, opening_id: str) -> tuple:
    """Zuordnungsspalten von ``fact_game`` (Reihenfolge ``CLASS_COLUMNS``)."""
    left = game.get("left_repertoire_at") or {}
    return (
        opening_id,
        game.get("theory_end"),
        left.get("ply"),
        left.get("who"),
        left.get("played"),
        left.get("expected"),
        left.get("variation"),
    )


def _append(cur: duckdb.DuckDBPyConnection, table: str, columns: tuple, rows: list[tuple]) -> None:
    if rows:
        with cur.appender(table, columns=list(columns)) as ap:
            ap.append_rows(rows)


def _insert_missing(cur: duckdb.DuckDBPyConnection, table: str, columns: tuple, rows: dict[str, tuple]) -> None:
    """Dimensionszeilen anlegen, deren Schlüssel (erste Spalte) noch fehlt."""
    if not rows:
        return
    have = {r[0] for r in cur.execute(f"SELECT {columns[0]} FROM {table}").fetchall()}  # noqa: S608 (feste Namen)
    _append(cur, table, columns, [r for k, r in rows.items() if k not in have])


@dataclass
class Candidate:
    """Eine Partie der Quelle. ``skip`` gesetzt: nur als Rohpartie mit Status 'skipped' ablegen."""

    game_id: str
    format: str  # 'json' | 'pgn'
    payload: str | Callable[[], str]  # Callable: erst bei einer neuen Rohpartie ausgewertet
    fetched_at: datetime | None = None
    skip: str | None = None
    store_skipped: bool = True  # False: übersprungene Partie nicht in raw_game ablegen
    created_at: datetime | None = None  # für den Abruf-Cursor
    # ab hier nur ohne skip
    pgn: str = ""
    sans: list[str] = field(default_factory=list)
    side: str = "w"
    result: str = "draw"
    termination: str = "other"
    url: str | None = None
    start_time: datetime | None = None
    replay_time_first: bool = False  # True: Startzeit aus dem PGN-Replay vor ``start_time`` (chess.com)
    end_time: datetime | None = None
    my_rating: int | None = None
    opp_rating: int | None = None
    opp_name: str | None = None
    rated: bool | None = None
    time_class: str = "unknown"
    time_control: str = ""
    platform_class: str | None = None
    acc_me: float | None = None
    acc_opp: float | None = None
    eco: str = ""
    eco_name: str = ""


@dataclass
class IngestResult:
    platform: str
    account: str
    user_id: str = ""
    account_id: str = ""
    seen: int = 0
    raw_new: int = 0
    games_new: int = 0
    moves_new: int = 0
    games_updated: int = 0
    skipped: int = 0
    skip_reasons: dict[str, int] = field(default_factory=dict)
    seconds: float = 0.0

    @property
    def changed(self) -> bool:
        return bool(self.raw_new or self.games_new or self.games_updated)

    def as_dict(self) -> dict:
        return asdict(self)


# ───────── Hilfen für die Quellen


class Classifier:
    """Buch und Repertoire für ``chesscom.classify`` (wie in der App, mit eigenen Linien)."""

    def __init__(self, book: Book, content_dir: Path, custom_dir: Path | None = None):
        self.book = book
        self.rep = chesscom.load_repertoire(content_dir, custom_dir)

    def __call__(self, c: Candidate) -> dict:
        game = {"moves": c.sans, "side": c.side, "eco": c.eco, "eco_name": c.eco_name}
        return {**game, **chesscom.classify(game, self.book, self.rep)}


def default_classifier(content_dir: Path) -> Classifier:
    from ..custom_lines import lines_dir

    custom = lines_dir()
    return Classifier(Book(content_dir, custom_dir=custom), content_dir, custom)


def time_class_of(tc: moves.TimeControl) -> str:
    """Lichess-Regel: Grundzeit + 40 * Inkrement < 180 s bullet, < 480 s blitz, sonst rapid; Zeit je Zug daily."""
    if tc.per_move:
        return "daily"
    if tc.base_seconds is None:
        return "unknown"
    est = tc.base_seconds + 40 * (tc.increment_seconds or 0)
    return "bullet" if est < 180 else "blitz" if est < 480 else "rapid"


def read_moves(pgn: str) -> tuple[chess.pgn.Game | None, list[str], chess.Board | None, str | None]:
    """PGN-Text -> (Partie, SAN-Züge, Endstellung, Skip-Grund). Der Grund gilt für alles, was nicht auswertbar ist."""
    try:
        game = chess.pgn.read_game(io.StringIO(pgn))
    except Exception:  # noqa: BLE001 (kaputtes PGN)
        return None, [], None, "unparseable"
    if game is None or game.errors:
        return game, [], None, "unparseable"
    h = game.headers
    variant = h.get("Variant", "Chess")
    if variant.lower() not in ("chess", "standard"):
        return game, [], None, f"variant:{variant.lower().replace(' ', '')}"
    if "FEN" in h or h.get("SetUp") == "1":
        return game, [], None, "custom_start"
    board = game.board()
    sans: list[str] = []
    for mv in game.mainline_moves():
        if len(sans) >= MAX_PLIES:
            return game, [], None, "too_long"
        sans.append(board.san(mv))
        board.push(mv)
    if not sans:
        return game, [], None, "no_moves"
    return game, sans, board, None


def termination_of(board: chess.Board, code: str | None, result: str) -> str:
    """Abbruchart aus Endstellung und Lichess-Status (``code``) bzw. PGN-Kopf ``Termination``."""
    if board.is_checkmate():
        return "checkmate"
    if board.is_stalemate():
        return "stalemate"
    code = (code or "").lower()
    if code in ("outoftime", "time forfeit"):
        return "timeout_vs_insufficient" if board.is_insufficient_material() else "timeout"
    if code in ("timeout", "abandoned"):
        return "abandoned"
    if result == "draw":
        if board.is_insufficient_material():
            return "insufficient_material"
        if board.halfmove_clock >= 100:
            return "fifty_moves"
        if board.can_claim_threefold_repetition():
            return "repetition"
        return "agreement"
    if code in ("resign", "normal", ""):
        return "resignation"
    return "other"


def utc(ms: int | None) -> datetime | None:
    return datetime.fromtimestamp(ms / 1000, UTC) if isinstance(ms, int) and ms > 0 else None


# ───────── Import


def ingest(
    candidates: Iterable[Candidate],
    *,
    platform: str,
    account: str,
    classifier: Callable[[Candidate], dict],
    warehouse: Warehouse | None = None,
    user: User | None = None,
    user_id: uuid.UUID | None = None,
    batch_size: int | None = BATCH,
    result: IngestResult | None = None,
) -> IngestResult:
    """Partien des Kontos ``platform``/``account`` für den Nutzer ins Warehouse (Standard: lokaler Nutzer, gespiegelt).

    ``user_id`` nimmt eine ID ohne Spiegelung; ``batch_size=None`` schreibt alles in einer Transaktion.

    ``result`` darf vorgegeben werden, damit der Aufrufer bei einem Abbruch den bisherigen Stand sieht."""
    t0 = time.perf_counter()
    res = result or IngestResult(platform, account.lower())
    wh = warehouse or get_warehouse()
    seen: set[str] = set()
    batch: list[Candidate] = []

    def flush() -> None:
        if batch:
            _write(wh, platform, account, classifier, (user, user_id), list(batch), seen, res)
            batch.clear()

    try:
        for c in candidates:
            batch.append(c)
            if batch_size and len(batch) >= batch_size:
                flush()
        flush()
    finally:
        res.seconds = time.perf_counter() - t0
    if not res.account_id:  # keine einzige Partie: Konto trotzdem verknüpfen
        with wh.transaction() as cur:
            uid = _user_id(cur, user, user_id)
            res.user_id, res.account_id = str(uid), str(link_account(cur, uid, platform, account))
    return res


def _user_id(cur: duckdb.DuckDBPyConnection, user: User | None, user_id: uuid.UUID | None) -> uuid.UUID:
    """Nutzer-ID: vorgegebene ID, sonst gespiegelter Nutzer, sonst lokaler Nutzer."""
    return user_id or (mirror_user(cur, user) if user else ensure_local_user(cur))


def _payload(c: Candidate) -> str:
    return c.payload() if callable(c.payload) else c.payload


def _write(  # noqa: C901 (eine Transaktion je Gruppe)
    wh: Warehouse,
    platform: str,
    account: str,
    classifier: Callable[[Candidate], dict],
    who: tuple[User | None, uuid.UUID | None],
    batch: list[Candidate],
    seen: set[str],
    res: IngestResult,
) -> None:
    now = datetime.now(UTC)
    with wh.transaction() as cur:
        uid = _user_id(cur, *who)
        aid = link_account(cur, uid, platform, account)
        res.user_id, res.account_id = str(uid), str(aid)
        ids = [c.game_id for c in batch]
        have_raw = dict(
            cur.execute(
                "SELECT platform_game_id, status FROM raw_game "
                "WHERE platform = ? AND list_contains(?, platform_game_id)",
                [platform, ids],
            ).fetchall()
        )
        keys = [f"{platform}:{i}" for i in ids]
        have_game = {
            r[0]: (r[1], tuple(r[2:]))
            for r in cur.execute(
                f"SELECT game_key, account_id, {', '.join(CLASS_COLUMNS)} FROM fact_game "  # noqa: S608 (feste Namen)
                "WHERE user_id = ? AND list_contains(?, game_key)",
                [uid, keys],
            ).fetchall()
        }
        tcs: dict[str, tuple] = {}
        openings: dict[str, tuple] = {}
        raw_rows: list[tuple] = []
        game_rows: list[tuple] = []
        move_rows: list[tuple] = []
        updates: list[tuple] = []
        now_imported: list[str] = []
        newest: datetime | None = None

        for c in batch:
            gid = f"{platform}:{c.game_id}"
            if gid in seen:  # doppelt in der Quelle
                continue
            seen.add(gid)
            res.seen += 1
            if c.created_at and (newest is None or c.created_at > newest):
                newest = c.created_at
            if c.skip:
                res.skipped += 1
                res.skip_reasons[c.skip.split(":")[0]] = res.skip_reasons.get(c.skip.split(":")[0], 0) + 1
                if c.store_skipped and c.game_id not in have_raw:
                    raw_rows.append(
                        (platform, c.game_id, gid, c.format, _payload(c), "skipped", c.skip, c.fetched_at, now)
                    )
                    have_raw[c.game_id] = "skipped"
                    res.raw_new += 1
                continue
            if c.game_id not in have_raw:
                raw_rows.append((platform, c.game_id, gid, c.format, _payload(c), "imported", None, c.fetched_at, now))
                have_raw[c.game_id] = "imported"
                res.raw_new += 1
            elif have_raw[c.game_id] == "skipped":
                now_imported.append(c.game_id)
                have_raw[c.game_id] = "imported"
            classified = classifier(c)
            orow = opening_row(classified)
            cls = classification(classified, orow[0])
            if gid in have_game:
                owner, stored = have_game[gid]
                if owner == aid and stored != cls:
                    openings[orow[0]] = orow
                    updates.append((gid, *cls))
                    res.games_updated += 1
                continue
            tc = moves.parse_time_control(c.time_control)
            tc_id = tc.key(c.time_class)
            tcs.setdefault(
                tc_id,
                (tc_id, c.time_class, tc.base_seconds, tc.increment_seconds, tc.per_move, tc.raw, c.platform_class),
            )
            openings[orow[0]] = orow
            rp = moves.replay(c.pgn, c.sans, tc)
            game_rows.append(
                (
                    uid,
                    gid,
                    aid,
                    c.url,
                    (rp.start_time or c.start_time) if c.replay_time_first else (c.start_time or rp.start_time),
                    c.end_time,
                    c.side,
                    c.result,
                    c.termination,
                    c.my_rating,
                    c.opp_rating,
                    c.opp_name,
                    c.rated,
                    tc_id,
                    *cls,
                    len(c.sans),
                    c.acc_me,
                    c.acc_opp,
                    rp.final_fen,
                    now,
                )
            )
            move_rows.extend((uid, gid, r[0], r[1], r[1] == c.side, *r[2:]) for r in rp.moves)
            have_game[gid] = (aid, cls)
            res.games_new += 1
            res.moves_new += len(rp.moves)

        _append(cur, "raw_game", RAW_COLUMNS, raw_rows)
        _append(cur, "fact_game", GAME_COLUMNS, game_rows)
        _append(cur, "fact_move", MOVE_COLUMNS, move_rows)
        _insert_missing(cur, "dim_time_control", TC_COLUMNS, tcs)
        _insert_missing(cur, "dim_opening", OPENING_COLUMNS, openings)
        if updates:
            cur.execute(
                "CREATE TEMP TABLE wh_reclassify (game_key VARCHAR, opening_id VARCHAR, book_exit_ply SMALLINT, "
                "rep_exit_ply SMALLINT, rep_exit_by VARCHAR, rep_exit_played VARCHAR, rep_exit_expected VARCHAR, "
                "rep_exit_variation VARCHAR)"
            )
            _append(cur, "wh_reclassify", ("game_key", *CLASS_COLUMNS), updates)
            sets = ", ".join(f"{c} = u.{c}" for c in CLASS_COLUMNS)
            cur.execute(
                f"UPDATE fact_game AS g SET {sets} FROM wh_reclassify AS u "  # noqa: S608 (feste Spaltennamen)
                "WHERE g.user_id = ? AND g.game_key = u.game_key",
                [uid],
            )
            cur.execute("DROP TABLE wh_reclassify")
        if now_imported:
            cur.execute(
                "UPDATE raw_game SET status = 'imported', skip_reason = NULL "
                "WHERE platform = ? AND list_contains(?, platform_game_id)",
                [platform, now_imported],
            )
        if raw_rows or game_rows or updates:
            cur.execute("UPDATE dim_account SET last_import = ? WHERE account_id = ?", [now, aid])
        if newest is not None:
            cur.execute(
                "UPDATE dim_account SET sync_cursor = ? WHERE account_id = ? "
                "AND (sync_cursor IS NULL OR sync_cursor < ?)",
                [newest, aid, newest],
            )


# ───────── chess.com


def _candidates(
    name: str, months: list[str], by_month: dict[str, list[dict]], res: ImportResult, classified: dict[str, dict]
) -> Iterable[Candidate]:
    """Kandidaten aus den Monatsdateien; ``classified`` füllt sich mit der Zuordnung je Partie-ID."""
    for month in months:
        raw_games, fetched_at = _read_month(name, month)
        by_id = {g["id"]: g for g in by_month.get(month, ())}
        for g in raw_games:
            res.games_seen += 1
            nid = str(g.get("uuid") or g.get("url") or "")
            if not nid:
                res.skipped += 1
                continue
            payload = lambda g=g: json.dumps(g, ensure_ascii=False, separators=(",", ":"))  # noqa: E731
            c = by_id.get(nid)  # None: parse_game wertet die Partie nicht aus
            if c is None:
                yield Candidate(nid, "json", payload, fetched_at, skip=skip_reason(g, name))
                continue
            classified[nid] = c
            white, black = g.get("white") or {}, g.get("black") or {}
            acc = c.get("accuracies") or {}
            y, m = month.split("-")
            yield Candidate(
                nid,
                "json",
                payload,
                fetched_at,
                pgn=g.get("pgn") or "",
                sans=c["moves"],
                side=c["side"],
                result=c["result"],
                termination=moves.termination(white.get("result"), black.get("result")),
                url=c.get("url") or None,
                start_time=_time(g.get("start_time")),
                replay_time_first=True,
                end_time=_time(c.get("end_time")) or datetime(int(y), int(m), 1, tzinfo=UTC),
                my_rating=_int((c.get("me") or {}).get("rating")),
                opp_rating=_int((c.get("opponent") or {}).get("rating")),
                opp_name=(c.get("opponent") or {}).get("name") or None,
                rated=g.get("rated") if isinstance(g.get("rated"), bool) else None,
                time_class=c.get("time_class") or "",
                time_control=c.get("time_control") or "",
                acc_me=_num(acc.get("me")),
                acc_opp=_num(acc.get("opponent")),
            )


def import_chesscom(
    username: str,
    *,
    cache: chesscom_cache.ClassifiedCache,
    warehouse: Warehouse | None = None,
    user_id: uuid.UUID | None = None,
) -> ImportResult:
    """Alle zwischengespeicherten Partien des chess.com-Kontos ``username`` für den Nutzer ``user_id``
    (Standard: lokaler Nutzer) ins Warehouse übernehmen. Das Konto wird dabei mit dem Nutzer verknüpft."""
    t0 = time.perf_counter()
    name = chesscom.check_user(username).lower()
    res = ImportResult(user=name)
    months = chesscom.cached_months(name)
    res.months = len(months)
    if not months:
        res.seconds = time.perf_counter() - t0
        return res
    by_month, _, _ = cache.month_games(name, months)  # parse_game + classify, je Monat zwischengespeichert
    classified: dict[str, dict] = {}
    r = ingest(
        _candidates(name, months, by_month, res, classified),
        platform=SOURCE,
        account=name,
        classifier=lambda c: classified[c.game_id],
        warehouse=warehouse,
        user_id=user_id,
        batch_size=None,
    )
    res.user_id, res.account_id = r.user_id, r.account_id
    res.raw_new, res.games_new, res.moves_new, res.games_updated = r.raw_new, r.games_new, r.moves_new, r.games_updated
    res.skipped += r.skipped
    res.seconds = time.perf_counter() - t0
    return res


def import_after_sync(username: str, cache: chesscom_cache.ClassifiedCache, path: Path) -> ImportResult | None:
    """Für den Hintergrund nach ``POST /api/chesscom/{user}/sync``: Fehler werden protokolliert, nie geworfen."""
    try:
        res = import_chesscom(username, cache=cache, warehouse=get_warehouse(path))
    except Exception:  # noqa: BLE001 (der Sync ist schon fertig und darf nicht scheitern)
        log.exception("Warehouse-Import nach dem Sync fehlgeschlagen")
        return None
    log.info("Warehouse-Import: %s", res.as_dict())
    return res
