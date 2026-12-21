"""Gemeinsamer Import für Quellen mit fertigem PGN (Lichess, PGN-Upload; Task L2).

Jede Quelle liefert ``Candidate``-Objekte (Rohdaten + gelesene Felder oder ein ``skip``-Grund). ``ingest`` schreibt sie
wie der chess.com-Import (``importer``) idempotent ins Warehouse: ``raw_game`` eindeutig je ``(platform, id)``,
``fact_game`` je ``(user_id, game_key)``, Halbzüge mit Uhr und Hash (``moves.replay``), Zuordnung über
``chesscom.classify`` (Buch, Repertoire, eigene Linien).

Anders als beim chess.com-Import läuft jede Gruppe von ``BATCH`` Partien in einer eigenen Transaktion: Bricht ein
langer Abruf ab (Netz, 429), bleibt alles bis zur letzten Gruppe samt ``dim_account.sync_cursor`` erhalten.
"""

from __future__ import annotations

import io
import time
from collections.abc import Iterable
from dataclasses import asdict, dataclass, field
from datetime import UTC, datetime
from pathlib import Path

import chess
import chess.pgn

from .. import chesscom
from ..book import Book
from . import moves
from .db import Warehouse, get_warehouse
from .importer import (
    CLASS_COLUMNS,
    GAME_COLUMNS,
    MOVE_COLUMNS,
    OPENING_COLUMNS,
    RAW_COLUMNS,
    TC_COLUMNS,
    _append,
    _insert_missing,
    classification,
    opening_row,
)
from .users import User, ensure_local_user, link_account, mirror_user

BATCH = 500
MAX_PLIES = 600  # längere Partien werden nicht ausgewertet (Skip 'too_long')
TIME_CLASSES = ("bullet", "blitz", "rapid", "daily", "unknown")
TC_COLUMNS_L2 = (*TC_COLUMNS, "platform_class")


@dataclass
class Candidate:
    """Eine Partie der Quelle. ``skip`` gesetzt: nur als Rohpartie mit Status 'skipped' ablegen."""

    game_id: str
    format: str  # 'json' | 'pgn'
    payload: str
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
    classifier: Classifier,
    warehouse: Warehouse | None = None,
    user: User | None = None,
    result: IngestResult | None = None,
) -> IngestResult:
    """Partien des Kontos ``platform``/``account`` für den Nutzer ins Warehouse (Standard: lokaler Nutzer, gespiegelt).

    ``result`` darf vorgegeben werden, damit der Aufrufer bei einem Abbruch den bisherigen Stand sieht."""
    t0 = time.perf_counter()
    res = result or IngestResult(platform, account.lower())
    wh = warehouse or get_warehouse()
    seen: set[str] = set()
    batch: list[Candidate] = []

    def flush() -> None:
        if batch:
            _write(wh, platform, account, classifier, user, list(batch), seen, res)
            batch.clear()

    try:
        for c in candidates:
            batch.append(c)
            if len(batch) >= BATCH:
                flush()
        flush()
    finally:
        res.seconds = time.perf_counter() - t0
    if not res.account_id:  # keine einzige Partie: Konto trotzdem verknüpfen
        with wh.transaction() as cur:
            uid = mirror_user(cur, user) if user else ensure_local_user(cur)
            res.user_id, res.account_id = str(uid), str(link_account(cur, uid, platform, account))
    return res


def _write(  # noqa: C901 (eine Transaktion, wie importer.import_chesscom)
    wh: Warehouse,
    platform: str,
    account: str,
    classifier: Classifier,
    user: User | None,
    batch: list[Candidate],
    seen: set[str],
    res: IngestResult,
) -> None:
    now = datetime.now(UTC)
    with wh.transaction() as cur:
        uid = mirror_user(cur, user) if user else ensure_local_user(cur)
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
                        (platform, c.game_id, gid, c.format, c.payload, "skipped", c.skip, c.fetched_at, now)
                    )
                    have_raw[c.game_id] = "skipped"
                    res.raw_new += 1
                continue
            if c.game_id not in have_raw:
                raw_rows.append((platform, c.game_id, gid, c.format, c.payload, "imported", None, c.fetched_at, now))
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
                    c.start_time or rp.start_time,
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
        _insert_missing(cur, "dim_time_control", TC_COLUMNS_L2, tcs)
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
