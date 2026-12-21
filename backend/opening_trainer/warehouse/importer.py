"""Import der chess.com-Partien aus dem Zwischenspeicher ins Warehouse (L1).

Quelle sind die Monatsdateien von ``chesscom.fetch_month`` (``<cache>/<name>/<JJJJ-MM>.json``). Gelesen und zugeordnet
wird mit den vorhandenen Funktionen: ``chesscom.parse_game`` und ``chesscom.classify`` über den Zuordnungs-Cache
(``chesscom_cache.ClassifiedCache``, I18), der beides je Monat zwischenspeichert. Aus dem PGN kommen zusätzlich die
Uhrzeiten (``moves.replay``).

Der Import gleicht ab statt blind anzuhängen und ist damit idempotent:

- Rohpartie fehlt in ``raw_game`` -> anlegen, eindeutig je ``(platform, platform_game_id)`` und ohne ``user_id``.
  Ausgewertet wird nur Standardschach ab der Startstellung; alles andere bleibt dort mit ``status = 'skipped'`` und
  Grund (``skip_reason``), damit nichts verloren geht.
- Partie fehlt in ``fact_game`` -> Partie und alle Halbzüge anlegen (``user_id`` + ``game_key`` eindeutig).
- Partie vorhanden, aber Zuordnung geändert (neues Repertoire, eigene Linie, neuer Zuordnungscode) -> nur die
  Zuordnungsspalten aktualisieren.
- Sonst nichts: Ein zweiter Import ändert keine Zeile (auch ``dim_account.last_import`` nicht).

Alles läuft in einer Transaktion: Bricht der Import ab, bleibt das Warehouse wie vorher.
"""

from __future__ import annotations

import hashlib
import json
import logging
import time
import uuid
from dataclasses import asdict, dataclass
from datetime import UTC, datetime
from pathlib import Path

import chess
import duckdb

from .. import chesscom, chesscom_cache
from . import moves
from .db import Warehouse, get_warehouse
from .users import ensure_local_user, link_account

log = logging.getLogger(__name__)

SOURCE = "chesscom"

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
TC_COLUMNS = ("tc_id", "time_class", "base_seconds", "increment_seconds", "per_move", "raw")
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


# ───────── Import


def import_chesscom(  # noqa: C901 (Bestand, Aufteilen wäre ein Umbau)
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

    wh = warehouse or get_warehouse()
    with wh.transaction() as cur:
        uid = user_id or ensure_local_user(cur)
        aid = link_account(cur, uid, SOURCE, name)
        res.user_id, res.account_id = str(uid), str(aid)
        have_raw = dict(
            cur.execute("SELECT platform_game_id, status FROM raw_game WHERE platform = ?", [SOURCE]).fetchall()
        )
        now_imported: list[str] = []  # früher übersprungen, jetzt lesbar
        have_game = {
            r[0]: (r[1], tuple(r[2:]))
            for r in cur.execute(
                f"SELECT game_key, account_id, {', '.join(CLASS_COLUMNS)} FROM fact_game WHERE user_id = ?",  # noqa: S608
                [uid],
            ).fetchall()
        }
        now = datetime.now(UTC)
        tcs: dict[str, tuple] = {}
        openings: dict[str, tuple] = {}
        updates: list[tuple] = []
        seen: set[str] = set()

        for month in months:
            raw_games, fetched_at = _read_month(name, month)
            classified = {g["id"]: g for g in by_month.get(month, ())}
            raw_rows: list[tuple] = []
            game_rows: list[tuple] = []
            move_rows: list[tuple] = []
            for g in raw_games:
                res.games_seen += 1
                nid = str(g.get("uuid") or g.get("url") or "")
                gid = f"{SOURCE}:{nid}"
                if not nid:
                    res.skipped += 1
                    continue
                if gid in seen:  # doppelt im Zwischenspeicher
                    continue
                seen.add(gid)
                c = classified.get(nid)  # None: parse_game wertet die Partie nicht aus
                if nid not in have_raw:
                    payload = json.dumps(g, ensure_ascii=False, separators=(",", ":"))
                    status, reason = ("imported", None) if c is not None else ("skipped", skip_reason(g, name))
                    raw_rows.append((SOURCE, nid, gid, "json", payload, status, reason, fetched_at, now))
                    have_raw[nid] = status
                    res.raw_new += 1
                elif c is not None and have_raw[nid] == "skipped":
                    now_imported.append(nid)
                    have_raw[nid] = "imported"
                if c is None:
                    res.skipped += 1
                    continue
                orow = opening_row(c)
                cls = classification(c, orow[0])
                if gid in have_game:
                    owner, stored = have_game[gid]
                    # Spielten zwei Konten desselben Nutzers gegeneinander, gilt die Sicht des zuerst importierten.
                    if owner == aid and stored != cls:
                        openings[orow[0]] = orow
                        updates.append((gid, *cls))
                        res.games_updated += 1
                    continue

                tc = moves.parse_time_control(c.get("time_control"))
                tc_id = tc.key(c.get("time_class") or "")
                tcs.setdefault(
                    tc_id,
                    (tc_id, c.get("time_class") or "", tc.base_seconds, tc.increment_seconds, tc.per_move, tc.raw),
                )
                openings[orow[0]] = orow
                rp = moves.replay(g.get("pgn") or "", c["moves"], tc)
                white, black = g.get("white") or {}, g.get("black") or {}
                acc = c.get("accuracies") or {}
                y, m = month.split("-")
                end_time = _time(c.get("end_time")) or datetime(int(y), int(m), 1, tzinfo=UTC)
                game_rows.append(
                    (
                        uid,
                        gid,
                        aid,
                        c.get("url") or None,
                        rp.start_time or _time(g.get("start_time")),
                        end_time,
                        c["side"],
                        c["result"],
                        moves.termination(white.get("result"), black.get("result")),
                        _int((c.get("me") or {}).get("rating")),
                        _int((c.get("opponent") or {}).get("rating")),
                        (c.get("opponent") or {}).get("name") or None,
                        g.get("rated") if isinstance(g.get("rated"), bool) else None,
                        tc_id,
                        *cls,
                        len(c["moves"]),
                        _num(acc.get("me")),
                        _num(acc.get("opponent")),
                        rp.final_fen,
                        now,
                    )
                )
                side = c["side"]
                move_rows.extend((uid, gid, r[0], r[1], r[1] == side, *r[2:]) for r in rp.moves)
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
                [SOURCE, now_imported],
            )
        if res.changed:
            cur.execute("UPDATE dim_account SET last_import = ? WHERE account_id = ?", [now, aid])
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
