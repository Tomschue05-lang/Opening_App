"""Backups (P5): alle Datenbanken in ``<data>/`` in ein Archiv sichern, prüfen und wiederherstellen.

- **Erfasst** wird generisch alles Top-Level in ``<data>/``: ``*.sqlite``/``*.db`` (Konten, Warteschlange …),
  ``*.duckdb`` (Warehouse) und ``progress.json``. Neue SQLite-Dateien späterer Tasks sind automatisch dabei.
- **SQLite** über die Online-Backup-API (``Connection.backup``): konsistent, auch während der Server schreibt.
- **DuckDB** durch ``CHECKPOINT`` und Kopie der Datei. Begründung: ``EXPORT DATABASE`` braucht ebenfalls eine
  Verbindung und erzeugt ein Verzeichnis mit Parquet/CSV, das beim Wiederherstellen neu aufgebaut werden müsste;
  die Kopie ist exakt und schnell. DuckDB erlaubt aber nur einen Prozess an der Datei: Der Befehl öffnet sie selbst
  (das sperrt Schreiber aus) und scheitert verständlich, solange der Server sie hält. Im Serverprozess kann
  ``create_backup(warehouse=...)`` die offene Verbindung benutzen (Schreibsperre halten, CHECKPOINT, kopieren).
- **Archiv:** ``tar.gz`` mit ``manifest.json`` (Dateien, SHA-256, Schema-Versionen, Zeilen je Tabelle, App-Version,
  Zeitpunkt) und ``files/<name>``.
- **Restore** nur bei gestopptem Server (Sperren prüfen), vorher automatisches Sicherheits-Backup, Austausch
  atomar je Datei (``os.replace`` aus einem Staging-Ordner im selben Verzeichnis).
"""

from __future__ import annotations

import hashlib
import json
import os
import shutil
import sqlite3
import tarfile
import tempfile
import zlib
from dataclasses import dataclass
from datetime import UTC, datetime
from pathlib import Path

import duckdb

from . import progress_store
from .warehouse.db import fetch_row

MANIFEST = "manifest.json"
PREFIX = "opening-trainer-backup-"
SAFETY_PREFIX = "opening-trainer-vor-restore-"
SUFFIX = ".tar.gz"
SQLITE_EXT = {".sqlite", ".sqlite3", ".db"}
DUCKDB_EXT = {".duckdb"}
PLAIN_FILES = {"progress.json"}
FORMAT = 1


class BackupError(RuntimeError):
    """Backup nicht möglich, Archiv beschädigt oder Wiederherstellung verweigert."""


class ServerRunning(BackupError):
    """Eine Datenbank ist gesperrt: vermutlich läuft der Server."""


def backups_dir() -> Path:
    return progress_store.data_dir() / "backups"


def app_version() -> str:
    try:
        from importlib.metadata import version

        return version("opening-trainer")
    except Exception:  # noqa: BLE001 (nicht installiert)
        return "unbekannt"


def _sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def _kind(path: Path) -> str | None:
    ext = path.suffix.lower()
    if ext in SQLITE_EXT:
        return "sqlite"
    if ext in DUCKDB_EXT:
        return "duckdb"
    if path.name in PLAIN_FILES:
        return "file"
    return None


def discover(data: Path) -> list[Path]:
    """Alle zu sichernden Dateien (nur direkt in ``data``)."""
    if not data.is_dir():
        return []
    return sorted(p for p in data.iterdir() if p.is_file() and _kind(p))


# ───────── Datenbanken lesen


def _sqlite_info(path: Path) -> dict:
    """Schema-Version (alembic_version oder user_version) und Zeilen je Tabelle."""
    con = sqlite3.connect(f"file:{path}?mode=ro", uri=True)
    try:
        tables = [
            r[0]
            for r in con.execute(
                "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
            )
        ]
        counts = {t: con.execute(f'SELECT count(*) FROM "{t}"').fetchone()[0] for t in tables}  # noqa: S608
        schema: str
        if "alembic_version" in tables:
            row = con.execute("SELECT version_num FROM alembic_version").fetchone()
            schema = f"alembic:{row[0] if row else '-'}"
        else:
            schema = f"user_version:{con.execute('PRAGMA user_version').fetchone()[0]}"
        ok = con.execute("PRAGMA integrity_check").fetchone()[0]
        if ok != "ok":
            raise BackupError(f"{path.name}: Integritätsprüfung fehlgeschlagen ({ok})")
        return {"schema": schema, "tables": counts}
    except sqlite3.DatabaseError as e:
        raise BackupError(f"{path.name}: keine lesbare SQLite-Datenbank ({e})") from e
    finally:
        con.close()


def _duckdb_info(path: Path) -> dict:
    try:
        con = duckdb.connect(str(path), read_only=True)
    except duckdb.Error as e:
        raise BackupError(f"{path.name}: keine lesbare DuckDB-Datenbank ({e})") from e
    try:
        names = [
            r[0]
            for r in con.execute(
                "SELECT table_name FROM information_schema.tables WHERE table_schema='main' ORDER BY 1"
            ).fetchall()
        ]
        counts = {t: fetch_row(con.execute(f'SELECT count(*) FROM "{t}"'))[0] for t in names}  # noqa: S608, E501
        schema = "unbekannt"
        if "schema_version" in names:
            v = fetch_row(con.execute("SELECT coalesce(max(version), 0) FROM schema_version"))[0]
            schema = f"schema_version:{v}"
        return {"schema": schema, "tables": counts}
    finally:
        con.close()


def _info(path: Path, kind: str | None) -> dict:
    if kind == "sqlite":
        return _sqlite_info(path)
    if kind == "duckdb":
        return _duckdb_info(path)
    json.loads(path.read_text(encoding="utf-8"))  # progress.json muss JSON sein
    return {"schema": "-", "tables": {}}


# ───────── Sicherung der einzelnen Dateien


def _copy_sqlite(src: Path, dst: Path) -> None:
    s = sqlite3.connect(f"file:{src}?mode=ro", uri=True, timeout=10)
    d = sqlite3.connect(dst)
    try:
        s.backup(d)
    finally:
        d.close()
        s.close()


def _is_lock_error(e: Exception) -> bool:
    t = str(e).lower()
    return "lock" in t or "conflicting" in t


def _copy_duckdb(src: Path, dst: Path, warehouse=None) -> None:
    if warehouse is not None and Path(warehouse.path).resolve() == src.resolve():
        # Im Serverprozess: Schreiber anhalten, WAL in die Datei übernehmen, kopieren.
        with warehouse.write_lock, warehouse.cursor() as cur:
            cur.execute("CHECKPOINT")
            shutil.copyfile(src, dst)
        return
    try:
        con = duckdb.connect(str(src))  # Lese-/Schreibsperre: kein anderer Prozess schreibt während der Kopie
    except duckdb.IOException as e:
        if _is_lock_error(e):
            raise ServerRunning(
                f"{src.name} ist von einem anderen Prozess geöffnet (läuft der Server?). "
                "Server beenden und den Befehl wiederholen."
            ) from e
        raise BackupError(f"{src.name}: nicht lesbar ({e})") from e
    try:
        con.execute("CHECKPOINT")
        shutil.copyfile(src, dst)
    finally:
        con.close()


def create_backup(
    out: Path | None = None, *, data: Path | None = None, keep: int | None = None, prefix: str = PREFIX, warehouse=None
) -> Path:
    """Legt ein Archiv in ``out`` an (Standard ``<data>/backups``) und gibt seinen Pfad zurück."""
    data = Path(data or progress_store.data_dir())
    out = Path(out) if out else data / "backups"
    files = discover(data)
    if not files:
        raise BackupError(f"Keine Daten zum Sichern in {data}.")
    out.mkdir(parents=True, exist_ok=True)
    now = datetime.now(UTC)
    stamp = now.strftime("%Y%m%dT%H%M%S%fZ")
    target = out / f"{prefix}{stamp}{SUFFIX}"
    entries = []
    with tempfile.TemporaryDirectory(dir=out, prefix=".stage-") as tmp:
        stage = Path(tmp)
        for src in files:
            kind = _kind(src)
            dst = stage / src.name
            if kind == "sqlite":
                _copy_sqlite(src, dst)
            elif kind == "duckdb":
                _copy_duckdb(src, dst, warehouse)
            else:
                shutil.copyfile(src, dst)
            info = _info(dst, kind)
            entries.append({"name": src.name, "kind": kind, "sha256": _sha256(dst), "size": dst.stat().st_size, **info})
        manifest = {"format": FORMAT, "created": now.isoformat(), "app_version": app_version(), "files": entries}
        (stage / MANIFEST).write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
        partial = target.with_name(target.name + ".part")
        with tarfile.open(partial, "w:gz") as tar:
            tar.add(stage / MANIFEST, arcname=MANIFEST)
            for e in entries:
                tar.add(stage / e["name"], arcname=f"files/{e['name']}")
        os.replace(partial, target)
    if keep is not None:
        prune(out, keep, prefix)
    return target


def list_backups(out: Path | None = None, prefix: str = PREFIX) -> list[Path]:
    out = Path(out) if out else backups_dir()
    if not out.is_dir():
        return []
    return sorted(p for p in out.iterdir() if p.name.startswith(prefix) and p.name.endswith(SUFFIX))


def prune(out: Path, keep: int, prefix: str = PREFIX) -> list[Path]:
    """Löscht die ältesten Archive, bis höchstens ``keep`` übrig sind (Namen sortieren nach Zeit)."""
    if keep < 1:
        raise BackupError("--keep muss mindestens 1 sein.")
    old = list_backups(out, prefix)[:-keep]
    for p in old:
        p.unlink()
    return old


# ───────── Archiv lesen


def _safe_extract(archive: Path, dest: Path) -> dict:
    """Entpackt nur ``manifest.json`` und ``files/<Name>``; alles andere (Traversal, Links) wird abgewiesen."""
    try:
        with tarfile.open(archive, "r:gz") as tar:
            members = tar.getmembers()
            for m in members:
                name = m.name
                ok = name == MANIFEST or (name.startswith("files/") and name.count("/") == 1 and len(name) > 6)
                if not ok or not m.isfile() or ".." in Path(name).parts or Path(name).is_absolute():
                    raise BackupError(f"Archiv enthält einen unzulässigen Eintrag: {name!r}")
            for m in members:
                tar.extract(m, dest, filter="data")
    except (tarfile.TarError, EOFError, OSError, zlib.error) as e:
        raise BackupError(f"Archiv nicht lesbar: {e}") from e
    try:
        manifest = json.loads((dest / MANIFEST).read_text(encoding="utf-8"))
    except (OSError, ValueError) as e:
        raise BackupError("Archiv ohne gültiges manifest.json.") from e
    if manifest.get("format") != FORMAT or not isinstance(manifest.get("files"), list):
        raise BackupError("Unbekanntes Archivformat.")
    for entry in manifest["files"]:
        n = entry.get("name", "")
        if not n or n != Path(n).name or n in (".", ".."):
            raise BackupError(f"Manifest enthält einen unzulässigen Namen: {n!r}")
    return manifest


@dataclass
class VerifyResult:
    manifest: dict
    lines: list[str]


def verify_backup(archive: Path) -> VerifyResult:
    """Prüft Hashes, öffnet jede Datenbank und vergleicht die Zeilenzahlen mit dem Manifest."""
    archive = Path(archive)
    if not archive.is_file():
        raise BackupError(f"Archiv nicht gefunden: {archive}")
    with tempfile.TemporaryDirectory() as tmp:
        dest = Path(tmp)
        manifest = _safe_extract(archive, dest)
        lines = []
        for e in manifest["files"]:
            f = dest / "files" / e["name"]
            if not f.is_file():
                raise BackupError(f"{e['name']} fehlt im Archiv.")
            if _sha256(f) != e["sha256"]:
                raise BackupError(f"{e['name']}: Prüfsumme stimmt nicht (Archiv beschädigt).")
            info = _info(f, e["kind"])
            if info["tables"] != e.get("tables", {}):
                raise BackupError(f"{e['name']}: Zeilenzahlen weichen vom Manifest ab.")
            rows = sum(info["tables"].values())
            lines.append(
                f"{e['name']}: ok ({e['kind']}, Schema {info['schema']}, {len(info['tables'])} Tabellen, {rows} Zeilen)"
            )
        return VerifyResult(manifest, lines)


# ───────── Wiederherstellen


def assert_stopped(data: Path) -> None:
    """Wirft ``ServerRunning``, wenn eine der Datenbanken in ``data`` von einem anderen Prozess gehalten wird."""
    for p in discover(data):
        kind = _kind(p)
        if kind == "duckdb":
            try:
                duckdb.connect(str(p)).close()
            except duckdb.IOException as e:
                if _is_lock_error(e):
                    raise ServerRunning(f"{p.name} ist gesperrt: Server zuerst beenden.") from e
                raise
        elif kind == "sqlite":
            con = sqlite3.connect(p, timeout=0.2, isolation_level=None)
            try:
                con.execute("BEGIN EXCLUSIVE")
                con.execute("ROLLBACK")
            except sqlite3.OperationalError as e:
                raise ServerRunning(f"{p.name} ist gesperrt: Server zuerst beenden.") from e
            finally:
                con.close()


def restore_backup(archive: Path, *, data: Path | None = None, safety_dir: Path | None = None) -> Path | None:
    """Stellt ``archive`` in ``data`` wieder her; gibt den Pfad des Sicherheits-Backups zurück (oder ``None``)."""
    data = Path(data or progress_store.data_dir())
    verify_backup(archive)  # nie aus einem kaputten Archiv wiederherstellen
    data.mkdir(parents=True, exist_ok=True)
    assert_stopped(data)
    safety = None
    if discover(data):
        safety = create_backup(safety_dir or data / "backups", data=data, prefix=SAFETY_PREFIX)
    with tempfile.TemporaryDirectory(dir=data, prefix=".restore-") as tmp:
        stage = Path(tmp)
        manifest = _safe_extract(Path(archive), stage)
        names = [e["name"] for e in manifest["files"]]
        for n in names:
            os.replace(stage / "files" / n, stage / n)  # Staging liegt im selben Dateisystem wie das Ziel
        for n in names:
            for stale in (f"{n}-wal", f"{n}-shm", f"{n}.wal"):  # Reste der alten Datenbank
                (data / stale).unlink(missing_ok=True)
            os.replace(stage / n, data / n)
    return safety
