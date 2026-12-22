"""Verbindung zum Warehouse: eine DuckDB-Datei, eine Verbindung je Prozess, Migrationen beim Öffnen.

- **Pfad:** ``<data>/warehouse.duckdb``; ``<data>`` wie ``progress_store.data_dir()`` (Umgebungsvariable
  ``OPENING_TRAINER_DATA``, sonst ``data/``).
- **Threads:** ``get_warehouse()`` liefert je Datei dasselbe Objekt. Lesen über ``cursor()`` (eigener Cursor je Aufruf,
  DuckDB erlaubt parallele Leser), Schreiben über ``transaction()``: im Prozess nacheinander, alles oder nichts.
- **Prozesse:** DuckDB sperrt die Datei für andere Prozesse. Ist sie schon geöffnet (z. B. vom laufenden Server),
  meldet ``WarehouseLocked`` das verständlich.
- **Migrationen:** nummerierte SQL-Schritte ``migrations/NNNN_name.sql``; ``schema_version`` hält fest, welche
  angewandt sind. Jeder Schritt läuft in einer eigenen Transaktion. Angewandte Schritte nie ändern, sondern einen
  neuen anhängen.
"""

from __future__ import annotations

import re
import threading
from collections.abc import Iterator
from contextlib import contextmanager
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

import duckdb

from .. import progress_store

FILE_NAME = "warehouse.duckdb"
MIGRATIONS_DIR = Path(__file__).resolve().parent / "migrations"
_MIGRATION_RE = re.compile(r"^(\d{4})_([a-z0-9_]+)\.sql$")


def fetch_row(result: duckdb.DuckDBPyConnection) -> tuple[Any, ...]:
    """Die Zeile einer Abfrage, die immer genau eine liefert (count, max, avg …); ``fetchone()`` darf ``None`` sein."""
    row = result.fetchone()
    if row is None:
        raise LookupError("Abfrage ohne Ergebniszeile")
    return row


# Alle Tabellen (ohne schema_version), in der Reihenfolge für ``trainer warehouse stats``.
TABLES = (
    "dim_user",
    "dim_account",
    "dim_opening",
    "dim_time_control",
    "raw_game",
    "fact_game",
    "fact_move",
    "fact_eval",
    "fact_eval_contrib",
    "fact_analysis_game",
    "fact_move_class",
    "fact_move_class_game",
    "fact_tactic",
    "fact_tactic_game",
    "fact_endgame",
    "fact_endgame_game",
    "fact_structure",
    "fact_structure_game",
    "fact_development",
)


class WarehouseError(RuntimeError):
    """Warehouse kann nicht geöffnet oder migriert werden."""


class WarehouseLocked(WarehouseError):
    """Ein anderer Prozess hält die Datei offen (DuckDB erlaubt nur einen schreibenden Prozess)."""


def default_path() -> Path:
    return progress_store.data_dir() / FILE_NAME


# ───────── Migrationen


def migrations() -> list[tuple[int, str, str]]:
    """``(Version, Name, SQL)`` aller Schritte, lückenlos ab 1."""
    steps = []
    for p in sorted(MIGRATIONS_DIR.glob("*.sql")):
        m = _MIGRATION_RE.fullmatch(p.name)
        if not m:
            raise WarehouseError(f"Migration mit ungültigem Namen: {p.name} (erwartet NNNN_name.sql)")
        steps.append((int(m.group(1)), m.group(2), p.read_text(encoding="utf-8")))
    if [v for v, _, _ in steps] != list(range(1, len(steps) + 1)):
        raise WarehouseError("Migrationen müssen lückenlos ab 0001 nummeriert sein")
    return steps


def migrate(con: duckdb.DuckDBPyConnection) -> int:
    """Wendet fehlende Schritte an und gibt die Schema-Version zurück."""
    con.execute(
        "CREATE TABLE IF NOT EXISTS schema_version ("
        "version INTEGER PRIMARY KEY, name VARCHAR NOT NULL, applied_at TIMESTAMPTZ NOT NULL)"
    )
    current = fetch_row(con.execute("SELECT coalesce(max(version), 0) FROM schema_version"))[0]
    steps = migrations()
    latest = steps[-1][0] if steps else 0
    if current > latest:
        raise WarehouseError(
            f"Das Warehouse hat Schema-Version {current}, dieser Stand kennt nur {latest}. Bitte die App aktualisieren."
        )
    for version, name, sql in steps:
        if version <= current:
            continue
        con.execute("BEGIN TRANSACTION")
        try:
            con.execute(sql)
            con.execute("INSERT INTO schema_version VALUES (?, ?, ?)", [version, name, datetime.now(UTC)])
            con.execute("COMMIT")
        except BaseException as e:
            con.execute("ROLLBACK")
            if isinstance(e, duckdb.Error):
                raise WarehouseError(f"Migration {version:04d}_{name} fehlgeschlagen: {e}") from e
            raise
    return latest


# ───────── Verbindung


class Warehouse:
    """Eine DuckDB-Datei mit einer Verbindung je Prozess (träge geöffnet)."""

    def __init__(self, path: Path):
        self.path = Path(path)
        self.schema_version = 0
        self._con: duckdb.DuckDBPyConnection | None = None
        self._lock = threading.Lock()  # Öffnen, Schließen, Cursor anlegen
        self.write_lock = threading.RLock()  # Schreiber im Prozess nacheinander

    def _connection(self) -> duckdb.DuckDBPyConnection:
        with self._lock:
            if self._con is None:
                self.path.parent.mkdir(parents=True, exist_ok=True)
                try:
                    # UTC als Sitzungszone: hour(), Datumsgrenzen usw. hängen nicht von der Zone des Rechners ab.
                    con = duckdb.connect(str(self.path), config={"TimeZone": "UTC"})
                except duckdb.IOException as e:
                    if "lock" in str(e).lower():
                        raise WarehouseLocked(
                            f"Das Warehouse ({self.path}) ist von einem anderen Prozess geöffnet, z. B. vom laufenden "
                            "`trainer`. Server beenden oder den Import über „Meine Partien“ (Laden) anstoßen."
                        ) from e
                    raise WarehouseError(f"Warehouse nicht lesbar: {e}") from e
                try:
                    self.schema_version = migrate(con)
                except BaseException:
                    con.close()
                    raise
                self._con = con
            return self._con

    def open(self) -> Warehouse:
        """Öffnet die Datei (legt sie bei Bedarf an) und migriert; für Aufrufer, die früh scheitern wollen."""
        self._connection()
        return self

    @contextmanager
    def cursor(self) -> Iterator[duckdb.DuckDBPyConnection]:
        """Eigener Cursor (eigene Verbindung zur selben Datenbank) für diesen Thread; wird danach geschlossen."""
        con = self._connection()
        with self._lock:
            cur = con.cursor()
        try:
            yield cur
        finally:
            cur.close()

    @contextmanager
    def transaction(self) -> Iterator[duckdb.DuckDBPyConnection]:
        """Schreiben: im Prozess nacheinander, in einer Transaktion (Fehler -> nichts geändert)."""
        with self.write_lock, self.cursor() as cur:
            cur.execute("BEGIN TRANSACTION")
            try:
                yield cur
            except BaseException:
                cur.execute("ROLLBACK")
                raise
            cur.execute("COMMIT")

    def counts(self) -> dict[str, int]:
        """Zeilen je Tabelle."""
        with self.cursor() as cur:
            return {t: fetch_row(cur.execute(f"SELECT count(*) FROM {t}"))[0] for t in TABLES}  # noqa: S608 (feste Namen)

    def close(self) -> None:
        with self.write_lock, self._lock:
            if self._con is not None:
                self._con.close()
                self._con = None


_instances: dict[Path, Warehouse] = {}
_instances_lock = threading.Lock()


def get_warehouse(path: Path | None = None) -> Warehouse:
    """Das Warehouse dieser Datei (Standard: ``default_path()``), je Prozess genau ein Objekt."""
    p = Path(path or default_path()).resolve()
    with _instances_lock:
        wh = _instances.get(p)
        if wh is None:
            wh = _instances[p] = Warehouse(p)
        return wh


def close_all() -> None:
    """Alle offenen Warehouses schließen (Tests, Programmende)."""
    with _instances_lock:
        items = list(_instances.values())
        _instances.clear()
    for wh in items:
        wh.close()


def check_ready(path: Path | None = None) -> bool:
    """Bereitschaft für ``/readyz``: nicht gesperrt und lesbar. Legt die Datei nicht an (fehlende Datei = bereit)."""
    p = path or default_path()
    if not p.exists():
        return True
    with _instances_lock:
        inst = _instances.get(p)
    if inst is not None and inst._con is not None:
        with inst.cursor() as cur:
            cur.execute("SELECT 1")
        return True
    con = duckdb.connect(str(p), read_only=True)
    try:
        con.execute("SELECT 1")
    finally:
        con.close()
    return True
