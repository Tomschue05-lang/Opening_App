"""Kommandozeile: ``trainer`` startet die App, ``trainer validate`` prüft die Inhalte."""

from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
import threading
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

    issues = validate(CONTENT_DIR)
    openings = load_all(CONTENT_DIR)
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
    args = p.parse_args()
    cmds = {"validate": cmd_validate, "stats": cmd_stats, "book": cmd_book}
    sys.exit(cmds.get(args.cmd, cmd_serve)(args))
