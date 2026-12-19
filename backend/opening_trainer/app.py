"""FastAPI-App: liefert die Openings als JSON und das gebaute Frontend aus."""

from __future__ import annotations

import random
from pathlib import Path

import chess
from fastapi import BackgroundTasks, FastAPI, HTTPException
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles

from pydantic import BaseModel, Field

from . import llm, maia
from .book import Book
from .content import Issue, build_tree, load_all

ROOT = Path(__file__).resolve().parents[2]
CONTENT_DIR = ROOT / "content"
FRONTEND_DIST = ROOT / "frontend" / "dist"


class BookLineRequest(BaseModel):
    moves: list[str]


class ChatRequest(BaseModel):
    messages: list[llm.ChatMessage] = Field(min_length=1, max_length=40)
    context: llm.ChatContext
    provider: llm.Provider = "ollama"


class MaiaMoveRequest(BaseModel):
    fen: str
    elo: int = 1500  # Elo des Gegners (Maia, zieht jetzt)
    elo_self: int = 1500  # Elo des Lernenden
    temperature: float = Field(1.0, ge=0, le=2)
    restrict: list[str] | None = None  # erlaubte Antworten (UCI, SAN geht auch)
    weights: dict[str, float] | None = None  # nur vor Halbzug 10: Gewichte für restrict
    seed: int | None = None  # für reproduzierbare Wahl (Tests)


def _parse_move(board: chess.Board, move: str) -> str:
    """UCI oder SAN -> UCI; ValueError, wenn der Zug nicht legal ist."""
    try:
        m = chess.Move.from_uci(move)
        if m in board.legal_moves:
            return m.uci()
    except ValueError:
        pass
    try:
        return board.parse_san(move).uci()
    except ValueError:
        raise ValueError(f"Zug {move!r} ist in dieser Stellung nicht legal") from None


def _with_san(board: chess.Board, probs: list[tuple[str, float]], n: int = 5) -> list[dict]:
    return [
        {"uci": u, "san": board.san(chess.Move.from_uci(u)), "p": round(p, 4)} for u, p in probs[:n]
    ]


def create_app(content_dir: Path = CONTENT_DIR, frontend_dist: Path = FRONTEND_DIST) -> FastAPI:
    app = FastAPI(title="Opening-Trainer")
    book = Book(content_dir)

    def openings_data():
        # Bei jedem Aufruf neu laden: Änderungen an content/ sind sofort sichtbar.
        issues: list[Issue] = []
        return load_all(content_dir, issues), issues

    @app.get("/api/openings")
    def list_openings():
        data, issues = openings_data()
        return {
            "openings": [o.overview() for o in data.values()],
            "errors": [str(i) for i in issues if i.level == "error"],
        }

    @app.get("/api/openings/{oid}")
    def get_opening(oid: str):
        data, _ = openings_data()
        if oid not in data:
            raise HTTPException(404, f"Opening {oid!r} nicht gefunden")
        return data[oid].to_dict()

    @app.get("/api/mixed")
    def mixed(opening: str | None = None, openings: str | None = None, variations: str | None = None):
        """Repertoire-Bäume (je Seite) für den gemischten Modus.

        Ohne Parameter alles. `opening` (ein Opening) und `openings` (Komma-Liste) wählen ganze Openings,
        `variations` (Komma-Liste `opening/variation`) einzelne Linien; mehrere Angaben werden vereinigt.
        """
        data, _ = openings_data()
        split = lambda s: [x.strip() for x in (s or "").split(",") if x.strip()]  # noqa: E731
        oids = ([opening] if opening else []) + split(openings)
        vids = split(variations)
        for oid in oids:
            if oid not in data:
                raise HTTPException(404, f"Opening {oid!r} nicht gefunden")
        for vid in vids:
            o, _, v = vid.partition("/")
            if o not in data:
                raise HTTPException(404, f"Opening {o!r} nicht gefunden (Variation {vid!r})")
            if not any(x.id == v for x in data[o].variations):
                raise HTTPException(404, f"Variation {vid!r} nicht gefunden")
        if oids or vids:
            chosen = [
                v
                for o in data.values()
                for v in o.variations
                if o.id in oids or f"{o.id}/{v.id}" in vids
            ]
        else:
            chosen = [v for o in data.values() for v in o.variations]
        return {
            "trees": {s: build_tree(chosen, s) for s in ("w", "b")},
            "counts": {s: sum(v.side == s for v in chosen) for s in ("w", "b")},
            "variations": {
                f"{v.opening}/{v.id}": {
                    "title": v.title,
                    "opening": v.opening,
                    "opening_name": data[v.opening].name,
                    "summary": v.summary.__dict__,
                }
                for v in chosen
            },
        }

    @app.post("/api/book/line")
    def book_line(req: BookLineRequest):
        """Je Halbzug: Buch, Repertoire, Eröffnungsname; dazu der erste Halbzug außerhalb der Theorie."""
        try:
            return book.line(req.moves)
        except ValueError as e:
            raise HTTPException(400, str(e)) from e

    @app.get("/api/maia/status")
    def maia_status():
        ok, reason = maia.available()
        return {
            "available": ok,
            "reason": reason,
            "elo_min": maia.ELO_MIN,
            "elo_max": maia.ELO_MAX,
            "min_ply": maia.MIN_PLY,
            "loading": maia.is_loading(),
            "ready": maia.is_ready(),
        }

    @app.post("/api/maia/warmup")
    def maia_warmup(tasks: BackgroundTasks):
        """Lädt das Modell im Hintergrund (beim Öffnen von ``#/play``); ``/api/maia/status`` meldet ``loading``/``ready``."""
        ok, _ = maia.available()
        if ok and not maia.is_ready() and not maia.is_loading():
            tasks.add_task(maia.warmup)
        return {"ok": ok}

    @app.post("/api/maia/move")
    def maia_move(req: MaiaMoveRequest):
        """Zug des Gegners.

        - **Vor Halbzug 10** (Maia-2 ist dort nicht trainiert) zieht nie Maia:
          - mit ``restrict``: Wahl unter diesen Zügen, gleich verteilt oder nach
            ``weights``; ``source: "repertoire"``, ``win_prob: null``. Das geht auch
            ohne installiertes Maia.
          - ohne ``restrict``: **kein Fehler**, sondern ``200`` mit ``uci: null``
            und ``source: "book-needed"``. Der Aufrufer (D4) muss dann selbst einen
            Buchzug liefern (Repertoire, Lichess-Häufigkeit) und neu fragen.
        - **Ab Halbzug 10**: Maia. Mit ``restrict`` wählt Maia gewichtet nur unter
          diesen Zügen (``source: "repertoire"``), sonst frei (``source: "maia"``).
          ``probs`` sind die Top 5 von Maia ohne Einschränkung, ``win_prob`` die
          Gewinnchance für Weiß (0..1). Ohne Maia: 503 mit Installationshinweis.

        400 bei ungültiger FEN, beendeter Partie oder illegalen Zügen in ``restrict``.
        """
        try:
            board = chess.Board(req.fen)
        except ValueError as e:
            raise HTTPException(400, f"Ungültige FEN: {e}") from e
        if board.is_game_over(claim_draw=False):
            raise HTTPException(400, "Die Partie ist beendet (Matt oder Patt), es gibt keinen Zug.")
        rng = random.Random(req.seed)
        try:
            restrict = None
            if req.restrict is not None:
                restrict = [_parse_move(board, m) for m in req.restrict]
                if not restrict:
                    raise ValueError("restrict ist leer")
            weights = None
            if req.weights:
                weights = {_parse_move(board, k): v for k, v in req.weights.items()}
        except ValueError as e:
            raise HTTPException(400, str(e)) from e

        def answer(uci, probs, win_prob, source):
            return {
                "uci": uci,
                "san": board.san(chess.Move.from_uci(uci)) if uci else None,
                "probs": _with_san(board, probs),
                "win_prob": win_prob,
                "source": source,
                "ply": maia.ply_of(board),
            }

        if maia.ply_of(board) < maia.MIN_PLY:
            if restrict is None:
                return answer(None, [], None, "book-needed")
            uci, dist = maia.choose_book(restrict, req.temperature, rng, weights)
            return answer(uci, dist, None, "repertoire")

        ok, reason = maia.available()
        if not ok:
            raise HTTPException(503, reason)
        try:
            pred = maia.predict(board.fen(), req.elo, req.elo_self)
        except RuntimeError as e:
            raise HTTPException(503, str(e)) from e
        uci = maia.choose(pred["probs"], req.temperature, rng, restrict)
        return answer(uci, pred["probs"], round(pred["win_prob"], 4), "repertoire" if restrict else "maia")

    # KI-Chat zur Stellung (Task F1): Logik in llm.py
    @app.get("/api/chat/status")
    async def chat_status():
        """Beide Anbieter: ``{providers: {ollama: {available, model, reason, install}, claude: {…}}}``."""
        return await llm.status()

    @app.post("/api/chat/warmup")
    async def chat_warmup(tasks: BackgroundTasks):
        """Lädt das lokale Modell vorab in den Speicher (läuft nach der Antwort im Hintergrund)."""
        tasks.add_task(llm.warmup)
        return {"ok": True}

    @app.post("/api/chat")
    async def chat(req: ChatRequest):
        """Antwort als NDJSON-Strom: ``{"delta": …}``, am Ende ``{"done": true, …}``, bei Problemen ``{"error": …}``."""
        try:
            system, history = llm.build_prompt(req.context, req.messages)
        except ValueError as e:
            raise HTTPException(400, str(e)) from e
        return StreamingResponse(llm.stream(req.provider, system, history), media_type="application/x-ndjson")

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
