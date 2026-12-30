# Anforderungen: Inhalte, Technik, nächste Schritte

Teil der [Anforderungen](../ANFORDERUNGEN.md). Abschnittsnummern wie im Gesamtdokument, damit Verweise wie „10.5“ gültig bleiben.

## 8. Inhalte pflegen

### 8.1 Format ✅
- Ein Opening ist ein Ordner unter `content/<id>/` mit einer `opening.toml` (Name, Seite, Beschreibung, Gruppen, Variationen mit Titel, Einleitung, vorgespielten Zügen und Zusammenfassung) und **einer PGN-Datei pro Variation**.
- Die PGN-Dateien werden **in der Analyse von chess.com gepflegt und exportiert**. Das hat der Nutzer entschieden, nicht Lichess-Studien.
- Was in der PGN-Datei steht:
  - **Hauptlinie** = die zu lernende Zugfolge,
  - **Kommentar nach einem Zug** = Idee des Zuges,
  - **Tipp:** `[%hint …]` oder als Fallback `Tipp: …` am Ende des Kommentars,
  - **Pfeile und Felder:** `[%cal Gd4e5]`, `[%csl Ye5]`,
  - **Nebenvariante zum eigenen Zug** = Alternative, mit `?`, `??` oder `?!` als Fehler, sonst „auch spielbar“, und mit dem Kommentar als Erklärung.
- **Übersicht:** `overview.md` (Markdown mit ```brett-Blöcken) und die erzeugte `stats.json`, siehe 3.2a.
- **Unter-Openings:** `parent = "<id>"` und `parent_group = "<gruppe des eltern-openings>"` in der `opening.toml`. Nur eine Ebene; die Seite darf vom Eltern-Opening abweichen.
- Die genaue Beschreibung steht in [content/README.md](../../content/README.md).

### 8.1a Stellung auf der Opening-Seite (`position`) ✅ (Task X1, seit Z7 für die Opening-Seite)
Die Opening-Seite (3.2) spielt die gemeinsamen Züge aller Variationen vor. Bei Aufbau-Systemen ist das zu kurz; dann legt `position = "1.d4 d5 2.Bf4"` in der `opening.toml` die Stellung fest (London, Colle, Königsindisch). `validate` meldet einen Fehler, wenn keine Variation so beginnt. `/api/openings` liefert dazu alle Variationstitel (`titles`) für die Suche, `/api/openings/<id>` je Variation den Buchnamen (`book_name`).

### 8.2 Prüfung ✅
`uv run trainer validate` prüft auf legale Züge, fehlende Tipps, fehlende Zusammenfassungen, doppelte IDs und Stellungen mit zwei eigenen Repertoire-Zügen.

Zusätzlich (seit 19.12.2026) werden die **Pläne** geprüft:
- **Fehler:** Ein Pfeil in einem Plan beginnt in der Endstellung auf einem leeren Feld, auf einer Figur der falschen Seite (eigene Pläne = Figuren des Lernenden, Gegner-Pläne = Figuren des Gegners) oder zeigt in eine Richtung, die die Figur nie ziehen könnte. Die Richtung wird auf leerem Brett geprüft, Pfeile dürfen also durch Figuren hindurchgehen („Lb2 drückt auf g7“). Rochade gilt als Königspfeil (e1-g1, e8-c8).
- **Warnung:** mehr als 3 Pläne pro Seite, ein Plan mit mehr als 10 Wörtern, ein Pfeil in einem Zugkommentar, der auf einem leeren Feld beginnt.
- Ein Test (`tests/test_content.py`) stellt sicher, dass die mitgelieferten Inhalte keine Plan-Fehler haben.

### 8.3 Aktueller Inhalt
- **Pirc-Verteidigung** (Schwarz): 40 Variationen in 9 Gruppen, automatisch aus der POC übernommen ([tools/convert_poc.py](../../tools/convert_poc.py)). Die **Pläne aller 40 Variationen sind am 19.12.2026 neu geschrieben**: kurz, mit Pfeilen und Feldern, gegen die Endstellung geprüft. Dabei korrigiert: Aussagen, die zur Endstellung nicht passten (z. B. „nach dem Damentausch“ in n4, obwohl Schwarz die Dame noch hat; „Dd3 gegen h7“ in n3, obwohl g6 die Diagonale sperrt; „...Kf8-e7“ in k3, obwohl der Turm auf f8 steht). Bei den Fallen-Variationen mit Weiß (o8, k6, a5, t1) und der Musterpartie (m2) steht die Lehre als Kernidee in `why`.
- **Danish Gambit** (Weiß): 11 Variationen (angenommen, abgelehnt), darunter die Fallen 9...Sxe4?? (Matt auf g7) und 5...Dg5?. Kein Entwurf mehr.
- Neu am 19.12.2026, je 8–14 Variationen, alle mit Stockfish geprüft (eigene Züge höchstens ca. 0,7 Bauern schlechter als der beste Zug; grobe Gegnerfehler nur in Linien mit „Falle“ im Titel):
  - Weiß: **Vienna Gambit** (14), **Italienische Partie** (10, mit Evans-Gambit, Zweispringerspiel, Fallen), **Königsgambit** (11), **Damengambit** (13, mit Slawisch, Albin, Tschigorin), **Center Game** (8, Unter-Opening des Danish Gambit, Gruppe „Statt 3.c3“), **Alien Gambit** (10, Witty Alien 5.Sg5/6.Sxf7 und Martian Gambit; Unter-Opening von Caro-Kann, objektiv riskant), **Alapin-Variante** (13, Unter-Opening von Sizilianisch).
  - Schwarz: **Französisch** (11), **Sizilianisch** (12, Najdorf und Anti-Sizilianer), **Caro-Kann** (11, inkl. Widerlegung des Martian Gambit), **Englund-Gambit** (8, objektiv schlecht, mit der Falle ...Dc1#), **Königsindisch** (10).
  - Seiten nach Entscheidung des Nutzers. Wo zwei eigene Züge in derselben Stellung kollidierten, wurde eine Linie umgebaut oder gestrichen; einzige bekannte Warnung: Italienisch (c3 gegen b4 beim Evans).
- **Opening-Ausbau vom 23.12.2026** (Tasks Y1–Y4, Auswahl des Nutzers aus der [Recherche](../recherche/opening-vorschlaege.md)): 434 neue Linien, davon 135 in 34 vorhandenen Openings und 299 in 32 neuen Openings. Danach 84 Openings mit 1.057 Variationen.
  - **Beide Farben:** Viele Openings gibt es jetzt aus Sicht von Weiß und von Schwarz. Die zweite Sicht ist ein eigenes Opening mit demselben Namen, der Farbpunkt zeigt die Seite (Vorbild Scandinavian Defense). Sie hängt als Unter-Opening in der Gruppe „Mit Weiß spielen“ bzw. „Mit Schwarz spielen“ (`parent_group = "andere-seite"`). Je Seite bleibt ein Name eindeutig, weil Insights Partien über Name und Seite zuordnet.
  - **Auswahl der Züge:** nach Häufigkeit in echten Partien, eigene Züge mit Stockfish geprüft. Bewusst schwächere Gambit-Züge sagt der Text offen. Grobe Gegnerfehler stehen in Linien mit „(Falle)“ im Titel oder werden im Kommentar als Fehler benannt.
  - **Zugumstellungen** zwischen Openings sind gewollt: Dieselbe Stellung kann über verschiedene Zugfolgen vorkommen.
  - Gestrichen: zwei Linien für Caro-Kann (2.Lc4 mit 4...Sf6, 2.Sf3 mit 3.e5 Lg4), weil dort inzwischen ein anderer eigener Zug gepflegt wird.
- **Seit 30.12.2026 (Task Z1): 126 Openings mit 3.215 Variationen**, dazu je Opening 4 Kapitel, eine Partie und 7 Linien zum Vertiefen (4.13).

### 8.4 Offen ⬜
- Noch ungeklärt ist, ob chess.com beim Export `[%hint …]` und Pfeile behält. Dafür braucht es eine **echte Export-Datei von chess.com**. Danach wird der Import angepasst.
- In der Zusammenfassung fehlen bei Pirc noch „Warum“ und „So geht es weiter“.
- Für einige Pirc-Züge fehlen eigene Tipps (Warnungen in `validate`).

---

## 9. Technische Anforderungen

### 9.1 Betrieb ✅
- **Local-first:** Die App wird zunächst von Einzelpersonen lokal betrieben. Sie muss **einfach zu starten** sein: `uv run trainer` baut beim ersten Mal das Frontend, startet den Server auf `http://127.0.0.1:8000` und öffnet den Browser.
- **Nur lokal ohne Anmeldung (Tom, 21.12.2026, M7):** Kein Server-Modus und keine Konten. Das Docker-Image ist für den eigenen Rechner gedacht (Port an 127.0.0.1); wer die App ins Netz stellt, muss sie selbst absichern (z. B. basic_auth im Proxy). Abgelöst: „später deploybar mit Benutzerkonten im Backend“.
- Der **Fortschritt** liegt vorerst im `localStorage` des Browsers.

### 9.2 Stack (Entscheidungen des Nutzers)
| Teil | Technik |
|---|---|
| Backend | Python, FastAPI, python-chess. Start und Werkzeuge über uv. |
| Frontend | **Svelte 5** + TypeScript + Vite |
| Brett / Regeln | chessground (Brett von Lichess), chess.js |
| Engine | Stockfish 19 als WASM im Browser (npm `stockfish`) |
| Inhalte | PGN (aus chess.com) + TOML |
| Tests | pytest (Backend), vitest (Trainer-Logik; braucht ein laufendes Backend) |

### 9.3 Architekturprinzipien
- Der **Trainer arbeitet immer auf einem Zugbaum**. Eine einzelne Variation ist ein Baum mit genau einem Pfad, der gemischte Modus der zusammengeführte Baum. Dadurch gibt es nur eine Implementierung für beide Modi.
- Inhalte werden bei jedem API-Aufruf neu geladen, damit Änderungen in `content/` sofort sichtbar sind.
- Pfeile, Felder und Zug-Symbole zeichnet die App selbst (SVG über dem Brett). chessground ist nur noch für Figuren, Züge und Premoves zuständig, sein eigenes Zeichnen ist abgeschaltet.
- **Lizenz:** Stockfish und chessground stehen unter GPLv3. Wer die App weitergibt, muss sie ebenfalls unter GPLv3 stellen.

### 9.4 Fortschritt: Datenmodell v2 ✅ (Task A2; Export/Import und Backend-Spiegel I10, O7)
- Der Fortschritt im `localStorage` wird erweitert (neuer Schlüssel `opening-trainer-v2`, alte Sterne werden übernommen): je Variation beste Sterne, Anzahl Durchgänge, zuletzt geübt, perfekt seit, unsichere Züge (Stufe und Termin der Wiederholung entfallen, 4.8); dazu Einstellungen, gemerkte Auswahl, Elo gesamt und je Opening sowie die letzten 200 Partien gegen Maia.
- Die Rechenlogik (Datum nach Kalendertagen, Meisterung, Elo) liegt in eigenen Modulen ohne Svelte und ist mit vitest getestet.
- Das Format bleibt als JSON exportierbar (Sicherung, Umzug auf einen anderen Rechner).

---

### 9.5 CI/CD-Pipeline 🟡 (Tasks K1–K9; K0–K5, K8 und K9 ✅, K6 Aufräumen offen, K7 Deploy auf Hold)
- Jede Änderung läuft auf GitHub durch eine Pipeline: Tests mit Coverage-Ratsche (Abdeckung sinkt nie, neuer Code ≥ 80 %), Typen, Build, `validate`, Sicherheit (CodeQL, gitleaks, pip-audit, npm audit), Codequalität (ruff, ESLint, Prettier, Duplikate, toter Code), Rauchtest im Browser, Docker-Image mit Scan.
- Stufenweise Strenge (Entscheidung des Nutzers, 21.12.2026): Tests, Build, Typen, Sicherheit und `validate` blockieren sofort; Qualitäts-Checks zuerst als Warnung, nach dem Aufräumen (K6) ebenfalls blockierend. Das Repo ist öffentlich. Deploy-Ziel noch offen.
- **Laufzeit (K8, 21.12.2026):** Der Server-Test läuft parallel (`pytest-xdist`, Zeit-Tests einzeln) und entfällt bei reinen Oberflächen- oder Doku-Änderungen (Job „Server betroffen?“); auf `main` und im Zweifel läuft er immer. Vorher 10 bis 17 Minuten, jetzt rund 5. Weitere Beschleunigung: K9.

### 9.6 Daten-Warehouse und Insights 🟡 (Tasks L1–L11; L1–L3 ✅, L4–L11 ⬜)
- Alle Partien und Züge jedes Nutzers in DuckDB (Sternschema, Schlüssel `user_id`), Quellen chess.com, Lichess und PGN-Upload; Konten frei verknüpfbar, ohne Nachweis.
- Engine-Analyse im Hintergrund in zwei Durchgängen (Tiefe 12, kritische Stellungen Tiefe 18 mit MultiPV 3), Standard die neuesten 500 Partien, wahlweise alle; Server rechnet, der Browser hilft mit.
- Auswertungen frei filterbar (Zeitkontrollen in jeder Kombination, Zeitraum, Farbe, Opening): Openings und Winrate, Zugklassen (volle Skala mit eigenen Regeln), Taktik-Motive, Endspiele, Bauernstruktur, Entwicklung, Zeitnot. Ergebnis: Insights-Seite mit Drill-down, Taktik-Puzzles (Musterstellungen, dann eigene Partien) und KI-Coach.
- **Umgesetzt (L1–L3, in `main`):** DuckDB-Sternschema im Paket `backend/opening_trainer/warehouse/` (`raw_game` je Plattform und Partie-ID, `fact_game` je `(user_id, game_key)`, Dimensionen wie `dim_user`, `dim_time_control`), lokaler Nutzer, Import der chess.com-Partien und Züge (L1); Lichess-Import (NDJSON) und PGN-Upload `POST /api/warehouse/upload` mit eigenem, größerem Body-Limit (L2); Insights-API `/api/insights/openings` und `/api/insights/winrate` (Winrate nach Opening, Farbe, Zeitkontrolle, Elo-Abstand, Wochentag, Uhrzeit, Länge, Zeitraum; Konto per Parameter geprüft, ungültige Werte 422) (L3). Noch nicht da: Analyse-Worker, Zugklassen, Motive, Endspiele, Insights-Seite, Puzzles, KI-Coach (L4–L11).

### 9.7 Nutzer und Login – gestrichen und entfernt
- **Login gestrichen (Tom, 21.12.2026):** Es gibt keine weiteren Login-Funktionen (keine Daten je Nutzer, keine Passkeys, kein Mailversand, kein Konto-Export oder -Löschen). Die App ist local-first ohne Anmeldung (9.1).
- **Login-Code entfernt (M7, 21.12.2026):** Es bleiben der automatische lokale Nutzer und `accounts.sqlite` mit `users`, `user_settings` (chess.com-Name, Analyse-Umfang) und `linked_accounts`. Migration 0003 löscht `credentials`, `sessions`, `login_attempts` und die E-Mail-Spalten. `OPENING_TRAINER_MODE` gibt es nicht mehr; JSON-Logs über `OPENING_TRAINER_LOG_FORMAT=json`, Browser-Hilfe der Analyse über `OPENING_TRAINER_BROWSER_CONTRIB`. Start nur auf Loopback, außer mit `OPENING_TRAINER_ALLOW_REMOTE=1` (Docker-Image).

## 12. Nächste Schritte (Vorschlag)

Die Arbeitspakete mit Reihenfolge, Abhängigkeiten und Abnahmekriterien stehen in **[TASKS.md](../TASKS.md)** (Stand 19.12.2026). Die Liste hier bleibt als Überblick:

1. Eine echte PGN-Datei aus chess.com testen und den Import anpassen.
2. Design und Oberfläche gemeinsam verfeinern (siehe Abschnitt 10).
3. Engine-Ideen und Drohungsanalyse aus der POC übernehmen.
4. Den menschlichen Gegner mit Elo umsetzen: Häufigkeiten aus der Lichess-Datenbank, Maia-2, Elo-Regler.
5. Die Inhalte vervollständigen: Zusammenfassungen und Tipps bei Pirc, Danish Gambit fachlich prüfen und ausbauen.
