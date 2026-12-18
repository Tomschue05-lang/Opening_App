"""FastAPI-App: liefert die Openings als JSON und das gebaute Frontend aus."""

from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from .content import Issue, build_tree, load_all

ROOT = Path(__file__).resolve().parents[2]
CONTENT_DIR = ROOT / "content"
FRONTEND_DIST = ROOT / "frontend" / "dist"


def create_app(content_dir: Path = CONTENT_DIR, frontend_dist: Path = FRONTEND_DIST) -> FastAPI:
    app = FastAPI(title="Opening-Trainer")

    def openings():
        # Bei jedem Aufruf neu laden: Änderungen an content/ sind sofort sichtbar.
        issues: list[Issue] = []
        return load_all(content_dir, issues), issues

    @app.get("/api/openings")
    def list_openings():
        data, issues = openings()
        return {
            "openings": [o.overview() for o in data.values()],
            "errors": [str(i) for i in issues if i.level == "error"],
        }

    @app.get("/api/openings/{oid}")
    def get_opening(oid: str):
        data, _ = openings()
        if oid not in data:
            raise HTTPException(404, f"Opening {oid!r} nicht gefunden")
        return data[oid].to_dict()

    @app.get("/api/mixed")
    def mixed(opening: str | None = None):
        """Repertoire-Bäume (je Seite) für den gemischten Modus, optional nur ein Opening."""
        data, _ = openings()
        if opening and opening not in data:
            raise HTTPException(404, f"Opening {opening!r} nicht gefunden")
        selected = [data[opening]] if opening else list(data.values())
        variations = [v for o in selected for v in o.variations]
        return {
            "trees": {s: build_tree(variations, s) for s in ("w", "b")},
            "counts": {s: sum(v.side == s for v in variations) for s in ("w", "b")},
            "variations": {
                f"{v.opening}/{v.id}": {
                    "title": v.title,
                    "opening": v.opening,
                    "opening_name": data[v.opening].name,
                    "summary": v.summary.__dict__,
                }
                for v in variations
            },
        }

    if frontend_dist.exists():
        app.mount("/assets", StaticFiles(directory=frontend_dist / "assets"), name="assets")
        if (frontend_dist / "engine").exists():
            app.mount("/engine", StaticFiles(directory=frontend_dist / "engine"), name="engine")

        @app.get("/{path:path}")
        def spa(path: str):
            f = frontend_dist / path
            if path and f.is_file() and f.resolve().is_relative_to(frontend_dist.resolve()):
                return FileResponse(f)
            return FileResponse(frontend_dist / "index.html")

    return app
