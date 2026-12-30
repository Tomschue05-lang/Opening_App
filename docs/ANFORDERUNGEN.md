# Anforderungen: Opening-Trainer

Stand: 30.12.2026 (Lernen mit Kapiteln, Liste statt Repertoire-Baum als Startseite, Dunkel als Standard, 126 Openings mit 3.215 Variationen: 3.1, 3.2, 4.13, 8.3, 10.2, 10.16; davor: Opening-Ausbau: 84 Openings mit 1.057 Variationen, viele für beide Farben, 8.3; davor: Repertoire-Baum als Startseite, vier Designs, fällige Wiederholung entfällt: 3.1, 3.2, 4.8, 10.16; davor: Login gestrichen, 9.7; Abgleich O5: Status der fertigen Tasks nachgezogen; neu seit 19.12.: Design entsloppen J1–J5 (10.14), CI/CD K0–K5 (9.5), Warehouse L1–L3 (9.6), Nutzermodell M1 (9.7), einheitliche Komponenten und Seitenwechsel N1a/N1c/N2 (10.15), Wertung und Robustheit O1–O4, O6–O8). Was die App fachlich leisten soll, welche Entscheidungen gefallen sind und was offen ist. Diese Datei enthält nur das, was fast jede Aufgabe braucht; die Details stehen in `docs/anforderungen/`, mit denselben Abschnittsnummern. Wird eine Anforderung umgesetzt oder geändert, wird die passende Datei mitgepflegt. Jede Unterdatei kann auf ihrem eigenen Branch geändert werden, das verringert Merge-Konflikte.

Status: ✅ umgesetzt · 🟡 teilweise · ⬜ offen

| Abschnitt | Inhalt | Datei |
|---|---|---|
| 1, 2, 11 | Ziel, Begriffe, Branches | diese Datei |
| 3 | Navigation und Seiten: Liste als Startseite, Opening-Seite ✅ (3.1, 3.2), Übersicht ✅ | [seiten-und-modi.md](anforderungen/seiten-und-modi.md) |
| 4, 4a | Training einer Variation ✅, Perfektionieren ✅, Lernprinzipien, Streak-Flammen ✅, neue Linien zuerst ansehen ✅ (4.10), Opening-Name über der Zugliste ✅ (4.11), Opening-Puzzles ✅ (4.12), Lernen mit Kapiteln ✅ (4.13) | [seiten-und-modi.md](anforderungen/seiten-und-modi.md) |
| 5 | Analyse mit Stockfish ✅, KI-Chat (Qwen lokal oder Claude) ✅ | [seiten-und-modi.md](anforderungen/seiten-und-modi.md) |
| 6 | Gemischter Modus ✅ | [seiten-und-modi.md](anforderungen/seiten-und-modi.md) |
| 7 | Gegen Maia spielen, Theorie-Ende, Opening-Elo ✅ (Seite „Gegen Maia“, Wertung, Rating-Seite) | [maia.md](anforderungen/maia.md) |
| 8, 9, 12 | Inhalte pflegen (PGN, TOML, validate), Technik und Stack, CI/CD (9.5) 🟡, Daten-Warehouse und Insights (9.6) 🟡, Nutzer und Login (9.7) gestrichen, nächste Schritte | [inhalte-und-technik.md](anforderungen/inhalte-und-technik.md) |
| 10 | Design und Oberfläche (Farben, Schrift, Komponenten, Pfeile, Bewegung, Verworfenes); Design entsloppen 🟡 (10.14, verbindlich [DESIGN.md](DESIGN.md)), einheitliche Komponenten 🟡 (10.15), vier Designs, ohne eigene Wahl Dunkel ✅ (10.16) | [design.md](anforderungen/design.md) |
| 13 | chess.com verbinden (Konto-Symbol mit Profilbild), eigene Partien in Insights: Häufigkeit, Gewinnquote, Genauigkeit, Repertoire ✅ | [chesscom.md](anforderungen/chesscom.md) |

## Regeln, die fast jede Aufgabe braucht
- **Sprache:** Oberfläche und Inhalte auf Deutsch, Züge in deutscher Notation (K D T L S, 0-0); intern SAN/UCI. Ausnahme: Opening-Namen englisch wie bei chess.com, z. B. „Caro-Kann Defense“ (Entscheidung des Nutzers, 20.12.2026).
- **Trainer auf Zugbaum:** Eine Variation ist ein Baum mit einem Pfad, der gemischte Modus der zusammengeführte Baum (9.3). Inhalte werden bei jedem API-Aufruf neu geladen.
- **Design (Details 10):** ruhig, hell, Grün als Akzent; alle Farben, Schriften, Schatten und `--spring` aus `frontend/src/app.css`, in jedem Design (Hell, Dunkel, Modern, Neon) prüfen; Größen in `rem`; Pillen nur für Buttons, Schalter, Suche, Filter und Tabs, keine Deko-Pillen, keine Großbuchstaben-Labels; Bewegung dezent und bei reduzierter Bewegung aus; Tastaturfokus sichtbar. Verworfenes (10.11) nicht wieder einbauen.
- **Training (10.6):** großes Brett in der Mitte, Erklärung kurz in der Sprechblase über dem Brett, das Warum über Pfeile (gezeichnet von `Board.svelte`, nicht chessground).
- **Lernen ohne viel lesen (10.10):** `intro` und `why` je ein Satz, höchstens 3 Pläne mit je höchstens ca. 8 Wörtern, möglichst mit Pfeil; nach Inhaltsänderungen `uv run trainer validate` ohne Fehler.
- **Local-first (9.1):** `uv run trainer` startet alles auf `http://127.0.0.1:8000`; Fortschritt im `localStorage`; nur lokal ohne Anmeldung (Login entfernt, 9.7).
- **Lizenz:** GPLv3 wegen Stockfish und chessground.

## 1. Ziel und Idee

Ein Trainer, mit dem man Schach-Eröffnungen (Openings) **aktiv lernt, indem man sie selbst spielt**, statt sie nur zu lesen. Die Openings und ihre Variationen werden **von uns gepflegt**, also kuratiert und kommentiert. Der Lernende spielt die Zugfolge seiner Seite Zug für Zug. Der Trainer spielt die Züge des Gegners, korrigiert Fehler, gibt Tipps und erklärt zu jedem Zug die Idee. Ist eine Linie geschafft, gibt es eine Zusammenfassung mit den Plänen für die Fortsetzung. Danach kann die Stellung mit Stockfish analysiert werden.

Ausgangspunkt war eine POC als einzelne HTML-Datei, [pirc-lernapp.html](../pirc-lernapp.html), mit der Pirc-Verteidigung (9 Level, 40 Zugfolgen). Ihr fachlicher Ablauf (Feedback, Tipps, Analyse) ist die Vorlage. Technisch wurde die App neu aufgesetzt.

**Zielgruppe:** Schachspieler, die ein festes Repertoire lernen wollen. Die App läuft zunächst lokal bei Einzelpersonen.

**Sprache:** Oberfläche und Inhalte auf Deutsch. Züge werden in deutscher Notation angezeigt (K König, D Dame, T Turm, L Läufer, S Springer, 0-0 für die Rochade). Intern wird mit englischer SAN- bzw. UCI-Notation gearbeitet.

---

## 2. Begriffe

| Begriff | Bedeutung |
|---|---|
| **Opening** | Eine Eröffnung, z. B. Pirc-Verteidigung oder Danish Gambit. Hat eine Seite (Weiß oder Schwarz), aus deren Sicht sie gelernt wird. |
| **Variation / Linie** | Eine konkrete, gepflegte Zugfolge innerhalb eines Openings. Wird als „Level“ oder „Aufgabe“ trainiert. |
| **Gruppe** | Abschnitt innerhalb eines Openings, z. B. „Österreichischer Angriff“. Entspricht den Leveln der POC. |
| **Kapitel** | Einer von vier Lernschritten je Opening auf der Lernseite (4.13). Danach folgen Partie und Linien zum Vertiefen. |
| **Repertoire-Zug** | Ein Zug, den das gepflegte Repertoire in einer Stellung vorsieht. |
| **Alternative** | Ein Zug abseits der Linie, zu dem es eine Erklärung gibt: entweder „auch spielbar“ oder „Fehler“. |
| **Repertoire-Baum** | Alle Variationen eines oder mehrerer Openings, zu einem Zugbaum zusammengeführt. Grundlage für den gemischten Modus. |

---

## 11. Zusammenarbeit und Branches

- **Ein Branch pro Feature** (Entscheidung des Nutzers, 19.12.2026): Jedes neue Feature bekommt einen eigenen Branch vom aktuellen `main`, `feature/<task>-<kurzname>`, wird dort committet und gepusht. So arbeiten mehrere Features und Personen parallel, ohne sich ständig gegenseitig Konflikte zu erzeugen. Die persönlichen Branches `toms-branch` und `segads-branch` sind für neue Features abgelöst. Niemand committet direkt auf `main`.
- **Gemeinsame Doku** (CLAUDE.md, ANFORDERUNGEN, TASKS) wird auf einem eigenen Doku-Branch gesammelt, nicht auf jedem Feature-Branch. Status „🟡 auf `feature/…`“, bis das Feature in `main` ist.
- **Nach `main`** kommen die Features erst, wenn der Nutzer es sagt, gemeinsam mit Claude: `main` holen, die Feature-Branches nacheinander in einen lokalen Vorschau-Branch mergen, Konflikte lösen (alle Features bleiben erhalten; bei echten Widersprüchen im Design entscheidet der Nutzer und die Entscheidung kommt hierher), testen, bauen, Vorschau zeigen, dann nach `main`. Gemergte Feature-Branches werden gelöscht.
- **Branch-Schutz (K6, Entscheidung Tom 21.12.2026):** Regelsatz auf `main`: Pflichtprüfungen (Backend, Frontend, e2e-Smoke, gitleaks, CodeQL) müssen grün sein, kein Force-Push, kein Löschen. Änderungen kommen nur per Pull Request. Tom steht auf der Bypass-Liste, nutzt sie aber nur auf ausdrückliche Anforderung (Bypass nur beim Merge eines PR). Dependabot-PRs werden automatisch gemergt, sobald die Prüfungen grün sind; alle anderen PRs merged ein Mensch.
- Erster Merge am 19.12.2026: `segads-branch` (neue Trainingsseite, Pfeile, Schriften) kam per Pull Request #1 nach `main`, danach wurde `toms-branch` (Hell/Dunkel, Suche, Pillen-Buttons, Übergänge) damit zusammengeführt. Abgestimmt: Pillen bleiben für Buttons, Schalter, Suche und Filter (10.1); das Abschluss-Symbol in der Sprechblase wird animiert statt der alten Ergebnisbox mit Häkchen (10.5).
