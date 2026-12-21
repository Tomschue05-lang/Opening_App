"""Kommandozeile: ``trainer`` startet die App, ``trainer validate`` prüft die Inhalte,
``trainer chesscom-analyze <name>`` analysiert alle chess.com-Partien einmal (I1),
``trainer warehouse import|stats`` füllt bzw. zeigt das Data-Warehouse (L1),
``trainer accounts upgrade|downgrade|current`` migriert die Konten-Datenbank (M1),
``trainer accounts create-user --email …`` legt ein Konto mit Passwort an (M2, Passwort wird abgefragt).
``trainer analyse run|status`` bewertet die Stellungen im Warehouse mit Stockfish (L4)."""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
import threading
import time
import webbrowser

from .app import CONTENT_DIR, FRONTEND_DIST, ROOT


def ensure_frontend() -> bool:
    if (FRONTEND_DIST / "index.html").exists():
        return True
    npm = shutil.which("npm")
    if not npm:
        print(
            "Das Frontend ist noch nicht gebaut und npm wurde nicht gefunden.\n"
            "Installiere Node.js (z. B. `brew install node`) und starte `uv run trainer` erneut.",
            file=sys.stderr,
        )
        return False
    print("Frontend wird einmalig gebaut …")
    fe = ROOT / "frontend"
    subprocess.run([npm, "install"], cwd=fe, check=True)
    subprocess.run([npm, "run", "build"], cwd=fe, check=True)
    return True


def cmd_serve(args: argparse.Namespace) -> int:
    import uvicorn

    from .accounts import config as accounts_config

    try:
        accounts_config.check_bind(args.host)
        accounts_config.check()
    except accounts_config.ConfigError as e:
        print(e, file=sys.stderr)
        return 1
    if not args.api_only and not ensure_frontend():
        return 1
    url = f"http://{args.host}:{args.port}"
    print(f"Opening-Trainer läuft auf {url}  (Beenden mit Strg+C)")
    if not args.no_browser and not args.api_only:
        threading.Timer(1.2, lambda: webbrowser.open(url)).start()
    from . import logging_setup

    logging_setup.configure()
    uvicorn.run(
        "opening_trainer.app:create_app",
        factory=True,
        host=args.host,
        port=args.port,
        reload=args.reload,
        log_config=None,  # P4: Logging richtet logging_setup ein
        access_log=False,  # ersetzt durch das Request-Log ohne Query-String
        reload_dirs=[str(ROOT / "backend")] if args.reload else None,
    )
    return 0


def cmd_validate(_: argparse.Namespace) -> int:
    from .content import load_all, validate
    from .custom_lines import lines_dir

    custom = lines_dir()  # eigene Linien (I6): Probleme dort sind Warnungen
    issues = validate(CONTENT_DIR, custom)
    openings = load_all(CONTENT_DIR, None, custom)
    for o in openings.values():
        print(f"{o.name}: {len(o.variations)} Variationen")
    for i in issues:
        print(i)
    errors = sum(i.level == "error" for i in issues)
    warnings = len(issues) - errors
    print(f"\n{errors} Fehler, {warnings} Warnungen")
    return 1 if errors else 0


def cmd_stats(args: argparse.Namespace) -> int:
    from .stats import write_all

    write_all(CONTENT_DIR, args.openings or None)
    return 0


def cmd_book(args: argparse.Namespace) -> int:
    from .book import Book, update_data

    if args.update:
        for f in update_data():
            print(f"geladen: {f}")
    print(Book(CONTENT_DIR).stats())
    return 0


def cmd_chesscom_analyze(args: argparse.Namespace) -> int:
    """Alle Partien laden (sync) und die Genauigkeit im Opening einmal rechnen; fortsetzbar."""
    from . import accuracy, chesscom
    from .custom_lines import lines_dir
    from .book import Book

    for stream in (sys.stdout, sys.stderr):  # Windows-Konsole: Umlaute und Zeichen ohne Absturz
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(errors="replace")

    try:
        user = chesscom.check_user(args.user)
    except chesscom.InvalidUser as e:
        print(e, file=sys.stderr)
        return 2
    classes = set(args.time_classes.split(",")) if args.time_classes else set(chesscom.TIME_CLASSES)
    bad = classes - set(chesscom.TIME_CLASSES)
    if bad:
        print(f"Unbekannte Zeitkontrolle: {sorted(bad)[0]}", file=sys.stderr)
        return 2

    if not args.no_sync:
        try:
            archives = chesscom.fetch_archives(user)
        except chesscom.ChesscomError as e:
            print(f"chess.com: {e}", file=sys.stderr)
            return 1
        todo = archives if args.months == 0 else [m for m in archives if m in set(chesscom.month_window(args.months))]
        for i, month in enumerate(todo, 1):
            try:
                raw, cached = chesscom.fetch_month(user, month)
            except chesscom.ChesscomError as e:
                print(f"\nchess.com, Monat {month}: {e}", file=sys.stderr)
                return 1
            print(f"\rPartien laden: Monat {i} von {len(todo)} ({month}, {len(raw)} Partien"
                  f"{', Zwischenspeicher' if cached else ''})   ", end="", flush=True)
        print()
    window = chesscom.cached_months(user) if args.months == 0 else chesscom.month_window(args.months)
    games, missing = chesscom.classified_games(user, window, classes, Book(CONTENT_DIR, custom_dir=lines_dir()), CONTENT_DIR, lines_dir())
    if missing and args.no_sync:
        print(f"Hinweis: {len(missing)} Monate fehlen im Zwischenspeicher (ohne --no-sync laden).")
    done = accuracy.read_analysis(user)
    rest = [g for g in games if g["id"] not in done]
    print(f"{len(games)} Partien, davon {len(games) - len(rest)} schon analysiert, {len(rest)} offen.")
    print(f"Gespeichert in {accuracy.analysis_path(user)}")
    if not rest:
        return 0
    if args.limit:
        rest = rest[: args.limit]
    jobs = args.jobs or max(1, min(8, (os.cpu_count() or 2) - 1))
    try:
        node, js = accuracy.find_engine()
    except accuracy.EngineError as e:
        print(e, file=sys.stderr)
        return 1
    print(f"Stockfish (Tiefe {accuracy.ACCURACY_DEPTH}) mit {jobs} Prozessen: {js.name}  (Abbrechen mit Strg+C, später fortsetzen)")

    pending: list[dict] = []
    state = {"n": 0, "errors": 0, "saved_at": time.monotonic()}
    start = time.monotonic()

    def flush():
        if pending:
            accuracy.save_results(user, pending)
            pending.clear()
            state["saved_at"] = time.monotonic()

    def on_result(r: dict):
        pending.append(r)
        state["n"] += 1
        n = state["n"]
        per = (time.monotonic() - start) / n
        left = per * (len(rest) - n)
        print(f"\r{n} von {len(rest)} analysiert · {per:.1f} s je Partie · noch etwa {left / 60:.0f} min   ",
              end="", flush=True)
        if len(pending) >= 25 or time.monotonic() - state["saved_at"] > 15:
            flush()

    def on_error(g: dict, e: Exception):
        state["errors"] += 1

    try:
        accuracy.run_analysis(rest, jobs, on_result, on_error,
                              engine_factory=lambda: accuracy.UciEngine(node, js))
    except KeyboardInterrupt:
        flush()
        print(f"\nAbgebrochen. {state['n']} Partien gespeichert; derselbe Befehl macht weiter.")
        return 130
    except accuracy.EngineError as e:
        flush()
        print(f"\n{e}", file=sys.stderr)
        return 1
    flush()
    took = time.monotonic() - start
    skipped = f", {state['errors']} übersprungen (ungültig)" if state["errors"] else ""
    print(f"\nFertig: {state['n']} Partien in {took / 60:.1f} min{skipped}.")
    return 0


def cmd_warehouse(args: argparse.Namespace) -> int:
    """Data-Warehouse (L1): chess.com-Partien aus dem Zwischenspeicher importieren oder Zahlen je Tabelle zeigen."""
    from . import chesscom, chesscom_cache
    from .warehouse import WarehouseError, default_path, get_warehouse, importer

    for stream in (sys.stdout, sys.stderr):  # Windows-Konsole: Umlaute und Zeichen ohne Absturz
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(errors="replace")
    path = default_path()

    if args.wh_cmd == "stats":
        if not path.exists():
            print(f"Noch kein Warehouse in {path}. Zuerst `uv run trainer warehouse import` ausführen.")
            return 0
        try:
            wh = get_warehouse(path).open()
            counts = wh.counts()
            with wh.cursor() as cur:
                accounts = cur.execute(
                    "SELECT a.platform, a.username, count(g.game_key), a.last_import FROM dim_account a "
                    "LEFT JOIN fact_game g ON g.account_id = a.account_id GROUP BY ALL ORDER BY 1, 2"
                ).fetchall()
        except WarehouseError as e:
            print(e, file=sys.stderr)
            return 1
        print(f"Warehouse: {path} (Schema-Version {wh.schema_version}, {path.stat().st_size / 1e6:.1f} MB)")
        width = max(len(t) for t in counts)
        for table, n in counts.items():
            print(f"  {table:<{width}}  {n:>10,}".replace(",", "."))
        for platform, name, games, last in accounts:
            when = last.strftime("%Y-%m-%d %H:%M UTC") if last else "noch nie"
            print(f"  Konto {platform}/{name}: {games} Partien, letzter Import {when}")
        return 0

    if getattr(args, "lichess", None) or getattr(args, "pgn", None):
        return _warehouse_import_sources(args, path)

    if args.user:
        try:
            users = [chesscom.check_user(args.user).lower()]
        except chesscom.InvalidUser as e:
            print(e, file=sys.stderr)
            return 2
        if not chesscom.cached_months(users[0]):
            print(f"Keine Partien von {users[0]} im Zwischenspeicher ({chesscom.cache_dir(users[0])}). "
                  "Erst in der App unter „Meine Partien“ laden.", file=sys.stderr)
            return 1
    else:
        users = chesscom_cache.known_users()
        if not users:
            print(f"Keine chess.com-Partien im Zwischenspeicher ({chesscom.cache_root()}).")
            return 0
    try:
        wh = get_warehouse(path).open()
    except WarehouseError as e:
        print(e, file=sys.stderr)
        return 1
    print(f"Warehouse: {path}")
    cache = importer.default_cache(CONTENT_DIR)
    for user in users:
        try:
            r = importer.import_chesscom(user, cache=cache, warehouse=wh)
        except WarehouseError as e:
            print(e, file=sys.stderr)
            return 1
        print(f"{user}: {r.games_seen} Partien im Zwischenspeicher, {r.games_new} neu ({r.moves_new} Halbzüge), "
              f"{r.games_updated} neu zugeordnet, {r.skipped} übersprungen ({r.seconds:.1f} s)")
    return 0


def cmd_accounts(args: argparse.Namespace) -> int:
    """Migrationen der Konten-Datenbank (SQLite oder ``OPENING_TRAINER_DB_URL``)."""
    from alembic import command

    from .accounts import config as accounts_config
    from .accounts import db as accounts_db

    url = accounts_config.db_url()
    if args.acc_cmd == "create-user":
        return _create_user(args, url)
    if args.acc_cmd == "cleanup":
        from .accounts import sessions

        n_sessions, n_attempts = sessions.cleanup(url)
        print(f"Aufgeräumt: {n_sessions} Sitzungen, {n_attempts} Anmeldeversuche gelöscht.")
        return 0
    if args.acc_cmd == "upgrade":
        accounts_db.migrate(url, args.revision)
    elif args.acc_cmd == "downgrade":
        accounts_db.downgrade(url, args.revision)
    else:
        cfg = accounts_db.alembic_config(url)
        with accounts_db.engine(url).connect() as con:
            cfg.attributes["connection"] = con
            command.current(cfg)
    return 0


def _create_user(args: argparse.Namespace, url: str) -> int:
    """Konto für den Server-Modus anlegen; das Passwort kommt verdeckt über die Tastatur, nie als Argument."""
    import getpass

    from .accounts import auth, passwords

    try:
        email = auth.check_email(args.email)
        pw = getpass.getpass(f"Passwort für {email} (mindestens {passwords.MIN_LENGTH} Zeichen): ")
        passwords.check_rules(pw, email)
        if getpass.getpass("Passwort wiederholen: ") != pw:
            print("Die Passwörter stimmen nicht überein.", file=sys.stderr)
            return 1
        uid = auth.create_user(email, pw, args.name, url=url)
    except (auth.InvalidEmail, passwords.PasswordRejected) as e:
        print(e, file=sys.stderr)
        return 1
    except auth.EmailTaken:
        print(f"Es gibt schon ein Konto mit {email}.", file=sys.stderr)
        return 1
    print(f"Konto angelegt: {email} (user_id {uid})")
    return 0


def cmd_backup(args: argparse.Namespace) -> int:
    """Backups (P5): create, list, verify, restore."""
    from pathlib import Path

    from . import backup

    try:
        if args.bk_cmd == "create":
            out = Path(args.out) if args.out else None
            path = backup.create_backup(out, keep=args.keep)
            print(f"Backup: {path} ({path.stat().st_size / 1e6:.1f} MB)")
        elif args.bk_cmd == "list":
            items = backup.list_backups(Path(args.out) if args.out else None)
            for p in items:
                print(f"{p.name}  {p.stat().st_size / 1e6:.1f} MB")
            if not items:
                print(f"Keine Backups in {args.out or backup.backups_dir()}.")
        elif args.bk_cmd == "verify":
            for line in backup.verify_backup(Path(args.archive)).lines:
                print(line)
            print("Archiv in Ordnung.")
        else:
            if not args.yes:
                print("Restore ersetzt die Daten in data/. Mit --yes bestätigen (Server muss gestoppt sein).", file=sys.stderr)
                return 2
            safety = backup.restore_backup(Path(args.archive))
            if safety:
                print(f"Sicherheits-Backup des alten Stands: {safety}")
            print("Wiederhergestellt.")
    except backup.BackupError as e:
        print(e, file=sys.stderr)
        return 1
    return 0


def _warehouse_import_sources(args: argparse.Namespace, path) -> int:
    """``warehouse import --lichess NAME`` und ``--pgn DATEI --player NAME`` (L2)."""
    from .warehouse import WarehouseError, get_warehouse, ingest, lichess, pgn_upload

    if args.lichess and args.pgn:
        print("Entweder --lichess oder --pgn angeben, nicht beides.", file=sys.stderr)
        return 2
    try:
        wh = get_warehouse(path).open()
        classifier = ingest.default_classifier(CONTENT_DIR)
        if args.lichess:
            print(f"Lade Partien von lichess.org/@/{args.lichess} …")
            r = lichess.import_lichess(args.lichess, classifier=classifier, warehouse=wh, full=args.full,
                                       limit=args.max or None)
        else:
            if not args.player:
                print("Mit --pgn auch --player <Name> angeben (Name wie im PGN).", file=sys.stderr)
                return 2
            from pathlib import Path

            file = Path(args.pgn)
            if file.stat().st_size > pgn_upload.MAX_BYTES:
                print(f"{file} ist größer als {pgn_upload.MAX_BYTES // (1024 * 1024)} MB.", file=sys.stderr)
                return 1
            r = pgn_upload.import_pgn(pgn_upload.decode(file.read_bytes()), args.player, classifier=classifier,
                                      warehouse=wh)
    except (WarehouseError, lichess.LichessError, pgn_upload.UploadError, ValueError, OSError) as e:
        print(e, file=sys.stderr)
        return 1
    why = ", ".join(f"{k}: {v}" for k, v in sorted(r.skip_reasons.items()))
    print(f"{r.platform}/{r.account}: {r.seen} Partien gelesen, {r.games_new} neu ({r.moves_new} Halbzüge), "
          f"{r.games_updated} neu zugeordnet, {r.skipped} übersprungen{f' ({why})' if why else ''} ({r.seconds:.1f} s)")
    return 0


def _fmt_secs(s: float | None) -> str:
    if s is None:
        return "unbekannt"
    s = int(s)
    return f"{s // 3600} h {s % 3600 // 60} min" if s >= 3600 else f"{s // 60} min {s % 60} s"


def _analyse_status(wh, user, queue, spec, err, processes) -> int:
    from .warehouse import analysis as an

    scope = an.get_scope(user.user_id)
    st = an.status(wh, user.user_id, scope, spec, queue.latest(an.JOB_KIND, str(user.user_id)), processes,
                   engine_error=err)
    g, p = st["games"], st["positions"]
    print(f"Umfang: {scope}, Job: {st['state']}")
    print(f"Engine: {spec.name + ', ' + str(processes) + ' Prozesse' if spec else err}")
    print(f"Partien: {g['analysed']}/{g['total']} fertig (Durchgang 1: {g['pass1']}, Durchgang 2: {g['pass2']})")
    print(f"Stellungen: {p['evaluated']}/{p['total']} bewertet, {p['critical']} kritische genauer")
    print(f"Restzeit (geschätzt): {_fmt_secs(st['eta_seconds'])}")
    return 0


def _analyse_run(args, wh, user, queue, spec, processes) -> int:
    from .warehouse import analysis as an

    scope = args.scope or an.get_scope(user.user_id)
    if args.scope:
        an.set_scope(user.user_id, args.scope)
    payload = {"scope": scope, **({"limit": args.max} if args.max else {})}
    job, _ = queue.enqueue(an.JOB_KIND, str(user.user_id), payload)
    print(f"Analyse: {spec.name}, {processes} Prozesse, Umfang {scope}"
          f"{f', höchstens {args.max} Partien' if args.max else ''} (Job {job.id})")
    print(f"Versionen: {spec.version(*an.PASS1)} / {spec.version(*an.PASS2)}")
    worker = an.AnalysisWorker(wh, queue, spec, processes=processes)
    totals = {1: [0, 0, 0, 0.0], 2: [0, 0, 0, 0.0]}  # Partien, Stellungen, neu gerechnet, Sekunden

    def on_chunk(r: an.ChunkResult) -> None:
        if not r.pass_no:
            return
        if r.pass_no == 3:  # L5/L6: Zugklassen und Motive neu (Regeländerung), ohne Engine
            print(f"  Zugklassen: {r.games} Partien neu klassifiziert ({r.positions} Züge)", flush=True)
            return
        if r.pass_no == 4:  # L7: Endspiele ohne Engine
            print(f"  Endspiele: {r.games} Partien ausgewertet", flush=True)
            return
        if r.pass_no == 5:  # L8: Struktur und Entwicklung, ohne Engine
            print(f"  Struktur und Entwicklung: {r.games} Partien", flush=True)
            return
        t = totals[r.pass_no]
        t[0] += r.games
        t[1] += r.positions
        t[2] += r.computed
        t[3] += r.seconds
        rate = r.computed / r.seconds if r.seconds else 0
        print(f"  Durchgang {r.pass_no}: {r.games} Partien, {r.positions} Stellungen, {r.computed} neu gerechnet "
              f"in {r.seconds:.1f} s ({rate:.1f}/s)", flush=True)

    worker.on_chunk = on_chunk
    start = time.monotonic()
    try:
        worker.run()
    except KeyboardInterrupt:
        print("\nAbgebrochen; der nächste Lauf setzt fort.", file=sys.stderr)
        return 130
    finally:
        worker.close()
    took = time.monotonic() - start
    for n, (games, pos, comp, secs) in totals.items():
        if games:
            print(f"Durchgang {n}: {games} Partien, {pos} Stellungen, {comp} neu in {secs:.1f} s"
                  f" ({comp / secs if secs else 0:.1f} Stellungen/s)")
    print(f"Fertig in {_fmt_secs(took)}.")
    return 0


def cmd_analyse(args: argparse.Namespace) -> int:
    """Analyse-Worker (L4) im Vordergrund oder Stand anzeigen; lokaler Nutzer."""
    from . import jobs
    from .warehouse import WarehouseError, default_path, get_warehouse
    from .warehouse import analysis as an
    from .warehouse import engine as eng
    from .warehouse import users as wh_users

    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(errors="replace")
    path = default_path()
    if not path.exists():
        print(f"Noch kein Warehouse in {path}. Zuerst `uv run trainer warehouse import` ausführen.")
        return 0 if args.an_cmd == "status" else 1
    user = wh_users.local_user()
    queue = jobs.get_queue()
    try:
        wh = get_warehouse(path).open()
    except WarehouseError as e:
        print(e, file=sys.stderr)
        job = queue.latest(an.JOB_KIND, str(user.user_id))
        if job:
            print(f"Job: {job.status}, {job.progress or {}}", file=sys.stderr)
        print("Läuft der Server, rechnet er selbst: in der App starten oder POST /api/analysis/start.",
              file=sys.stderr)
        return 1
    spec = None
    err = None
    try:
        spec = eng.detect()
    except eng.EngineUnavailable as e:
        err = str(e)
    processes = args.jobs if getattr(args, "jobs", 0) else eng.default_processes()

    if args.an_cmd == "status":
        return _analyse_status(wh, user, queue, spec, err, processes)

    if spec is None:
        print(err, file=sys.stderr)
        return 1
    return _analyse_run(args, wh, user, queue, spec, processes)


def main() -> None:
    p = argparse.ArgumentParser(prog="trainer", description="Schach-Opening-Trainer")
    sub = p.add_subparsers(dest="cmd")
    s = sub.add_parser("serve", help="App starten (Standard)")
    for parser in (p, s):
        parser.add_argument("--host", default="127.0.0.1")
        parser.add_argument("--port", type=int, default=8000)
        parser.add_argument("--no-browser", action="store_true", help="Browser nicht öffnen")
        parser.add_argument("--reload", action="store_true", help="Backend bei Änderungen neu laden")
        parser.add_argument("--api-only", action="store_true", help="nur die API (für `npm run dev`)")
    sub.add_parser("validate", help="Inhalte in content/ prüfen")
    st = sub.add_parser("stats", help="meistgespielte Züge und Linien von Lichess laden (stats.json)")
    st.add_argument("openings", nargs="*", help="nur diese Openings (IDs)")
    bk = sub.add_parser("book", help="Eröffnungsbuch (Lichess chess-openings, CC0) verwalten")
    bk.add_argument("--update", action="store_true", help="a.tsv bis e.tsv neu laden (data/openings/)")
    ca = sub.add_parser("chesscom-analyze", help="alle chess.com-Partien einmal analysieren (Genauigkeit im Opening)")
    ca.add_argument("user", help="chess.com-Benutzername")
    ca.add_argument("--months", type=int, default=0, help="nur die letzten N Monate (0 = alle, Standard)")
    ca.add_argument("--time-classes", default="", help="z. B. blitz,rapid (Standard: alle)")
    ca.add_argument("--jobs", type=int, default=0, help="parallele Stockfish-Prozesse (Standard: Kerne - 1, höchstens 8)")
    ca.add_argument("--limit", type=int, default=0, help="höchstens N Partien in diesem Lauf")
    ca.add_argument("--no-sync", action="store_true", help="nichts von chess.com laden, nur den Zwischenspeicher")
    wh = sub.add_parser("warehouse", help="Data-Warehouse (DuckDB): Partien importieren, Zahlen anzeigen")
    whs = wh.add_subparsers(dest="wh_cmd", required=True)
    wi = whs.add_parser("import", help="chess.com-Partien aus dem Zwischenspeicher übernehmen (idempotent)")
    wi.add_argument("--user", help="nur dieses chess.com-Konto (Standard: alle im Zwischenspeicher)")
    wi.add_argument("--lichess", metavar="NAME", help="neue Partien dieses Lichess-Kontos laden (inkrementell)")
    wi.add_argument("--full", action="store_true", help="mit --lichess: alles neu laden statt ab dem letzten Stand")
    wi.add_argument("--max", type=int, default=0, help="mit --lichess: höchstens N Partien")
    wi.add_argument("--pgn", metavar="DATEI", help="PGN-Datei importieren (mit --player)")
    wi.add_argument("--player", help="mit --pgn: dein Name im PGN (White/Black)")
    whs.add_parser("stats", help="Zeilen je Tabelle und verknüpfte Konten")
    ac = sub.add_parser("accounts", help="Konten-Datenbank (M1): Migrationen")
    acs = ac.add_subparsers(dest="acc_cmd", required=True)
    acs.add_parser("upgrade", help="Schema auf den neuesten Stand").add_argument("revision", nargs="?", default="head")
    acs.add_parser("downgrade", help="Schema zurück").add_argument("revision", nargs="?", default="-1")
    acs.add_parser("current", help="aktuelle Revision zeigen")
    acs.add_parser("cleanup", help="Abgelaufene Sitzungen und alte Anmeldeversuche löschen")
    cu = acs.add_parser("create-user", help="Konto mit E-Mail und Passwort anlegen (Passwort wird abgefragt)")
    cu.add_argument("--email", required=True)
    cu.add_argument("--name", default="", help="Anzeigename (Standard: Teil der E-Mail vor dem @)")
    bk = sub.add_parser("backup", help="Backups (P5): Datenbanken sichern, prüfen, wiederherstellen")
    bks = bk.add_subparsers(dest="bk_cmd", required=True)
    b = bks.add_parser("create", help="Archiv aller Datenbanken anlegen")
    b.add_argument("--out", help="Zielordner (Standard: data/backups)")
    b.add_argument("--keep", type=int, help="nur die neuesten N Archive behalten")
    b = bks.add_parser("list", help="Archive auflisten")
    b.add_argument("--out", help="Ordner (Standard: data/backups)")
    bks.add_parser("verify", help="Hashes und Datenbanken eines Archivs prüfen").add_argument("archive")
    b = bks.add_parser("restore", help="Archiv wiederherstellen (Server gestoppt)")
    b.add_argument("archive")
    b.add_argument("--yes", action="store_true", help="ohne Rückfrage ausführen")
    an = sub.add_parser("analyse", help="Stellungen im Warehouse mit Stockfish bewerten (L4)")
    ans = an.add_subparsers(dest="an_cmd", required=True)
    ar = ans.add_parser("run", help="Analyse im Vordergrund rechnen (setzt fort, wo der letzte Lauf aufhörte)")
    ar.add_argument("--max", type=int, default=0, help="nur die neuesten N Partien des Umfangs")
    ar.add_argument("--scope", choices=["latest500", "all"], help="Umfang speichern: neueste 500 (Standard) oder alle")
    ar.add_argument("--jobs", type=int, default=0, help="Engine-Prozesse (Standard: Kerne - 2, höchstens 8)")
    ans.add_parser("status", help="Stand der Analyse")
    args = p.parse_args()
    cmds = {"backup": cmd_backup, "validate": cmd_validate, "stats": cmd_stats, "book": cmd_book, "chesscom-analyze": cmd_chesscom_analyze,
            "warehouse": cmd_warehouse, "accounts": cmd_accounts, "analyse": cmd_analyse}
    sys.exit(cmds.get(args.cmd, cmd_serve)(args))
