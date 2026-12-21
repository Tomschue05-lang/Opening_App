import io
import sqlite3
import subprocess
import sys
import tarfile

import duckdb
import pytest
from opening_trainer import backup, cli


def _make_data(d):
    d.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(d / "accounts.sqlite")
    con.execute("create table users (id integer primary key, name text)")
    con.executemany("insert into users (name) values (?)", [("a",), ("b",), ("c",)])
    con.commit()
    con.close()
    j = sqlite3.connect(d / "jobs.sqlite")
    j.execute("create table jobs (id integer primary key)")
    j.execute("insert into jobs default values")
    j.commit()
    j.close()
    w = duckdb.connect(str(d / "warehouse.duckdb"))
    w.execute("create table schema_version (version integer, name varchar)")
    w.execute("insert into schema_version values (4, 'x')")
    w.execute("create table fact_game as select range as id from range(100)")
    w.close()
    (d / "progress.json").write_text('{"v": 2}', encoding="utf-8")


def _counts(d):
    s = sqlite3.connect(d / "accounts.sqlite").execute("select count(*) from users").fetchone()[0]
    w = duckdb.connect(str(d / "warehouse.duckdb"), read_only=True)
    n = w.execute("select count(*) from fact_game").fetchone()[0]
    w.close()
    return s, n


def test_roundtrip(tmp_path):
    data = tmp_path / "data"
    _make_data(data)
    arc = backup.create_backup(tmp_path / "out", data=data)
    res = backup.verify_backup(arc)
    names = {e["name"] for e in res.manifest["files"]}
    assert names == {"accounts.sqlite", "jobs.sqlite", "warehouse.duckdb", "progress.json"}
    assert any("schema_version:4" in line for line in res.lines)
    # Daten verändern, dann zurückspielen
    c = sqlite3.connect(data / "accounts.sqlite")
    c.execute("delete from users")
    c.commit()
    c.close()
    (data / "progress.json").write_text("{}", encoding="utf-8")
    safety = backup.restore_backup(arc, data=data, safety_dir=tmp_path / "safe")
    assert safety and safety.exists()
    assert _counts(data) == (3, 100)
    assert (data / "progress.json").read_text(encoding="utf-8") == '{"v": 2}'
    # Das Sicherheits-Backup enthält den Stand vor dem Restore
    with tarfile.open(safety) as t:
        assert "files/accounts.sqlite" in t.getnames()


def test_keep_prunes_oldest(tmp_path):
    data = tmp_path / "data"
    _make_data(data)
    made = [backup.create_backup(tmp_path / "out", data=data, keep=2) for _ in range(3)]
    left = backup.list_backups(tmp_path / "out")
    assert left == made[1:]


def test_corrupt_archive_detected(tmp_path):
    data = tmp_path / "data"
    _make_data(data)
    arc = backup.create_backup(tmp_path / "out", data=data)
    # Datei im Archiv austauschen -> Prüfsumme stimmt nicht
    bad = tmp_path / "bad.tar.gz"
    with tarfile.open(arc) as src, tarfile.open(bad, "w:gz") as dst:
        for m in src.getmembers():
            f = src.extractfile(m)
            raw = f.read()
            if m.name == "files/progress.json":
                raw = b'{"v": 3}'
                m.size = len(raw)
            dst.addfile(m, io.BytesIO(raw))
    with pytest.raises(backup.BackupError, match="Prüfsumme"):
        backup.verify_backup(bad)
    trunc = tmp_path / "trunc.tar.gz"
    trunc.write_bytes(arc.read_bytes()[:200])
    with pytest.raises(backup.BackupError):
        backup.verify_backup(trunc)
    with pytest.raises(backup.BackupError):
        backup.restore_backup(bad, data=data)


def test_restore_refuses_when_locked(tmp_path):
    data = tmp_path / "data"
    _make_data(data)
    arc = backup.create_backup(tmp_path / "out", data=data)
    # DuckDB-Sperren gelten zwischen Prozessen: ein zweiter Prozess spielt den Server
    holder = subprocess.Popen(  # noqa: S603
        [
            sys.executable,
            "-c",
            "import duckdb,sys;c=duckdb.connect(sys.argv[1]);print('ready',flush=True);sys.stdin.read()",
            str(data / "warehouse.duckdb"),
        ],
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        text=True,
    )
    assert holder.stdout.readline().strip() == "ready"
    try:
        with pytest.raises(backup.ServerRunning):
            backup.restore_backup(arc, data=data)
        with pytest.raises(backup.ServerRunning):
            backup.create_backup(tmp_path / "out2", data=data)
    finally:
        holder.stdin.close()
        holder.wait(10)


def test_restore_refuses_locked_sqlite(tmp_path):
    data = tmp_path / "data"
    _make_data(data)
    arc = backup.create_backup(tmp_path / "out", data=data)
    con = sqlite3.connect(data / "jobs.sqlite", isolation_level=None)
    con.execute("BEGIN EXCLUSIVE")
    try:
        with pytest.raises(backup.ServerRunning):
            backup.restore_backup(arc, data=data)
    finally:
        con.execute("ROLLBACK")
        con.close()


@pytest.mark.parametrize("evil", ["../evil.txt", "/etc/evil.txt", "files/../../evil.txt", "files/sub/x.sqlite"])
def test_path_traversal_rejected(tmp_path, evil):
    arc = tmp_path / "evil.tar.gz"
    with tarfile.open(arc, "w:gz") as t:
        raw = b"x"
        info = tarfile.TarInfo(evil)
        info.size = 1
        t.addfile(info, io.BytesIO(raw))
    with pytest.raises(backup.BackupError, match="unzulässig"):
        backup.verify_backup(arc)
    assert not (tmp_path.parent / "evil.txt").exists()


def test_symlink_rejected(tmp_path):
    arc = tmp_path / "link.tar.gz"
    with tarfile.open(arc, "w:gz") as t:
        info = tarfile.TarInfo("files/x.sqlite")
        info.type = tarfile.SYMTYPE
        info.linkname = "/etc/passwd"
        t.addfile(info)
    with pytest.raises(backup.BackupError):
        backup.verify_backup(arc)


def test_cli(tmp_path, monkeypatch, capsys):
    data = tmp_path / "data"
    _make_data(data)
    monkeypatch.setenv("OPENING_TRAINER_DATA", str(data))

    def run(*argv):
        monkeypatch.setattr("sys.argv", ["trainer", *argv])
        with pytest.raises(SystemExit) as e:
            cli.main()
        return e.value.code

    assert run("backup", "create", "--keep", "3") == 0
    assert run("backup", "list") == 0
    arc = backup.list_backups(data / "backups")[0]
    assert arc.name in capsys.readouterr().out
    assert run("backup", "verify", str(arc)) == 0
    assert run("backup", "restore", str(arc)) == 2  # ohne --yes
    assert run("backup", "restore", str(arc), "--yes") == 0
    assert run("backup", "verify", str(tmp_path / "fehlt.tar.gz")) == 1
