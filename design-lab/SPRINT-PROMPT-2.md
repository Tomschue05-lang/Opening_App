/design Starte einen autonomen Overnight Design- & Prototyping-Sprint, Teil 2, für meinen Schach Opening-Trainer. Teil 1 (18 Versionen, Neon, viele Animationen) ist fertig. Mein Feedback: Die Ideen sehen super aus, aber zu viel Gimmick. **Weniger Animation, weniger „verrückt“, deutlich mehr Seriosität.** Teil 2 liefert alltagstaugliche, ruhige Werkzeug-Oberflächen.

### 0. Berechtigungen, Regeln & Ressourcen-Limits (STRENG EINHALTEN)
- **Erlaubt:** Neuen Branch `feature/design-lab-2` von dem aktuellen Branch abzweigen, dort Dateien erstellen, committen, pushen, bauen und die lokale Vorschau auf **Port 8000** aktualisieren. Server starten, falls er nicht läuft (`uv run trainer --no-browser` im Hintergrund, Prüfung mit `curl http://127.0.0.1:8000/`).
- **Nicht erlaubt:** Kein Merge nach `main`, kein Force-Push, kein PR, kein Löschen bestehender Projektdateien, keine Änderungen an App-Code (`frontend/src`, `backend`), an `docs/`, `CLAUDE.md` oder an den 18 Versionen aus Teil 1, keine Zugriffe außerhalb dieses Projektverzeichnisses.
- **Bei Zweifeln:** **Entscheide selbst, frag niemals nach.** Alle Entscheidungen kurz in `SUMMARY.md`.
- **Hardware-Limit:** Höchstens **1 Subagent gleichzeitig** neben dir (der Rechner stürzt sonst ab). Lieber langsam und sicher.
- **Modellwahl:** Version A schreibst du selbst, Version B und C je ein Sonnet-Subagent (`model: "sonnet"`), Tests, Screenshots und Builds gehen an `helfer`.
- **Skills (falls vorhanden):** `frontend-design`, `ui-ux-pro-max`, `design-taste-frontend`, `taste-copywriting`, `impeccable`.

### 1. Vorarbeit (zuerst lesen, nichts ändern)
Lies `design-lab/HANDOUT.md`, `design-lab/DESIGN-PROMPT.md`, `design-lab/SUMMARY.md`, `design-lab/roasts.json`, `design-lab/BRIEF.md`, `docs/DESIGN.md` und die Tokens in `frontend/src/app.css`. Daraus folgt:
- **Bleibt aus Teil 1:** Überblick ohne Scrollen (Periodensystem `r4-c`, Archiv `r6-c`), Zugbaum mit Ketten-Kompression, Kantenbreite = Häufigkeit und Minimap (`r3-a`), Brett mit gleitenden Figuren (`shared/board.js`), dichte Tabellen mit Balken (`r2-c`), Sankey-Breite (`r3-b`), Training mit Brett-Morph (`r4-a`), Wiederholen und Insights (`r5-a`), mobiles Bottom-Sheet (`r6-a`).
- **Fällt weg:** Orbit, Karten, Trommeln, Sequenzer, Gelände, Poster, Hologramm, Terminal-Optik, Glow, Partikel, Dauerschleifen, Kamerafahrten, Federn und Überschwingen.

### 2. Ziel & Architektur
Neuer Ordner `./design-lab/v2/` mit eigener Galerie `./design-lab/v2/index.html`, erreichbar unter `http://127.0.0.1:8000/design-lab/v2/index.html`.
- **Wiederverwenden:** `../lib/chess.js`, `../shared/data.js` (73 Beispiel-Openings, Baum, `boardSVG`), `../shared/board.js`, `../fonts/`, `../check.mjs`-Ansatz. Neu anlegen: `v2/shared/themes.css`, `v2/shared/hud.js` (Kopie von `../shared/hud.js` mit neuen Theme-Namen, Versionsliste `v2/versions.json`), `v2/roasts.json`, `v2/publish.sh` (kopiert nach `frontend/dist/design-lab/`, bzw. erweitert das vorhandene `publish.sh` so, dass `v2/` mitkommt).
- **Technik (sonst bricht es auf Port 8000):** Die Server-CSP verbietet Inline-Skripte, `onclick=`-Attribute, iframes und externe Ressourcen. Jede Version hat `rN-x.html` plus `rN-x.js` (ES-Modul), Inline-`<style>` ist erlaubt. `frontend/dist` wird ausgeliefert, `npm run build` löscht `design-lab/`, dann `./publish.sh` erneut ausführen.
- **HUD** (unten links, unauffällig): ←/→ zwischen allen Versionen, Theme-Schalter, Versionstitel, Kennzeichnung („Kern“ oder „Alternative“), Runde, Button „Opus-Roast“. HUD-Tasten: ← → T R Esc, Versionen dürfen sie nicht belegen.
- **Sicherheit gegen Abbruch:** Jede Version sofort als eigenständige, lauffähige Datei speichern, Galerie aktualisieren und **nach jeder Runde committen und pushen**.

### 3. Design-Grundlage & Themes
Jede Version unterstützt per CSS-Variablen **mindestens 3 umschaltbare Themes**:
1. **App hell** (Tokens der echten App): Grund `#fbfbf8`, Fläche `#f1f3ee`, erhöht `#e8ece6`, Haarlinie `#dde3df`, Text `#121a16`, gedämpft `#5a665f`, Akzent Grün `#1d5c43` (Fläche `#e3f1ea`), gut `#1f7a3f`, Fehler `#b3261e`, Warnung `#a86200`, Gold `#8a6100`.
2. **App dunkel:** Grund `#141a17`, Fläche `#1c2420`, erhöht `#232d28`, Haarlinie `#26302b`, Text `#e8efe9`, gedämpft `#9aa8a0`, Akzent `#5fae8a` (Fläche `#16382a`), gut `#5fcf86`, Fehler `#ff8a80`, Warnung `#f2b24c`, Gold `#e2b54f`.
3. **Ein ruhiger dritter Entwurf**, frei gewählt, aber seriös (z. B. „Graphit & Blau“ oder „Papier redaktionell“).
Brett wie Chess.com: helle Felder `#ebecd0`, dunkle `#739552`, letzter Zug gelb, Pfeile Orange `#ffa600`, Grün `#7fcf3a`, Rot `#f2545b`, Blau `#3fa9f5`. Schrift: Überschriften Bricolage Grotesque, Text Inter (lokal einbinden, wie in `frontend/dist/assets`, CSP erlaubt nur `font-src 'self'`), Zahlen tabellarisch. Genau **eine** Akzentfarbe, Gold nur für „gemeistert“. Radius 6 bis 10 px, Haarlinien statt Schatten, Pillenform nur für Buttons, Schalter, Suche, Filter, Tabs. Texte deutsch, knapp, keine Füllsätze, keine Emojis, keine Großbuchstaben-Labels, kein „→“ in jedem Button.

**Bewegungsbudget (hart):** höchstens Panel ein/aus (150 ms, ease-out), Figur gleitet (200 ms), Hover-Farbe (100 ms), Balkenbreite beim Filtern (200 ms). **Verboten:** Federn, Überschwingen, Dauerschleifen, Glow, Partikel, Parallax, 3D, Kamerafahrten, Zoom-Morphs, animierte Zahlen, Schüttelanimationen. `prefers-reduced-motion`: alles 0 ms.
**Layout-Vertrag:** Desktop ab 1024 px: jede Ansicht passt in `100dvh`, kein Seiten-Scrollen (nur Listen/Tabellen scrollen innen). Mobil 390 px benutzbar, Tippflächen mindestens 44 px, sichtbarer Fokus, Kontrast mindestens AA.

### 4. Der Iterations- & Roast-Loop (4 Runden, bis Token-Limit)
Schätze vor jeder Runde dein Kontext-Budget. Wird es knapp, brich sauber ab und finalisiere Galerie und `SUMMARY.md`.

In **jeder Runde R** entstehen **3 Versionen** mit unterschiedlicher *Informationsarchitektur* (nicht unterschiedlicher Metapher). Wildcards bedeuten hier: ein anderes seriöses Navigationsmodell, kein verspielter Einfall.
- **Version A, Kern-Konzept (Evolution):** Master-Detail: links oder oben die Übersicht, rechts das Detailpanel mit Brett, darunter „Üben“ direkt ins Training (Brett wird groß, links Zugliste mit verdeckten Folgezügen, Tipp, Fortschrittsbalken). Entwickelt sich von Runde zu Runde (R1 Raster, R2 +Filter und Gruppierung, R3 +Tastatur und Suche, R4 +Wiederholen, Insights, Mobil).
- **Version B und C, alternative Strukturen (pro Runde neu):**
  - R1: Sortierbare Tabelle mit Balken | Repertoire-Baum mit Ketten und Minimap
  - R2: Spalten-Navigator (wie Finder, ein Zug pro Spalte) | Treemap (Fläche = Partien, Farbe = Lernstand)
  - R3: Kanban nach Lernstand (Neu, Lernen, Sicher, Gemeistert) | Familien × Lernstand als Matrix/Heatmap-Tabelle
  - R4: Command-Palette-zuerst (Suche als Hauptbedienung, Ergebnisse mit Brett-Vorschau) | Liniendiagramm Zeit/Halbzug (Sankey, nüchtern, ohne Partikel)
  Jede Version bildet dasselbe Training ab (siehe A).
- **Inhaltliche Pflicht in jeder Version:** 70 bis 80 Openings, Filter (Alle/Weiß/Schwarz/Fällig/Neu), Suche (⌘K), Lernstand, Fälligkeit, Häufigkeit, Gewinnanteile, Detailpanel mit Brett, Pfeilen und Buttons Üben/Wiederholen/Ansehen.

**Der Opus-Roast (nach jeder Runde, in `v2/roasts.json`, verknüpft mit dem HUD):** Schlüpfe in einen strengen Senior Product Designer, der das Produkt täglich benutzt. Bewerte jede Version nach:
- Findet man ein bestimmtes Opening in unter drei Sekunden? (Wirklich messen: Aufgabe durchspielen.)
- Gibt es Bewegung, die nichts erklärt? Liste jede Animation mit Zweck auf, streiche, was durchfällt.
- Gibt es Text oder Dekoration, die man streichen kann?
- Wirkt es wie ein Werkzeug, dem man vertraut, oder wie eine Demo?
- Skaliert es auf 100 Openings ohne Scrollen und ohne Chaos?
Nimm Kritik und die besten Ideen in die nächste Runde, aktualisiere Galerie und Vorschau, committe und pushe.

### 5. Abschluss (Definition of Done)
Nach 4 Runden (12 Versionen) oder wenn das Limit naht:
- `./design-lab/v2/index.html` startet fehlerfrei auf Port 8000, alle Versionen lassen sich mit ← → durchklicken, `node check.mjs` meldet keine Konsolenfehler (alle 3 Themes, 1440 und 390 px), Reduced-Motion getestet.
- `./design-lab/v2/SUMMARY.md` mit: (1) Favorit und die wichtigsten UX-Erkenntnissen, (2) Vergleich mit Teil 1 (was wurde ruhiger, was ging verloren), (3) allen selbst getroffenen Entscheidungen, (4) einer Empfehlung, welche Variante (oder Kombination) in die echte App gehört, mit dem kleinsten ersten Umsetzungsschritt.
- Finaler Commit und Push auf `feature/design-lab-2`. Danach den Server wieder beenden, wenn du ihn selbst gestartet hast.

Starte jetzt direkt mit **Runde 1**, keine Rückfragen.
