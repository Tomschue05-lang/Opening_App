# Opening-Trainer

Schach-Opening-Trainer: Zugfolgen selbst spielen, gemischt üben, mit Stockfish analysieren.
Vor jeder Arbeit an der App die Anforderungen lesen und bei Änderungen mitpflegen:

@docs/ANFORDERUNGEN.md

Starten, Aufbau und Befehle: [README.md](README.md). Format der Inhalte: [content/README.md](content/README.md).

Arbeitsweise mit dem Nutzer:
- Antworten auf Deutsch.
- **Branches:** Der Nutzer arbeitet auf **`segads-branch`** (Features und Design), sein Kollege auf `main`. Commits des Nutzers gehen auf `segads-branch`, nicht auf `main`. Gemergt wird später gemeinsam, Merge-Konflikte werden dann gelöst; nicht eigenmächtig mergen oder rebasen.
- Committen und pushen erst, wenn der Nutzer die Vorschau freigegeben hat.
- Pfeile und markierte Felder sehen aus wie bei chess.com und werden von [Board.svelte](frontend/src/components/Board.svelte) selbst gezeichnet (Formen und Farben in [shapes.ts](frontend/src/lib/shapes.ts)), nicht von chessground.
- Erklärungen im Training stehen kurz in der Sprechblase über dem Brett (Vorbild Chessigma), nicht ausführlich in der Seitenleiste.
- Inhalte und Texte in der App knapp halten: lernen ohne viel lesen, das Warum über Pfeile (Leitlinie in ANFORDERUNGEN 10.4).
- Nach jeder Änderung an Inhalten `uv run trainer validate` ausführen: Es darf keine Fehler geben (Plan-Pfeile werden gegen die Endstellung geprüft).
- Bei Design-Arbeit die installierten Skills nutzen: `frontend-design`, `design-taste-frontend`, `taste-copywriting`. Schriften und Farben kommen aus den Variablen in `frontend/src/app.css`.
- Größen im CSS in `rem` angeben, nicht in `px` (Ausnahme: Haarlinien wie 1px-Rahmen und Media-Query-Breakpoints).
  Die Grundschrift in `frontend/src/app.css` skaliert mit der Bildschirmbreite.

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
