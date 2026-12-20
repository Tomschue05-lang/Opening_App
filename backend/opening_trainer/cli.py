"""Kommandozeile: ``trainer`` startet die App, ``trainer validate`` prüft die Inhalte,
``trainer chesscom-analyze <name>`` analysiert alle chess.com-Partien einmal (I1)."""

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

    if not args.api_only and not ensure_frontend():
        return 1
    url = f"http://{args.host}:{args.port}"
    print(f"Opening-Trainer läuft auf {url}  (Beenden mit Strg+C)")
    if not args.no_browser and not args.api_only:
        threading.Timer(1.2, lambda: webbrowser.open(url)).start()
    uvicorn.run(
        "opening_trainer.app:create_app",
        factory=True,
        host=args.host,
        port=args.port,
        reload=args.reload,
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
    args = p.parse_args()
    cmds = {"validate": cmd_validate, "stats": cmd_stats, "book": cmd_book, "chesscom-analyze": cmd_chesscom_analyze}
    sys.exit(cmds.get(args.cmd, cmd_serve)(args))
