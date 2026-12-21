# Opening-Trainer

Schach-Openings lernen: Zugfolgen selbst spielen, falsche Züge werden abgelehnt, Tipps in drei Stufen,
zu jedem Zug die Idee. Am Ende gibt es eine Zusammenfassung und den Analysemodus mit Stockfish
(Bewertungsleiste, die 4 besten Züge). Im gemischten Modus kommen alle Variationen durcheinander.

**Anforderungen:** Was die App fachlich und konzeptionell leisten soll, was umgesetzt ist und was offen ist,
steht in [docs/ANFORDERUNGEN.md](docs/ANFORDERUNGEN.md), Details in [docs/anforderungen/](docs/anforderungen/).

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
uv run trainer book --update  # Eröffnungsliste (Lichess chess-openings, CC0) in data/openings/ neu laden
uv run pytest                # Backend-Tests
```

## Gegen Maia spielen (optional)

Der Gegner im Modus „Gegen Maia“ ist [Maia-2](https://github.com/CSSLab/maia2) (MIT-Lizenz), ein Netz, das wie ein
Mensch einer bestimmten Elo zieht. Es braucht PyTorch und ist deshalb ein optionales Extra. Ohne Maia läuft die
App wie gewohnt, der Modus zeigt dann, wie man es installiert.

```bash
uv run --extra maia trainer   # Python 3.12 steht in .python-version (maia2 kann kein 3.13)
```

- Die Umgebung wird dadurch etwa 1,4 GB groß (PyTorch, nur CPU nötig).
- Beim ersten Gegnerzug lädt die App das Modell (`rapid_model.pt`, ca. 280 MB) nach
  `~/.cache/opening-trainer/maia2`. Anderer Ordner: Umgebungsvariable `OPENING_TRAINER_MAIA_DIR`;
  `OPENING_TRAINER_MAIA_TYPE=blitz` nimmt das Blitz-Modell.
- Ein Zug dauert auf der CPU etwa 20 ms. Die Elo des Gegners liegt zwischen 1100 und 2000.
- In den ersten 10 Halbzügen zieht nie Maia (dafür ist es nicht trainiert), sondern das Repertoire.
- API: `GET /api/maia/status`, `POST /api/maia/move` (Beschreibung in `backend/opening_trainer/app.py`).

## KI-Chat (optional)

In der Trainingsseite hat die rechte Karte zwei Tabs: „Züge“ und „KI-Chat“. Im Chat fragt man zur Stellung, die gerade
auf dem Brett steht. Das Sprachmodell rechnet nicht selbst: Bewertung, beste Züge und Drohungen kommen von Stockfish
(im Browser), Material, Fesselungen und Bauernstruktur von python-chess. Solange man eine Linie noch spielt, nennt der
Chat keine eigenen Züge. Oben im Chat wählt man das Modell; die Wahl merkt sich der Browser.

**Lokal mit Qwen (Standard, offline):** [Ollama](https://ollama.com) mit `qwen3.5:9b` (ca. 6,6 GB, passt auf einen Mac mit 16 GB RAM).

```bash
brew install ollama
ollama serve                 # läuft im Hintergrund weiter
ollama pull qwen3.5:9b
```

- Anderes Modell: `TRAINER_LLM_MODEL=qwen3:8b uv run trainer` (für schwächere Rechner z. B. `qwen3.5:4b`).
- Ollama an anderer Adresse: `OLLAMA_HOST` (Standard `http://127.0.0.1:11434`).
- Beim Öffnen des Tabs lädt die App das Modell vorab; es bleibt 15 Minuten im Speicher.

**Mit Claude über die API (für Geräte, die das lokale Modell nicht schaffen):** Claude Opus 5.5 über das offizielle
Python-SDK `anthropic`. Die Anmeldung liest das SDK selbst, der Schlüssel bleibt im Backend.

```bash
ant auth login               # oder: export ANTHROPIC_API_KEY=…
```

- Anderes Modell: `TRAINER_CLAUDE_MODEL`, Denktiefe: `TRAINER_CLAUDE_EFFORT` (`low` … `max`, Standard `medium`).
- Jede Frage kostet API-Guthaben.

API: `GET /api/chat/status` (beide Anbieter), `POST /api/chat` (`{messages, context, provider}`, Antwort als NDJSON),
`POST /api/chat/warmup`. Beschreibung in `backend/opening_trainer/llm.py`.

## Meine Partien (chess.com)

Das Backend kann die öffentlichen Partien eines chess.com-Kontos laden und Openings zuordnen. Es braucht nur den Benutzernamen, kein Login. Abgerufen wird ausschließlich `https://api.chess.com/pub/player/<name>/…`, nacheinander und mit dem neutralen User-Agent `opening-trainer`.

- Zwischenspeicher: `~/.cache/opening-trainer/chesscom/<name>/<JJJJ-MM>.json`, anderer Ordner über die Umgebungsvariable `OPENING_TRAINER_CACHE`. Abgeschlossene Monate werden nie neu geladen, nur der laufende.
- Endpunkte: `GET /api/chesscom/<name>/status`, `POST /api/chesscom/<name>/sync` (NDJSON-Fortschritt), `GET /api/chesscom/<name>/games` und `GET /api/chesscom/<name>/summary` (beide mit `?months=6&time_classes=blitz,rapid`, `months=0` heißt alle).
- Zuordnung: zuerst zum eigenen Repertoire (meiste Halbzüge, mindestens 3, passende Seite), sonst Name aus dem Buch bzw. von chess.com.
- Tests laufen ohne Netz (`tests/test_chesscom.py`).

### Alle Partien einmal analysieren

Die Genauigkeit im Opening wird je Partie einmal gerechnet und dauerhaft in `<Zwischenspeicher>/<name>/analysis.json` gespeichert (`GET`/`POST /api/chesscom/<name>/analysis`). Die Seite „Meine Partien“ nutzt diese Ergebnisse und rechnet im Browser nur, was noch fehlt. Alles auf einmal, ohne Browser:

```bash
cd frontend && npm install && cd ..   # einmalig: Stockfish (WASM) aus dem npm-Paket
uv run trainer chesscom-analyze <name>
```

- Lädt zuerst alle Monate von chess.com, dann rechnet Stockfish 19 Lite (dieselbe WASM-Datei wie im Browser, über Node) mit Tiefe 12 und mehreren Prozessen parallel. Braucht Node.js.
- Schon analysierte Partien werden übersprungen: Strg+C bricht ab, derselbe Befehl macht weiter.
- Optionen: `--months 12`, `--time-classes blitz,rapid`, `--jobs 4`, `--limit 100`, `--no-sync`.
- Ergebnisse tragen eine Version (Tiefe und Formel). Ändert sie sich, wird neu gerechnet. Die Formel ist in Python und TypeScript gleich, geprüft über `frontend/src/lib/accuracy-vectors.json`.

### Data-Warehouse (DuckDB)

Alle Partien und Halbzüge landen zusätzlich in `data/warehouse.duckdb` (Ordner wie beim Fortschritt über
`OPENING_TRAINER_DATA`), als Sternschema für spätere Auswertungen (Insights). Nach jedem erfolgreichen Laden unter
„Meine Partien“ importiert die App das Konto im Hintergrund. Von Hand:

```bash
uv run trainer warehouse import               # alle chess.com-Konten im Zwischenspeicher
uv run trainer warehouse import --user <name> # nur dieses Konto
uv run trainer warehouse stats                # Zeilen je Tabelle, verknüpfte Konten
```

- Der Import ist idempotent: Ein zweiter Lauf ändert nichts. Rund 4.600 Partien brauchen etwa 10–15 s (ohne Engine).
- Nur ein Prozess darf die Datei öffnen. Läuft der Server, meldet der Befehl das; dann den Server beenden oder über
  die App laden.
- Der lokale Nutzer hat eine feste ID in `data/local-user.json`; jede Zeile im Warehouse trägt diese `user_id`.
- Schema, Sichten (`v_game`, `v_move`) und Entscheidungen: Docstring in `backend/opening_trainer/warehouse/__init__.py`
  und `warehouse/migrations/`. Abfrage-Beispiel (Winrate je Opening für Blitz und Rapid):
  `SELECT opening, color, count(*), avg(score) FROM v_game WHERE list_contains(['blitz','rapid'], time_class) GROUP BY ALL`.

## Entwicklung

Zwei Terminals:

```bash
uv run trainer --api-only --reload   # Backend auf :8000
cd frontend && npm run dev           # Frontend mit Hot Reload auf :5173 (leitet /api weiter)
```

Frontend-Tests (`cd frontend && npm test`) brauchen ein laufendes Backend (Standard: `http://127.0.0.1:8000`, sonst `API=…` setzen).

## Rauchtest im Browser

Playwright (Chromium, headless, stumm) öffnet alle Seiten und prüft Konsolenfehler, spielt in einer Variation drei richtige Züge und einen falschen, prüft die Handy-Breite (390×844) und den Hell/Dunkel-Schalter. Der Trainer startet dafür selbst auf Port 8147 (`E2E_PORT` ändert ihn, nie 8000); fehlt `frontend/dist`, wird gebaut.

```bash
cd frontend
npx playwright install chromium   # einmalig
npm run e2e
```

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
