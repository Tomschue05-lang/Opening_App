# Tasks: Opening-Trainer weiterentwickeln

Stand 21.12.2026 (Runde 6: Gruppen K, L, M), geplant auf dem Stand von `main` (746d886); Runde 4 (Gruppe I, aus einer Ideen-Runde mit Opus) auf dem Stand von `main` (ae4f3b9); Runde 3 (Gruppe H, D4–D6 aktualisiert) auf dem Stand von `main` (e55c1d0). **Was** die App leisten soll, steht in [ANFORDERUNGEN.md](ANFORDERUNGEN.md) (neu: 4.7–4.10, 6, 7, 9.4, 10.13). Hier steht, **wie** es in einzelnen Arbeitspaketen umgesetzt wird. Jede Task ist so geschnitten, dass sie in einer Sitzung fertig wird, z. B. mit Sonnet.

## So arbeitet ihr mit dieser Liste

- **Eine Task pro Sitzung.** Startsatz für Claude: „Lies CLAUDE.md, docs/ANFORDERUNGEN.md (dazu die passende Datei in docs/anforderungen/) und Task Xn in docs/TASKS.md und setz Xn um.“
- Es gelten die Regeln aus [CLAUDE.md](../CLAUDE.md): **ein Branch pro Task** (`feature/<task>-<kurzname>` vom aktuellen `origin/main`, dort committen und pushen, sobald Tests und Build grün sind; nach `main` erst auf Ansage des Nutzers über einen Vorschau-Branch), gemeinsame Doku nur auf einem Doku-Branch, Größen in `rem`, Vorschau bauen, `uv run trainer validate` nach Inhaltsänderungen, Antwort endet mit dem Block „Änderungen / Vorschau“.
- **Design-Tasks** (alles, was Oberfläche baut) nutzen die Skills `ui-ux-pro-max`, `design-taste-frontend` und `taste-copywriting` (Installation: A1) und halten sich an ANFORDERUNGEN 10.
- Wenn eine Task fertig ist: Status in der Übersicht auf ✅ setzen und in ANFORDERUNGEN die Markierung (⬜ → ✅) nachziehen.
- **Modell:** Sonnet reicht für fast alles. Tasks mit ⚠ (Rating-Formel, Maia, Design-Audit) besser mit Opus machen oder das Ergebnis von Opus gegenlesen lassen.
- Tests: Backend mit `uv run pytest`, Frontend mit `npm test` in `frontend/`. Reine Logik (Datum, Wiederholung, Rating) kommt in eigene Module **ohne** Svelte-Runes und ohne Backend, damit vitest sie direkt testen kann (`trainer.test.ts` braucht dagegen ein laufendes Backend).

## Übersicht

| ID | Task | braucht | Größe | Status |
|---|---|---|---|---|
| **A** | **Grundlagen** | | | |
| A1 | Design-Skills installieren (UI UX Pro Max, taste-skill) | – | S | ✅ bei segudy (19.12.2026), Tom noch offen |
| A2 | Fortschritt v2: Datenmodell mit Migration | – | M | ✅ |
| **B** | **Schnelle Verbesserungen** | | | |
| B1 | Rechte Spalte der Trainingsseite breiter | – | S | ✅ |
| B2 | „Zuletzt geübt“ mit Tagen anzeigen | A2 | S | ✅ |
| B3 | Variationsvorschau ab der Abweichung | – | S | ✅ |
| B4 | Hilfe-Fenster statt Fußnote, kleinere leere Zugliste | – | S | ✅ |
| **E** | **Design-Überarbeitung (vor den neuen Seiten)** | | | |
| E1 | ⚠ Design-Audit und Zielbild, Nutzer entscheidet | A1 | M | ✅ entschieden: Training nach C |
| E2 | Design-Tokens und Aufräumen nach Audit | E1 | M | ✅ |
| E3 | App-Leiste mit Navigation zu den Modi | E2 | M | ✅ App-Leiste nach Entwurf C (mit PillTabs-Slider) |
| **C** | **Lernmodi** | | | |
| C1 | Gemischt üben mit Auswahl der Openings | A2 | M | ✅ |
| C2 | Perfektionieren-Modus | A2, C1 | L | ✅ |
| C3 | Heute fällig: verteilte Wiederholung | A2, C1 | M | abgelöst (22.12.2026): entfällt grundsätzlich, siehe W2, W4 |
| C4 | Schwachstellen üben | A2 | M | ✅ |
| C5 | Erst ansehen, dann spielen | – | M | ✅ |
| C6 | Plan-Quiz (optional) | – | M | ✅ |
| **D** | **Gegen Maia spielen, Opening-Elo** | | | |
| D1 | ⚠ Spike: Maia-2 lokal ausprobieren und messen | – | S | ✅ |
| D2 | ⚠ Maia im Backend (optional installierbar) | D1 | M | ✅ |
| D3 | Buch: erkennen, wann die Theorie endet | – | M | ✅ |
| D4 | Spielmodus „Gegen Maia“ mit Elo-Regler (Wunsch: Maia fertigstellen) | D2, D3 | L | ✅ (19.12.2026) |
| D5 | ⚠ Wertung und Opening-Elo | D4, A2 | M | ✅ (19.12.2026) |
| D6 | Rating-Seite mit Verlauf | D5 | M | ✅ (19.12.2026) |
| **E** | **Design: Seiten neu** | | | |
| E4 | Startseite neu: „Heute“ und bessere Kacheln | E2, B2, C3 | M | ✅ |
| E5 | Opening-Seite neu: Aktionen und Status je Variation | E2, B2, B3, C2 | M | ✅ |
| E6 | Trainingsseite Feinschliff | E2 | M | ✅ |
| **F** | **Wünsche von Tom (19.12.2026)** | | | |
| F1 | ⚠ KI-Chat als zweiter Tab der rechten Karte (Qwen lokal, mit Stockfish) | – | L | ✅ |
| F2 | „Erst ansehen“ als Button wie „Tipp“ und „Zug zeigen“ | – | S | ✅ |
| F3 | Streak-Flammen: Tage in Folge (rot), Linien in Folge richtig (blau) | – | M | ✅ |
| **G** | **Wünsche von Tom, Runde 2 (19.12.2026)** | | | |
| G1 | Gemischt üben: Center Game als normales Opening wie Alien Gambit | – | S | ✅ |
| G2 | Gemischt üben: Kacheln schmaler und runder | – | S | ✅ |
| G3 | Tab „Perfektionieren“ führt direkt ins Perfektionieren | C2 | S | ✅ |
| G4 | Trainingsseite bleibt in kleineren Fenstern zentriert und ausgerichtet | – | M | ✅ |
| G5 | Sicherheit: Sofortmaßnahmen aus docs/CYBERSECURITY_FINDINGS.md (S1, S2, S3, S8) | – | M | ✅ |
| **H** | **Wünsche von segudy, Runde 3 (19.12.2026)** | | | |
| H1 | Markierte Felder färben das ganze Feld, keine Box | – | S | ✅ (19.12.2026) |
| H2 | Name der Eröffnung über der Zugliste (wie chess.com) | D3 | M | ✅ (19.12.2026) |
| H3 | Opening-Seite: Variationszeilen ohne Notation, Titel größer, Züge/Status/Ansehen nebeneinander | – | S | ✅ (19.12.2026) |
| H4 | Neue Linien zuerst ansehen, danach „Jetzt üben →“ | C5, H3 | M | ✅ (19.12.2026) |
| H5 | chess.com verbinden: Partien laden und Openings zuordnen (Backend) | D3 | M | ✅ (19.12.2026) |
| H6 | ⚠ Genauigkeit im Opening mit Stockfish | H5 | M | ✅ (19.12.2026) |
| H7 | Seite „Meine Partien“: Häufigkeit, Gewinnquote, Genauigkeit | H5, H6 | M | ✅ (19.12.2026) |
| **I** | **Runde 4: Ideen-Runde mit Opus und Wünsche von segudy (19.12.2026)** | | | |
| I1 | chess.com: alle Partien einmal analysieren und dauerhaft speichern | H5, H6 | M | ✅ |
| I2 | Handy: App-Leiste mit Menü, Hauptbuttons nicht gequetscht | – | S | ✅ |
| I3 | Inhalte im Backend cachen (API unter 100 ms) | – | S | ✅ |
| I4 | ⚠ Falsche Züge mit Stockfish erklären | E6 | M | ✅ |
| I5 | Eigene Fehler aus echten Partien werden Schwachstellen | I1 | M | ✅ |
| I6 | ⚠ Lücken aus „Meine Partien“ als eigene Übungslinien | I1, I5 | L | ✅ |
| I7 | Modus „Neu lernen“ mit Tageslimit | H4 | M | ✅ |
| I8 | Pirc-Kommentare kürzen, mit Pfeilen, Beschreibung säubern | – | M | ✅ |
| I9 | Partie analysieren: Partien gegen Maia und von chess.com mit Stockfish durchgehen | D4 | M | ✅ |
| I10 | Fortschritt sichern: Export/Import und Spiegel im Backend | A2 | M | ✅ |
| I11 | Gegnerzüge im Mix nach realer Häufigkeit gewichten | D3 | M | ✅ |
| I12 | Neues Opening: Weiß gegen Skandinavisch (danach Caro/Französisch) | – | M | ✅ |
| I13 | „Was droht?“ in der Analyse | – | M | ✅ |
| I14 | Aktivität: Tage-Raster und Wochenzahlen auf der Rating-Seite | A2 | M | ✅ |
| I15 | Fehlerzustände ruhig und mit „Nochmal“ | – | S | ✅ |
| I16 | Rauchtest im Browser (Playwright) | – | M | ✅ |
| I17 | Tastaturkürzel im Training | E6 | S | ✅ |
| I18 | Meine Partien sofort laden | I1, I6 | M | ✅ |
| I19 | Opening-Namen englisch wie bei chess.com, keine doppelten Openings | I6 | S | ✅ |
| **J** | **Runde 5: Design entsloppen (DESIGN.md, 20.12.2026)** | | | |
| J1 | Slop-Audit und verbindliche Spezifikation in `docs/DESIGN.md`, `PRODUCT.md` | E1 | M | ✅ |
| J2 | Tokens und App-Shell (ein gedämpftes Grün, Rundungen 4/8/10/12, Shell ohne Seiten-Scroll) | J1 | M | ✅ |
| J3 | Brett-Upgrade: staunty-Figuren, Koordinaten, Pfeile gerade/L als ein Polygon, senkrechte EvalBar | J2 | M | ✅ |
| J4 | Openings-Übersicht: ohne Hero, symmetrische KPI-Leiste, kompakte Karten | J2 | M | ✅ |
| J5 | Wiederholen/Training und Gegen Maia bündig und ohne Scrollen | J2, J3 | M | ✅ |
| J6 | Browser-Audit und Polish (Overflow-Messung, `impeccable detect`), **zuständig: Sejat**, hinten angestellt | J5 | S | ⬜ |
| **K** | **Runde 6: CI/CD-Pipeline auf GitHub (21.12.2026)** | | | |
| K0 | LICENSE (GPLv3) und THIRD_PARTY.md; chess.com-Sounds bleiben (Entscheidung Tom) | – | S | ✅ |
| K1 | CI-Grundgerüst: Tests, Typen, Build, `validate`, Coverage-Ratsche | – | M | ✅ |
| K2 | Sicherheits-Checks: CodeQL, gitleaks, pip-audit, npm audit, ruff-Sicherheitsregeln | – | S | ✅ |
| K3 | Codequalität: ruff, ESLint, Prettier, Duplikate (jscpd), toter Code (vulture, knip), Komplexität | – | M | ✅ |
| K4 | Rauchtest im Browser in der CI (Playwright gegen die gebaute App) | K1 | S | ✅ |
| K5 | Docker-Image mit Scan (Trivy) und SBOM als Artefakt | K1 | M | ✅ |
| K6 | Bestand aufräumen, Warnungen scharf schalten, Branch-Schutz für `main` | K1–K5 | M | 🟡 Branch-Schutz und Dependabot-Auto-Merge ✅ (21.12.2026); offen: Bestand aufräumen (ruff/eslint) und Warnungen scharf schalten; in Arbeit auf `feature/k6-aufraeumen` |
| K7 | Deploy-Ziel, Staging und CD (Entscheidungsvorlage für Tom) | K5, P1 | M | ⏸ auf Hold, **zuständig: Sejat** (Vorlage `docs/betrieb/k7-deploy-vorlage.md`; offen: Anbieter, Budget, Domain, Analyse auf dem Server) |
| K8 | Server-Test schneller: parallel (pytest-xdist), bei reinen Oberflächen- und Doku-Änderungen übersprungen | K1 | S | ✅ (21.12.2026, PR #14) |
| K9 | Server-Test weiter beschleunigen: Eröffnungsbuch und Inhalte nur einmal laden, langsamste Testdateien prüfen | K8 | S | ✅ (21.12.2026; seriell 159 s → 53 s, Server-Test auf GitHub 2:46 min) |
| **L** | **Runde 6: Daten-Warehouse und Insights (21.12.2026)** | | | |
| L1 | ⚠ Warehouse (DuckDB): Schema, lokaler Nutzer, Import der chess.com-Partien und Züge | – | L | ✅ |
| L2 | Lichess-Import und PGN-Upload ins Warehouse | L1 | M | ✅ |
| L3 | Opening-Auswertungen: Winrate nach Opening, Farbe, Zeitkontrollen (frei kombinierbar), Elo-Abstand, Zeitraum | L1 | M | ✅ |
| L3b | Opening-Filter in den Auswertungen, Partienliste je Opening (ohne Gegnernamen), chess.com-Sync ins Warehouse per API | L3 | S | ✅ |
| L4 | ⚠ Analyse-Worker: Hintergrund, zwei Durchgänge, Bewertungs-Cache, Browser hilft mit | L1 | L | ✅ |
| L5 | ⚠ Zugklassen: volle Skala mit dokumentierten Regeln | L4 | M | ✅ |
| L6 | ⚠ Taktik-Motive: verpasst und übersehen, inkl. Greek Gift und falscher Abtauschreihenfolge | L4, L5 | L | ✅ |
| L7 | Endspiele: Typen, Score, Verwertung und Halten | L4 | M | ✅ |
| L8 | Bauernstruktur, Entwicklung und Zeitnot | L4 | M | ✅ |
| L9 | Insights-Seite mit Filtern und Drill-down bis zur Stellung | L3 | L | ✅ |
| L10 | Taktik-Puzzles: Themen mit erklärten Musterstellungen, dann dasselbe Thema in den eigenen Partien | L6, L9 | L | ⬜ |
| L11 | KI-Coach: Auswertungen als Kontext für den KI-Chat | L3, L6 | M | ⬜ |
| **M** | **Runde 6: Nutzer und Login – Login gestrichen und mit M7 aus dem Code entfernt (Tom, 21.12.2026)** | | | |
| M1 | ⚠ Nutzermodell in SQLite (SQLAlchemy, Alembic), Modus lokal/Server, verknüpfte Konten | L1 | M | ✅ (Server-Modus durch M7 entfernt; lokaler Nutzer und Einstellungen bleiben) |
| M2 | Login mit E-Mail und Passwort, Sitzung per Cookie | M1 | M | entfernt (M7) |
| M7 | Login-Code aus `main` entfernen: Anmeldung, Sitzungen, Server-Modus, Login-Seite, e2e im Server-Modus; lokaler Nutzer und Einstellungen bleiben (Migration 0003) | M1 | M | ✅ (21.12.2026) |
| **N** | **Runde 7: Design vereinheitlichen (21.12.2026)** | | | |
| N1 | Komponenten vereinheitlichen: Buttons, Karten, Eingabefelder, Abstände, Farben aus einer Quelle | J5 | M | ✅ |
| N2 | Seitenwechsel und Seitenanimationen einheitlich und ruhig | N1 | M | ✅ |
| N3 | Restliche Tokens: `--flame-core`, `--font-mono`, aktiver Zustand für Filter-Pillen, Breakpoints auf 600/760/1024/1100 | N1 | S | ✅ |
| **O** | **Runde 7: Funde aus den Audits A–J (21.12.2026)** | | | |
| O1 | Wertung gegen Maia: Engine-Ausfall, Matt, Analyse-Link, Opening-Name, Datum, kein Zufallszug | D4–D6 | M | ✅ |
| O2 | Robustheit: Import härten, Router, Maia-Neuversuch, Wiederholen zählt einmal pro Tag, Zähler am Reiter, toter Code | – | M | ✅ |
| O3 | Kleine Sicherheitslücken: String-Grenzen, Body-Limit vor dem Parsen, `/docs` aus, `.env*` ignorieren, Chat-Gleichzeitigkeit, Spoiler im Wiederholen-Chat | G5 | S | ✅ |
| O4 | Meine Partien: Analyse-Link, lokale Tage im Filter, kein Sync bei jedem Filterwechsel, Duplikate | H7, I9 | S | ✅ |
| O5 | Doku-Abgleich: ⬜→✅ in den Anforderungen, G1/G2/H3 gegen J2/E5, Kacheln ohne „zuletzt …“ seit J4 | – | S | ✅ |
| O6 | E2E-Test mit eigenen Datenordnern statt `data/` (überschreibt sonst `data/progress.json`) | K4 | S | ✅ |
| O7 | Fortschritts-Spiegel: Backend-Stand nicht durch fast leeren Browser-Stand ersetzen, `v==2` prüfen, `.bak` vor dem Überschreiben | I10 | S | ✅ |
| O8 | Falscher-Zug-Erklärung: Engine-Auftrag nicht verdrängen, höchstens 400 ms gesamt | I4 | S | ✅ |
| O9 | Kleinkram aus Audit I–J: Mindestanteil 10 % je Zweig, Tabs für Lernen/Analyse, Aktivitätsraster per Tastatur, Antwortlinien 4–6 Halbzüge, Speicher-Memo begrenzen | I6, I11, I14 | S | ✅ |
| T1 | Testabdeckung: `stats.py` und `cli.py` (je 99 %), Ratsche 79 → 87 % | K1 | S | ✅ |
| **P** | **Runde 7: Betrieb, Sicherheit und Recht für die Webanwendung (aus dem Architektur-Review, 21.12.2026)** | | | |
| P1 | Server-Härtung: Security-Header und CSP, Body-Limit, Startprüfungen des Server-Modus, Fehler ohne Interna | M1 | M | ✅ (Server-Modus-Teile durch M7 entfernt) |
| P2 | Rate-Limits und Kontingente in der Datenbank (Chat, Sync, Upload, Analyse) | – | M | ⬜ (ohne Konten nur noch für einen öffentlichen Betrieb nötig) |
| P3 | ⚠ Job-System: Tabelle `jobs` mit Lease, eigener Worker-Prozess als einziger DuckDB-Schreiber, fair zwischen Nutzern | L1 | M | ✅ |
| P4 | Logging, `/healthz`/`/readyz`, Fehlertracking ohne personenbezogene Daten | – | M | ✅ |
| P5 | Backups und geübte Wiederherstellung (SQLite, DuckDB) | L1, M1 | S | ✅ |
| P6 | Impressum und Datenschutzerklärung, Verzeichnis der Verarbeitung, Abwägung beim freien Verknüpfen | – | S | ⏸ auf Hold, **zuständig: Sejat** (braucht Name, ladungsfähige Anschrift, E-Mail; erst wenn K7 öffentlich wird) |
| P7 | Lizenz-Seite in der App, Quellcode-Link des ausgelieferten Commits, Lizenzprüfung aus der SBOM | K0, K5 | S | ✅ |
| P8 | Postgres-Umzug mit Zählprüfung | M1, K7 | M | ⬜ |
| P9 | Ein Client für chess.com und Lichess: Sperre, Token-Bucket, Backoff, Circuit-Breaker | – | S | ✅ |
| P10 | Aufbewahrung und Löschkonzept (Fristen, nächtliche GC, DuckDB-CHECKPOINT) | P5 | S | ⬜ |
| P11 | Meine Partien liest aus dem Warehouse (ein Datenweg) | L1, L2 | L | ⬜ (Befund 22.12.2026: zwei Wege, nur Insights-Reiter „Repertoire“ liest noch direkt aus dem chess.com-Cache; aufgeteilt in P11a–c) |
| P11a | Warehouse-Endpunkt für Partien im bisherigen `RawGame`-Format (Züge aus `fact_move`, `rep_exit_*` → `left_repertoire_at`), mit ETag; Tests vergleichen mit `chesscom_cache.games` | L1 | M | ✅ (22.12.2026) |
| P11b | Repertoire-Reiter (`chesscom-api.ts`, `partien-store.svelte.ts`) auf den Warehouse-Endpunkt und Job-Polling umstellen, ein Sync-Ablauf statt zwei, Oberfläche unverändert (offen für Tom: Fortschritt „Monat x von y“ aus `months_done`/`months_total`) | P11a | M | ⬜ |
| P11c | Alte Endpunkte `/api/chesscom/{user}/status,sync,games,summary` entfernen; `/analysis` bleibt im Dateispeicher; Tests anpassen | P11b | S | ⬜ |
| P12 | ⚠ Spike: Engine-Durchsatz und Kosten (WASM über Node gegen natives Stockfish) | – | S | ✅ (Bericht `docs/spikes/p12-engine.md`) |
| P13 | Admin-CLI und Widerspruch Dritter (Sperrliste von Plattform-Namen) | M1 | S | ⬜ |
| **Q** | **Ideen zu den Insights (Vorschläge, noch nicht entschieden)** | | | |
| Q1 | Eigener Eröffnungsbaum aus den eigenen Partien mit Score je Zug | L3 | M | ⬜ |
| Q2 | Repertoire-Lücken aus dem Warehouse direkt als Übungslinie | L3, I6 | S | ⬜ |
| N4 | Konsolenfehler beim Seitenwechsel beheben: „Unexpected duplicate view-transition-name: page“ und „Transition was aborted … Snapshot capture failed“ (z. B. Start → #/o/london), gefunden beim Prüflauf am 22.12.2026 | N2 | S | ✅ (22.12.2026) |
| N5 | CI auf main rot (seit PR #22): Unterverwandlung 7...fxg1=S+ (Albin, Lasker-Falle) war im Training nicht spielbar, weil immer in eine Dame verwandelt wurde; der Trainer nimmt jetzt die Figur aus dem Repertoire | – | S | ✅ (22.12.2026) |
| N6 | Figurenauswahl bei der Umwandlung im freien Spiel (Gegen Maia, Puzzles, Analyse): heute immer Dame | N5 | S | ✅ (22.12.2026) |
| Q3 | Kennzahlen über die Zeit (Monatsverlauf) | L3–L8 | S | ⬜ |
| Q4 | Größte eigene Fehler je Partie als Karten (nicht mehr in der Wiederholung, die entfällt; Ort offen, z. B. Schwachstellen) | L5 | M | ⬜ |
| Q5 | Lichess-Puzzle-Datenbank (CC0) als Quelle für L10 | L10 | S | ⬜ |
| Q6 | Tilt- und Sitzungsanalyse (Winrate nach Niederlagen in Folge) | L3 | S | ⬜ |
| Q7 | Tablebase-Prüfung in Endspielen (≤ 7 Steine) | L7 | S | ⬜ |
| Q8 | Zeitmanagement-Profil (Bedenkzeit gegen Kritikalität) | L4, L8 | S | ⬜ |
| **U** | **Runde 8: Opening-Puzzles (21.12.2026)** | | | |
| U1 | Opening-Puzzles: Openings wählen, mitten im Opening 2–3 Buchzüge finden | C1 | L | ✅ |
| **V** | **Runde 9: Verschlankung, Tab für Tab (21.12.2026, Arbeitsliste [VERSCHLANKUNG.md](VERSCHLANKUNG.md))** | | | |
| V1 | Tab „Openings“: KPI-Leiste (Heute fällig, Weiter mit, Opening-Elo, Neu lernen) aus dem Repo entfernen, Suche und Kacheln rücken nach oben | – | S | ✅ (21.12.2026); offen: V1.3 |
| V2–V6 | Tabs Wiederholen, Perfektionieren, Puzzles, Gegen Maia, Insights; danach Tab-Folge | V1 | – | ⬜ noch nicht besprochen |
| **W** | **Runde 9b: Neue Struktur Openings · Train · Tools · Insights (Tom, 21.12.2026; Details je Task in `docs/tasks/W*.md` auf dem Branch)** | | | |
| W1 | Navigation: vier Tabs, Unterleiste Train (Perfektionieren, Puzzles) und Tools (Gegen Maia, Analyse) | – | S | ✅ (PR #20, 22.12.2026) |
| W2 | Wiederholen entfernen (Route, Modus, Hilfe), alte Daten laden weiter | – | S | ✅ (PR #20, 22.12.2026) |
| W3 | Meisterung und Gold: Kacheln ohne „x fällig“ und ohne „Alle gemischt üben“, Perfektionieren nur Ungemeistertes, goldene Varianten und Kacheln, Auswahl mit Fortschritt | – | M | ✅ (PR #21, 22.12.2026, mit W3b Gold als Liquid Glass) |
| W4 | Zusammenführen W1–W3: tote Fälligkeits-Logik in `progress-core.ts` entfernen, Anforderungen 3, 4.7, 4.8 nachziehen | W1–W3 | S | ✅ (22.12.2026) |
| **X** | **Runde 10: Repertoire-Baum (Wunsch des Nutzers, 22.12.2026, nach Design-Lab 3)** | | | |
| X1 | Repertoire-Baum als Start- und Opening-Seite: Züge auf dem Brett anklicken und per Klick auf das markierte Feld zurücknehmen, Baum bis zum Opening, dort Variationen links mit Name vorn, Suche über alle Variationen, bisherige Kacheln unter `#/liste` | W1 | L | ✅ (22.12.2026) |
| X2 | Vier Designs statt Hell/Dunkel: Hell, Dunkel, Modern, Neon (Design-Menü, Schriften lokal, Neon-Figuren) | X1 | M | ✅ (22.12.2026) |
| X3 | Notation in den Inhalten vereinheitlichen: „O-O“ in Plänen, Titeln und Kommentaren als „0-0“, „Ba6“ und „Bb7“ in Titeln der Damenindischen als „La6“ und „Lb7“ (Titel zeigt die App schon richtig an) | – | S | ⬜ |
| X4 | Repertoire-Baum ohne Zoom: Das Brett steht beim Ziehen still, der Baum wechselt sofort, nur die Figuren ziehen; auch zwischen Baum und Training kein Brett-Zoom | X1 | S | ✅ (22.12.2026) |
| X5 | Karten im Repertoire-Baum einheitlich: vorn nur die Züge, darunter die Zahl der Openings, der Name erst beim letzten Opening auf dem Ast; grüner Fortschrittsbalken weg, die Zahl der gelösten Variationen bleibt (3.1) | X1 | S | 🟡 auf `2026-12-24/improvements` |
| X6 | Gold im Repertoire-Baum: Karte golden, wenn alle Openings dahinter gemeistert sind; gemeisterte Variationen am Opening golden; gleiches Gold wie in der Liste (3.1) | X5, W3 | S | 🟡 auf `2026-12-24/liste-und-gold` |
| X7 | Listenansicht mit der früheren Opening-Seite (`#/liste/<id>`): lange Kacheln, Übersicht als eigener Eintrag; die App merkt sich Baum oder Liste (3.2b) | X1 | M | 🟡 auf `2026-12-24/liste-und-gold` |

**Runde 6, Reihenfolge und was parallel geht** (Stand 21.12.2026):
- **Welle 1, parallel:** K1, K2, K3 (je eine eigene Workflow-Datei), L1.
- **Welle 2:** K4, K5 (nach K1); L2, L3, L4 (nach L1).
- **Welle 3:** L5, L7, L8 (nach L4); L9 (nach L3); M1 (nach L1, Login erst, wenn die Daten stehen).
- **Welle 4:** L6; M2; K6.
- **Welle 5:** L10, L11.
- **Runde 7:** O1, O2, O4 und K0 laufen parallel; O3 nach L1 (beide ändern `app.py`). P12 vor L4, P3 vor L4 im Server-Modus. N1 nach O1/O2 (gleiche Seiten) und, N2 nach N1; beide vor L9, damit die Insights-Seite gleich die einheitlichen Komponenten nutzt.

**Runde 3, empfohlene Reihenfolge und was parallel geht** (Stand 19.12.2026):
- **Welle 1, parallel:** H1 (nur `Board.svelte`), H2 (neue Komponente plus eine Zeile in `TrainPage.svelte`), H3 (nur `OpeningPage.svelte`), H5 (nur Backend), D4 (Maia-Seite; sein Umbau `TrainLayout.svelte` berührt `TrainPage.svelte`, deshalb H2 vorher mergen oder beim Zusammenführen aufpassen).
- **Welle 2:** H4 (nach H3, beide ändern `OpeningPage.svelte`), H6 (nach H5), D5 (nach D4, Opus).
- **Welle 3:** H7 (nach H5 und H6), D6 (nach D5).
- G5 (Sicherheit) passt in jede Welle; H5 bringt einen neuen Endpunkt mit, also G5 möglichst vorher oder gleich mit.

**Empfohlene Reihenfolge (Runden 1 und 2):** A1 → A2 → B1–B4 → E1 → E2 → E3 → C1 → C2 → C3 → D1 → D3 → D2 → D4 → D5 → E4 → E5 → C4 → E6 → D6 → C5 → C6.
Das Design-Audit kommt früh, damit die neuen Seiten (Auswahl, Perfektionieren, Maia) gleich im neuen Design entstehen und nicht doppelt gebaut werden.

---

## A: Grundlagen

### A1 Design-Skills installieren
Macht jede Person selbst in Claude Code, etwa 5 Minuten.
- **UI UX Pro Max** ([Repo](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)):
  ```
  /plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill
  /plugin install ui-ux-pro-max@ui-ux-pro-max-skill
  ```
  Alternative: `npx ui-ux-pro-max-cli init --ai claude`. Der Skill bringt ein Python-Skript mit (`scripts/search.py`); es vor der Installation einmal ansehen.
- **taste-skill** (`design-taste-frontend`, `taste-copywriting`) und **`frontend-design`** liegen bei segudy schon in `~/.claude/skills`. Tom installiert sie bei Bedarf genauso.
- **Fertig, wenn** Claude Code nach einem Neustart die Skills in der Liste zeigt. CLAUDE.md nennt sie bereits.

### A2 Fortschritt v2: Datenmodell mit Migration
**Ziel:** Grundlage für „zuletzt geübt“, Perfektionieren, Wiederholung, Schwachstellen und Rating. Heute speichert [progress.svelte.ts](../frontend/src/lib/progress.svelte.ts) nur `stars`, `bothSides`, `showEngine` und `sound`.

**Umsetzung:**
- Neuer Schlüssel `opening-trainer-v2` im `localStorage`. Beim ersten Laden aus v1 übernehmen: Sterne werden zu `stars` im Datensatz, Einstellungen wandern mit. v1 bleibt unangetastet als Sicherung.
- Datenmodell (Schlüssel einer Variation: `"<opening>/<variation>"`):
  ```ts
  interface VariationRecord {
    stars: number;              // beste Wertung 0..3
    plays: number;              // wie oft zu Ende gespielt
    lastPlayed?: string;        // ISO-Zeitpunkt des letzten Durchgangs
    perfect?: string;           // Tag (YYYY-MM-DD), an dem sie zuletzt perfektioniert wurde
    step: number;               // Stufe der Wiederholung (C3), 0 = neu
    due?: string;               // nächster fälliger Tag (YYYY-MM-DD)
    weak: Record<number, { n: number; last: string }>; // Halbzug -> wie oft falsch (C4)
  }
  interface RatingState { rating: number; games: number; history: { date: string; rating: number }[] }
  interface Store {
    v: 2;
    variations: Record<string, VariationRecord>;
    settings: { bothSides: boolean; showEngine: boolean; sound: boolean; mixedSelection: string[]; maiaElo: number; maiaMode: 'free' | 'repertoire'; extraPlies: number };
    rating: { overall: RatingState; perOpening: Record<string, RatingState> };
    games: GameRecord[];        // Partien gegen Maia, die letzten 200 (D5)
  }
  ```
- Die reine Logik kommt in `frontend/src/lib/progress-core.ts` (ohne Runes): `migrate(v1)`, `recordRun(store, key, run, now)`, `today(now)`, `daysBetween(a, b)` nach **Kalendertagen in lokaler Zeit**, nicht nach 24-Stunden-Blöcken. `progress.svelte.ts` hält nur den `$state` und ruft diese Funktionen auf.
- `recordRun` bekommt `{ stars, errors, hints, mode: 'train' | 'mixed' | 'perfect' | 'review' | 'weak', failed?: boolean, wrongPlies: number[] }`. Aufrufer ist heute das `$effect` „Sterne speichern“ in [TrainPage.svelte](../frontend/src/pages/TrainPage.svelte); es ersetzt `recordStars`.
- Alle Stellen, die `progress.stars` lesen (Home, OpeningPage, `starsOf`), auf das neue Modell umstellen.

**Fertig, wenn:**
- Vorhandene Sterne nach dem Update weiter angezeigt werden.
- vitest-Tests für `migrate`, `daysBetween` (über Mitternacht, Sommerzeit) und `recordRun` grün sind.
- Die Vorschau unverändert aussieht.

---

## B: Schnelle Verbesserungen

### B1 Rechte Spalte der Trainingsseite breiter
**Wunsch des Nutzers:** Das Brett ist gut, die rechte Karte soll etwas breiter sein.
- In [TrainPage.svelte](../frontend/src/pages/TrainPage.svelte) teilen sich beide Spalten `--side: clamp(13rem, 20vw, 21rem)`. Eine eigene Variable für rechts einführen, z. B. `--side-r: clamp(17rem, 24vw, 26rem)`, und `--bs` entsprechend rechnen: `calc(100vw - var(--side) - var(--side-r) - 2 * var(--gap) - 6rem)`. Den Umbruch bei 1100 px genauso anpassen.
- **Fertig, wenn:**
  - Das Brett bei 1920×1080 und 2560×1440 nicht kleiner ist als vorher (dort begrenzt die Höhe).
  - Die rechte Karte bei 1440×900 mindestens 20rem breit ist.
  - Es bei 1100 px und 760 px keinen waagrechten Scrollbalken gibt.
  - Das mit Screenshots geprüft ist.

### B2 „Zuletzt geübt“ mit Tagen anzeigen
**Wunsch des Nutzers:** ein Zähler, wann man ein Opening zuletzt geübt hat und wie viele Tage das her ist. Braucht A2.
- **Gezählt** wird jeder abgeschlossene Durchgang (geschafft oder beim Perfektionieren gescheitert) in jedem Modus, auch eine Variation, in der man im gemischten Modus gelandet ist. Für ein Opening gilt der jüngste Wert seiner Variationen.
- **Text** über `relDay(iso, now)` in `progress-core.ts`: „heute“, „gestern“, „vor 3 Tagen“ (2–13), „vor 2 Wochen“ (14–59), „vor 3 Monaten“, „noch nie geübt“.
- **Wo:**
  - Startseite in jeder Kachel: „zuletzt vor 3 Tagen“.
  - Opening-Seite in jeder Variationszeile, rechts.
  - Trainingsseite links in der Zeile „du spielst Weiß“.
- Ist ein schon geübtes Opening länger als 14 Tage her, erscheint der Text in `--warn` mit dem Zusatz „auffrischen“. Nie geübte Openings bleiben neutral.
- **Fertig, wenn** Tests für `relDay` grün sind und die Vorschau den Text an den drei Stellen zeigt.

### B3 Variationsvorschau ab der Abweichung
**Problem:** Auf der Opening-Seite zeigen beim Danish Gambit alle Zeilen „1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Lc4 cxb2 …“. Man sieht nicht, worin sich die Variationen unterscheiden.
- In [OpeningPage.svelte](../frontend/src/pages/OpeningPage.svelte) für jede Gruppe den gemeinsamen Anfang aller ihrer Variationen bestimmen. Die Vorschau beginnt dann am ersten unterschiedlichen Halbzug mit korrekter Zugnummer, z. B. „… 5…d5 6.Lxd5 Sf6“. Die ganze Zugfolge steht im `title`-Tooltip.
- Hat eine Gruppe nur eine Variation, beginnt die Vorschau ab der Abweichung vom Opening (gemeinsamer Anfang aller Variationen des Openings).
- **Fertig, wenn** jede Zeile in „Angenommen“ (Danish) und in den Pirc-Gruppen einen anderen Anfang zeigt.

### B4 Hilfe-Fenster statt Fußnote, kleinere leere Zugliste
- Die Fußnote „Rechtsklick zeichnet Pfeile · Shift grün …“ in der rechten Karte entfällt.
- Neu ist ein „?“-Symbolbutton in der Navigationsleiste der Karte; auch die Taste `?` öffnet ihn. Er öffnet ein kleines Fenster mit allen Kürzeln:
  - ← → ↑ ↓ zum Durchgehen,
  - Rechtsklick und Rechtsklick mit Shift, Strg oder Alt zum Zeichnen,
  - Strg K für die Suche,
  - Escape zum Schließen.
- Leere Zugliste: statt einer großen leeren Fläche mit „Noch keine Züge“ eine Zeile „1. …“ mit dem Hinweis „Weiß beginnt“ bzw. „Schwarz am Zug“. Die Karte behält ihre Höhe, der Leerraum wirkt aber nicht wie ein Fehler.
- **Fertig, wenn** das Fenster per Tastatur bedienbar ist (Fokus wandert hinein, Escape schließt, Fokus kehrt zurück).

---

## C: Lernmodi

### C1 Gemischt üben mit Auswahl der Openings
**Wunsch des Nutzers:** Bei „Alle Openings gemischt üben“ einstellen, welche Openings dabei sind. Braucht A2.

**Backend** ([app.py](../backend/opening_trainer/app.py)):
- `/api/mixed` nimmt zusätzlich `openings=pirc,danish-gambit` (Komma-Liste) und `variations=pirc/g1,danish-gambit/schlechter`. Unbekannte IDs geben 404 mit dem Namen. Der bisherige Parameter `opening` bleibt.
- Neue Tests in `tests/test_api.py` mit `fastapi.testclient`.

**Frontend:**
- `#/mixed` startet nicht mehr sofort, sondern zeigt eine **Auswahl** (neue Komponente `OpeningPicker.svelte`, wiederverwendet in C2, C3 und D4):
  - Liste nach Weiß und Schwarz, Unter-Openings eingerückt unter ihrem Eltern-Opening.
  - Jede Zeile: Checkbox, Name, Anzahl Variationen, „zuletzt …“ (B2).
  - Schnellwahl: Alle, Keine, Nur Weiß, Nur Schwarz.
  - Unten: „5 Openings · 48 Variationen“ und der Button „Gemischt üben →“, deaktiviert bei 0.
- Die Auswahl wird in `settings.mixedSelection` gemerkt und steht in der URL: `#/mixed/s/pirc,danish-gambit`. Neu laden behält sie.
- `#/mixed/<id>` (Button auf der Opening-Seite) startet weiterhin direkt mit diesem Opening.
- Im Training steht links „Gemischt: Pirc, Danish Gambit und 3 weitere“ mit dem Link „Auswahl ändern“.

**Fertig, wenn:**
- Nur Linien aus der Auswahl kommen (Test: Auswahl nur Weiß → die Seite ist immer Weiß).
- Die Auswahl nach dem Neuladen noch da ist.

### C2 Perfektionieren-Modus
**Wunsch des Nutzers:** Eine zufällige Variante kommt, man spielt sie fehlerfrei, dann gilt sie als perfekt. Braucht A2 und C1 (Auswahl).

**Regeln:**
- **Welche Variante kommt:** zufällig eine Variante aus der Auswahl (ein Opening oder mehrere), die in dieser Sitzung noch nicht perfekt gespielt wurde, nie zweimal dieselbe hintereinander. Der Titel bleibt bis zum Ende verborgen („Variante 3 von 11“), denn man soll sie am Gegnerzug erkennen.
- **Ohne Hilfen:**
  - kein Tipp, kein „Zug zeigen“,
  - keine Kommentare, keine Pfeile, keine Bewertungsleiste.
  - Die Sprechblase zeigt nur ✓ oder ✗.
  - Vorgespielte Züge (`start`) laufen wie gewohnt automatisch.
- **Der erste falsche Zug beendet den Versuch:**
  - Das Brett zeigt den richtigen Zug als Pfeil.
  - Die Sprechblase zeigt dessen Erklärung (erster Satz).
  - Dazu die Buttons „Nächste Variante“ (Hauptbutton) und „Diese nochmal“.
- **Fehlerfrei bis zum Ende:**
  - „Perfekt!“ mit dem animierten Abschluss-Symbol (ANFORDERUNGEN 10.5).
  - `perfect` wird auf heute gesetzt.
  - Weiter mit der nächsten Variante.
- **Fortschritt** oben in der rechten Karte: „Perfekt 7 / 11“ und eine Reihe kleiner Punkte, ein Punkt pro Variante (gefüllt = in dieser Sitzung perfekt, Ring = schon früher perfekt).
- **Sind alle perfekt:** Abschlussbild mit Zeit und Anzahl Versuche. Dazu „Alle nochmal“, das nur die Sitzung zurücksetzt; der gespeicherte Status bleibt.

**Umsetzung:**
- [trainer.svelte.ts](../frontend/src/lib/trainer.svelte.ts) bekommt die Optionen `assist: false` (Tipps gesperrt) und `strict: true` (nach dem ersten Fehler `phase = 'failed'`, `expectedMove` öffentlich). Dazu Tests im Stil von `trainer.test.ts`.
- Route `#/perfect/<ids>`. Einstieg über einen Button auf der Opening-Seite („Perfektionieren“) und einen zweiten Start-Button in der Auswahl aus C1.
- **Anzeige außerhalb:**
  - Variationszeilen bekommen ein Perfekt-Symbol (Häkchen im Kreis, **keine** Pille).
  - Opening-Kacheln zeigen „7 / 11 perfekt“.

**Fertig, wenn** ein Fehler den Versuch sofort beendet, der Status gespeichert wird und die Tests grün sind.

### C3 Heute fällig: verteilte Wiederholung
**Warum:** Verteiltes Wiederholen (Spacing) und Abrufen statt Lesen sind die zwei wirksamsten Lerntechniken (ANFORDERUNGEN 4.9). Braucht A2, C1 (Backend-Parameter `variations`).
- **Plan** in `progress-core.ts`: Stufen `[1, 3, 7, 14, 30, 60, 120]` Tage.
  - Eine Variation kommt beim ersten Abschluss auf Stufe 1.
  - Fehlerfrei und ohne Tipp: eine Stufe hoch.
  - 1–2 Fehler oder Tipps: Stufe bleibt.
  - Mehr Fehler oder beim Perfektionieren gescheitert: zurück auf Stufe 1.
  - `due = heute + Stufe`.
- **Wiederholen** (`#/review`): Die fälligen Variationen kommen **einzeln nacheinander in zufälliger Reihenfolge** (Warteschlange), nicht als zufälliger Weg durch den Baum. So wird jede fällige Linie genau einmal abgefragt. Der Titel bleibt bis zum Ende verborgen („Wiederholung 3 / 6“).
- Die Startseite zeigt „6 Linien fällig“ mit Button „Wiederholen →“ (in E4 schön gemacht; hier reicht eine Zeile über den Kacheln). Die Opening-Seite markiert fällige Variationen.
- **Fertig, wenn** vitest-Tests für die Stufenlogik grün sind und eine fällige Variation nach dem fehlerfreien Wiederholen erst wieder in 3 Tagen kommt.

### C4 Schwachstellen üben
**Warum:** Gezielt die Züge wiederholen, die noch nicht sitzen. Braucht A2.
- **Gezählt** wird jeder falsche Zug in `weak[halbzug]` (Zähler +1, Datum). Ein späterer richtiger Zug an derselben Stelle zieht 1 ab. Ab 0 wird der Eintrag gelöscht.
- **Abschlussbild:** „Noch unsicher: 6.Lc4, 9.Dd5“. Ein Klick startet die Variation direkt vor diesem Zug. Der Trainer kann das schon über `start` (vorgespielte Halbzüge).
- **Opening-Seite:** Button „Schwachstellen üben (5)“, wenn es welche gibt. Eine Sitzung geht der Reihe nach alle schwachen Stellen durch (häufigste zuerst). Gespielt wird jeweils ab dem Zug davor bis zum Ende der Variation.
- **Fertig, wenn** ein absichtlich falsch gespielter Zug danach als Schwachstelle angeboten wird und nach zwei richtigen Durchgängen verschwindet.

### C5 Erst ansehen, dann spielen
**Warum:** Ein durchgespieltes Beispiel vor dem ersten eigenen Versuch („worked example“) senkt die Fehlerquote am Anfang.
- Für noch nie gespielte Variationen gibt es auf der Opening-Seite und beim Start zwei Wege: „Ansehen“ und „Spielen“.
- **Ansehen:**
  - Das Brett zeigt Zug für Zug die Linie mit der Erklärung in der Sprechblase und den Pfeilen aus dem Kommentar. Weiter geht es mit → bzw. dem Vor-Button; die Rückblick-Logik aus der Trainingsseite wiederverwenden.
  - Kein Zählen von Fehlern, kein Eintrag als „geübt“.
  - Am Ende: „Jetzt selbst spielen →“.
- **Fertig, wenn** Ansehen ohne Backend-Änderung funktioniert und keine Sterne oder Daten schreibt.

### C6 Plan-Quiz (optional)
**Idee:** Am Ende der Linie zeichnet man zuerst selbst den Plan als Pfeil (Rechtsklick, wie schon möglich). Danach zeigt die App den richtigen Plan.
- Braucht ein neues Inhaltsfeld pro Variation, z. B. `quiz = "Wohin gehört dein dunkelfeldriger Läufer?"` mit der Lösung als `[%cal …]`. Der Plantext selbst verrät die Lösung.
- Richtig ist ein gezeichneter Pfeil, der mit einem Lösungspfeil übereinstimmt (gleiches Start- und Zielfeld).
- Erst umsetzen, wenn es Inhalte dafür gibt. `validate` muss das Feld prüfen (Pfeil passt zur Endstellung, wie bei den Plänen).

---

## D: Gegen Maia spielen, Opening-Elo

Die Idee (ANFORDERUNGEN 7):
- Man spielt sein Repertoire gegen **Maia**, ein Netz, das wie ein Mensch einer bestimmten Elo spielt. Die Elo stellt man mit einem Regler ein.
- Die Partie läuft, bis man **aus der Theorie** ist.
- Dann gibt es **Elo-Punkte**: dafür, wie gut man am Ende steht, und dafür, wie viele Buchzüge man gespielt hat.

### D1 ⚠ Spike: Maia-2 lokal ausprobieren und messen
**Ziel:** Vor dem Einbau klären, ob Maia-2 lokal praktikabel ist. Kein Code im Repo, nur Messwerte und eine Entscheidung.
- In einer separaten Umgebung im Scratchpad: `uv venv`, dann `uv pip install maia2`. Maia-2 unterstützt laut PyPI Python 3.10–3.12; unser Projekt verlangt ≥ 3.11, also 3.11 oder 3.12 verwenden.
- Laut README von [CSSLab/maia2](https://github.com/CSSLab/maia2) (Aufrufe dort prüfen):
  ```python
  from maia2 import model, inference
  m = model.from_pretrained(type="rapid", device="cpu")
  prepared = inference.prepare()
  move_probs, win_prob = inference.inference_each(m, prepared, fen, elo_self, elo_oppo)
  ```
- **Messen und in ANFORDERUNGEN 7 eintragen:**
  - Installationsgröße (PyTorch!) und Größe und Ort des Modell-Downloads.
  - Kaltstart und Zeit pro Zug auf CPU.
  - Welcher Elo-Bereich sinnvoll ist (was passiert bei 800 und 2500?).
  - Ob die Wahrscheinlichkeiten plausibel sind (1500 spielt nach 1.e4 meist e5/c5/e6).
  - `rapid` oder `blitz`.
- **Lizenz** im Repo von CSSLab prüfen. Ein Mirror auf Hugging Face nennt MIT, das muss an der Quelle bestätigt werden. Die App steht wegen Stockfish und chessground ohnehin unter GPLv3.
- **Entscheidung festhalten.** Fallback, falls zu schwer:
  - Maia-1 (Netze `maia-1100` … `maia-1900`, GPLv3) über einen `lc0`-Prozess im Backend, oder
  - Züge nach Häufigkeit aus der Lichess-Datenbank je Ratingstufe (online, mit `LICHESS_TOKEN`, siehe `stats.py`).

### D2 ⚠ Maia im Backend (optional installierbar)
Braucht D1 (✅, Ergebnisse in ANFORDERUNGEN 7.1).
- **Wichtig aus D1:** Maia-2 ist ohne die ersten 10 Halbzüge jeder Partie trainiert und spielt dort Unsinn (nach 1.e4 e5 z. B. Ke2 mit 15 %). Deshalb zieht der Gegner **vor Halbzug 10 nie frei mit Maia**, sondern aus dem Repertoire (gleich verteilt oder nach Lichess-Häufigkeit), ab Halbzug 10 mit Maia.
- Aufrufe laut D1: `model.from_pretrained(type="rapid", device="cpu", save_root=<fester Ordner, z. B. ~/.cache/opening-trainer/maia2>)`, `inference.prepare()`, `inference.inference_each(m, prepared, fen, elo_maia, elo_lernender)` → (`{uci: p}` nur legale Züge, absteigend; Gewinnchance für Weiß 0..1). Elo auf 1100–2000 klemmen; bei Matt/Patt nicht aufrufen (ValueError). In Tests `inference_each` und `from_pretrained` per monkeypatch ersetzen.
- `maia = ["maia2>=0.11,<0.12"]`; maia2 verlangt Python < 3.13 und torch 2.8, also `uv run --python 3.12 --extra maia trainer`.
- **Installation:** In [pyproject.toml](../pyproject.toml) `[project.optional-dependencies] maia = ["maia2>=0.11"]`. Wer nicht gegen Maia spielen will, installiert kein PyTorch. Start mit Maia: `uv run --extra maia trainer`.
- **Modul** `backend/opening_trainer/maia.py`:
  - `available() -> (bool, grund)`, ohne Import-Fehler, wenn das Paket fehlt.
  - Das Modell wird beim ersten Zug geladen (Singleton mit Lock).
  - `predict(fen, elo_opp, elo_self) -> {probs: [(uci, p)], win_prob}`; illegale Züge mit python-chess herausfiltern.
  - `choose(probs, temperature, rng, restrict=None)`: zieht einen Zug aus den 8 wahrscheinlichsten. `temperature=1` heißt menschlich gestreut, `0` heißt immer der wahrscheinlichste Zug. Mit `restrict` (Liste von UCI-Zügen) werden nur diese Züge erlaubt und nach Maia neu gewichtet; ohne Überschneidung wird gleich verteilt.
- **Endpunkte:**
  - `GET /api/maia/status` → `{available, reason, elo_min, elo_max}`
  - `POST /api/maia/move` mit `{fen, elo, elo_self, temperature, restrict?}` → `{uci, san, probs: [{uci, san, p}] (Top 5), win_prob}`. Ohne Maia: 503 mit Text, wie man es installiert.
- **Tests** mit einem Fake-Predictor (monkeypatch), damit `uv run pytest` ohne PyTorch läuft.
- **README:** Abschnitt „Gegen Maia spielen (optional)“.

### D3 Buch: erkennen, wann die Theorie endet
**Ziel:** Für jede Stellung wissen, ob sie noch „Theorie“ ist, und für jeden Zug, ob er ein Repertoire- oder ein Buchzug war.

**Quellen** (Stellungen als EPD, also die ersten vier FEN-Felder, damit Zugumstellungen erkannt werden):
1. **Repertoire:** alle Stellungen aller Variationen aller Openings (beide Seiten).
2. **Lichess `chess-openings`** ([Repo](https://github.com/lichess-org/chess-openings), Dateien `a.tsv`–`e.tsv` mit ECO, Name und Zugfolge, rund 3.500 benannte Linien). Lizenz (CC0) im Repo prüfen. Die Dateien liegen im Repo unter `data/openings/`; `trainer book --update` lädt sie neu.
3. **`stats.json`** der Openings: die meistgespielten Züge ab der Ausgangsstellung.

**Umsetzung:**
- `backend/opening_trainer/book.py`: `Book` mit `lookup(epd) -> {name, eco, in_repertoire}`, im Speicher gehalten und neu geladen, wenn sich Dateien ändern.
- Endpunkt `POST /api/book/line` mit `{moves: [san …]}` → je Halbzug `{in_book, in_repertoire, name}` und `theory_end` (Index des ersten Halbzugs, nach dem die Stellung in keiner Quelle mehr vorkommt; `null`, wenn alles Buch ist).
- **Tests:**
  - 1.e4 e5 2.Sf3 ist Buch und hat einen Namen.
  - 1.h4 h5 2.a4 a5 3.Th3 ist nach wenigen Zügen draußen.
  - Jede Repertoire-Stellung ist Buch.
  - Eine Zugumstellung wird erkannt.

### D4 Spielmodus „Gegen Maia“ mit Elo-Regler
Braucht D2 und D3 (beide ✅). E2 ist keine Voraussetzung mehr: Das Design ist mit Entwurf C entschieden und in `main`; die Seite folgt diesem Stil (App-Leiste, Karten wie auf der Trainingsseite). **Wunsch des Nutzers (19.12.2026): Maia fertigstellen**, also D4, D5 und D6 als Nächstes.

**Schritt 0, Start vereinfachen** (ANFORDERUNGEN 7, Stand):
- Ziel: `uv run --extra maia trainer` genügt, ohne `--python 3.12`. Weg: `.python-version` mit `3.12` ins Repo und prüfen, dass `uv run pytest`, `npm test` und der KI-Chat (`anthropic`, `httpx`) auf 3.12 laufen. Geht das nicht, bleibt der Befehl mit `--python 3.12` und steht in README, Status-Endpunkt und Hinweis auf der Seite.
- Neuer Endpunkt `POST /api/maia/warmup`, der das Modell im Hintergrund lädt; die Seite `#/play` ruft ihn beim Öffnen auf. `GET /api/maia/status` meldet zusätzlich `loading` bzw. den Fortschritt des ersten Downloads.

**Zuerst ein Umbau ohne sichtbare Änderung:** Das Gerüst der Trainingsseite (drei Spalten, Sprechblase, Brett mit Bewertungsleiste, rechte Karte mit Navigation) aus [TrainPage.svelte](../frontend/src/pages/TrainPage.svelte) (900 Zeilen) in `TrainLayout.svelte` mit Snippets herausziehen. TrainPage verhält sich danach genau wie vorher; mit Screenshots vorher und nachher vergleichen.

**Einstellungen** (`#/play`), alles gespeichert in `settings`:
- **Seite:** Weiß / Schwarz / Zufall (PillTabs).
- **Repertoire:** welche eigenen Openings als „Repertoire“ zählen. Standard sind alle der gewählten Seite; die Komponente aus C1 wiederverwenden.
- **Elo-Regler** für den Gegner, Vorbild ist der Regler für den Denkaufwand in Claude:
  - eine Linie mit Stufenpunkten von 1100 bis 2000 in 100er-Schritten (genauer Bereich laut D1),
  - darüber groß die gewählte Zahl („1500“), die beim Ändern federnd wechselt,
  - an den Enden „Einsteiger“ und „Stark“,
  - per Tastatur mit ← → bedienbar, `role="slider"` mit `aria-valuetext`.
- **Gegner:** „Spielt frei wie ein Mensch“ (Maia ohne Einschränkung) oder „Bleibt in meinem Repertoire“ (Maia wählt gewichtet nur unter den Repertoire-Antworten, solange das Repertoire reicht, danach frei).
- **Nach der Theorie weiterspielen:** 0 / 3 / 6 Züge, Standard 3. So kann man eine Abweichung des Gegners noch bestrafen.
- **Start:** „Partie starten →“. Ist Maia nicht installiert, steht dort der Grund und der Befehl `uv run --python 3.12 --extra maia trainer` (aus `/api/maia/status`; der erste Zug lädt das Modell, ca. 3 s, beim allerersten Mal zusätzlich 280 MB Download: Ladeanzeige oder Vorwärmen beim Öffnen von `#/play`), und der Button ist gesperrt.

**Partie:**
- **Ziehen:** Man zieht frei (jeder legale Zug). Der Gegner zieht über `/api/maia/move` nach 0,4–1,2 s Bedenkzeit (zufällig). Keine Rücknahme; „Aufgeben“ beendet die Partie ohne Wertung.
- **Keine Hilfen:** keine Bewertungsleiste, keine Tipps, keine Erklärungen während der Partie.
- **Nach jedem eigenen Zug** nur ein Symbol auf dem Zielfeld: Repertoire ✓ (grün), Buchzug (neutral, Buch-Symbol), außerhalb nichts.
- **Zugliste:** markiert dieselben drei Fälle. Der Name der Eröffnung aus dem Buch steht über der Liste und ändert sich mit („Sizilianisch, Alapin-Variante“).
- **Ende:**
  - Die Partie endet `extraPlies` Halbzüge nach `theory_end`, bei Matt oder Patt, spätestens nach 60 Halbzügen.
  - Danach rechnet Stockfish die Endstellung (Tiefe 18, vorhandene `engine.analyse`), Anzeige „Stellung wird bewertet …“.
  - Dann kommt das Ergebnis (D5).

### D5 ⚠ Wertung und Opening-Elo
Braucht D4 und A2. Die Rechnung kommt als reine Funktionen in `frontend/src/lib/rating.ts` und wird mit vitest getestet.
```
W(cp)  = 1 / (1 + e^(−0,00368208 · cp))         Gewinnchance (Formel von Lichess); cp aus Sicht des Lernenden, Matt für mich = 1, gegen mich = 0
P      = W(cp_Ende)                              wie gut man am Ende steht
B      = (Repertoirezüge · 1,0 + andere Buchzüge · 0,8) / eigene Züge bis theory_end
         (gibt es keinen eigenen Zug vor theory_end, ist B = 0)
S      = 0,6 · P + 0,4 · B                       Ergebnis zwischen 0 und 1
E      = 1 / (1 + 10^((Elo_Gegner − Elo_ich) / 400))   erwartetes Ergebnis
ΔElo   = round(K · (S − E)),  K = 40 in den ersten 10 Partien, danach 20
```
- **Start-Elo:** 1200, ändern lässt sie sich in der ersten Partie.
- **Gesamt und je Opening:** Es gibt ein Gesamt-Rating und eines je Opening. Zugeordnet wird das Repertoire-Opening, in dem die Partie die meisten eigenen Züge lief (mindestens 3), sonst nur das Gesamt-Rating.
- **Ergebnisbild:**
  - groß „+12“, die Zahl zählt hoch, dazu die neue Elo,
  - darunter die Rechnung in drei Zeilen: „Stellung am Ende: +0,8 (62 %)“, „Buchzüge: 7 von 8“, „Gegner 1500: erwartet 45 %“,
  - dazu „Theorie verlassen mit 9…Sd7 (Gegner)“ bzw. „(du)“,
  - Buttons: „Zur Analyse“ (vorhandene Analyse ab der Endstellung), „Nochmal“, „Einstellungen“.
- **Gespeichert** wird jede Partie als `GameRecord`: Datum, Seite, Elo des Gegners, Züge, `theory_end`, wer abgewichen ist, cp am Ende, S, E, Δ, Opening.
- **Kalibrieren:** Gewichte (0,6 / 0,4 / 0,8) und K sind erste Annahmen. Nach 20 Testpartien prüfen und in ANFORDERUNGEN 7 festhalten. Plausibel ist: Wer gegen gleich starke Gegner sauber im Buch bleibt und ausgeglichen steht, gewinnt leicht (S ≈ 0,7).
- **Tests:**
  - Ausgeglichen und alles Buch gegen gleich starken Gegner → positiv.
  - Sofort raus und schlechter stehen → negativ.
  - Matt für mich → P = 1.
  - K-Wechsel nach 10 Partien.

### D6 Rating-Seite mit Verlauf
Braucht D5.
- `#/rating` zeigt:
  - die aktuelle Elo gesamt mit Trend (letzte 10 Partien),
  - eine Liniengrafik des Verlaufs (letzte 50 Partien),
  - eine Tabelle je Opening (Elo, Partien, zuletzt gespielt),
  - die letzten Partien mit Link zur Analyse.
- Grafik mit dem Skill `dataviz`, Farben aus `app.css`, hell und dunkel lesbar.

---

## E: Design-Überarbeitung

**Wunsch des Nutzers:** Das Design wirkt noch zu sehr nach KI-Vorlage („Slop“). Das Brett bleibt, wie es ist. Arbeiten mit den Skills `ui-ux-pro-max`, `design-taste-frontend` und `taste-copywriting`, die Grundsätze in ANFORDERUNGEN 10 gelten weiter.

### E1 ⚠ Design-Audit und Zielbild, Nutzer entscheidet
Braucht A1. Am besten mit Opus.
- **Screenshots** aller Seiten (Start, Opening, Übersicht, Training am Anfang, mittendrin und am Ende, Analyse), jeweils hell und dunkel, bei 1440×900, 1920×1080 und 390×844.
- **Diese Befunde schon vom 19.12.2026 mitnehmen und ergänzen:**
  - **Startseite:**
    - 14 gleiche Kacheln mit Pillen-Tag „Weiß/Schwarz“, Titel, „0 gelöst“ und leerem Balken. Keine Hierarchie, kein Bild der Eröffnung, nichts dazu, was man heute tun soll.
    - Der Pillen-Tag widerspricht der Regel „Pillen nur mit Funktion“ (10.1).
  - **Ohne App-Leiste:** Der Hell/Dunkel-Schalter schwebt allein oben rechts, und es gibt keine Navigation zu den Modi.
  - **Brotkrumen:** unterstrichene grüne Standard-Links.
  - **Opening-Seite:**
    - Alle Vorschauen sind gleich (B3).
    - Die Box „Übersicht“ hat als einziges Element einen grünen Rand.
    - „10 Züge“ rechts in jeder Zeile sagt wenig.
  - **Trainingsseite:**
    - Die linke Spalte ist unter dem Titel leer, etwa ein Viertel der Breite ungenutzt.
    - Die Beschriftung der Bewertungsleiste (0,6rem) ist kaum lesbar.
    - Der Button „mehr“ in der Sprechblase wirkt angeklebt.
    - Die Texte in der Karte sind klein und grau.
  - **Tokens:** Rundungen 0,375 / 0,5 / 0,625 / 0,75 / 0,875 / 1 rem bunt gemischt, Rahmen um fast alles, Schatten auch auf Nebenbuttons.
  - **Texte:** „Deine Aufgabe Schwarz spielt nicht ...h6. mehr“ liest sich holprig; die Titel der Variationen mischen Zugnotation und Prosa („5...e6: kein Opfer“).
- **Ergebnis:**
  - `docs/DESIGN.md` mit Audit, Zielbild (in drei Sätzen: Wirkung, Vorbilder, was es nicht sein soll), Vorschlag für Tokens (Abstände, Rundungen, Schatten, Schriftgrößen) und den Regeln, was wegfällt.
  - 2–3 Entwürfe für Startseite und Trainingsseite als HTML-Seiten zum Ansehen.
- **Der Nutzer wählt aus**, erst danach E2–E6. Die Entscheidung kommt nach ANFORDERUNGEN 10.

### E2 Design-Tokens und Aufräumen nach Audit
Braucht E1.
- Die gewählten Tokens als Variablen in [app.css](../frontend/src/app.css). Vorschlag:
  - Abstände 0,25 / 0,5 / 0,75 / 1 / 1,5 / 2 / 3 rem,
  - Rundungen klein 0,5, mittel 0,75, groß 1 rem und Pille,
  - Schatten in drei Stufen,
  - eine Schriftgrößen-Skala.
- Alle Komponenten auf die Variablen umstellen, keine festen Werte mehr. Pillen-Tags auf den Kacheln durch ein kleines Figuren-Symbol (♔ / ♚) ersetzen. Nebenbuttons ohne Schatten.
- **Fertig, wenn** `grep` in `frontend/src` keine festen Rundungen und Schatten außerhalb von `app.css` mehr findet und die Screenshots dem gewählten Entwurf entsprechen.

### E3 App-Leiste mit Navigation zu den Modi
Braucht E2.
- **Leiste oben auf jeder Seite:**
  - links der Schriftzug „Opening-Trainer“ (Link zur Startseite),
  - dann „Openings“, „Wiederholen“ (mit Zahl der fälligen Linien, C3), „Perfektionieren“, „Gegen Maia“, „Rating“; Einträge erst zeigen, wenn es den Modus gibt,
  - rechts das „?“-Hilfe-Fenster (B4) und der Hell/Dunkel-Schalter.
- Auf der Trainingsseite höchstens 3rem hoch; `--bs` so anpassen, dass das Brett nicht kleiner wird.
- Auf dem Handy: Menü-Button statt Leiste.
- Die Brotkrumen bleiben, aber ohne Unterstreichung: Links in `--mute`, das aktuelle Element in `--ink`.

### E4 Startseite neu
Braucht E2, B2 und C3. **Entscheidung des Nutzers (20.12.2026):** keine Mini-Bretter auf den Kacheln, man erkennt das Opening am Namen.
- **Oben „Heute“:**
  - fällige Linien mit „Wiederholen →“,
  - „Weiter mit …“ (die zuletzt gespielte Variation),
  - die Opening-Elo mit Trend (sobald D5 da ist).
  - Ohne fällige Linien ein ruhiger Satz, kein leerer Kasten.
- **Kacheln:**
  - ein kleines Brett mit der Stellung des Openings (`stats.root_fen` oder die gemeinsamen ersten Züge), statisch als SVG oder chessground mit `viewOnly`,
  - Name, Seiten-Symbol, „4 / 11 perfekt“, „zuletzt vor 3 Tagen“.
  - Bei noch nie geübten Openings „Noch nicht begonnen“ statt „0 gelöst“ und leerem Balken.
- Suche und Filter bleiben.

### E5 Opening-Seite neu
Braucht E2, B2, B3 und C2.
- **Aktionen unter der Überschrift:** „Gemischt üben“ (Hauptbutton), „Perfektionieren“, „Schwachstellen üben (n)“, „Gegen Maia“.
- **Jede Variationszeile:**
  - ein Status-Symbol: nie gespielt / geübt / perfekt / fällig,
  - Sterne, „zuletzt …“,
  - die Vorschau ab der Abweichung (B3),
  - die Wege „Ansehen“ und „Spielen“ (C5) als Symbolbuttons beim Darüberfahren, auf Touch immer sichtbar.

### E6 Trainingsseite Feinschliff
Braucht E2.
- **Die linke Spalte sinnvoll nutzen**, z. B.:
  - „Deine Pläne“ auch schon während der Linie als ruhige Stichpunkte (ohne Pfeile, die kommen am Ende),
  - die Gruppe und die Nachbar-Variationen zum Springen,
  - „zuletzt geübt“.
- **Sprechblase:** Texte mit `taste-copywriting` überarbeiten; „mehr“ als dezenter Pfeil am Ende statt als eigener Button.
- **Bewertungsleiste:** Beschriftung mindestens 0,75rem. Eine Einstellung „Bewertung anzeigen“; in Perfektionieren und gegen Maia ist sie immer aus.
- **Die Karte rechts** nach den Tokens aus E2: Text größer, „Fortschritt“ nicht mehr klein und grau.

---

## F: Wünsche von Tom (19.12.2026)

### F1 ⚠ KI-Chat als zweiter Tab der rechten Karte
**Wunsch des Nutzers:** Über der rechten Karte der Trainingsseite gibt es zwei Tabs: **„Züge“** (alles, was heute in der Karte steht) und **„KI-Chat“**. Der Chat erklärt auf Fragen die Stellung und die Pläne ausführlich. Er läuft lokal und stützt sich auf Stockfish. Das Design bleibt wie bisher.

**Modell (Entscheidung 19.12.2026):** Qwen über **Ollama**, lokal.
- **Standard:** `qwen3.5:9b`, der Nachfolger von Qwen3-8B (März 2026, Apache 2.0, ca. 6,6 GB). Passt auf einen Mac mit 16 GB RAM.
- **Austauschbar** über `TRAINER_LLM_MODEL`, z. B. `qwen3:8b` oder für schwächere Rechner `qwen3.5:4b`.
- Den Thinking-Modus abschalten (`think: false`), damit die Antwort sofort kommt.

**Grundsatz:** Ein Sprachmodell kann nicht Schach rechnen. Alles Konkrete (Bewertung, beste Züge, Drohungen, ungedeckte Figuren) kommt von **Stockfish und python-chess**; das Modell formuliert nur. Es nennt nur Züge, die im Kontext stehen, und erfindet keine Varianten.

**Backend:** Modul `backend/opening_trainer/llm.py`, Endpunkte in [app.py](../backend/opening_trainer/app.py).
- `GET /api/chat/status` → `{available, model, reason, install}`. Prüft Ollama (`OLLAMA_HOST`, Standard `http://127.0.0.1:11434`) und ob das Modell vorhanden ist. Ohne Ollama oder ohne Modell: `available: false` mit den Befehlen zur Installation.
- `POST /api/chat` mit `{messages: [{role, content}], context}` → die Antwort wird gestreamt (NDJSON), aus Ollama `/api/chat`.
- **`context`** kommt vom Frontend:
  - FEN, Seite des Lernenden, bisherige Züge,
  - Opening und Variation (Titel, Kernidee, Pläne, Kommentar zum letzten Zug),
  - Modus und Phase,
  - Stockfish: Bewertung und die 3 besten Züge mit Hauptvariante.
- Das Backend ergänzt **Fakten mit python-chess**: Material, wer am Zug ist, Schach, angegriffene und ungedeckte Figuren, Rochaderechte, Bauernstruktur (Doppel-, isolierte und Freibauern). Züge und Figuren in deutscher Notation.
- **Systemprompt** auf Deutsch: erklärt für Lernende, ausführlich, aber klar gegliedert; deutsche Notation; nur Züge aus dem Kontext; Bewertungen verständlich („Weiß steht etwas besser, etwa ein halber Bauer“).
- `httpx` wird Laufzeit-Abhängigkeit (bisher nur in `dev`).
- **Tests** mit gemocktem Ollama, damit `uv run pytest` ohne Ollama läuft.

**Frontend:**
- **Tabs** über der Karte mit der vorhandenen [PillTabs.svelte](../frontend/src/components/PillTabs.svelte) (gleitende Pille, ANFORDERUNGEN 10.5).
  - „Züge“ zeigt die Karte wie heute.
  - „KI-Chat“ zeigt die neue `ChatPanel.svelte` in derselben Karte, gleich hoch, mit Schriften und Farben aus `app.css`.
  - Die Navigationsleiste (⏮ ◀ ▶ ⏭, Brett drehen, Ton, ?) und die Buttons nach dem Abschluss bleiben in beiden Tabs sichtbar. So kann man durch die Stellungen gehen und zu jeder fragen.
- **Chat:**
  - Verlauf mit gestreamten Antworten (Markdown über `lib/markdown.ts`, Züge fett).
  - Eingabefeld: Enter sendet, Shift+Enter macht einen Zeilenumbruch. Dazu ein Button „Senden“, der während der Antwort zu „Stopp“ wird.
  - Bei leerem Verlauf drei Vorschläge als Buttons: „Wer steht besser und warum?“, „Was ist der Plan für beide Seiten?“, „Was droht gerade?“.
  - Über dem Eingabefeld eine schlichte Zeile, auf welche Stellung sich die Frage bezieht („Stellung nach 7…Lg4“). Gemeint ist immer die Stellung, die gerade auf dem Brett steht, auch beim Zurückgehen.
  - Der Verlauf beginnt bei einer neuen Variation von vorn.
- **Stockfish:** die vorhandene Engine ([engine.ts](../frontend/src/lib/engine.ts)) mit MultiPV 3, Tiefe ca. 16, beim Absenden.
- **Nichts verraten:** Solange der Lernende die Linie noch spielt (Training, Phase `play`), bekommt das Modell keine Stockfish-Züge und die Anweisung, den nächsten eigenen Zug nicht zu nennen. Nach dem Abschluss, beim Ansehen und in der Analyse gibt es den vollen Kontext. In Modi ohne Hilfen (Perfektionieren, gegen Maia) ist der Tab ausgeblendet.
- **Ohne Ollama:** im Tab ein ruhiger Hinweis mit den Befehlen (`brew install ollama`, `ollama serve`, `ollama pull qwen3.5:9b`), keine rote Fehlermeldung.
- **README:** Abschnitt „KI-Chat (optional)“.

**Modellwahl Qwen oder Claude (Wunsch des Nutzers, 19.12.2026):** Im Chat schaltet man wie in einem Claude-Chatfenster zwischen „Qwen 3.5 9B · lokal“ und „Claude Opus 5.5 · API“ um, weil nicht jedes Gerät das lokale Modell schafft.
- Claude über das offizielle Python-SDK `anthropic` im Backend, Modell `claude-opus-5-5` (über `TRAINER_CLAUDE_MODEL` änderbar), Streaming, `effort: medium`, Refusal-Fallback serverseitig.
- Anmeldung mit `ant auth login` oder `ANTHROPIC_API_KEY`, nur im Backend; der Key kommt nie ins Frontend und nie ins Repo.
- `/api/chat/status` meldet beide Anbieter; nicht verfügbare Einträge sind im Umschalter gesperrt, mit kurzem Hinweis.
- Die Wahl merkt sich der Browser unter eigenem Schlüssel.

**Fertig, wenn:**
- Die Tabs per Tastatur bedienbar sind.
- Der Chat lokal mit Qwen antwortet und sich auf die Stellung auf dem Brett bezieht.
- Ohne Ollama ein freundlicher Hinweis erscheint.
- `uv run pytest`, `npm run check` und `npm test` grün sind.

### F2 „Erst ansehen“ als Button
- Unter dem Brett steht „Erst ansehen“ heute als grüner Textlink neben „Tipp“ und „Zug zeigen“ ([TrainPage.svelte](../frontend/src/pages/TrainPage.svelte), Klasse `look`).
- Er wird ein **normaler Button im selben Stil** (Pille, `--panel`, Rahmen, kleiner Schatten), damit die Zeile einheitlich aussieht. Kein unterstrichener Link.

### F3 Streak-Flammen
**Wunsch des Nutzers:** ein Zähler für Serien, oben rechts auf jeder Seite neben dem Hell/Dunkel-Schalter.
- **Rote Flamme mit Zahl:** Tage in Folge, an denen die App geöffnet wurde (Kalendertage, lokale Zeit). Ein ausgelassener Tag setzt auf 1 zurück.
- **Kleinere blaue Flamme mit Zahl:** Linien in Folge, die ohne Fehler und ohne Tipp gelöst wurden. Ein falscher Zug setzt sie sofort auf 0; ein Tipp setzt nicht zurück, der Durchgang zählt aber nicht.
- Steigt eine Zahl, poppt sie federnd; bei reduzierter Bewegung ohne Animation. Bestwerte im Tooltip.
- Logik in `streak-core.ts` mit Tests, eigener `localStorage`-Schlüssel `opening-trainer-streak`.
- Branch: `feature/f3-streak-flammen`.

---

## G: Wünsche von Tom, Runde 2 (19.12.2026)

Jede Task bekommt ihren eigenen Branch `feature/g<n>-<kurzname>` von `origin/main`. Größen in `rem`, Umbrüche über Breakpoints, keine festen Pixelwerte (Ausnahme: 1px-Linien, Media-Query-Grenzen).

### G1 Center Game auf „Gemischt üben“ wie ein normales Opening
- Auf der Seite „Gemischt üben“ ([MixedPick.svelte](../frontend/src/pages/MixedPick.svelte)) steht Center Game heute eingerückt mit einem Strich unter dem Danish Gambit.
- **Soll:** Center Game steht als eigene, normale Zeile/Kachel da, **genau wie Alien Gambit** bei der Caro-Kann. Gleiche Darstellung für alle Openings mit `parent` (`center-game`, `alien-gambit`, `sicilian-alapin`).
- Die Zuordnung zum Eltern-Opening in `opening.toml` bleibt; es geht nur um die Darstellung auf dieser Seite.

**Fertig, wenn** alle drei Unter-Openings auf „Gemischt üben“ einheitlich aussehen und Auswahl und Start unverändert funktionieren.

### G2 Gemischt üben: Kacheln moderner
- Die Opening-Kacheln auf „Gemischt üben“ werden **schmaler** (geringere maximale Breite bzw. mehr Spalten im Raster) und **stärker abgerundet** (größerer `border-radius`, passend zu den Karten der Trainingsseite, ca. 1.25rem).
- Farben, Schatten und Radien aus den Variablen in `frontend/src/app.css`; hell und dunkel prüfen.

**Fertig, wenn** die Kacheln schmaler und runder sind und auf breit, mittel (≤ 1100px) und schmal (≤ 760px) ordentlich umbrechen.

### G3 Tab „Perfektionieren“ führt direkt ins Perfektionieren
- Heute: Der Tab in der App-Leiste ([AppBar.svelte](../frontend/src/components/AppBar.svelte)) zeigt auf `#/perfect`. Der Router macht daraus die Auswahlseite „Gemischt üben“ (`page: 'pick'`), erst ein Button dort startet das Perfektionieren.
- **Soll (Entscheidung des Nutzers):** keine eigene Startseite. Der Tab startet direkt das Perfektionieren:
  - Ohne IDs ([router.svelte.ts](../frontend/src/lib/router.svelte.ts)): `#/perfect` = Perfektionieren über **alle** Openings, also wie `#/perfect/<alle IDs>`. Alternativ die zuletzt gewählte Auswahl, falls vorhanden.
  - Die Umleitung auf die Auswahl entfällt. „Auswahl ändern“ in der linken Kachel führt weiterhin zur Auswahl.
  - Der Tab ist auf allen Perfektionieren-Seiten aktiv markiert.

**Fertig, wenn** ein Klick auf „Perfektionieren“ sofort eine Variante zum Perfektionieren startet.

### G4 Trainingsseite in kleineren Fenstern zentriert
- Ist das Fenster nicht maximiert (z. B. Safari mit halber Bildschirmbreite oder geringerer Höhe), verrutschen linke Kachel, Brett und rechte Kachel und sind nicht mehr bündig.
- **Soll:** Die drei Spalten bleiben als Gruppe **zentriert**, oben bündig, und die linke und die rechte Kachel bleiben gleich hoch (wie in main). Zwischen den Breakpoints keine Lücken oder Überlappungen. Das Brett wird kleiner, statt dass Spalten herausrutschen.
  - Bereich: `.wrap`, `--bs`, `--side`, `--side-r`, `--gap` und die Media-Queries in [TrainPage.svelte](../frontend/src/pages/TrainPage.svelte). Die App-Leiste soll bei schmalen Fenstern nicht umbrechen oder abgeschnitten werden.
  - Größen in `rem`, `vw`/`dvh` und `clamp()`, keine festen Pixel.
- Prüfen mit Fenstergrößen z. B. 1710×1000, 1440×900, 1280×800, 1100×800, 900×900, 760×900, 390×844 (Screenshots).

**Fertig, wenn** bei allen genannten Größen die Spalten zentriert und bündig sind und nichts abgeschnitten wird.

### G5 Sicherheit: Sofortmaßnahmen
Aus [CYBERSECURITY_FINDINGS.md](CYBERSECURITY_FINDINGS.md), Abschnitt 5, Punkt 1:
- S1: `TrustedHostMiddleware` (127.0.0.1, localhost) und `Origin`-Prüfung bei POST.
- S2: `CLAUDE_MAX_TOKENS` auf ca. 2000, Verlauf serverseitig kürzen.
- S3: Grenzen in `MaiaMoveRequest` (`restrict`, `weights`, `elo`) und `BookLineRequest.moves`.
- S8: `esc` in `lib/markdown.ts` auch für `"` und `'`, Test mit XSS-Eingaben für `renderAnswer`.

**Fertig, wenn** Tests für alle vier Punkte grün sind und die App wie bisher läuft.

---

## H: Wünsche von segudy, Runde 3 (19.12.2026)

Jede Task bekommt ihren eigenen Branch `feature/h<n>-<kurzname>` von `origin/main`. Das Design gilt als gelungen (Entwurf C); es geht um Feinheiten und neue Funktionen, nicht um einen neuen Look. Größen in `rem`, Farben aus `app.css`, hell und dunkel prüfen, Screenshots bei 1440×900 und 390×844.

### H1 Markierte Felder färben das ganze Feld
**Wunsch des Nutzers:** Markierte Felder sollen wie bei chess.com einfach die Farbe wechseln, nicht eine Box im Feld zeigen (ANFORDERUNGEN 10.7).
- Heute in [Board.svelte](../frontend/src/components/Board.svelte), Block „markierte Felder“: `border-radius: 14%`, `box-shadow: inset …` (der Rahmen) und eine Füllung mit 38 %.
- **Soll:** kein Rahmen, keine Rundung; das ganze Feld wird in der Markierungsfarbe eingefärbt, halbtransparent über der Feldfarbe, so dass helle und dunkle Felder noch leicht zu unterscheiden sind (Vorbild chess.com: Rechtsklick färbt das Feld rötlich-orange). Deckkraft so wählen, dass Figuren gut lesbar bleiben (etwa 55–70 %, nach Screenshot entscheiden). `faint` bleibt schwächer.
- Gilt für alle Quellen: Rechtsklick, `[%csl …]`, Tipp-Stufe 2, rotes Feld bei falschem Zug. Letzter Zug (gelb) und Auswahl bleiben, wie sie sind.
- Pfeile werden nicht verändert.
- **Fertig, wenn** Screenshots (hell und dunkel) mit je einem Feld in allen vier Farben auf hellem und dunklem Feld zeigen, dass das ganze Feld gefärbt ist, ohne Rand.

### H2 Name der Eröffnung über der Zugliste
**Wunsch des Nutzers:** wie bei chess.com rechts über den Zügen anzeigen, welches Opening und welche Variation gerade gespielt wird (ANFORDERUNGEN 4.11, 10.6).
- **Daten:** der vorhandene Endpunkt `POST /api/book/line` mit `{moves: [san …]}` liefert je Halbzug `{in_book, in_repertoire, name}` ([book.py](../backend/opening_trainer/book.py)). Gesucht ist der `name` der tiefsten benannten Stellung bis zum gezeigten Halbzug.
- **Frontend:**
  - Neue Komponente `OpeningName.svelte` (eine Zeile, `--mute` für den Familiennamen und `--ink` für die Variante oder eine ähnlich ruhige Gewichtung, bei Überlänge „…“ mit Tooltip). Eine Hilfsfunktion ohne Runes in `lib/opening-name.ts` (`nameAt(line, ply)`), mit vitest-Test.
  - Abfrage nur, wenn sich die Zugfolge ändert, mit kleinem Cache je Zugfolge; keine Abfrage pro Rendern.
  - In [TrainPage.svelte](../frontend/src/pages/TrainPage.svelte) im Tab „Züge“ ganz oben über der Zugliste einsetzen. Beim Durchgehen (Rückblick, Analyse) den Namen der gezeigten Stellung zeigen.
  - In gemischt, Wiederholen und Perfektionieren erst nach dem Ende anzeigen.
  - D4 verwendet dieselbe Komponente.
- **Fertig, wenn** in Pirc „Gegen Le3 und Dd2“ nach 1.e4 d6 2.d4 „Pirc Defense“ und später der genauere Name erscheint, beim Zurückgehen wechselt, und Tests und Check grün sind.

### H3 Opening-Seite: Variationszeilen aufräumen
**Wunsch des Nutzers:** Die Notation in den Zeilen ist unnötig, der Name der Linie soll größer und mittiger sein, und „13 Züge“ und „noch nie geübt“ sollen schöner neben dem Button „Ansehen“ stehen (ANFORDERUNGEN 3.2).
- In [OpeningPage.svelte](../frontend/src/pages/OpeningPage.svelte):
  - Die Zugvorschau (`.line`, `preview(…)`) in den Variationszeilen entfernen. Die Suche nach Zügen bleibt (`matches(…)` nutzt weiter die Züge). Wird `lib/preview.ts` danach nirgends mehr gebraucht, die Datei samt Tests entfernen.
  - Titel etwa 1.125rem, halbfett, senkrecht mittig.
  - Rechts eine Gruppe auf einer Linie, senkrecht mittig: Sterne, „13 Züge“, Status („noch nie geübt“, „zuletzt gestern“, „auffrischen“ in `--warn`, „fällig“), Button „Ansehen“. Feste Breiten bzw. ein Raster, damit die Spalten in allen Zeilen bündig untereinander stehen. Keine „·“-Trenner.
  - Die Zeilen der Unter-Openings (Alien Gambit usw.) und die Übersicht-Zeile im selben Raster ausrichten.
  - Schmal (≤ 760 px): Titel oben, die Gruppe darunter in einer Zeile.
- **Fertig, wenn** Screenshots von Caro-Kann und Pirc zeigen, dass alle Zeilen gleich aufgebaut und bündig sind, ohne Zugnotation.

### H4 Neue Linien zuerst ansehen, danach „Jetzt üben →“
Braucht C5 (✅) und H3 (gleiche Datei). Wunsch des Nutzers (ANFORDERUNGEN 4.10).
- **Opening-Seite:** Klick auf eine Variation, die noch nie abgeschlossen wurde (`plays === 0` bzw. kein `lastPlayed` im Fortschritt), führt zu `#/o/<id>/v/<vid>/ansehen`; sonst wie bisher ins Training.
- **Ansehen** ([TrainPage.svelte](../frontend/src/pages/TrainPage.svelte), `watch`):
  - Am Ende der Linie in der Sprechblase bzw. in den Aktionen der rechten Karte der Hauptbutton **„Jetzt üben →“** zum Training dieser Variation.
  - Während des Ansehens ein ruhiger zweiter Button „Direkt üben“.
  - Der vorhandene Hinweis bzw. Link „Jetzt selbst spielen“ aus C5 wird dadurch ersetzt, nicht verdoppelt.
- **„Nächste“ nach einer Linie:** Ist die nächste Variation neu, startet sie im Ansehen.
- Im Training ändert sich nichts: Fehler werden angezeigt und gezählt (4.2).
- **Fertig, wenn** ein Klick auf eine nie geübte Linie ins Ansehen führt, am Ende „Jetzt üben →“ ins Training führt und eine schon geübte Linie direkt ins Training startet.

### H5 chess.com verbinden: Partien laden und zuordnen (Backend)
Braucht D3. ANFORDERUNGEN 13.1–13.3.
- **Modul** `backend/opening_trainer/chesscom.py`:
  - `fetch_archives(user)`, `fetch_month(user, yyyy_mm)` mit `httpx`, nur gegen `https://api.chess.com/pub/player/…`, Benutzername per Muster `^[A-Za-z0-9_-]{3,25}$`, neutraler User-Agent („opening-trainer“), nacheinander, 429 mit Wartezeit wiederholen, Zeitlimit.
  - Zwischenspeicher je Monat unter `~/.cache/opening-trainer/chesscom/<name>/<JJJJ-MM>.json` (Ordner über Umgebungsvariable änderbar); abgeschlossene Monate nie neu laden.
  - `parse_game(json)` → Datum, Seite des Nutzers, Gegner und Elo beider, Ergebnis aus Sicht des Nutzers (Sieg/Remis/Niederlage), Zeitkontrolle (`time_class`), SAN-Züge aus dem PGN (python-chess), `accuracies` falls vorhanden, Link zur Partie, `ECO`/`ECOUrl`. Varianten außer Standardschach überspringen.
  - `classify(game)` mit dem Buch (D3): Repertoire-Opening (meiste Halbzüge im Repertoire, mindestens 3, Seite passend), sonst Familienname aus dem Buch bzw. aus `ECOUrl`; dazu `theory_end`, `left_repertoire_at` (Halbzug, gespielter Zug, Repertoire-Zug, wer).
- **Endpunkte:**
  - `GET /api/chesscom/<user>/status` → existiert das Konto, wie viele Monate, was ist schon geladen.
  - `POST /api/chesscom/<user>/sync` mit `{months, time_classes}` → lädt fehlende Monate; Fortschritt als NDJSON-Stream („Monat 4 von 12“).
  - `GET /api/chesscom/<user>/games?months=6&time_classes=blitz,rapid` → zugeordnete Partien (ohne Genauigkeit, die kommt aus H6).
  - `GET /api/chesscom/<user>/summary?…` → je Opening und Seite: Partien, Siege/Remis/Niederlagen, durchschnittliches Theorie-Ende, häufigste Abweichungen vom Repertoire.
- **Tests** mit gespeicherten Beispiel-Antworten (keine echten Netzaufrufe in `pytest`): Archiv-Liste, ein Monat mit Sieg, Remis, Niederlage, Chess960 (wird übersprungen), Zuordnung zu einem Repertoire-Opening, Abweichung mit „du“ und „Gegner“, ungültiger Name (400), unbekanntes Konto (404), 429 mit Wiederholung.
- Sicherheit wie in G5: Grenzen für `months`, keine freien URLs.
- **README:** Abschnitt „Meine Partien (chess.com)“.

### H6 ⚠ Genauigkeit im Opening mit Stockfish
Braucht H5. Mit Opus, weil Ort der Rechnung und Formel entschieden werden müssen. ANFORDERUNGEN 13.4.
- **Entscheiden und begründen:** wo Stockfish rechnet.
  - Empfehlung: im Browser mit der vorhandenen Engine ([engine.ts](../frontend/src/lib/engine.ts)) in einem eigenen Web Worker, Tiefe etwa 12, nur die Eröffnungsphase (eigene Züge bis 2 Halbzüge nach `theory_end`, höchstens 15 eigene Züge), eine Partie nach der anderen im Hintergrund.
  - Alternative: im Backend mit einem Stockfish-Programm, falls auf dem Rechner vorhanden (schneller, aber nicht überall da).
  - Vorher messen: Zeit pro Stellung bei Tiefe 10/12/14 und für 100 Partien.
- **Rechnung** als reine Funktionen in `frontend/src/lib/accuracy.ts` mit vitest: Gewinnchance und Genauigkeit je Zug nach der Lichess-Formel (ANFORDERUNGEN 13.4), Matt als 100 % bzw. 0 %, Mittel je Partie, Mittel je Opening.
- **Speichern:** Ergebnis je Partie-ID (z. B. IndexedDB oder `localStorage` mit eigenem Schlüssel), nie doppelt rechnen; Fortschritt („32 von 120 Partien analysiert“), abbrechbar, die Seite bleibt bedienbar.
- **Tests:** perfekter Zug = 100, Zug, der eine gewonnene Stellung verspielt, nahe 0, Mittelwerte, Matt.
- **Fertig, wenn** für 20 echte Partien Werte entstehen, die plausibel neben den Werten von chess.com liegen (die gelten für die ganze Partie, also nur grob vergleichbar), und die Tests grün sind.

### H7 Seite „Meine Partien“
Braucht H5 und H6. ANFORDERUNGEN 13.5. Design-Skills nutzen, Diagramme mit `dataviz`.
- Route `#/partien`, Eintrag „Meine Partien“ in der App-Leiste ([AppBar.svelte](../frontend/src/components/AppBar.svelte)).
- **Ohne Konto:** ruhiger Satz und Eingabefeld „chess.com-Benutzername“ mit „Verbinden“; Prüfung über `status`. Der Name wird im Browser gespeichert, „Trennen“ löscht ihn und den Zwischenspeicher der Genauigkeiten.
- **Mit Konto:**
  - Kopf: Konto, Zeitraum (3 / 6 / 12 Monate / alles) und Zeitkontrolle als PillTabs, Zahl der Partien, Gewinnquote mit Weiß und mit Schwarz, Fortschritt von Laden und Analyse.
  - Tabelle je Opening, sortierbar: Name mit Seiten-Symbol, Partien, Balken Sieg/Remis/Niederlage, Genauigkeit im Opening, „im Repertoire“; Repertoire-Openings mit Link zur Opening-Seite und Button „Üben“; oft gespielte Openings außerhalb des Repertoires markiert.
  - „Wo du aus dem Repertoire fällst“: häufigste Abweichungen mit Zug, Anzahl, wer abgewichen ist, und einem Link, der die betroffene Variation ab der Stelle übt (wie Schwachstellen, `#/o/<id>/v/<vid>/ab/<halbzug>`).
  - Letzte Partien: Datum, Gegner mit Elo, Ergebnis, Opening, Genauigkeit im Opening, chess.com-Genauigkeit falls vorhanden, Link zu chess.com, „Zur Analyse“.
- Schmal (≤ 760 px): Tabelle wird zu Karten.
- **Fertig, wenn** die Seite mit einem echten Konto (Name gibt der Nutzer beim Testen ein, er kommt nicht ins Repo) alle Teile zeigt, hell und dunkel per Screenshot geprüft, und `npm run check` grün ist.

---

## I: Runde 4, Ideen-Runde mit Opus (19.12.2026)

**Wunsch des Nutzers:** Die App spürbar besser machen; Opus hat Code, Inhalte und die laufende App angesehen und mit Chessable, chess.com, Lichess und Anki verglichen. Parallel geht: I2, I3, I8, I12, I13, I15, I16. Nacheinander: I4 und I17 (beide `TrainPage.svelte`, nach E6), I5 vor I6 (beide `Partien.svelte`), I7, I10 und I14 (alle `progress-core.ts`).

### I1 chess.com: alle Partien einmal analysieren und dauerhaft speichern
- Ergebnisse je Partie im Backend-Cache (`~/.cache/opening-trainer/chesscom/<name>/`), Endpunkte zum Lesen und Schreiben, versioniert nach Tiefe und Formel; der Browser rechnet nur, was fehlt.
- Ein Befehl analysiert alle geladenen Partien ohne Browser, inkrementell und fortsetzbar, mit derselben Formel wie `lib/accuracy.ts`.
- **Fertig, wenn** nach einem Lauf „Meine Partien“ sofort alle Genauigkeiten zeigt, auch in einem frischen Browser.

### I2 Handy: App-Leiste mit Menü
- Unter 760px Menü-Button statt PillTabs, Panel mit allen Modi; Hauptbuttons unter der Überschrift in normaler Höhe, volle Breite; „Strg K“ bei `(pointer: coarse)` ausblenden.
- **Fertig, wenn** bei 390×844 auf `#/`, `#/o/pirc`, `#/partien` nichts abgeschnitten ist und `scrollWidth == innerWidth`.

### I3 Inhalte im Backend cachen
- Openings, Statistiken und Mix-Baum im Speicher, Schlüssel aus mtime und Größe aller Dateien in `content/` (Änderungen bleiben sofort sichtbar, 9.x); GZip für große JSON-Antworten.
- **Fertig, wenn** wiederholte Aufrufe von `/api/openings/pirc` und `/api/mixed` unter 100 ms liegen und ein Test zeigt, dass eine geänderte PGN beim nächsten Aufruf sichtbar ist.

### I4 ⚠ Falsche Züge mit Stockfish erklären
- Nicht gepflegte falsche Züge: Stockfish (≤ 400 ms) sucht die Widerlegung, roter Pfeil und ein Satz aus Vorlagen („Verliert den Läufer“, „Danach steht Weiß deutlich besser“); der richtige Zug wird nicht verraten; gleichwertige Züge: „Auch spielbar, aber hier lernst du einen anderen Zug“. Perfektionieren bleibt bei ✗.
- **Fertig, wenn** ein ungepflegter Figureneinsteller Pfeil und Satz bekommt und die Satzvorlagen getestet sind.

### I5 Eigene Fehler aus echten Partien werden Schwachstellen
- Eigene Abweichungen (`by === 'me'`) aus „Meine Partien“ als Schwachstelle der Variation buchen (einmal je Partie-ID), Variation fällig heute; ruhige Zeile „3 Stellen aus deinen Partien sind jetzt in Wiederholen“.
- **Fertig, wenn** ein zweiter Sync nichts doppelt bucht und Tests grün sind.

### I6 ⚠ Lücken aus „Meine Partien“ als eigene Übungslinien
- Gegnerische Abweichungen mit mindestens 2 Partien: „Antwort lernen“ erzeugt aus Buch bzw. Stockfish 4–6 Halbzüge als PGN unter `data/eigene-linien/` (nicht `content/`), geladen als Gruppe „Aus deinen Partien“.
- **Fertig, wenn** eine Lücke per Klick trainierbar wird, einen Neustart überlebt und `validate` sie ohne Fehler prüft.

### I7 Modus „Neu lernen“ mit Tageslimit
- n (Standard 3) noch nie geübte Variationen je Sitzung, jeweils Ansehen → Üben, am Ende einmal gemischt ohne Titel, danach fällig morgen; Einstieg auf Startseite („Heute“) und Opening-Seite.
- **Fertig, wenn** eine Sitzung genau n neue Linien bringt und `learn-core` getestet ist.

### I8 Pirc-Kommentare kürzen, mit Pfeilen
- Pirc: Kommentare auf einen Satz (Ø ≤ 30 Zeichen), Pfeile bei mindestens 40 % der eigenen Züge, fehlende `why`/Pläne ergänzen, die POC-Notiz aus der Beschreibung entfernen; IDs und Zugfolgen bleiben.
- **Fertig, wenn** `validate` ohne Fehler ist und kein Kommentar länger als ca. 80 Zeichen.

### I9 Partie analysieren
- Route `#/analyse` für eine beliebige Partie: Brett, Zugliste, ←/→, Eval-Leiste, bester Zug als Pfeil, Fehlerklassen nach Win%-Verlust, Theorie-Ende markiert, Opening-Name über der Zugliste; „Zur Analyse“ nach Partien gegen Maia und aus „Meine Partien“.
- **Fertig, wenn** eine Maia-Partie per Klick in der Analyse landet und die Logik getestet ist.

### I10 Fortschritt sichern
- Export/Import als JSON (durch `normalize`), Spiegel nach `data/progress.json` (`GET`/`PUT /api/progress`), Wiederherstellen anbieten, wenn `localStorage` leer ist.
- **Fertig, wenn** Export → Browserdaten löschen → Import denselben Stand liefert.

### I11 Gegnerzüge im Mix nach Häufigkeit gewichten
- Gewichte je Gegner-Verzweigung aus Buch bzw. `stats.json`, Untergrenze 10 %.
- **Fertig, wenn** ein Test mit festem Zufall die Verteilung bestätigt.

### I12 Neues Opening: Weiß gegen Skandinavisch
- 8–10 Linien gegen 1…d5 (2…Dxd5 3.Sc3 mit Da5/Dd6/Dd8, 2…Sf6), kurze Kommentare mit Pfeilen, `stats.json`; was danach kommt, nach den Daten aus „Meine Partien“.
- **Fertig, wenn** `validate` ohne Fehler ist und das Opening auf Startseite, im Mix und bei Maia erscheint.

### I13 „Was droht?“ in der Analyse
- Nullzug-Analyse, beste Antwort des Gegners als roter Pfeil mit einem Satz; nicht im Schach.
- **Fertig, wenn** der Button in der Analyse einen roten Pfeil zeigt.

### I14 Aktivität auf der Rating-Seite
- Tageslog im Store; Raster der letzten 12 Wochen, „diese Woche: n Linien, x % fehlerfrei“, „fällig in 7 Tagen“.
- **Fertig, wenn** das Raster nach dem Üben steigt und die Aggregation getestet ist.

### I15 Fehlerzustände ruhig und mit „Nochmal“
- Zentraler Fehlertyp in `api.ts`, Komponente `ErrorNotice`; ohne Engine ohne Bewertungsleiste weiterspielen.
- **Fertig, wenn** gestoppter Server, unbekannter chess.com-Name und fehlendes Stockfish-WASM je einen verständlichen Hinweis zeigen.

### I16 Rauchtest im Browser
- `npm run e2e` (Playwright, headless mit `--mute-audio`): alle Routen ohne Konsolenfehler, 3 richtige und 1 falscher Zug, Handy-Breite ohne Überlauf.
- **Fertig, wenn** `npm run e2e` lokal grün ist und im README steht.

### I17 Tastaturkürzel im Training
- `H` Tipp, `Z` Zug zeigen, `A` Erst ansehen, `R` Neu starten, `N` Nächste, `F` Brett drehen, `M` Ton; nicht in Eingabefeldern; Liste im „?“-Fenster; in Perfektionieren kein `H`/`Z`.
- **Fertig, wenn** alle Kürzel gehen und im Hilfe-Fenster stehen.

### I18 Meine Partien sofort laden
**Wunsch des Nutzers (20.12.2026):** Partien ca. 1000x schneller, nicht jedes Mal alles neu laden. Gemessen: `games` 35 s für 6 Monate, weil jede Partie bei jedem Aufruf neu zugeordnet wird.
- Backend speichert die Zuordnung je Monat dauerhaft (ungültig bei neuen Rohdaten, geändertem Inhalt oder Zuordnungscode) und rechnet nur Neues; ETag/304 für games, summary und analysis.
- Frontend zeigt die letzten Daten sofort aus IndexedDB und aktualisiert im Hintergrund; Zeitraum und Zeitkontrolle filtern ohne neuen Abruf.
- **Fertig, wenn** die Seite beim erneuten Öffnen in unter 100 ms Daten zeigt und ein warmer `games`-Abruf unter 50 ms dauert.

### I19 Opening-Namen englisch, keine Doppelten
**Wunsch des Nutzers (20.12.2026):** „Caro-Kann Defense“ und „Caro-Kann-Verteidigung“ standen getrennt in Meine Partien. Openings heißen jetzt englisch wie bei chess.com und Lichess (z. B. „Caro-Kann Defense“, „Pirc Defense“); Gruppen, Variationen und die übrige Oberfläche bleiben deutsch.
- Partien, deren Buchfamilie zu einem Repertoire-Opening gehört, zählen zu diesem Opening, auch wenn sie früh abweichen.
- **Fertig, wenn** jede Familie je Seite nur eine Zeile hat und alle Opening-Namen englisch sind.

## J: Runde 5, Design entsloppen (20.12.2026)
**Wunsch des Nutzers:** Den ruhigen dunklen Look behalten, nur AI-Slop entfernen, alles bündig und auf dem Desktop ohne Seiten-Scrollen. Verbindlich ist [DESIGN.md](DESIGN.md) (Abschnitte 1–7; die Schritte E2–E6 dort heißen hier J2–J6). Arbeitsweise: je Schritt ein Subagent (Sonnet) mit dem Skill `impeccable` im Operate-Modus („Refinement preserves; redesign replaces“).

### J2 Tokens und App-Shell ✅
- Tokens in `app.css`: `--s-1…7`, `--r-xs/s/m/l/pill`, `--e-1…3`, `--t-xs…2xl`, eine Akzentfarbe `--acc` (dunkel `#5fae8a`), `--pri-bg`/`--pri-fg`, `--knob`, Brett- und Pfeil-Tokens; `.num` für `tabular-nums`.
- Ab 1024px füllt `.shell` das Fenster, nur `.main` scrollt innen.

### J3 Brett-Upgrade ✅
- Figurensatz `staunty` (sadsnake1, CC BY-NC-SA 4.0, zulässig, weil die App nur lokal läuft), Brett `#ebecd0`/`#739552`, im Dark Mode ~90 % Helligkeit über Tokens.
- Koordinaten innen mit Abstand, Figuren 90 % des Feldes, keine Geisterfigur beim Ziehen.
- Pfeile als ein geschlossenes Polygon ohne Schatten, Springer als L mit Gehrung; EvalBar senkrecht links am Brett.

### J4 Openings-Übersicht ✅
- Keine Überschrift und kein Erklärtext, „Alle gemischt üben“ in der Werkzeugzeile; KPI-Leiste immer 4 gleiche Felder; Karten 5rem hoch mit Farbstein, `x/y` und 0-%-Spur; Titel nur nach dem Doppelpunkt („Alien Gambit“); 4 Spalten ab 1280px, nur das Raster scrollt.

### J5 Wiederholen/Training und Gegen Maia ✅
- Nach DESIGN.md §5.5: linke Spalte mit Mehrwert oder schlanker, fester Status-Strip, rechte Karte ohne Box-in-Box, Brettgröße inkl. EvalBar; Gegen Maia zweispaltig ohne Clipping und ohne überdeckenden Footer. Den Wiederherstellen-Banner kompakter machen.
- **Fertig, wenn** bei 1280×720 und 1440×900 nichts scrollt und alle Spalten oben und unten bündig sind.

### J6 Browser-Audit und Polish
**Zuständig: Sejat** (Entscheidung von Tom, 21.12.2026). Die Task ist hinten angestellt: Tom und seine Claude-Sitzungen setzen J6 nicht um, sondern überlassen sie Sejat; neue Tasks gehen vor.
- Overflow per JS messen (1440×900, 1280×720, 1920×1080, 390×844), Hell- und Dunkelmodus ansehen, `impeccable detect` ohne offene Befunde (außer bewusstem `--spring`). Plan-Pfeil-Grün auf grünen Feldern kontrastreicher; schwarzer Farbstein besser sichtbar.

---

## K: Runde 6, CI/CD-Pipeline auf GitHub (21.12.2026)
**Wunsch des Nutzers:** Jede Änderung und jedes spätere Deployment läuft durch eine Pipeline, die Tests, Codeabdeckung, Typen, Sicherheit, Duplikate und toten Code prüft, weil die App eine Webanwendung werden soll. Entscheidungen (21.12.2026): Repo ist öffentlich (CodeQL und SonarQube Cloud gratis); Coverage als **Ratsche**; **stufenweise** Strenge (Tests, Build, Typen, Sicherheit und `validate` blockieren sofort, Linter, Duplikate und toter Code zuerst nur als Warnung, scharf ab K6); Deploy-Ziel noch offen, deshalb vorerst nur ein geprüftes Docker-Image.
Gemeinsam für alle K-Tasks: Workflows unter `.github/workflows/`, Auslöser `pull_request` und `push` auf `main` und `feature/**`, `concurrency` bricht alte Läufe ab, Caches für uv und npm, Werkzeugversionen fest gepinnt, Actions per Commit-SHA gepinnt, `permissions: contents: read` als Standard. Lokal gleich aufrufbar: jeder Check hat einen Befehl (z. B. `uv run ruff check`), der in README.md steht.

### K1 CI-Grundgerüst
- `ci.yml` mit zwei Jobs. **backend:** `uv sync --locked`, `uv run pytest --cov=opening_trainer --cov-report=xml --cov-report=term`, `uv run trainer validate`, `uv run mypy backend` (zuerst als Warnung). **frontend:** `npm ci`, `npm run check` (svelte-check), `npm test -- --coverage` mit `@vitest/coverage-v8`, `npm run build`. Tests, die ein laufendes Backend brauchen (`trainer.test.ts`), starten es im Job oder laufen in K4.
- **Coverage-Ratsche:** heutigen Wert messen und als Untergrenze eintragen (`[tool.coverage.report] fail_under` in `pyproject.toml`, `coverage.thresholds` in `vitest.config.ts`). Bei Pull Requests muss neuer Code mindestens 80 % haben (`diff-cover` gegen `origin/main`). Steigt die Abdeckung, wird die Grenze angehoben, nie gesenkt.
- Coverage-Berichte als Artefakt hochladen; Zusammenfassung in `$GITHUB_STEP_SUMMARY`.
- `dependabot.yml` für pip/uv, npm und GitHub Actions (wöchentlich, gruppiert).
- **Fertig, wenn** die Pipeline auf dem Branch grün läuft und eine absichtlich gesenkte Abdeckung sie rot macht.

### K2 Sicherheits-Checks (blockierend)
- `security.yml`: **CodeQL** für Python und JavaScript/TypeScript (bei PR, Push auf `main` und wöchentlich), **gitleaks** über die ganze Historie, **pip-audit** auf `uv.lock`, **npm audit --audit-level=high**, ruff mit Sicherheitsregeln (`S`, entspricht bandit).
- Ausnahmen nur begründet in einer Datei im Repo (z. B. `.gitleaks.toml`, `# noqa: S… Grund`).
- **Fertig, wenn** alle Checks grün sind und ein eingebauter Test-Schlüssel (auf einem Wegwerf-Branch) von gitleaks gefunden wird.

### K3 Codequalität (zuerst Warnung)
- `quality.yml`: **ruff** (`check` mit Regeln E, F, I, B, UP, SIM, C90 für Komplexität und `format --check`), **ESLint** mit `eslint-plugin-svelte`, `typescript-eslint` und `eslint-plugin-sonarjs` (kognitive Komplexität, Code-Smells), **Prettier** mit `prettier-plugin-svelte`, **jscpd** für Duplikate über Python, TS und Svelte (Bericht als Artefakt, Grenze in `.jscpd.json`), **vulture** (toter Python-Code), **knip** (ungenutzte Dateien, Exporte, Abhängigkeiten im Frontend).
- Konfiguration im Repo (`pyproject.toml`, `eslint.config.js`, `.prettierrc`, `.jscpd.json`, `knip.json`); Jobs mit `continue-on-error: true`, bis K6 sie scharf schaltet.
- Optional, wenn der Nutzer ein Konto anlegt: **SonarQube Cloud** als Dashboard mit Quality Gate für neuen Code (Abdeckung, Duplikate, Smells, Security Hotspots); braucht ein Token als Repository-Secret `SONAR_TOKEN` (manueller Schritt des Nutzers).
- **Fertig, wenn** alle Werkzeuge in der Pipeline laufen und ihre Befunde im Lauf sichtbar sind; die Zahl der Befunde je Werkzeug steht im Task-Abschluss.

### K4 Rauchtest im Browser in der CI
- Job `e2e`: Frontend bauen, `uv run trainer --no-browser` im Hintergrund starten, warten bis `/` antwortet, `npm run e2e` (Playwright, Chromium) gegen `http://127.0.0.1:8000`; bei Fehlern Trace und Screenshots als Artefakt.
- **Fertig, wenn** der Rauchtest aus I16 in der CI grün läuft.

### K5 Docker-Image mit Scan
- `Dockerfile` (mehrstufig: Node baut das Frontend, Python-Slim mit uv startet den Server, Nutzer ohne root, Daten in einem Volume), `.dockerignore`.
- `docker.yml`: Image bauen, **Trivy** auf Lücken (HIGH/CRITICAL blockieren), **SBOM** mit syft, Image als Artefakt bzw. nach `ghcr.io` bei Push auf `main`. Kein Deployment, bis das Ziel feststeht.
- **Fertig, wenn** das Image lokal startet (`docker run -p 8000:8000 …`) und die App ausliefert.

### K6 Bestand aufräumen, scharf schalten, Branch-Schutz
- Befunde aus K3 abarbeiten, danach `continue-on-error` entfernen; mypy blockierend.
- Branch-Schutz für `main` (manuell durch den Nutzer in den GitHub-Einstellungen oder per API): Pull Request Pflicht, alle Checks aus K1–K5 als Pflicht-Checks.
- **Fertig, wenn** keine Warnung mehr offen ist und ein roter Check das Mergen verhindert.

### K8 Server-Test schneller ✅ (21.12.2026, PR #14)
**Anlass:** Der Server-Test (Backend-Job in `ci.yml`) brauchte 10 bis 17 Minuten, im Schnitt rund 13; die Abbruchgrenze liegt bei 20. Jeder Merge nach `main` wartete darauf, auch bei reinen Oberflächen- oder Doku-Änderungen.
- **Parallel:** `pytest-xdist` (`-n auto`, auf GitHub 4 Kerne). Die Tests sind dafür geeignet, weil jeder Test eigene Daten in `tmp_path` bekommt (`tests/conftest.py`). Tests mit Zeitmessung tragen die Marke `zeit` (`test_ten_thousand_games_under_200_ms`, `test_wrong_password_and_unknown_email_look_the_same`) und laufen danach einzeln, sonst scheitern sie unter Last zufällig. Die Coverage-Grenze (`fail_under`) gilt für beide Läufe zusammen (`--cov-append`). Lokal bleibt `uv run pytest` seriell; auf dem Laptop nicht ohne Speichergrenze parallel laufen lassen.
- **Überspringen:** Der Job „Server betroffen?“ (`.github/scripts/server-betroffen.sh`) vergleicht mit `origin/main`. Der Server-Test entfällt nur, wenn ausschließlich `docs/`, `*.md` im Stamm, `frontend/src/` oder `frontend/e2e/` geändert sind. Ausnahme `frontend/src/lib/accuracy*`: Diese Dateien lesen die Server-Tests (gemeinsame Testvektoren). Auf `main` und im Zweifel läuft der Test; schlägt der Job selbst fehl, läuft er ebenfalls (`!= 'false'`). Ein übersprungener Job gilt für den Branch-Schutz als bestanden.
- **Messung:** Server-Test auf dem Branch 342 s, im PR 302 s (vorher typisch ca. 13 min). 759 Tests grün, Coverage 91,9 %. Die Überspring-Regel ist an Beispielen geprüft; auf GitHub greift sie zum ersten Mal bei der nächsten reinen Frontend- oder Doku-PR (dann prüfen, dass der Pflicht-Check „Backend“ als bestanden gilt).
- **uv-Version:** Die Lock-Datei nur mit derselben uv-Version wie die CI ändern (`UV_VERSION` in `ci.yml`, derzeit 0.14.0); eine ältere lokale Version schreibt die ganze Datei um.

### K9 Server-Test weiter beschleunigen ⬜
- Ein Teil der Zeit geht dafür drauf, dass Tests Eröffnungsbuch (`book.py`) und alle Inhalte (`content.load_all`) neu laden und Partien einsortieren, besonders `test_chesscom.py`, `test_warehouse_sources.py`, `test_chesscom_cache.py`, `test_structure.py` und `test_analysis.py` (zusammen ca. 60 % der Zeit im seriellen Lauf). Prüfen, ob sich Buch und Inhalte einmal je Testlauf laden und zwischen Tests teilen lassen, ohne dass die Tests voneinander abhängen.
- **Fertig, wenn** der Server-Test auf GitHub spürbar kürzer ist (Ziel unter 4 Minuten) und alle Tests unverändert grün sind.

---

## L: Runde 6, Daten-Warehouse und Insights (21.12.2026)
**Wunsch des Nutzers:** Für jeden Nutzer alle Partien und Züge in einer Datenbank, die wie ein Data Warehouse ausgewertet wird: welche Openings, Winrate nach verschiedenen Bezügen, bei welchen Zügen verloren, verpasste Gabeln und Fesselungen, Endspiele (z. B. „bin ich mit Türmen besser?“), kaputte Bauernstruktur und mehr. Entscheidungen (21.12.2026):
- **Technik:** DuckDB als Warehouse (`data/warehouse.duckdb`), SQLite für Konten und Fortschritt (M1), auf dem Server später Postgres statt SQLite. Lokal und Server: gleicher Code.
- **Schlüssel ist der Nutzer:** Jede Zeile trägt `user_id`; ein Nutzer hat beliebig viele verknüpfte Konten (chess.com, Lichess, PGN-Upload). Konten werden **frei, ohne Nachweis** verknüpft.
- **Quellen:** chess.com, Lichess, PGN-Upload.
- **Analyse:** im Hintergrund; beim ersten Import fragt die App: Standard die neuesten 500 Partien zuerst, wahlweise alle. Ergebnisse sind beim nächsten Aufruf da. **Zwei Durchgänge:** alle Stellungen mit Tiefe 12, kritische Stellungen nochmal mit Tiefe 18 und 3 Kandidaten (MultiPV). Rechnen auf dem Server, der Browser rechnet mit, solange die App offen ist.
- **Filter:** alle Auswertungen frei nach Zeitkontrollen (Bullet, Blitz, Rapid, Daily und jede Kombination), Zeitraum, Farbe und Opening.
- **Zugklassen:** volle Skala mit eigenen, dokumentierten Regeln.
- **Nutzen:** Insights-Seite mit Taktik-Puzzles und KI-Coach.

**Schema (Sternschema, Grundlage für L1):**
| Tabelle | Inhalt |
|---|---|
| `dim_user` | interne `user_id` (UUID), Anzeigename; lokal ein automatischer Nutzer |
| `dim_account` | `account_id`, `user_id`, Plattform, Name, letzter Import |
| `dim_opening` | ECO, Name (englisch wie I19), Familie, Repertoire-Opening falls zugeordnet |
| `dim_time_control` | Klasse (bullet/blitz/rapid/daily), Grundzeit, Inkrement |
| `raw_game` | Rohdaten unverändert (JSON/PGN), Quelle, Abrufzeit; nichts geht verloren, alles ist neu berechenbar |
| `fact_game` | eine Zeile je Partie und Nutzer: Farbe, Ergebnis, Ratings, Elo-Abstand, Opening, Buch verlassen bei Zug n, Endzeit, Länge, Abbruchart |
| `fact_move` | eine Zeile je Halbzug: SAN, UCI, FEN, Stellungs-Hash, Uhrzeit (`%clk`) und verbrauchte Zeit, Material, Phase |
| `fact_eval` | Bewertung je Stellung (Stellungs-Hash, Engine-Version, Tiefe, bester Zug, MultiPV); über alle Nutzer geteilt, damit Opening-Stellungen nur einmal gerechnet werden |
| `fact_move_class` | Zugklasse je Halbzug (L5), mit Version der Regeln |
| `fact_motif` | Taktik-Ereignis (L6): Motiv, verpasst/übersehen/genutzt, Halbzug, Gewinnchance vorher/nachher |
| `fact_endgame` | Endspielphase (L7): ab Halbzug, Typ, Material-Signatur, Bewertung beim Eintritt, Ergebnis |
| `fact_structure` | Bauernstruktur-Ereignisse (L8) |
Ableitungen (Winrates, Quoten) sind Views oder Abfragen, keine gespeicherten Zahlen. Jede Analyse-Tabelle trägt eine Versionsnummer; ändert sich eine Regel, wird nur diese Ebene neu gerechnet.

### L1 ⚠ Warehouse: Schema, lokaler Nutzer, Import
- Modul `backend/opening_trainer/warehouse/` (DuckDB, versionierte Schema-Migrationen), Schema wie oben (`fact_eval`, `fact_move_class`, `fact_motif`, `fact_endgame`, `fact_structure` schon angelegt, gefüllt erst in L4–L8).
- Lokaler Nutzer wird automatisch angelegt; chess.com-Partien aus dem bestehenden Cache (`chesscom.py`, `chesscom_cache.py`) und neue Abrufe landen idempotent im Warehouse (Partie-ID + `user_id` eindeutig, zweiter Import ändert nichts).
- Uhrzeiten aus `%clk` und Stellungs-Hash je Halbzug; Opening-Zuordnung wie heute (Buch, I19).
- Befehl `uv run trainer warehouse import [--user …]` und Aufruf nach jedem Sync.
- **Fertig, wenn** ein Import von mehreren Tausend Partien unter einer Minute läuft (ohne Engine), ein zweiter Import nichts verändert und Tests das Schema und den Import abdecken.

### L2 Lichess-Import und PGN-Upload
- Lichess über die öffentliche API (`/api/games/user/{name}`, PGN mit Uhrzeiten, inkrementell ab der letzten Partie); PGN-Upload über einen Endpunkt mit Größenlimit, eigener Kontotyp „Upload“.
- **Fertig, wenn** dieselben Auswertungen über alle Quellen gemeinsam oder je Konto laufen.

### L3 Opening-Auswertungen
- API `GET /api/insights/openings` mit Filtern `time_class` (mehrfach, jede Kombination), `from`/`to`, `color`, `account`; liefert je Opening Partien, Siege/Remis/Niederlagen, Score, Ø-Elo-Abstand, Buch verlassen bei Zug n, Score nach Abweichen vom Buch. Dazu Winrate nach Elo-Abstand (Stufen), Tageszeit, Wochentag, Partielänge.
- **Fertig, wenn** jede Filterkombination getestet ist und die Antwort bei 10.000 Partien unter 200 ms kommt.

### L4 ⚠ Analyse-Worker
- Warteschlange im Backend, läuft im Hintergrund weiter und setzt nach einem Neustart fort; Reihenfolge neueste zuerst; Umfang „neueste 500“ (Standard) oder „alle“, abgefragt beim ersten Import, änderbar in den Einstellungen.
- Durchgang 1: alle Stellungen Tiefe 12 (Engine wie `accuracy.py`). Durchgang 2: kritische Stellungen (Sprung der Gewinnchance ≥ 10 %, Opfer, nur ein Zug hält die Bewertung) mit Tiefe 18 und MultiPV 3.
- `fact_eval` je Stellungs-Hash und Engine-Version, über Nutzer geteilt. Browser hilft: Endpunkt nimmt Bewertungen aus der Browser-Engine an (gleiche Engine-Version, Plausibilitätsprüfung).
- Status-API (wie viele Partien analysiert, geschätzte Restzeit) für die Oberfläche.
- **Fertig, wenn** der Worker nach Abbruch fortsetzt, keine Stellung doppelt rechnet und die Oberfläche den Fortschritt zeigt.

### L5 ⚠ Zugklassen
- Volle Skala: **Brilliant**, **Kritisch** (der Zug, der den Vorteil sichert oder die Partie entscheidet), **Only Move** (einziger Zug, der die Bewertung hält), **Bester**, **Gut**, **Ungenau**, **Fehler**, **Patzer**, **Verpasst** (Gewinn oder Taktik nicht genutzt), **Buch**.
- Jede Klasse mit fester Regel über Gewinnchance (wie `accuracy.py`) und MultiPV, dokumentiert in `docs/anforderungen/` und als Testvektoren. Brilliant z. B.: Figurenopfer, bester oder fast bester Zug, Stellung danach nicht schlechter als gut, nicht schon völlig gewonnen.
- **Fertig, wenn** jede Klasse Testfälle aus echten Stellungen hat und die Verteilung über eine Stichprobe plausibel ist.

### L6 ⚠ Taktik-Motive
- Erkennung mit python-chess auf der besten Engine-Linie bzw. dem gespielten Zug: **Gabel**, **Fesselung** (absolut und relativ), **Spieß**, **Abzug**, **hängende Figur**, **verpasstes Matt**, **Grundreihe**, **Greek Gift** (Lxh7+/Lxh2+ mit Springer und Dame), **falsche Abtauschreihenfolge** (Static Exchange Evaluation: andere Reihenfolge hätte Material gewonnen).
- Je Motiv drei Richtungen: selbst verpasst, vom Gegner übersehen, selbst übersehen (Gegner hat es genutzt). Nuancen speichern (Figur, Ziel, Materialgewinn, Halbzug, Zeit auf der Uhr).
- **Fertig, wenn** jedes Motiv Testfälle hat und die Auswertung „verpasste Gabeln je 100 Partien“ je Filter liefert.

### L7 Endspiele
- Endspielbeginn nach Material (keine Damen oder wenig Leichtfiguren, Regel dokumentiert), Typ (Bauern, Turm, Leichtfigur, Dame, gemischt) und Material-Signatur (z. B. „T+B gegen T“).
- Score je Typ; **Verwertung** (gewonnen bei Bewertung ≥ +2 beim Eintritt) und **Halten** (nicht verloren bei ≤ −2); Vergleich mit dem eigenen Durchschnitt (z. B. „Turmendspiele: 61 % gegenüber 52 % insgesamt“).
- **Fertig, wenn** die Auswertung „mit Türmen besser?“ als Abfrage mit Filtern läuft.

### L8 Bauernstruktur, Entwicklung und Zeitnot
- Bauernstruktur: Doppelbauern, isolierte, rückständige Bauern und Bauerninseln je Halbzug; Ereignis nur, wenn der eigene Zug sie verursacht (nicht erzwungen); Zusammenhang mit dem Ergebnis.
- **Entwicklungszüge:** Zahl unentwickelter Figuren nach Zug 10, Rochade-Zeitpunkt, frühe Damenzüge, mehrfach gezogene Figuren im Opening.
- **Zeitnot:** Fehler und Patzer nach verbleibender Zeit (z. B. unter 10 % der Grundzeit), Zeitverbrauch je Phase.
- **Fertig, wenn** jede Kennzahl getestet und über die Filter abrufbar ist.

### L9 Insights-Seite
- Neue Seite in der App-Leiste: Filterleiste (Zeitkontrollen als Mehrfachauswahl, Zeitraum, Farbe, Konto, Opening), KPI-Leiste, Abschnitte Openings, Fehler und Zugklassen, Taktik, Endspiele, Struktur und Zeit; jeder Wert führt per Drill-down zu den Partien und von dort zur Stellung auf dem Brett (mit Pfeilen aus `Board.svelte`).
- Design nach `docs/DESIGN.md` und ANFORDERUNGEN 10 (knappe Texte, ohne Seiten-Scrollen auf dem Desktop, Skills `ui-ux-pro-max`, `design-taste-frontend`, `taste-copywriting`); zeigt an, auf wie vielen analysierten Partien eine Zahl beruht.
- **Fertig, wenn** jede Kennzahl aus L3, L5–L8 mit Filter und Drill-down erreichbar ist.

### L10 Taktik-Puzzles
- Je Taktik-Thema (aus L6) zuerst gepflegte Musterstellungen mit kurzer Erklärung in der Sprechblase und Pfeilen (Inhalte wie `content/`, mit `validate` geprüft), danach **dasselbe Thema in den eigenen Partien**: Stellungen, in denen man es verpasst oder übersehen hat, als Aufgabe.
- Lösen wie im Trainer (Zug spielen, Feedback, Tipp); Wiederholung nach dem Verfahren aus C3; erreichbar von der Insights-Seite („Gabeln: 14 verpasst → üben“).
- **Fertig, wenn** mindestens 5 Themen mit je 5 Musterstellungen und eigene Stellungen aus dem Warehouse spielbar sind.

### L11 KI-Coach
- Der KI-Chat (F1, `llm.py`) bekommt auf Wunsch eine kompakte Zusammenfassung der Auswertungen (gefiltert wie die Insights-Seite) als Kontext und erklärt Muster mit Beispielpartien; Datenmenge begrenzt, keine Rohdaten.
- **Fertig, wenn** der Chat auf „Warum verliere ich Turmendspiele?“ mit Zahlen und Links zu eigenen Partien antwortet.

---

## M: Runde 6, Nutzer und Login (21.12.2026, nach L3)
**Login gestrichen (Tom, 21.12.2026):** Alle weiteren Login-Arbeiten (Daten je Nutzer, Passkeys, Mailversand, Konto exportieren und löschen) sind gestrichen, ihre Branches gelöscht. M1, M2 und M2b waren schon in `main`; M7 hat den Login-Code am 21.12.2026 entfernt, es bleiben lokaler Nutzer und Einstellungen.

**Entscheidungen (21.12.2026):** Lokal läuft die App weiter **ohne Login** mit einem automatischen lokalen Nutzer; auf einem Server mit Konten. Anmeldung **hybrid in Stufen:** zuerst E-Mail und Passwort, dann Passkeys als zusätzliche Anmeldeart, mit Mailversand auch Magic-Link und Passwort zurücksetzen; ein Konto kann mehrere Anmeldearten haben. Die Login-Seite bietet „Mit Passkey anmelden“ oder E-Mail und Passwort. Zuerst die Datenbank, dann der Login.

### M1 ⚠ Nutzermodell
- SQLite über SQLAlchemy mit Alembic-Migrationen (später Postgres ohne Code-Änderung): `users`, `credentials` (Art: Passwort/Passkey), `sessions`, `linked_accounts` (frei verknüpfbar, ohne Nachweis), `user_settings`.
- Einstellung `OPENING_TRAINER_MODE=local|server`: lokal automatischer Nutzer ohne Login, Server mit Pflicht zur Anmeldung. Die `user_id` ist dieselbe wie im Warehouse (L1).
- **Fertig, wenn** alle bestehenden Endpunkte im lokalen Modus unverändert funktionieren und im Server-Modus ohne Sitzung 401 liefern.

### M2 Login mit E-Mail und Passwort
- Registrieren, anmelden, abmelden; Passwort mit argon2id; Sitzung serverseitig, Cookie `HttpOnly`, `Secure`, `SameSite=Lax`; Origin-Prüfung gegen CSRF (an `security.py` anschließen); Ratenbegrenzung bei Fehlversuchen; kein Token im localStorage.
- Login-Seite im Design der App.
- **Fertig, wenn** Tests Anmeldung, Abmeldung, falsches Passwort, Ratenbegrenzung und CSRF abdecken.


---

## N: Runde 7, Design vereinheitlichen (21.12.2026)
**Wunsch des Nutzers:** Das Design auf Abweichungen prüfen und alle Komponenten gleich aufziehen, besonders die Buttons: gleiche Paddings, gleiche Abstände, gleiche Farben, gleiche Zustände. Dazu ordentliche Animationen auf den Seiten und bei Seitenwechseln. Grundlage ist eine Design-Inventur (Buttons, Karten, Eingabefelder, feste Werte statt Tokens, Übergänge). Abgegrenzt von J6 (Sejat): Overflow-Messung, `impeccable detect`, Plan-Pfeil-Kontrast und Farbstein gehören nicht hierher.

### N1 Komponenten vereinheitlichen
- Eine Quelle je Komponente: Button-Varianten (primär, sekundär, ghost, Icon, Tab/Segment) und Größen (s, m) als globale Klassen oder Svelte-Komponente in `app.css` bzw. `components/`, lokale Kopien in den Seiten entfernen.
- Gleiche Höhe, Padding, Schrift, Rundung und Zustände (hover, active, focus-visible, disabled) für alle Buttons; Karten, Panels und Eingabefelder mit einem Standard aus den Tokens (`--s-*`, `--r-*`, `--e-*`, `--t-*`).
- Feste Farben, px-Werte und Abstände ohne Token in `.svelte`-Dateien durch Tokens ersetzen (Ausnahme: Brettfarben, 1px-Linien, Breakpoints).
- Aus Audit I–J mitnehmen: Perfektionieren bündig oben/unten ohne EvalBar (R7), festes Training schon ab 1024px statt 1101px (R8), Brotkrume und H1 aus `#/mixed` und `#/analyse` entfernen (R9), Trailing-Pfeile in Training, Opening-, Übersicht- und Rating-Seite weg (R10), König-Symbol in der linken Spalte sichtbar (R11), Menü- und Hilfe-Button mindestens 2,75rem hoch (I2).
- **Fertig, wenn** jede Button-Art in einer Datei definiert ist, keine Seite eigene Button-Stile mehr hat und `npm run check`, Tests und Build grün sind.

### N2 Seitenwechsel und Seitenanimationen
- Ein Übergang für alle Seitenwechsel (View Transitions API mit Fallback ohne Animation), gleiche Dauer und Easing aus Bewegungs-Tokens (`--dur-*`, `--ease-*`, `--spring`), kein Layout-Springen; Elemente innerhalb der Seiten (Listen, Karten, Sprechblase) mit einheitlichem, dezentem Einblenden.
- Bei `prefers-reduced-motion` keine Bewegung, nur sofortiger Wechsel.
- **Fertig, wenn** alle Seitenwechsel denselben Übergang haben, nichts springt und reduzierte Bewegung überall greift.

---

## Nachträge aus dem Architektur-Review (21.12.2026)
Ein kritisches Review der Gruppen K, L und M hat Lücken gefunden (M3–M6 seit 21.12.2026 gestrichen). Diese Punkte gelten zusätzlich zu den Task-Texten oben:
- **L1:** Alle neuen Endpunkte hängen an einer Abhängigkeit `current_user()` (lokal: lokaler Nutzer, später M1); Konten nur über `account_id`, die dem Nutzer gehören muss (kein IDOR). Master der `user_id` ist SQLite/Postgres, `dim_user` nur Spiegel; die lokale UUID steht in `data/local-user.json`. `raw_game` eindeutig über `(platform, platform_game_id)` ohne `user_id`, `fact_game` über `(user_id, game_key)`; nur Standardschach ab Startstellung, Rest mit Status `skipped`. Alle Zeiten in UTC, Tageszeit über die Zeitzone des Nutzers.
- **DuckDB:** Genau ein Prozess schreibt; Web-Prozess mit Threads und je einem Cursor, Warteschlange in SQLite/Postgres (P3), uvicorn mit einem Worker, bis P3 steht.
- **L2:** PGN-Upload höchstens 20 MB bzw. 10.000 Partien, 600 Halbzüge je Partie, gestreamt geparst, kein ZIP; der Nutzer wählt seinen Spielernamen; Lichess als NDJSON-Stream mit `since`-Cursor, bei 429 eine Minute warten. Ratings nur je Plattform vergleichen.
- **L3:** Jede Zahl trägt n; unter 10 grau mit Hinweis. Score = Sieg 1, Remis ½.
- **L4:** Braucht P12 (Engine-Entscheidung) und im Server-Modus P3. Durchgang 1 mit Tiefe 12 und MultiPV 2 ohne Zeitgrenze (sonst ist „Only Move“ nicht erkennbar); „Opfer“ = Materialbilanz sinkt nach 2 Halbzügen um ≥ 2. Bewertungen aus dem Browser nur in `fact_eval_contrib` des Nutzers, in die gemeinsame `fact_eval` nur Serverwerte oder vom Server nachgerechnete Stichproben; lokal ist die Browser-Hilfe aus. Vorhandene Bewertungen (Lichess `evals`, I1) übernehmen. Kontingent und Round-Robin im Server-Modus.
- **L5:** Eine Quelle für die Klassenregeln (gemeinsame Testvektoren mit I9). Plausibel heißt auf 200 Partien: Brilliant < 0,5 %, Patzer 1–5 %.
- **L6:** Eigenes SEE-Modul; je Motiv 30 markierte Stellungen, Präzision ≥ 80 %, Trefferquote ≥ 60 %; nur werten ab ≥ 15 % Gewinnchance.
- **L7/L8:** Schwellen über die Gewinnchance (≥ 75 % / ≤ 25 %); „erzwungen“ = jede Alternative verliert ≥ 10 %.
- **L9:** braucht L3 und I9; Abschnitte für L5–L8 erscheinen als leerer Zustand, bis Daten da sind; Abschnitte als Tabs, damit nichts scrollt.
- **L10:** Jeder Zug innerhalb von 5 % Gewinnchance des besten zählt als richtig.
- **L11:** Im Kontext nur Kennzahlen und Partie-IDs, keine freien Texte aus PGN; im Server-Modus nur nach Einwilligung („geht an Anthropic“), Budget je Nutzer.
- **M1:** `local` startet nur auf Loopback; `server` nur mit `PUBLIC_BASE_URL` (https), Secret, Hosts ohne `*`; öffentlich sind nur SPA, `/api/auth/*`, `/healthz`. Migrationen in der CI gegen SQLite und Postgres.
- **M2:** Im Server-Modus verlangt jede schreibende Anfrage `Origin` oder `Sec-Fetch-Site: same-origin`. Cookie `__Host-session`, neue Sitzungs-ID nach Login, nur Hash gespeichert, Ablauf 1/30/90 Tage, „Überall abmelden“. Gleiche Antwort und Laufzeit, ob die E-Mail existiert. Ratenbegrenzung in der Datenbank. Passwort ≥ 12 Zeichen ohne Komplexitätsregeln. Registrierung auf dem Server geschlossen, bis M5 steht.
- **K1:** Engine im Backend-Job installiert, `pytest -rs` (umgesetzt). **K6:** Branch-Schutz heißt: Vorschau-Branch per Pull Request nach `main` (CLAUDE.md und ANFORDERUNGEN 11 dann anpassen).

## O: Runde 7, Funde aus den Audits (21.12.2026)
Drei Prüfungen haben A–J gegen den Code abgeglichen. Alle Tasks sind im Kern umgesetzt; diese Fehler und Lücken bleiben:
### O1 Wertung gegen Maia
- Engine-Ausfall oder Zeitüberschreitung → Partie nicht werten, „Stellung nicht bewertet“; Matt als Matt durchreichen und anzeigen; „Analyse“ je Partie auf der Rating-Seite öffnet die Partie; Opening-Name statt ID im Ergebnis; Zeitpunkt statt UTC-Tag; kein Zufallszug des Gegners vor Halbzug 10.
### O2 Robustheit
- Import (`normalize`) baut Rating, Wiederholung und Sterne sicher neu auf; Router fängt kaputte URLs ab; Maia versucht es nach einem Ladefehler erneut; Wiederholen steigt höchstens einmal pro Linie und Tag; Zahl fälliger Linien am Desktop-Reiter; toter Code entfernt.
### O3 Kleine Sicherheitslücken
- `max_length` je Listeneintrag (SAN/UCI, `pv`, Ideen), Body-Limit als Middleware vor dem Parsen, `docs_url`/`openapi_url` aus, `.env*` in `.gitignore`, Semaphore für gleichzeitige Chat-Anfragen, `weights` nur endliche Zahlen, Antwort-Cache begrenzt, Spoiler-Leck: im Modus „Wiederholen“ gehen Opening und Variation nicht an den Chat.
### O4 Meine Partien
- „Analyse“ öffnet die Partie (I9), Zeitraumfilter nach lokalen Tagen, Sync nicht bei jedem Filterwechsel, `.sw`/`.dot`-Duplikate durch `SideDot` und globale Regeln ersetzt.
### O5 Doku-Abgleich
- ⬜ in `docs/anforderungen/*.md` für fertige Tasks auf ✅; G1, G2, H3 und B2/E4 an J2, E5 und J4 angleichen.
### O6 E2E-Daten trennen (Audit I–J, R2)
- `playwright.config.ts` und `e2e.yml` starten den Server mit `OPENING_TRAINER_DATA`, `OPENING_TRAINER_CACHE` und `OPENING_TRAINER_OFFLINE` auf ein Temp-Verzeichnis. Der falsche Testzug wird aus der Linie gewählt, nicht fest `a2a3`.
### O7 Fortschritts-Spiegel absichern (R1, R3)
- Vor dem ersten PUT einer Sitzung `GET /api/progress`; ist der Backend-Stand größer als der lokale, nicht spiegeln, sondern den Wiederherstellen-Banner dauerhaft zeigen. Backend: `v==2` prüfen, Kopie `progress.json.bak`, eigener `.tmp`-Name je Schreiber.
### O8 Falscher-Zug-Erklärung (I4, R5)
- Eine Suche mit höchstens 400 ms statt zwei mit je 350 ms; die Engine hält eigene Warteplätze für Erklärung und Bewertungsleiste oder startet `trainEval` erst danach. Kommt kein Ergebnis, einmal neu versuchen, sonst ruhige Kurzform.
### O9 Kleinkram (I6, I11, I14, R6, R12, R16)
- `branchShares` normalisiert wiederholt, bis kein Zweig unter 10 % liegt; `learn` und `analyse` haben einen Tab in der AppBar; Aktivitätsraster mit Tageswerten für Tastatur und Screenreader; eigene Antwortlinien 4–6 Halbzüge; `_raw_memo` in `chesscom_cache.py` begrenzt; Rating-Seite öffnet Partien über `openAnalysis` (Ergänzung zu O4).

### Notizen zum Merge vom 21.12.2026 (vorschau/2026-12-21-d → `main`)
- **M1:** Lokal startet die App nur noch auf Loopback; für `--host 0.0.0.0` braucht es `OPENING_TRAINER_ALLOW_REMOTE=1` (im Docker-Image gesetzt). Im Server-Modus sind nur Oberfläche, `/healthz` und `/api/auth/*` öffentlich.
- **L2/O3:** Body-Limit für `/api/warehouse/upload` auf 21 MB angehoben (Upload erlaubt 20 MB). Upload ohne `TimeControl` hat die Zeitklasse `unknown`; Lichess-Klassen stehen in `dim_time_control.platform_class`.
- **Für M2 offen (aus M1):** in M2/M2b erledigt; der Teil zu M3 (Daten je `user_id`) ist mit dem Login gestrichen. Achtung: `import_after_sync` schreibt Partien weiter dem lokalen Nutzer zu.
- **Aufräumen später:** `warehouse/ingest.py` (L2) und `importer.py` (L1) zusammenlegen.

### Notizen zum Merge vom 21.12.2026 (vorschau/2026-12-21-e → `main`, cb3b7eb)
- **K5:** Trivy prüft das Image nur noch auf Schwachstellen (`scanners: vuln`). Der Secret-Scan meldete Muster in Docstrings des anthropic-SDK als CRITICAL (Fehlalarm). Secrets im Repo prüft gitleaks. Bei Fehlern schreibt der Job jeden Fund als Annotation (öffentlich lesbar).
- **P12 → L4:** natives SF19 per python-chess, Prozesse à Threads=1; Browser-Werte (WASM lite) nicht in `fact_eval`. Offen: Bezug des nativen Binaries (Download oder Docker-Image).
- **M2 offen:** Client-IP hinter Proxy (`--proxy-headers`), Aufräumen abgelaufener Sitzungen, Button „Überall abmelden“ (Konto-Seite), E2E-Test im Server-Modus, CSRF-Pflicht dokumentieren. Abweichungen: Passwort ≥ 12 Zeichen (Review), doppelte E-Mail → 409, Registrierung bis M5 zu.

## U: Runde 8, Opening-Puzzles (21.12.2026)

### U1 Opening-Puzzles
**Wunsch des Nutzers:** Puzzles mitten aus einem Opening, mit Namen von Opening und Variation; man findet den nächsten Buchzug. Openings auswählbar, danach unbegrenzt. Regeln: ANFORDERUNGEN 4.12.
- Puzzles entstehen im Frontend aus dem Zugbaum von `/api/mixed` (`puzzle-core.ts`), keine Backend-Änderung.
- Seite `PuzzlePage.svelte`, Routen `#/puzzles`, `#/puzzles/s/<ids>`, `#/puzzles/go/<ids>`; Statistik in `progress.puzzles`.
- **Fertig, wenn** vitest für `puzzle-core` grün ist, ein falsch gelöstes Puzzle wiederkommt und Auswahl und Statistik das Neuladen überstehen.

## P: Runde 7, Betrieb, Sicherheit und Recht
Aus dem Architektur-Review; nötig, bevor die App öffentlich als Webanwendung läuft. Details je Task stehen im Review-Text oben (Nachträge) und werden beim Start der Task ausgeschrieben. **Entscheidung Tom (21.12.2026):** Die chess.com-Sounds bleiben im Repo, obwohl es öffentlich ist (Risiko S11 bleibt dokumentiert).

## U2: Konto-Symbol, „Meine Partien“ geht in Insights auf ✅ (21.12.2026)
**Wunsch des Nutzers:** ein Reiter statt zwei; chess.com-Name hinter einem Konto-Symbol mit Profilbild; Insights entsloppt. Regeln: ANFORDERUNGEN 13. Damit sind die Teile von P11 und N3b, die die Seite „Meine Partien“ betreffen, überholt; der Reiter „Repertoire“ liest noch direkt die chess.com-Partien (P11 bleibt offen).

## N: Entscheidungen zur Design-Inventur (21.12.2026)
Die Inventur hat gezeigt: keine einheitliche Button-Basis (8 lokale Größen, 10 `all: unset`-Resets, Höhen von 1,5 bis 3 rem), 15 verschiedene Dauern und 5 Easings, kein Seitenwechsel-Übergang, Duplikate zwischen Trainings- und Spielseite, feste Farben statt Tokens. Für N1/N2 gilt (Entscheidung Claude im Auftrag von Tom, „Freilauf“; Tom kann jederzeit umentscheiden):
1. **Textbuttons bleiben Pillen** (Toms Entscheidung aus 10.1 hat Vorrang vor DESIGN.md §6); Icon-Buttons quadratisch mit `--r-s`, Schließen/Leeren rund.
2. **Zeilen und Karten ohne Schatten und ohne Verschiebung** beim Hover, nur Fläche und Rahmen (DESIGN.md, wie die Startkarten).
3. **Breadcrumbs entfallen** (DESIGN.md §3 ist verbindlich).
4. **Seitenwechsel per View Transitions API** mit Fallback; AppBar steht still, Richtung vorwärts/zurück/Tab, raus 140 ms, rein 220 ms, ohne Blur; bei reduzierter Bewegung kein Übergang.
5. Neue Tokens: Steuerhöhen `--ctl-s/m/l` (2,25/2,75/3 rem, Tap-Ziel mindestens 44 px), `--t-base`, `--focus`, Dauern `--dur-1…4`, Kurven `--ease-out`, `--ease-in-out`, `--spring`, `--spring-soft`; Legacy-Aliase (`--sp-*`, `--fs-*`, `--r-sm/md/lg`) werden migriert und entfernt; Breakpoints 600, 760, 1024, 1100.
6. Ablauf: N1a Fundament (`app.css`, `App.svelte`, Router, gemeinsame Komponente für Trainings- und Spielseite) zuerst, dann N1b Komponenten und Spielseiten und N1c Übersichtsseiten parallel, N2 danach.

## Folgeaufgaben aus Vorschau g (21.12.2026)
Gefunden beim Zusammenführen von M2, P4, P7, P9, N3, L9 und beim Abschluss von L4 und L3b.

| Nr | Aufgabe | Abh. | Größe | Status |
|---|---|---|---|---|
| L9b | Insights je Opening: Muster-Diagramme mit dem neuen `opening`-Filter, Partienliste mit Sprung zur Partie, chess.com-Sync-Knopf auf der Insights-Seite | L3b, L9 | M | ✅ |
| L4b | Analyse in der Oberfläche: Umfang beim ersten Import abfragen (neueste 500 oder alle), Fortschritt und Restzeit anzeigen | L4 | S | ✅ |
| L4c | ⚠ Server-Modus: Worker als eigener Prozess trotz DuckDB-Einzelschreiber (Lese-Snapshot oder alle Schreibvorgänge als Jobs); vorhandene Lichess-Bewertungen übernehmen; Kontingent je Nutzer | L4, P3 | M | gestrichen (nur lokal ohne Login, 9.7) |
| L12 | `ingest.py` und `importer.py` zusammenführen (ein Importweg); öffentliche Warehouse-Prüffunktion für `/readyz` (P4) | L2, P4 | S | ✅ (22.12.2026) |
| M2b | Login-Nachträge: Proxy-Header (echte Client-IP für Rate-Limit), Aufräumen abgelaufener Sitzungen, „Überall abmelden“, E2E-Test im Server-Modus | M2 | S | entfernt (M7) |
| N3b | Letzte Breakpoints vereinheitlichen: AppBar 900 → 1024 oder 760, Meine Partien 960 → 1024 | N3 | S | ✅ (21.12.2026; AppBar und Insights 1023, Taktik 760, Hilfe 599; „Meine Partien 960“ gab es nicht mehr) |
| L5b | Schwellen der Zugklassen entscheiden: 10/20/30 Prozentpunkte (heute, wie I9) oder 5/10/15 wie Lichess; danach Analyse-Seite und Warehouse gemeinsam umstellen und `CLASSIFY_VERSION` hochzählen | L5 | S | ✅ chess.com-Schwellen 5/10/20 (Entscheidung Tom 21.12.2026, Regelversion c2) |
| L5c | Plausibilität der Zugklassen an 200 echten Partien mit nativem Stockfish messen (Brillant < 0,5 %, Patzer 1–5 %); Testvektoren nach `frontend/src/lib/` als gemeinsame Quelle mit I9 | L5 | S | ⬜ |
| L9c | „Durchgehen“ aus der Partienliste: Züge je `game_key` per API, Analyse-Seite lädt eine Partie per Kennung (`#/analyse/<key>`) mit Zugklassen aus L5 | L5, L9b | M | ✅ |
| P5b | Online-Backup aus dem laufenden Server (Endpunkt oder nächtlicher Job mit `create_backup(warehouse=…)`), damit kein Stopp nötig ist | P5 | S | ⬜ |
| L13 | Insights-Oberfläche für L6–L8: Tabs „Taktik“ (Motive verpasst/zugelassen je 100 Partien), „Endspiele“ (Score, Verwertung, Halten je Typ), „Struktur“ (Merkmale, Strukturtypen, Entwicklung) und „Zeit“ (Phasen, Buch, Fehlerquote in Zeitnot) mit den vorhandenen Filtern | L6, L7, L8 | L | ✅ |
| L6b | Präzision und Trefferquote der Taktik-Motive messen (30 markierte Stellungen je Motiv, z. B. aus der Lichess-Puzzle-Datenbank, Q5); Ziel Präzision ≥ 80 %, Trefferquote ≥ 60 % | L6, Q5 | M | ✅ (Überlastung nur 10 % Trefferquote, dokumentiert) |
| L14 | Worker-Durchgänge als benannte Konstanten statt Nummern (1/2 Engine, 3 Zugklassen+Motive, 4 Endspiele, 5 Struktur) und eine Registry für Durchgänge ohne Engine, damit neue Auswertungen nicht `_chunk`, CLI und Neustart-Jobs einzeln anfassen | L5–L8 | S | ✅ |

## Freilauf 21.12.2026 abends: Welle und Funde

**Welle (parallel):** K9, N3b, V1 (dazu M3, M5 und begonnen M4, M6: alle gestrichen, siehe Gruppe M). **Bewusst zurückgestellt:**
- **K6 (Bestand aufräumen, Warnungen scharf):** berührt fast alle Dateien; erst, wenn K9, N3b, N3d und V1 in `main` sind, sonst Konflikte auf jedem Branch.
- **L10, L11:** warten auf die Verschlankung von Puzzles (V4) und Insights (V6), damit keine Funktion gebaut wird, die danach gestrichen wird.

| Nr | Aufgabe | Abh. | Größe | Status |
|---|---|---|---|---|
| K6b | Dependabot: TypeScript-Major-Sprünge ignorieren, solange typescript-eslint und svelte-check TypeScript 7 nicht unterstützen (PR #10 scheitert an `npm ERESOLVE`); danach PR #10 schließen | K6 | S | ✅ (21.12.2026); PR #10 danach schließen |
| K10 | Alte Agenten-Worktrees aufräumen: rund 50 Worktrees unter `.claude/worktrees/`, alle sauber und in `main`; `git worktree remove` und zugehörige lokale Branches löschen (nur auf Anweisung des Nutzers) | – | S | ⬜ |
| N3c | Tableiste zwischen 760 und 1023 px: Sie scrollt waagerecht mit versteckter Scrollleiste, bei 768 px sind „Gegen Maia“ und „Insights“ nicht zu sehen. Entscheidung Tom: Menü-Button schon unter 1024 px oder Verlauf am Rand als Hinweis auf weitere Tabs | N3b | S | ❓ |
| N3d | Menü-Button unter 760 px kürzt „Openings“ zu „Ope…“; Beschriftung muss vollständig passen | N3b | S | ✅ (21.12.2026; unter 600 px Streak und Hilfe im Menü-Panel; gemessen 320–600 px ohne Überlauf) |
| K7b | Deploy-Vorlage `docs/betrieb/k7-deploy-vorlage.md` und `docs/CYBERSECURITY_FINDINGS.md` an „kein Login, nur lokal“ anpassen (beschreiben noch Server-Modus, Secret und Login-Empfehlungen) | M7 | S | ✅ (22.12.2026) |
| S9 | Maia-Gewichte beim Laden prüfen (Prüfsumme gegen festen Wert, `weights_only` wo möglich), aus CYBERSECURITY_FINDINGS S9 | – | S | 🟡 auf `feature/s9-maia-pruefsumme` |
| S10 | `trainer` startet ohne `npm install`: nur `npm ci` und nur, wenn `node_modules` fehlt oder `package-lock.json` neuer ist (Findings S10) | – | S | 🟡 auf `feature/s10-npm-ci` |
| S15 | Fehlertexte nach außen: `HTTPException(400, str(e))` in `app.py` durch feste Meldungen ersetzen, Details nur ins Log (Findings S15) | – | S | 🟡 auf `feature/s15-fehlertexte` |
| M8 | Prüfen, ob `linked_accounts` und `users.deleted_at` noch gebraucht werden (App-Code nutzt `linked_accounts` nicht, nur Tests); sonst per Migration entfernen | M7 | S | ✅ (22.12.2026) |
| R1 | Inhalte-Nacharbeit der 35 neuen Openings (22.12.2026): einheitliche oder fehlende Tipps individuell schreiben (u. a. Philidor, Smith-Morra, Closed Sicilian, English, Modern, Alekhine), späte Züge gegen Theorie prüfen | Inhalte | M | ✅ (22.12.2026) |
| R2 | Linienauswahl gegen die Lichess-Online-Datenbank (Elo 1600–2000) prüfen: der Explorer verlangt seit Dezember 2026 ein Token; `LICHESS_TOKEN` setzen, `uv run trainer stats` neu laufen lassen, seltene Linien streichen und häufige ergänzen | R1 | S | ⬜ (Token von Tom nötig) |
| O10 | Unbekannte `/api`-Pfade lieferten 200 mit der Oberfläche (SPA-Fallback), jetzt 404 als JSON | M7 | S | 🟡 auf `feature/o10-api-404` |

## Y: Opening-Ausbau (Auswahl von Tom, 22.12.2026)

Grundlage ist die [Opening-Recherche](recherche/opening-vorschlaege.md): Tom hat die Schritte 1 bis 4 gewählt, wo sinnvoll für beide Farben. Alles zusammen kam über `feature/y1-openings-ausbau`: 434 neue Linien, danach 84 Openings mit 1.057 Variationen.

| ID | Task | braucht | Größe | Status |
|---|---|---|---|---|
| Y1 | 135 Linien für 34 vorhandene Openings: Antworten auf häufige Gegnerzüge, die bisher fehlten | Recherche | L | ✅ (23.12.2026) |
| Y2 | Schwarz nach 1.e4 e5: 10 neue Openings, 93 Linien (Ruy Lopez, Italian, Scotch, Four Knights, Vienna, King's Gambit, Bishop's Opening, Center Game und Danish, frühe Dame, Ponziani) | Y1 | L | ✅ (23.12.2026) |
| Y3 | Weiß mit 1.e4: 9 neue Openings, 93 Linien (gegen Caro-Kann, French, Sicilian, Pirc und Modern, Alekhine, Petrov, Philidor, Damiano/Elephant/Latvian, Owen/Nimzowitsch/St. George) | Y1 | L | ✅ (23.12.2026) |
| Y4 | 1.d4 und andere erste Züge: 13 neue Openings, 113 Linien (Weiß gegen Dutch, King's Indian, Grünfeld, Nimzo-Indian, Benoni und Benko, Budapest, Englund, seltene Antworten; Schwarz gegen London, d4-Systeme, English, Réti, Flankenzüge) | Y1 | L | ✅ (23.12.2026) |
| Y5 | Schritte 5 bis 7 der Recherche: übrige Ergänzungen (296 Linien), beliebte Systeme zum Selberwählen (271), Nische (108); vorher mit dem Bestand abgleichen, denn „Queen's Pawn Game“ und 67 weitere Linien kamen parallel dazu | Y1–Y4 | L | ⬜ (Auswahl von Tom nötig) |
