# Bauanleitung für eine Version (gilt für jede Datei rN-x.html)

Ziel: Eine **eigenständige, voll funktionsfähige** Vollbild-Seite (kein Scrollen der Seite, `100dvh`), die zeigt, wie man im Opening-Trainer
Openings entdeckt, filtert und trainiert. Das Ergebnis soll beim ersten Blick „WOW“ auslösen und mit 70+ Openings nicht chaotisch werden.

## Technische Pflichten (sonst bricht es auf Port 8000)
- Der Server setzt eine strenge CSP: **keine Inline-Skripte** (`<script>…</script>` ohne `src` ist verboten, auch keine `onclick=`-Attribute),
  **keine iframes**, keine externen Schriften/Bilder/CDNs. Inline-`<style>` ist erlaubt. Skripte nur als `<script src>` / `<script type="module" src>`.
- Dateien: `rN-x.html` (Markup + CSS) und `rN-x.js` (ES-Modul, `<script type="module" src="rN-x.js"></script>` am Ende von `<body>`). Optional `rN-x.css`.
- `<head>` enthält genau diese Zeilen: `<link rel="stylesheet" href="shared/lab.css">` und `<script src="shared/hud.js"></script>` (setzt Theme + HUD).
- Daten und Helfer: `import * as D from "./shared/data.js";` – `D.OPENINGS` (73 Beispiel-Openings), `D.buildTree()` (Zugbaum mit `kids`, `fen`, `games`, `pct`,
  `mastery`, `due`, `all`), `D.FIRST` (die 5 ersten Züge), `D.boardSVG(fen, {arrows:[{from,to,color,w}], last:[from,to], flip})` (SVG-String, themefähig),
  `D.search(q)`, `D.moveLabel`, `D.pgn`, `D.fmt`, `D.css("--a1")`, `D.el(html)`. Schach-Logik: `import { Chess } from "./lib/chess.js";`.
- **Farben/Schrift NUR über die CSS-Variablen aus `shared/lab.css`** (`--bg --panel --panel2 --line --line2 --text --dim --faint --a1..--a6 --glow --glow-px --bw --shadow --font --font-display --radius`).
  Dann funktionieren alle 3 Themes (`neon`, `paper`, `obsidian`; Wechsel per HUD/Taste T) automatisch. In Canvas/WebGL die Farben per `D.css()` lesen und bei Event `window.addEventListener("labtheme", …)` neu lesen.
  Leuchten immer mit `calc(var(--glow-px) * var(--glow))` skalieren (im Paper-Theme: kein Glow, stattdessen harte Schatten `var(--shadow)` und dicke Rahmen `var(--bw)`).
  Display-Überschriften: `font-family: var(--font-display); font-weight: var(--display-weight); letter-spacing: var(--display-tracking)`.
- **Tasten reserviert fürs HUD:** ← → T R Esc. Nicht belegen. Suche öffnen mit `⌘K` / `Ctrl+K` (und `/`).
- Das HUD sitzt unten links (ca. 330×40 px, `z-index: 9999`): Lass dort unten links Platz bzw. keine wichtigen Bedienelemente.
- Reduzierte Bewegung respektieren (`prefers-reduced-motion`). Tastaturbedienbar, sichtbarer Fokus. Größen dürfen hier in px sein (Prototyp), aber Layout fluide (`clamp`, `vw`, `dvh`), von 1024 bis 2560 px Breite; mobil (390 px) wenigstens benutzbar.
- Sprache der Oberfläche: Deutsch, knapp; Opening-Namen englisch (wie in `D.OPENINGS`). Kein Marketing-Text, kein Fülltext, keine Emojis.
- Performance: 60 fps, `requestAnimationFrame`, keine Layout-Thrash-Schleifen; Canvas bei devicePixelRatio skalieren. Keine Bibliotheken außer `lib/chess.js`.
- Die Seite muss ohne Fehler laden. **Prüfen** (Pflicht): `cd design-lab && ./publish.sh && node check.mjs rN-x.html` (Konsolenfehler = Fehler) und mit `--theme=paper` sowie `--theme=obsidian`,
  dann den Screenshot (`/tmp/claude-1000/s/424418621203/scratchpad/shots/…png`) mit dem Read-Tool ansehen und ehrlich bewerten: lesbar? nichts überlappt? wirkt es hochwertig? Nachbessern.
  Mit `--click=".selektor,.selektor2"` lassen sich Klicks simulieren (jeweils 1,6 s Wartezeit).
- Nicht anfassen: `shared/*`, `versions.json`, `roasts.json`, `index.html`, andere Versionen, irgendetwas außerhalb von `design-lab/`. Nicht committen, nicht pushen (macht der Hauptagent).

## Qualitätsmaßstab
Keine Standard-SaaS-Optik, keine Kartenraster-Baukästen, keine Gradient-Orgien. Eine klare Idee, mutig umgesetzt, mit Details (Mikro-Animationen mit Federung, Zahlen in Mono,
saubere Typografie-Hierarchie). Echte Interaktion: Hover, Klick, Tastatur, ein Brett, das sich zur gewählten Stellung bewegt. Opening wählen → Aktionen „Üben“, „Wiederholen“, „Ansehen“ als Buttons
(müssen nicht funktionieren, aber sichtbar und im Stil). Zeige Lernstand (`mastery`), Fälligkeit (`due`) und Häufigkeit/Gewinnquote (`games`, `white/draw/black`) sinnvoll an.
