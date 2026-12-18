# Opening-Trainer

Schach-Opening-Trainer: Zugfolgen selbst spielen, gemischt üben, mit Stockfish analysieren.
Vor jeder Arbeit an der App die Anforderungen lesen und bei Änderungen mitpflegen:

@docs/ANFORDERUNGEN.md

Starten, Aufbau und Befehle: [README.md](README.md). Format der Inhalte: [content/README.md](content/README.md).

Arbeitsweise mit dem Nutzer:
- Antworten auf Deutsch.
- Commits gehen auf den Branch `toms-branch` (abgezweigt von `main`), nicht direkt auf `main`. Committen und pushen erst, wenn der Nutzer die Vorschau freigegeben hat.
- Parallel arbeitet eine zweite Person auf einem eigenen Branch an einem anderen Feature. Präsentierbare Zwischenstände werden in Schritten nach `main` gebracht; dabei löst Claude die Merge-Konflikte (vorher `main` holen, Konflikte so lösen, dass beide Features erhalten bleiben, danach testen und bauen).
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
