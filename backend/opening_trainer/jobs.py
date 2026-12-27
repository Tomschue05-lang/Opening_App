"""Job-System (P3): Warteschlange mit Lease, fair zwischen Nutzern, setzt nach einem Neustart fort.

**Wo:** eigene SQL-Datenbank, Standard ``sqlite:///<data>/jobs.sqlite`` (WAL), per ``OPENING_TRAINER_JOBS_URL``
auch Postgres (SQLAlchemy Core, keine SQLite-Eigenheiten in den Abfragen). Bewusst **nicht** im Warehouse: DuckDB
erlaubt genau einen schreibenden Prozess. Die Warteschlange müssen aber Web-Prozess (``POST /api/analysis/start``),
Befehl (``trainer analyse run``) und Worker gleichzeitig beschreiben können; SQLite/Postgres können das. Bewusst
**nicht** in der Konten-Datenbank: Jobs sind Betriebsdaten ohne Fremdschlüssel auf Nutzer, sie dürfen gelöscht
werden, und ihr Schema hängt nicht an den Alembic-Migrationen der Konten (M1/M2).

**Zustände:** ``queued`` → ``running`` (mit ``owner`` und ``lease_until``) → ``done`` | ``failed``; ein Job, der
noch Arbeit hat, geht mit ``requeue`` zurück nach ``queued`` (so kommen andere Nutzer dazwischen).

- **Lease:** Wer einen Job holt (``claim``), besitzt ihn bis ``lease_until`` und verlängert mit ``heartbeat``.
  Läuft die Lease ab (Prozess abgestürzt, Rechner aus), holt ``recover`` den Job zurück nach ``queued``;
  ``attempts`` zählt die Versuche, nach ``max_attempts`` ist er ``failed``.
- **Holen ohne Doppelte:** ``claim`` setzt den Zustand mit einem bedingten ``UPDATE … WHERE status = 'queued'``;
  greifen zwei Worker gleichzeitig zu, gewinnt genau einer (auch über Prozesse).
- **Fairness (Round-Robin):** Unter den Nutzern mit wartenden Jobs kommt der dran, der am längsten nicht bedient
  wurde (``last_served`` je Nutzer); innerhalb eines Nutzers zuerst höhere ``priority``, dann der älteste Job.
- **Ein aktiver Job je Art, Nutzer und Schlüssel:** ``enqueue`` mit ``key`` legt keinen zweiten an, solange einer
  wartet oder läuft (z. B. eine Analyse je Nutzer).
"""

from __future__ import annotations

import json
import os
import socket
import threading
from collections.abc import Iterator
from contextlib import contextmanager
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from typing import Any

from sqlalchemy import (
    JSON,
    Column,
    DateTime,
    Engine,
    Index,
    Integer,
    MetaData,
    String,
    Table,
    Text,
    and_,
    create_engine,
    event,
    func,
    select,
    update,
)
from sqlalchemy.engine import Connection, make_url

from . import progress_store

URL_ENV = "OPENING_TRAINER_JOBS_URL"
FILE_NAME = "jobs.sqlite"
DEFAULT_LEASE_S = 120
DEFAULT_MAX_ATTEMPTS = 5
CANCELLED = "abgebrochen"  # ``error`` eines angehaltenen Jobs
STATUSES = ("queued", "running", "done", "failed")

metadata = MetaData()

jobs = Table(
    "jobs",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("kind", String(40), nullable=False),  # z. B. 'analysis'
    Column("user_id", String(36), nullable=False),  # UUID als Text (SQLite und Postgres gleich)
    Column("key", String(120), nullable=False, default=""),  # Dedupe innerhalb Art und Nutzer
    Column("payload", JSON, nullable=False, default=dict),
    Column("priority", Integer, nullable=False, default=0),
    Column("status", String(10), nullable=False, default="queued"),
    Column("owner", String(120)),  # wer den Job hält: '<host>:<pid>:<thread>'
    Column("lease_until", DateTime(timezone=True)),
    Column("attempts", Integer, nullable=False, default=0),  # abgebrochene oder fehlgeschlagene Versuche
    Column("max_attempts", Integer, nullable=False, default=DEFAULT_MAX_ATTEMPTS),
    Column("progress", JSON),  # frei, für die Statusanzeige
    Column("error", Text),
    Column("created_at", DateTime(timezone=True), nullable=False),
    Column("updated_at", DateTime(timezone=True), nullable=False),
    Column("started_at", DateTime(timezone=True)),  # letzter claim
    Column("finished_at", DateTime(timezone=True)),
)
Index("ix_jobs_status_user", jobs.c.status, jobs.c.user_id)
Index("ix_jobs_kind_user_key", jobs.c.kind, jobs.c.user_id, jobs.c.key)

# Round-Robin: wann ein Nutzer zuletzt einen Job bekommen hat.
job_users = Table(
    "job_users",
    metadata,
    Column("user_id", String(36), primary_key=True),
    Column("last_served", DateTime(timezone=True), nullable=False),
)


def utcnow() -> datetime:
    return datetime.now(UTC)


def _utc(dt: datetime | None) -> datetime | None:
    """SQLite liefert Zeiten ohne Zone zurück; gespeichert wird immer UTC."""
    if dt is None:
        return None
    return dt.replace(tzinfo=UTC) if dt.tzinfo is None else dt.astimezone(UTC)


def default_url() -> str:
    return os.environ.get(URL_ENV) or f"sqlite:///{progress_store.data_dir() / FILE_NAME}"


def owner_id() -> str:
    """Kennung des aufrufenden Threads: Rechner, Prozess, Thread."""
    return f"{socket.gethostname()}:{os.getpid()}:{threading.get_ident()}"


def _pid_alive(pid: int) -> bool:
    try:
        os.kill(pid, 0)
    except ProcessLookupError:
        return False
    except (PermissionError, OSError):
        return True
    return True


@dataclass(frozen=True)
class Job:
    id: int
    kind: str
    user_id: str
    key: str
    payload: dict[str, Any]
    priority: int
    status: str
    owner: str | None
    lease_until: datetime | None
    attempts: int
    max_attempts: int
    progress: dict[str, Any] | None
    error: str | None
    created_at: datetime
    updated_at: datetime
    started_at: datetime | None
    finished_at: datetime | None

    @classmethod
    def from_row(cls, row: Any) -> Job:
        m = row._mapping
        return cls(
            id=m["id"],
            kind=m["kind"],
            user_id=m["user_id"],
            key=m["key"],
            payload=dict(m["payload"] or {}),
            priority=m["priority"],
            status=m["status"],
            owner=m["owner"],
            lease_until=_utc(m["lease_until"]),
            attempts=m["attempts"],
            max_attempts=m["max_attempts"],
            progress=dict(m["progress"]) if m["progress"] else None,
            error=m["error"],
            created_at=_utc(m["created_at"]),  # type: ignore[arg-type]
            updated_at=_utc(m["updated_at"]),  # type: ignore[arg-type]
            started_at=_utc(m["started_at"]),
            finished_at=_utc(m["finished_at"]),
        )

    def as_dict(self) -> dict[str, Any]:
        def iso(d: datetime | None) -> str | None:
            return d.isoformat() if d else None

        return {
            "id": self.id,
            "kind": self.kind,
            "status": self.status,
            "attempts": self.attempts,
            "progress": self.progress,
            "error": self.error,
            "created_at": iso(self.created_at),
            "started_at": iso(self.started_at),
            "finished_at": iso(self.finished_at),
        }


def _sqlite_pragmas(dbapi_con: Any, _record: Any) -> None:
    cur = dbapi_con.cursor()
    cur.execute("PRAGMA journal_mode=WAL")  # Lesen während Schreiben, mehrere Prozesse
    cur.execute("PRAGMA busy_timeout=10000")
    cur.close()


class JobQueue:
    """Die Warteschlange einer Datenbank-URL. Thread- und prozesssicher (Zustandswechsel per bedingtem UPDATE)."""

    def __init__(self, url: str | None = None):
        self.url = url or default_url()
        u = make_url(self.url)
        self.is_sqlite = u.get_backend_name() == "sqlite"
        if self.is_sqlite:
            if u.database and u.database != ":memory:":
                os.makedirs(os.path.dirname(os.path.abspath(u.database)), exist_ok=True)
            self.engine: Engine = create_engine(self.url, connect_args={"check_same_thread": False, "timeout": 10})
            event.listen(self.engine, "connect", _sqlite_pragmas)
        else:
            self.engine = create_engine(self.url, pool_pre_ping=True)
        metadata.create_all(self.engine)  # eigene, kleine Tabellen; idempotent

    @contextmanager
    def _tx(self) -> Iterator[Connection]:
        """Schreibende Transaktion. SQLite: ``BEGIN IMMEDIATE`` (Schreibsperre sofort, kein Upgrade-Deadlock)."""
        with self.engine.connect() as con:
            if self.is_sqlite:
                con.exec_driver_sql("BEGIN IMMEDIATE")
                try:
                    yield con
                except BaseException:
                    con.exec_driver_sql("ROLLBACK")
                    raise
                con.exec_driver_sql("COMMIT")
            else:
                with con.begin():
                    yield con

    # ───────── Anlegen und lesen

    def enqueue(
        self,
        kind: str,
        user_id: str,
        payload: dict[str, Any] | None = None,
        *,
        key: str = "",
        priority: int = 0,
        max_attempts: int = DEFAULT_MAX_ATTEMPTS,
    ) -> tuple[Job, bool]:
        """Legt einen Job an. Wartet oder läuft schon einer mit gleicher Art, Nutzer und Schlüssel, wird dessen
        Payload aktualisiert und er zurückgegeben. Rückgabe ``(job, neu_angelegt)``."""
        now = utcnow()
        payload = json.loads(json.dumps(payload or {}))  # nur JSON-Werte
        with self._tx() as con:
            row = con.execute(
                select(jobs)
                .where(
                    jobs.c.kind == kind,
                    jobs.c.user_id == user_id,
                    jobs.c.key == key,
                    jobs.c.status.in_(("queued", "running")),
                )
                .order_by(jobs.c.id)
                .limit(1)
            ).first()
            if row is not None:
                con.execute(update(jobs).where(jobs.c.id == row.id).values(payload=payload, updated_at=now))
                created = False
                job_id = row.id
            else:
                res = con.execute(
                    jobs.insert().values(
                        kind=kind,
                        user_id=user_id,
                        key=key,
                        payload=payload,
                        priority=priority,
                        status="queued",
                        attempts=0,
                        max_attempts=max_attempts,
                        created_at=now,
                        updated_at=now,
                    )
                )
                job_id = res.inserted_primary_key[0]  # type: ignore[index]
                created = True
            job = Job.from_row(con.execute(select(jobs).where(jobs.c.id == job_id)).one())
        return job, created

    def get(self, job_id: int) -> Job | None:
        with self.engine.connect() as con:
            row = con.execute(select(jobs).where(jobs.c.id == job_id)).first()
        return Job.from_row(row) if row else None

    def latest(self, kind: str, user_id: str, key: str = "") -> Job | None:
        """Neuester Job dieser Art für den Nutzer (aktiver vor beendetem)."""
        active = jobs.c.status.in_(("queued", "running"))
        with self.engine.connect() as con:
            row = con.execute(
                select(jobs)
                .where(jobs.c.kind == kind, jobs.c.user_id == user_id, jobs.c.key == key)
                .order_by(active.desc(), jobs.c.id.desc())
                .limit(1)
            ).first()
        return Job.from_row(row) if row else None

    def pending(self, kinds: tuple[str, ...] | None = None) -> int:
        """Zahl der wartenden oder laufenden Jobs."""
        q = select(func.count()).select_from(jobs).where(jobs.c.status.in_(("queued", "running")))
        if kinds:
            q = q.where(jobs.c.kind.in_(kinds))
        with self.engine.connect() as con:
            return int(con.execute(q).scalar_one())

    # ───────── Lease

    def recover(self, now: datetime | None = None) -> int:
        """Abgelaufene Leases zurück nach ``queued`` (bzw. ``failed`` nach ``max_attempts``), ebenso Jobs eines
        beendeten Prozesses auf diesem Rechner (Neustart: nicht erst auf das Ende der Lease warten)."""
        now = now or utcnow()
        host = socket.gethostname()
        n = 0
        with self._tx() as con:
            rows = con.execute(
                select(jobs.c.id, jobs.c.owner, jobs.c.lease_until, jobs.c.attempts, jobs.c.max_attempts).where(
                    jobs.c.status == "running"
                )
            ).all()
            for jid, owner, lease_until, attempts, max_attempts in rows:
                expired = lease_until is None or _utc(lease_until) < now  # type: ignore[operator]
                dead = False
                if owner and not expired:
                    h, _, rest = owner.partition(":")
                    pid = rest.partition(":")[0]
                    dead = h == host and pid.isdigit() and int(pid) != os.getpid() and not _pid_alive(int(pid))
                if not (expired or dead):
                    continue
                failed = attempts + 1 >= max_attempts
                con.execute(
                    update(jobs)
                    .where(jobs.c.id == jid, jobs.c.status == "running", jobs.c.owner == owner)
                    .values(
                        status="failed" if failed else "queued",
                        owner=None,
                        lease_until=None,
                        attempts=attempts + 1,
                        updated_at=now,
                        finished_at=now if failed else None,
                        error="Lease abgelaufen" if failed else None,
                    )
                )
                n += 1
        return n

    def claim(
        self, owner: str, kinds: tuple[str, ...], lease_s: int = DEFAULT_LEASE_S, now: datetime | None = None
    ) -> Job | None:
        """Holt den nächsten Job (Round-Robin über Nutzer) oder ``None``."""
        now = now or utcnow()
        self.recover(now)
        for _ in range(5):  # verliert ein Wettlauf, nochmal
            with self._tx() as con:
                served = select(job_users.c.user_id, job_users.c.last_served).subquery()
                q = (
                    select(jobs.c.id)
                    .select_from(jobs.outerjoin(served, served.c.user_id == jobs.c.user_id))
                    .where(jobs.c.status == "queued", jobs.c.kind.in_(kinds))
                    .order_by(
                        served.c.last_served.is_(None).desc(),
                        served.c.last_served.asc(),
                        jobs.c.priority.desc(),
                        jobs.c.id.asc(),
                    )
                    .limit(1)
                )
                jid = con.execute(q).scalar()
                if jid is None:
                    return None
                res = con.execute(
                    update(jobs)
                    .where(jobs.c.id == jid, jobs.c.status == "queued")
                    .values(
                        status="running",
                        owner=owner,
                        lease_until=now + timedelta(seconds=lease_s),
                        started_at=now,
                        updated_at=now,
                        error=None,
                    )
                )
                if res.rowcount != 1:
                    continue
                job = Job.from_row(con.execute(select(jobs).where(jobs.c.id == jid)).one())
                u = con.execute(update(job_users).where(job_users.c.user_id == job.user_id).values(last_served=now))
                if u.rowcount == 0:
                    con.execute(job_users.insert().values(user_id=job.user_id, last_served=now))
                return job
        return None

    def _owned(self, job_id: int, owner: str) -> Any:
        return and_(jobs.c.id == job_id, jobs.c.status == "running", jobs.c.owner == owner)

    def heartbeat(
        self, job_id: int, owner: str, lease_s: int = DEFAULT_LEASE_S, progress: dict[str, Any] | None = None
    ) -> bool:
        """Verlängert die Lease; ``False``, wenn der Job nicht mehr diesem Besitzer gehört (dann abbrechen)."""
        now = utcnow()
        values: dict[str, Any] = {"lease_until": now + timedelta(seconds=lease_s), "updated_at": now}
        if progress is not None:
            values["progress"] = json.loads(json.dumps(progress))
        with self._tx() as con:
            return con.execute(update(jobs).where(self._owned(job_id, owner)).values(**values)).rowcount == 1

    def requeue(self, job_id: int, owner: str, progress: dict[str, Any] | None = None) -> bool:
        """Teil erledigt, es bleibt Arbeit: zurück in die Warteschlange (andere Nutzer kommen dazwischen)."""
        now = utcnow()
        values: dict[str, Any] = {"status": "queued", "owner": None, "lease_until": None, "updated_at": now}
        if progress is not None:
            values["progress"] = json.loads(json.dumps(progress))
        with self._tx() as con:
            return con.execute(update(jobs).where(self._owned(job_id, owner)).values(**values)).rowcount == 1

    def complete(self, job_id: int, owner: str, progress: dict[str, Any] | None = None) -> bool:
        now = utcnow()
        values: dict[str, Any] = {
            "status": "done",
            "owner": None,
            "lease_until": None,
            "updated_at": now,
            "finished_at": now,
            "error": None,
        }
        if progress is not None:
            values["progress"] = json.loads(json.dumps(progress))
        with self._tx() as con:
            return con.execute(update(jobs).where(self._owned(job_id, owner)).values(**values)).rowcount == 1

    def fail(self, job_id: int, owner: str, error: str, retry: bool = True) -> bool:
        """Fehler: mit ``retry`` zurück nach ``queued``, bis ``max_attempts`` erreicht ist, sonst ``failed``."""
        now = utcnow()
        with self._tx() as con:
            row = con.execute(select(jobs.c.attempts, jobs.c.max_attempts).where(self._owned(job_id, owner))).first()
            if row is None:
                return False
            attempts = row.attempts + 1
            final = not retry or attempts >= row.max_attempts
            con.execute(
                update(jobs)
                .where(self._owned(job_id, owner))
                .values(
                    status="failed" if final else "queued",
                    owner=None,
                    lease_until=None,
                    attempts=attempts,
                    error=error[:2000],
                    updated_at=now,
                    finished_at=now if final else None,
                )
            )
        return True

    def cancel(self, kind: str, user_id: str, key: str = "") -> int:
        """Wartende und laufende Jobs beenden. Ein laufender merkt es beim Heartbeat und verwirft sein Paket."""
        now = utcnow()
        with self._tx() as con:
            return con.execute(
                update(jobs)
                .where(jobs.c.kind == kind, jobs.c.user_id == user_id, jobs.c.key == key)
                .where(jobs.c.status.in_(("queued", "running")))
                .values(
                    status="failed",
                    error=CANCELLED,
                    owner=None,
                    lease_until=None,
                    updated_at=now,
                    finished_at=now,
                )
            ).rowcount

    def purge(self, older_than: timedelta = timedelta(days=30)) -> int:
        """Beendete Jobs löschen, die älter sind als ``older_than``."""
        cutoff = utcnow() - older_than
        with self._tx() as con:
            return con.execute(
                jobs.delete().where(jobs.c.status.in_(("done", "failed")), jobs.c.finished_at < cutoff)
            ).rowcount

    def dispose(self) -> None:
        self.engine.dispose()


_queues: dict[str, JobQueue] = {}
_queues_lock = threading.Lock()


def get_queue(url: str | None = None) -> JobQueue:
    """Die Warteschlange dieser URL (Standard ``default_url()``), je Prozess ein Objekt."""
    url = url or default_url()
    with _queues_lock:
        q = _queues.get(url)
        if q is None:
            q = _queues[url] = JobQueue(url)
        return q


def close_all() -> None:
    with _queues_lock:
        items = list(_queues.values())
        _queues.clear()
    for q in items:
        q.dispose()
