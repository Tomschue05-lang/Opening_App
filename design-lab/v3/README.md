# Repertoire-Baum (Design-Lab 3)

Ein Entwurf, drei Designs (Standard, Modern, Neon). Beispieldaten, keine Verbindung zur App.

Ansehen: `uv run trainer --no-browser`, dann `design-lab/v3/publish.sh` und <http://127.0.0.1:8000/design-lab/v3/index.html>.
`npm run build` löscht die Kopie, danach `publish.sh` erneut ausführen. Prüfen: `node design-lab/v3/check.mjs [standard|modern|neon]`.

**Idee:** Man klickt sich durch einen Zugbaum. Das kleine Brett einer Karte wächst zum großen, spielt den Zug, und die nächsten Äste fächern daraus auf. Die Dicke eines Astes ist seine Häufigkeit.

**Bedienen:** Karte, Name oder Zug auf dem Brett. ↑ ↓ wählen, → oder Enter öffnen, ← zurück, 1–9 direkt, Esc zum Anfang, Strg K suchen.

| Datei | Inhalt |
|---|---|
| `app.js` | Zustand, Anordnung, Texte, Üben, Äste zeichnen |
| `motion.js` | Bewegung: gedämpfte Federn, jederzeit umlenkbar, aus bei reduzierter Bewegung |
| `board.js`, `data.js`, `lines.js`, `openings.js` | Brett und Beispieldaten |
| `style.css` | die drei Designs als Variablen |

Lizenzen liegen in `fonts/` und `pieces/` (Figuren nur nicht-kommerziell nutzbar).
