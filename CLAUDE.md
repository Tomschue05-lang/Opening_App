# Opening-Trainer

Schach-Opening-Trainer: Zugfolgen selbst spielen, gemischt üben, mit Stockfish analysieren.
Vor jeder Arbeit an der App die Anforderungen lesen und bei Änderungen mitpflegen (Kern hier, Details nach Abschnittsnummer in `docs/anforderungen/`):

@docs/ANFORDERUNGEN.md

Starten, Aufbau und Befehle: [README.md](README.md). Format der Inhalte: [content/README.md](content/README.md).
Geplante Arbeitspakete mit Reihenfolge und Abnahmekriterien: [docs/TASKS.md](docs/TASKS.md). **Die Tasks in docs/TASKS.md werden immer abgearbeitet, so wie sie dort stehen** (Wunsch des Nutzers); wer eine Task umsetzt, setzt danach ihren Status dort und in den Anforderungen.

Arbeitsweise mit dem Nutzer:
- Antworten auf Deutsch.
- **Ein Branch pro Feature:** Jedes neue Feature (meist eine Task aus docs/TASKS.md) bekommt einen eigenen Branch, abgezweigt vom aktuellen `origin/main`: `feature/<task>-<kurzname>`, z. B. `feature/f1-ki-chat`. Darauf wird committet und gepusht, sobald Tests und Build grün sind. Nie direkt auf `main` committen, nicht eigenmächtig mergen oder rebasen. Die persönlichen Branches `toms-branch` und `segads-branch` werden für neue Features nicht mehr genutzt.
- **Gemeinsame Doku** (CLAUDE.md, docs/ANFORDERUNGEN.md, docs/anforderungen/, docs/TASKS.md) nicht auf jedem Feature-Branch ändern, sondern gesammelt auf einem Doku-Branch (`feature/doku-<thema>`), damit es dort keine Konflikte gibt. Eine Task, die nur auf ihrem Branch fertig ist, hat den Status „🟡 auf `feature/…`“; ✅ erst, wenn sie in `main` ist.
- **Nach `main`** kommen Features erst, wenn der Nutzer es sagt, gemeinsam mit Claude: `origin/main` holen, die Feature-Branches nacheinander in einen lokalen Vorschau-Branch (`vorschau/<datum>`) mergen, Konflikte so lösen, dass alle Features erhalten bleiben (bei Widersprüchen im Design den Nutzer fragen), testen, bauen, Vorschau zeigen. Nach Freigabe kommt dieser Stand **per Pull Request** nach `main` (`gh pr create`, dann `gh pr merge --merge`, sobald die Pflichtprüfungen grün sind; direkt pushen geht nicht mehr), die gemergten Feature-Branches werden gelöscht. Die Pflichtprüfungen zu umgehen (Bypass) ist nur Tom erlaubt und nur, wenn er es ausdrücklich verlangt. Auto-Merge gibt es nur für Dependabot-PRs. Details: ANFORDERUNGEN, Abschnitt 11.
- Pfeile und markierte Felder sehen aus wie bei chess.com und werden von [Board.svelte](frontend/src/components/Board.svelte) selbst gezeichnet (Formen und Farben in [shapes.ts](frontend/src/lib/shapes.ts)), nicht von chessground.
- Erklärungen im Training stehen kurz in der Sprechblase über dem Brett (Vorbild Chessigma), nicht ausführlich in der Seitenleiste.
- Inhalte und Texte in der App knapp halten: lernen ohne viel lesen, das Warum über Pfeile (Leitlinie in ANFORDERUNGEN 10.10).
- Nach jeder Änderung an Inhalten `uv run trainer validate` ausführen: Es darf keine Fehler geben (Plan-Pfeile werden gegen die Endstellung geprüft).
- Bei Design-Arbeit die Skills nutzen: **`ui-ux-pro-max`** (UI UX Pro Max) und **`design-taste-frontend`** / **`taste-copywriting`** (taste-skill), dazu `frontend-design`. Fehlt einer, auf die Installation in docs/TASKS.md (Task A1) hinweisen. Schriften und Farben kommen aus den Variablen in `frontend/src/app.css`. Das verbindliche Design steht in [docs/anforderungen/design.md](docs/anforderungen/design.md) (Abschnitt 10).
- Größen im CSS in `rem` angeben, nicht in `px` (Ausnahme: Haarlinien wie 1px-Rahmen und Media-Query-Breakpoints).
  Die Grundschrift in `frontend/src/app.css` skaliert mit der Bildschirmbreite.

## Ablauf bei jeder Aufgabe: analysieren, einstufen, parallelisieren

Ziel: Aufgaben so schnell wie möglich erledigen, indem alles Unabhängige gleichzeitig läuft. Der Nutzer erlaubt dafür ausdrücklich Subagenten (Agent-Tool).

1. **Analysieren, bevor etwas geändert wird.** Aufgabe, betroffene Dateien und die passenden Abschnitte der ANFORDERUNGEN lesen. Dann im Chat kurz aufschreiben:
   - **Anforderungen:** was am Ende gelten soll, in Stichpunkten,
   - **Next Steps:** die Schritte dorthin.
2. **Jeden Schritt einstufen und ein Modell wählen** (immer `model` angeben, sonst erbt der Subagent das Hauptmodell):
   - **Standard → Sonnet** (`model: "sonnet"`): jede Task mit klarer Vorgabe in docs/TASKS.md, auch über mehrere Dateien.
   - **Opus** (`model: "opus"`) nur für ⚠-Tasks, Architektur ohne Vorgabe und unklare Fehler. Wird nur Rat gebraucht (Architektur, unklare Ursache, zwei gescheiterte Versuche): Agent-Typ `denker`. Er liest und empfiehlt, umgesetzt wird danach mit Sonnet.
   - **Handarbeit → Haiku:** Agent-Typ `helfer`, immer und ohne Nachfrage: Tests, `uv run trainer validate`, Lint und Build laufen lassen und Fehler melden, den Server auf 8000 starten und prüfen, Screenshots machen und anhand einer Checkliste beschreiben, Logs auswerten, Commit und Push nach Vorgabe (nie Merge, Löschen oder Force), Dateien nach Vorlage, Doku-Einträge, Umbenennungen und gleichförmige Änderungen. Neuen Code schreibt Sonnet. Der Hauptagent prüft die Ergebnisse, Änderungen am Diff.
   - **Reine Suche:** Agent-Typ `Explore` mit `model: "haiku"`.
   - `helfer` und `denker` sind persönliche Agenten in `~/.claude/agents/`. Fehlen sie, `general-purpose` mit `model: "haiku"` bzw. `model: "opus"` nehmen. Beide laden diese Datei nicht: Nötige Regeln in den Auftrag schreiben.
   - **Fable wird nie genutzt**, weder für Subagenten noch als Hauptmodell (Entscheidung des Nutzers, 19.12.2026).
3. **Subaufgaben bilden und parallel starten:** Alle voneinander unabhängigen Schritte gleichzeitig als Subagenten starten (mehrere Agent-Aufrufe in einer Antwort), jeweils mit dem Modell aus Schritt 2. Reine Suche und Recherche mit dem Agent-Typ `Explore`.
   - Subagenten kennen den Chat nicht: Jeder Auftrag nennt Ziel, Dateien, die geltenden Regeln aus dieser Datei und den ANFORDERUNGEN und was zurückgemeldet werden soll.
   - Nie zwei Subagenten an derselben Datei. Was aufeinander aufbaut, läuft nacheinander.
   - Jedes Feature läuft in einem eigenen Worktree (`isolation: "worktree"`) auf Basis von `origin/main`. Umsetzende Subagenten committen nicht und bauen nicht im Hauptordner; der Hauptagent lässt jedes geprüfte Ergebnis auf seinen Feature-Branch committen und pushen. `uv run trainer validate`, Tests, Build und Vorschau laufen am Ende einmal, über `helfer`.
4. **Zusammenführen und prüfen:** Ergebnisse lesen, Widersprüche auflösen, testen, validieren, bauen, dann die Pflichten unten erfüllen.

Ausnahme: Kleine Aufgaben (eine Frage, wenige Zeilen in einer Datei) erledigt der Hauptagent selbst, ohne Subagenten, weil das Starten länger dauert als die Aufgabe. Testläufe, Builds und Screenshots gehen auch dann an `helfer`. Anforderungen und Next Steps dann in ein bis zwei Zeilen.

## Pflicht nach jeder Änderung an der Oberfläche

1. **Vorschau aktualisieren** mit dem Stand, den der Nutzer sehen soll (Feature-Branch oder Vorschau-Branch mit allen Features im Hauptordner):
   - `cd frontend && npm run build` (der laufende Server liefert `frontend/dist` direkt aus, ein Neustart ist nicht nötig)
   - prüfen, ob der Server läuft: `curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8000/`
   - läuft er nicht, im Hintergrund starten: `uv run trainer --no-browser`
   - **Nur ein Port, immer mit KI-Chat** (Wunsch des Nutzers, 19.12.2026): Die Vorschau läuft ausschließlich auf Port 8000, keine zweiten Server auf anderen Ports. Nach Änderungen am Backend (Python, `pyproject.toml`, `uv.lock`) den Server auf 8000 neu starten. Prüfen, dass der Chat da ist: `curl -s http://127.0.0.1:8000/api/chat/status` muss JSON liefern, nicht HTML.
2. **Die finale Antwort endet mit genau diesem Block:**

   ```
   Änderungen:
   - <jede Änderung an der Oberfläche in einem Satz>

   Vorschau: http://127.0.0.1:8000
   ```
   Der Block steht immer ganz am Schluss. Verlangt ein Skill oder Plugin (z. B. ponytail) eigene Schlusszeilen, etwa zu Ausgelassenem und Risiken, kommen sie direkt davor.
   Wenn sich der Browser nicht aktualisiert: Cmd+Shift+R (neu laden ohne Cache).
