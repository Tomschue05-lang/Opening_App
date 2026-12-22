# Bauanleitung Design-Lab 2 (gilt für jede Version rN-x)

Ziel: eine **ruhige, seriöse, alltagstaugliche** Openings-Übersicht (Vorbilder: Linear, Lichess, Notion-Tabellen). Kein Gimmick, keine Demo.
Die Versionen unterscheiden sich in der **Informationsarchitektur**, nicht im Look. Referenz für Ton, Dichte und Code-Stil: `r1-a.html` + `r1-a.js` (zuerst lesen, dazu `shared/ui.js`, `shared/data.js`, `shared/themes.css`).

## Dateien
- Nur `rN-x.html` (Markup, Inline-`<style>`) und `rN-x.js` (ES-Modul) anlegen. Nichts anderes ändern: nicht `shared/`, `versions.json`, `roasts.json`, `check.mjs`, andere Versionen oder etwas außerhalb von `design-lab/v2/`. Nicht committen, nicht pushen, keinen Server starten oder beenden.
- `<head>`: `<link rel="stylesheet" href="shared/themes.css">` und `<script src="shared/hud.js"></script>` wie in `r1-a.html`. CSP: keine Inline-Skripte, keine `onclick=`-Attribute, keine iframes, keine externen Ressourcen.
- Aufbau: `<div class="app"><header class="bar"></header><main>…<aside class="detail"></aside></main></div>`. `.app` lässt unten Platz fürs HUD.

## Bausteine (benutzen, nicht nachbauen)
- `U.toolbar(host, {onChange({filter,q}), onEnter, onArrow(±1), extra})`: Titel, Filter Alle/Weiß/Schwarz/Fällig/Neu mit Anzahl, Suche, ⌘K und `/`. Rückgabe: `state, set({filter,q}), refresh(), input`. `extra` = HTML für weitere Schalter (Klasse `seg`, Knöpfe mit `aria-pressed`, aber NICHT `data-f`).
- `new U.Detail(aside, {onTrained})`, `.set(o, {open})`, `.goto(ply)`: Panel mit Brett, Pfeilen, Zugfolge, Kennzahlen und Üben/Wiederholen/Ansehen. Unter 1024 px unteres Blatt, `open: true` bei echter Auswahl durch den Nutzer (Klick, Enter), nicht beim Laden. `onTrained`: Zahlen neu zeichnen und `bar.refresh()`.
- `U.recall()` liefert die Startauswahl. `U.openTraining([o,…], {mode})`, `U.training()` (läuft gerade ein Training? dann eigene Tasten ignorieren), `U.typing(e)`, `U.wide()`.
- `U.stateIcon(stufe)`, `U.sideDot(o)`, `U.meter(o)`, `U.wdb(o)`, `U.ICON`. CSS: `.btn .btn.pri .seg .meter .wdb .due .mute .num .scroll .ico`.
- `D.OPENINGS` (name, eco, side, moves, line, games, white/draw/black, mastery 0..1, due, lines, fam, family, idea, last = Tage seit letzter Übung), `D.apply({filter,q})` (gefiltert, nach Relevanz sortiert), `D.state(o)` 0..3, `D.STATES`, `D.FAMILIES`, `D.FILTERS`, `D.freq(o)` (0..100, Wurzelskala), `D.pct(o)`, `D.fmt(n)`, `D.short(n)`, `D.de(san)` (deutsche Notation, für ALLE sichtbaren Züge), `D.moveLabel(san, index)`, `D.pgn(moves)`, `D.buildTree()` (Knoten: san, ply, kids, here, all, path, fen, games, mastery, due), `D.children(o)`.

## Harte Regeln
- **Bewegung:** nur über die Tokens `--m-hover` (Farbe), `--m-bar` (Balkenbreite), `--m-panel` (Panel ein/aus), `--m-piece` (macht das Brett selbst). Immer `ease-out`. Sonst nichts: keine Federn, Endlosschleifen, Glow, Partikel, 3D, Zoom, animierten Zahlen, kein `scroll-behavior: smooth`.
- **Farbe:** nur Tokens aus `themes.css`. Eine Akzentfarbe. Gold nur für „gemeistert“, `--warn` nur für fällig. Keine Verläufe, keine Schatten, keine Karten in Karten. Trennung durch Haarlinie ODER Fläche ODER Abstand.
- **Form:** Radius `--r-s`/`--r`/`--r-l`; Pillen nur für Knöpfe, Schalter, Suche, Filter, Tabs. Keine Deko-Pillen, keine farbigen Randstreifen, keine Großbuchstaben-Labels, keine Emojis, keine „→“.
- **Text:** deutsch, knapp, keine Untertitel, die das Offensichtliche sagen, kein Marketing. Opening-Namen englisch.
- **Layout:** ab 1024×768 passt alles in den Viewport, nur Listen/Tabellen scrollen innen (`.scroll`). Möglichst alle 73 Openings ohne Scrollen, muss auch mit 100 noch tragen. Mobil 390 px benutzbar, Tippflächen mindestens 44×44 px.
- **Tastatur:** ← → T R Esc gehören dem HUD, nie belegen. Esc kommt als Fensterereignis `labescape`. Eigene Tasten: ↑ ↓ Enter, Pos1/Ende, Buchstaben außer T und R. Sichtbarer Fokus, semantische Elemente (`button`, `table`), sinnvolle `aria-*`. Beim Neuzeichnen darf der Fokus nicht verloren gehen.
- **Zustände:** kein Treffer = kurzer Satz „Kein Opening gefunden.“ Auswahl bleibt beim Filtern erhalten. Bei Suche den besten Treffer auswählen.

## Prüfen (Pflicht)
`./publish.sh && node check.mjs rN-x.html --shots=<Scratchpad>/shots` muss „ok“ melden (Konsole, Seiten-Scrollen, Bewegung, Kontrast, Tippflächen, Suche, Training). Danach die Bilder `rN-x-hell-1440.png`, `-dunkel-1024.png`, `-hell-390.png` mit Read ansehen und ehrlich beurteilen: bündig? lesbar? nichts abgeschnitten? Nachbessern. Höchstens ein `node`-Prüflauf gleichzeitig.

## Rückmeldung (höchstens 12 Zeilen)
Aufbau in zwei Sätzen, Bedienung (Maus/Tastatur), Ergebnis von check.mjs, bekannte Schwächen, Klick-Schritte bis zu einem bestimmten Opening.
