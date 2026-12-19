# Opening-Trainer

Schach-Openings lernen: Zugfolgen selbst spielen, falsche Züge werden abgelehnt, Tipps in drei Stufen,
zu jedem Zug die Idee. Am Ende gibt es eine Zusammenfassung und den Analysemodus mit Stockfish
(Bewertungsleiste, die 4 besten Züge). Im gemischten Modus kommen alle Variationen durcheinander.

**Anforderungen:** Was die App fachlich und konzeptionell leisten soll, was umgesetzt ist und was offen ist,
steht in [docs/ANFORDERUNGEN.md](docs/ANFORDERUNGEN.md).

## Starten

Voraussetzung: [uv](https://docs.astral.sh/uv/) und Node.js (`brew install uv node`).

```bash
uv run trainer
```

Das baut beim ersten Mal das Frontend, startet den Server auf http://127.0.0.1:8000 und öffnet den Browser.

Weitere Befehle:

```bash
uv run trainer validate      # Inhalte in content/ prüfen (legale Züge, fehlende Tipps, Konflikte)
uv run trainer stats         # meistgespielte Züge und Linien von Lichess laden (content/<id>/stats.json)
uv run pytest                # Backend-Tests
```

## Entwicklung

Zwei Terminals:

```bash
uv run trainer --api-only --reload   # Backend auf :8000
cd frontend && npm run dev           # Frontend mit Hot Reload auf :5173 (leitet /api weiter)
```

Frontend-Tests (`cd frontend && npm test`) brauchen ein laufendes Backend (Standard: `http://127.0.0.1:8000`, sonst `API=…` setzen).

## Aufbau

```
content/          Openings: ein Ordner pro Opening mit opening.toml und PGN-Dateien → content/README.md
backend/          Python (FastAPI): liest die Inhalte, baut den Repertoire-Baum, liefert API und Frontend aus
frontend/         Svelte + TypeScript: Brett (chessground), Regeln (chess.js), Stockfish 19 als WASM im Browser
tools/            convert_poc.py: hat die Daten der POC (pirc-lernapp.html) nach content/pirc übertragen
```

- **Trainer** ([frontend/src/lib/trainer.svelte.ts](frontend/src/lib/trainer.svelte.ts)) läuft immer über einen Zugbaum:
  Eine Variation ist ein Baum mit einem Pfad, der gemischte Modus der Baum aller Variationen.
  Hat das Repertoire in einer Stellung zwei eigene Züge, gelten im gemischten Modus beide als richtig.
- **Fortschritt** (Sterne) liegt im `localStorage` des Browsers.

## Lizenzen

Stockfish und chessground stehen unter GPLv3. Wer die App weitergibt, muss sie ebenfalls unter GPLv3 stellen.
