# Opening-Trainer

Schach-Opening-Trainer: Zugfolgen selbst spielen, gemischt üben, mit Stockfish analysieren.
Vor jeder Arbeit an der App die Anforderungen lesen und bei Änderungen mitpflegen:

@docs/ANFORDERUNGEN.md

Starten, Aufbau und Befehle: [README.md](README.md). Format der Inhalte: [content/README.md](content/README.md).
Geplante Arbeitspakete mit Reihenfolge und Abnahmekriterien: [docs/TASKS.md](docs/TASKS.md). Wer eine Task umsetzt, setzt danach ihren Status dort und in den ANFORDERUNGEN.

Arbeitsweise mit dem Nutzer:
- Antworten auf Deutsch.
- **Branches:** Zwei Personen arbeiten parallel, jede auf ihrem eigenen Branch: Tom auf **`toms-branch`**, sein Kollege auf **`segads-branch`**. Commits gehen auf den eigenen Branch des Nutzers (im Zweifel `git branch --show-current` prüfen), nie direkt auf `main`. Nicht eigenmächtig mergen oder rebasen.
- **Nach `main`** kommen präsentierbare Zwischenstände in Schritten, erst wenn der Nutzer es sagt. Dabei zuerst `main` holen und in den eigenen Branch mergen; Merge-Konflikte löst Claude gemeinsam mit dem Nutzer so, dass beide Features erhalten bleiben (bei echten Widersprüchen im Design den Nutzer fragen), danach testen und bauen. Details: ANFORDERUNGEN, Abschnitt 11.
- Committen und pushen erst, wenn der Nutzer die Vorschau freigegeben hat.
- Pfeile und markierte Felder sehen aus wie bei chess.com und werden von [Board.svelte](frontend/src/components/Board.svelte) selbst gezeichnet (Formen und Farben in [shapes.ts](frontend/src/lib/shapes.ts)), nicht von chessground.
- Erklärungen im Training stehen kurz in der Sprechblase über dem Brett (Vorbild Chessigma), nicht ausführlich in der Seitenleiste.
- Inhalte und Texte in der App knapp halten: lernen ohne viel lesen, das Warum über Pfeile (Leitlinie in ANFORDERUNGEN 10.10).
- Nach jeder Änderung an Inhalten `uv run trainer validate` ausführen: Es darf keine Fehler geben (Plan-Pfeile werden gegen die Endstellung geprüft).
- Bei Design-Arbeit die Skills nutzen: **`ui-ux-pro-max`** (UI UX Pro Max) und **`design-taste-frontend`** / **`taste-copywriting`** (taste-skill), dazu `frontend-design`. Fehlt einer, auf die Installation in docs/TASKS.md (Task A1) hinweisen. Schriften und Farben kommen aus den Variablen in `frontend/src/app.css`. Das verbindliche Design steht in ANFORDERUNGEN, Abschnitt 10.
- Größen im CSS in `rem` angeben, nicht in `px` (Ausnahme: Haarlinien wie 1px-Rahmen und Media-Query-Breakpoints).
  Die Grundschrift in `frontend/src/app.css` skaliert mit der Bildschirmbreite.

## Ablauf bei jeder Aufgabe: analysieren, einstufen, parallelisieren

Ziel: Aufgaben so schnell wie möglich erledigen, indem alles Unabhängige gleichzeitig läuft. Der Nutzer erlaubt dafür ausdrücklich Subagenten (Agent-Tool).

1. **Analysieren, bevor etwas geändert wird.** Aufgabe, betroffene Dateien und die passenden Abschnitte der ANFORDERUNGEN lesen. Dann im Chat kurz aufschreiben:
   - **Anforderungen:** was am Ende gelten soll, in Stichpunkten,
   - **Next Steps:** die Schritte dorthin.
2. **Jeden Schritt einstufen:**
   - **komplex** → **Opus 5.5** (`model: "opus"`): Architektur, Trainer-Logik, Änderungen über mehrere abhängige Dateien, Design-Entscheidungen, schachliche Inhalte (Linien, Pläne, Prüfung mit Stockfish), unklare Fehler.
   - **einfach** → **Sonnet** (`model: "sonnet"`): klar umrissene Änderung in einer Datei, Texte, Suchen, Umbenennen, Tests ausführen, Doku nachtragen.
3. **Subaufgaben bilden und parallel starten:** Alle voneinander unabhängigen Schritte gleichzeitig als Subagenten starten (mehrere Agent-Aufrufe in einer Antwort), jeweils mit dem Modell aus Schritt 2. Reine Suche und Recherche mit dem Agent-Typ `Explore`.
   - Subagenten kennen den Chat nicht: Jeder Auftrag nennt Ziel, Dateien, die geltenden Regeln aus dieser Datei und den ANFORDERUNGEN und was zurückgemeldet werden soll.
   - Nie zwei Subagenten an derselben Datei. Was aufeinander aufbaut, läuft nacheinander.
   - Subagenten committen nicht und bauen nicht. `uv run trainer validate`, Tests, Build und Vorschau macht der Hauptagent am Ende einmal.
4. **Zusammenführen und prüfen:** Ergebnisse lesen, Widersprüche auflösen, testen, validieren, bauen, dann die Pflichten unten erfüllen.

Ausnahme: Kleine Aufgaben (eine Frage, wenige Zeilen in einer Datei) erledigt der Hauptagent selbst, ohne Subagenten, weil das Starten länger dauert als die Aufgabe. Anforderungen und Next Steps dann in ein bis zwei Zeilen.

## Pflicht nach jeder Änderung an der Oberfläche

1. **Vorschau aktualisieren**, mit allen noch nicht committeten Änderungen:
   - `cd frontend && npm run build` (der laufende Server liefert `frontend/dist` direkt aus, ein Neustart ist nicht nötig)
   - prüfen, ob der Server läuft: `curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8000/`
   - läuft er nicht, im Hintergrund starten: `uv run trainer --no-browser`
2. **Die finale Antwort endet mit genau diesem Block:**

   ```
   Änderungen:
   - <jede Änderung an der Oberfläche in einem Satz>

   Vorschau: http://127.0.0.1:8000
   ```
   Wenn sich der Browser nicht aktualisiert: Cmd+Shift+R (neu laden ohne Cache).
