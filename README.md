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

## Codequalität

Die CI (`.github/workflows/quality.yml`) warnt zunächst nur; scharf wird sie in Task K6. Lokal:

```bash
uv run ruff check .            # Lint (Fehler, Sicherheit, Komplexität)
uv run ruff format --check .   # Formatierung prüfen
uv run vulture                 # toter Python-Code
cd frontend
npm run lint                   # ESLint (Svelte, TypeScript, sonarjs)
npm run format:check           # Prettier
npm run knip                   # ungenutzte Dateien, Exporte, Abhängigkeiten
cd .. && npx jscpd@4.0.5       # Duplikate, Bericht in jscpd-report/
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

## Eigene Partien (chess.com)

Den chess.com-Namen trägt man oben rechts beim Konto-Symbol ein. Unter „Insights“, Abschnitt „Repertoire“, stehen dann die Abweichungen vom Repertoire, die Genauigkeit im Opening und die letzten Partien. Neue Partien holt die App höchstens alle 10 Minuten.

Das Backend kann die öffentlichen Partien eines chess.com-Kontos laden und Openings zuordnen. Es braucht nur den Benutzernamen, kein Login. Abgerufen wird ausschließlich `https://api.chess.com/pub/player/<name>/…`, nacheinander und mit dem neutralen User-Agent `opening-trainer`.

- Zwischenspeicher: `~/.cache/opening-trainer/chesscom/<name>/<JJJJ-MM>.json`, anderer Ordner über die Umgebungsvariable `OPENING_TRAINER_CACHE`. Abgeschlossene Monate werden nie neu geladen, nur der laufende.
- Endpunkte: `GET /api/chesscom/<name>/status`, `POST /api/chesscom/<name>/sync` (NDJSON-Fortschritt), `GET /api/chesscom/<name>/games` und `GET /api/chesscom/<name>/summary` (beide mit `?months=6&time_classes=blitz,rapid`, `months=0` heißt alle).
- Zuordnung: zuerst zum eigenen Repertoire (meiste Halbzüge, mindestens 3, passende Seite), sonst Name aus dem Buch bzw. von chess.com.
- Tests laufen ohne Netz (`tests/test_chesscom.py`).

### Alle Partien einmal analysieren

Die Genauigkeit im Opening wird je Partie einmal gerechnet und dauerhaft in `<Zwischenspeicher>/<name>/analysis.json` gespeichert (`GET`/`POST /api/chesscom/<name>/analysis`). Der Abschnitt „Repertoire“ der Insights nutzt diese Ergebnisse und rechnet im Browser nur, was noch fehlt. Alles auf einmal, ohne Browser:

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
`OPENING_TRAINER_DATA`), als Sternschema für spätere Auswertungen (Insights). Nach jedem erfolgreichen Laden der
chess.com-Partien importiert die App das Konto im Hintergrund. Von Hand:

```bash
uv run trainer warehouse import               # alle chess.com-Konten im Zwischenspeicher
uv run trainer warehouse import --user <name> # nur dieses Konto
uv run trainer warehouse stats                # Zeilen je Tabelle, verknüpfte Konten
uv run trainer warehouse import --lichess <name>              # neue Lichess-Partien (inkrementell; --full: alles)
uv run trainer warehouse import --pgn datei.pgn --player <name> # PGN-Upload (höchstens 20 MB, 10.000 Partien)
```

- Der Import ist idempotent: Ein zweiter Lauf ändert nichts. Rund 4.600 Partien brauchen etwa 10–15 s (ohne Engine).
- Nur ein Prozess darf die Datei öffnen. Läuft der Server, meldet der Befehl das; dann den Server beenden oder über
  die App laden.
- Der lokale Nutzer hat eine feste ID in `data/local-user.json`; jede Zeile im Warehouse trägt diese `user_id`.
- Schema, Sichten (`v_game`, `v_move`) und Entscheidungen: Docstring in `backend/opening_trainer/warehouse/__init__.py`
  und `warehouse/migrations/`. Abfrage-Beispiel (Winrate je Opening für Blitz und Rapid):
  `SELECT opening, color, count(*), avg(score) FROM v_game WHERE list_contains(['blitz','rapid'], time_class) GROUP BY ALL`.

### Analyse mit Stockfish (L4)

Der Analyse-Worker bewertet alle Stellungen der Partien im Warehouse (Durchgang 1: Tiefe 12, MultiPV 2) und danach
die kritischen Stellungen genauer (Durchgang 2: Tiefe 18, MultiPV 3), neueste Partien zuerst, Umfang „neueste 500“
(Standard) oder „alle“. Ergebnisse stehen in `fact_eval` (über Nutzer geteilt) und je Partie in `fact_analysis_game`.

```bash
uv run trainer analyse run [--max N] [--scope latest500|all] [--jobs K]  # im Vordergrund; setzt nach Abbruch fort
uv run trainer analyse status                                           # Partien, Stellungen, Restzeit, Engine
```

- **Engine:** natives Stockfish aus `OPENING_TRAINER_STOCKFISH` (Pfad zur Datei) oder `stockfish` im `PATH`; sonst die
  WASM-Datei des Frontends über Node (langsamer, eigene Version, nie mit nativen Werten gemischt).
  Je Prozess 1 Thread und 32 MB Hash, Kerne − 2 Prozesse (höchstens 8).
- **Im Server:** `POST /api/analysis/start` (Body `{"scope": "all"}` optional) startet einen Worker-Thread im Server;
  `GET /api/analysis/status` zeigt den Stand. Wartende Jobs laufen nach einem Neustart weiter
  (`OPENING_TRAINER_ANALYSIS_WORKER=off` schaltet das ab). Die Warteschlange liegt in `data/jobs.sqlite`
  (`OPENING_TRAINER_JOBS_URL` für Postgres).
- Wie beim Import: Läuft der Server, kann `trainer analyse run` das Warehouse nicht öffnen; dann über die App starten.

## Lokal oder Server (`OPENING_TRAINER_MODE`)

- `local` (Standard): ohne Login, ein automatischer lokaler Nutzer (ID aus `data/local-user.json`); startet nur auf
  127.0.0.1 (Ausnahme im Docker-Image: `OPENING_TRAINER_ALLOW_REMOTE=1`).
- `server`: Konten; jede Anfrage unter `/api` außer `/api/auth/*` braucht eine Sitzung (Cookie `__Host-session`),
  sonst 401. Öffentlich sind nur die Oberfläche, `/healthz` und `/api/auth/*`. Pflicht beim Start:
  `OPENING_TRAINER_PUBLIC_BASE_URL` (https), `OPENING_TRAINER_SECRET` (≥ 32 Zeichen) und `TRAINER_ALLOWED_HOSTS`
  mit dem Host der URL, ohne `*`.

**Anmelden (M2):** Im Server-Modus leitet die App ohne Sitzung zur Seite `#/login` (E-Mail und Passwort, mindestens
12 Zeichen, argon2id). Die Registrierung ist zu, bis der Mailversand steht (`OPENING_TRAINER_REGISTRATION=open` öffnet
sie); Konten legt der Betreiber an: `uv run trainer accounts create-user --email name@example.org` (fragt das Passwort ab).
Fünf Fehlversuche je E-Mail (zwanzig je IP) in 15 Minuten sperren die Anmeldung kurz (429). Schreibende Anfragen
brauchen im Server-Modus `Origin` = `OPENING_TRAINER_PUBLIC_BASE_URL` oder `Sec-Fetch-Site: same-origin` (sonst 403).
Lokal ändert sich nichts: kein Login, `/api/auth/me` liefert den lokalen Nutzer.

Konten und Sitzungen liegen in `data/accounts.sqlite` (SQLAlchemy, Migrationen mit Alembic, beim Start automatisch);
Postgres über `OPENING_TRAINER_DB_URL=postgresql+psycopg://…` (Treiber nachinstallieren). Migrationen von Hand:
`uv run trainer accounts upgrade|downgrade|current`.

## Docker

Image bauen und starten (Fortschritt und eigene Linien liegen im Volume `/data`):

```bash
docker build -t opening-trainer .
docker run --rm -p 8000:8000 -v opening-trainer-data:/data opening-trainer
```

Hinter einem eigenen Hostnamen (Reverse Proxy, Server) den Namen erlauben, sonst antwortet der Host-Schutz mit 400:
`-e TRAINER_ALLOWED_HOSTS=trainer.example.org` (kommagetrennt, nur Hostnamen ohne Port, `*` erlaubt alle).
Weitere Umgebungsvariablen: `OPENING_TRAINER_DATA` (Standard im Image `/data`), `ANTHROPIC_API_KEY` für den KI-Chat.

Das Image enthält kein Node und kein PyTorch: Die Analyse läuft im Browser, „Gegen Maia spielen“ und die serverseitige Genauigkeitsanalyse (`accuracy.py`) sind darin nicht verfügbar. Die CI (`.github/workflows/docker.yml`) baut das Image, scannt es mit Trivy (HIGH/CRITICAL mit Fix blockieren), legt ein SBOM ab und pusht auf `main` nach `ghcr.io`.

## Entwicklung

Zwei Terminals:

```bash
uv run trainer --api-only --reload   # Backend auf :8000
cd frontend && npm run dev           # Frontend mit Hot Reload auf :5173 (leitet /api weiter)
```

Frontend-Tests (`cd frontend && npm test`) brauchen ein laufendes Backend (Standard: `http://127.0.0.1:8000`, sonst `API=…` setzen).

## CI

GitHub Actions (`.github/workflows/ci.yml`) läuft bei Pull Requests und Pushes auf `main` und `feature/**`. Lokal dasselbe:

```bash
# Backend (Coverage-Untergrenze: fail_under in pyproject.toml)
uv run pytest --cov=opening_trainer --cov-report=xml --cov-report=term
uv run trainer validate
uv run mypy backend          # in der CI nur eine Warnung
uv run diff-cover coverage.xml --compare-branch=origin/main --fail-under=80   # neuer Code ≥ 80 %

# Frontend (Untergrenzen: coverage.thresholds in frontend/vitest.config.ts)
uv run trainer --no-browser &   # die API-Tests brauchen ein laufendes Backend
cd frontend && npm ci && npm run check && npm test -- --coverage && npm run build
```

Coverage-Ratsche: Die Untergrenzen entsprechen dem Stand bei Einführung und werden nur angehoben, nie gesenkt. Der Browser-Rauchtest (Playwright) läuft noch nicht in der CI.

## Rauchtest im Browser

Playwright (Chromium, headless, stumm) öffnet alle Seiten und prüft Konsolenfehler, spielt in einer Variation drei richtige Züge und einen falschen, prüft die Handy-Breite (390×844) und den Hell/Dunkel-Schalter. Der Trainer startet dafür selbst auf Port 8147 (`E2E_PORT` ändert ihn, nie 8000); fehlt `frontend/dist`, wird gebaut.

```bash
cd frontend
npx playwright install chromium   # einmalig
npm run e2e
```

Gegen einen schon laufenden Server testen (so macht es die CI, `.github/workflows/e2e.yml`): `E2E_BASE_URL=http://127.0.0.1:8152 npm run e2e`; dann startet Playwright keinen eigenen Server. Mit `CI=1` entstehen zusätzlich HTML-Report, Traces und Screenshots bei Fehlern.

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

## Lizenz

Der Opening-Trainer steht unter der GPLv3, siehe [LICENSE](LICENSE). Das ist nötig, weil Stockfish und chessground
unter GPLv3 stehen; wer die App weitergibt, muss sie ebenfalls unter GPLv3 stellen. Alle Fremdbestandteile mit ihren
Lizenzen (u. a. Figurensatz staunty nur nicht kommerziell, Schriften, Eröffnungsdaten) stehen in
[THIRD_PARTY.md](THIRD_PARTY.md).
