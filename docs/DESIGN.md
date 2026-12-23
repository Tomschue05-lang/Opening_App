# Design: Verbindliche Spezifikation & Audit

Stand: 20.12.2026. Grundlage: Live-Screenshots der laufenden App (`Openings`, `Wiederholen`, `Gegen Maia`), Chess.com-Referenzen für Brett/Pfeile/Highlights sowie das bisherige E1-Audit (inkl. `Opening`, `Übersicht`, `Gemischt-Auswahl`, `Analyse`, `Ansehen`, hell/dunkel).

Für den Repertoire-Baum und die vier Designs (Hell, Dunkel, Modern, Neon) gilt zusätzlich [design.md, Abschnitt 10.16](anforderungen/design.md); bei Widersprüchen geht er vor.
Verbindlich bleiben die fachlichen Vorgaben in [ANFORDERUNGEN.md](ANFORDERUNGEN.md), Abschnitt 10 (soweit hier nicht explizit aktualisiert, z. B. senkrechte Bewertungsleiste und Entfall überflüssiger Untertitel).

Entwürfe zum Abgleich: [design/index.html](design/index.html).

---

## 1. Leitbild & Richtung (Entschieden)

**Richtung:** Variante **A · Werkbank** – ein ruhiges, präzises Werkzeug wie Lichess/Linear mit maximaler Fläche für Brett und nächste Aktion, ergänzt um die **Brett-Ästhetik von Chess.com** (Farben, Highlights, Koordinaten, Pfeile, senkrechte Eval-Bar).

1. **Brett & nächster Zug sind laut, alles andere ist leise.** Keine Marketing-Hero-Blöcke, kein Karten-Baukasten, keine schrillen Kontrast-Pills.
2. **Scroll-less als Architekturprinzip:** Auf Desktop (`>= 1024px`) passt jeder Tab vollständig in einen Viewport (`100dvh`, kein globales Scrollen). Scrollen dürfen ausschließlich definierte *innere* Listenbereiche (z. B. Zugliste oder großes Öffnungs-Grid).
3. **Symmetrie & Bündigkeit vor Deko:** Alle Spalten, Kacheln und Controls folgen demselben Raster und schließen oben wie unten bündig ab – das gilt auch für alle neuen Features und Tabs.
4. **Kein Redesign, sondern Entsloppen:** Die bestehende dunkle, ruhige Grundoptik und die vorhandene Top-App-Leiste bleiben erhalten und werden vereinheitlicht.

---

## 2. Aktuelles Audit (Befunde in der laufenden App)

### Überall / Global
- **App-Leiste bereits vorhanden** (`Opening-Trainer`, zentrierte Tabs: `Openings`, `Wiederholen`, `Perfektionieren`, `Gegen Maia`, `Meine Partien`, `Rating`, rechts Streak, `?`, Hell/Dunkel-Schalter) – muss lediglich feinabgestimmt werden (ruhigere Farben, kein schriller weißer Toggle-Knopf).
- **Zu viele Button- und Rahmen-Stile:** Fläche + Rahmen + Schatten gleichzeitig; grelle weiße Pill-Buttons (`Alle Openings gemischt üben →`, `Wiederholen →`, `Partie starten →`) dominieren stärker als der Inhalt.
- **Unnötige Brotkrumen** (`Openings > Wiederholen`, `Openings > Gegen Maia`) doppeln den ohnehin aktiven Navigations-Tab.
- **Pfeil-Inflation (`→`) & KI-Fülltexte:** Fast jede Zeile und jeder Button trägt ein `→` und/oder eine selbsterklärende Unterzeile.
- **Tokens & Hardcoded Values:** Zu viele Rundungsgrößen und Schatten auf Nebenbuttons; feste Farben/Schriften u. a. in `EvalBar`, `AnalysisPanel` (`'Inter Tight'` nicht geladen), `StatsPanel`, `ThemeToggle`.
- **Handy (`390×844`):** Tippflächen einzelner Hauptbuttons unter `2.75rem`; Metadaten und Buttons brechen auf mehrere Zeilen um.

### Openings-Übersicht (`Openings`)
- **Übergroßer Header:** `Opening-Trainer` + zweizeiliger Erklärungstext fressen oben zu viel Höhe und schieben die 3. Kartenreihe aus dem Viewport.
- **Asymmetrische KPI-Leiste:** Nur Spalte 1 (`Heute fällig`) hat einen großen weißen Button, Spalten 2–4 nur Textzeilen; dazu überflüssige Untertitel (`Weiß stürmt mit 3.e5 →`, `▲ 49 in den letzten Partien →`, `Ansehen, üben, wiederholen →`) und Wortdoppelung (`Neu lernen` / `3 neue Linien lernen`).
- **Uneinheitliche Kacheln:** Viel leere Luft zwischen Statuszeilen; `Französische Verteidigung` hat eine Zeile weniger als die Nachbarn; nur `Caro-Kann-Verteidigung` zeigt einen Fortschrittsbalken; `Noch nicht begonnen` wiederholt sich als Fülltext.

### Trainings- & Wiederholen-Screen (`Wiederholen`)
- **Tote linke Spalte:** Nach Brotkrume, Titel und zwei kurzen Zeilen (mit Einzelwort-Umbruch `geübt`) bleibt der Großteil der linken Karte leer.
- **Card-in-Card rechts:** Doppelte verschachtelte dunkle Rahmen rund um die Zugliste (`Züge | KI-Chat`) verschenken Breite und Ruhe.
- **Erklärbär-Banner über dem Brett:** `i Du bist dran – Zieh eine Figur oder tippe Figur und Zielfeld an.` nimmt unnötig Höhe; der Hinweis ist selbsterklärend. Außerdem muss die Höhe fix reserviert sein, damit das Brett bei variablen Kommentaren nicht springt.
- **Aktuelles Schachbrett wirkt unruhig/fehlerhaft:**
  - Figuren mit sehr dicken, harten `#000`/`#FFF`-Konturen.
  - Koordinaten (`a`–`h`, `1`–`8`) kleben an den Feld-Rändern und werden von Figurenfigurenkanten berührt/überlappt (`a`, `d`, `g`, `h`).
  - Beim Ziehen/Auswählen (`d7 → d6`) entsteht ein schmutziger, halbtransparenter Geister-Effekt auf Ursprungs- und Zielfeld.
  - Die Bewertungsleiste liegt dünn und abgekoppelt waagrecht *unter* dem Brett (`Weiß … Schwarz +0,26`).
  - Zug-Pille (`1. e4`) und Toggle (`Bewertung anzeigen`) nutzen ein sehr grelles Grün statt eines ruhigen Akzents.

### `Gegen Maia` (Konkrete Layout-Bugs)
- **Kritischer Überlauf (Clipping):** Im oberen Setup-Kasten ragt der rechte Segment-Schalter (`Gegner`: `Spielt frei wie ein Mensch | Bleibt in meinem Repertoire`) rechts aus der Kachel heraus und wird abgeschnitten.
- **Asymmetrisches Raster:** Reihe 1 hat 3 Controls (`Deine Seite`, `Nach der Theorie weiterspielen`, `Gegner`), Reihe 2 kippt nur `Stärke des Gegners` + riesiges `1500` + breiten Slider über die volle Breite – links schwer, rechts leer.
- **Überlagerung & Globales Scrollen:** Rechts erscheint eine Seiten-Scrollbar; die fixierte Fußleiste (`1 Opening · 11 Variationen` + weißer Button `Partie starten →`) liegt direkt über der ersten Öffnungsreihe und schneidet `Alien Gambit` und `Caro-Kann-Verteidigung` vertikal ab.
- **Unnötige Untertitel:** Sowohl unter `Gegen Maia` (mit Zeilenwaise `Theorie.`) als auch unter `Dein Repertoire` (`Diese Openings zählen als Repertoire…`).

### Weitere Views (aus E1, weiterhin gültig)
- **Opening-Seite:** 40 gleichförmige Zeilen (Pirc), wiederholtes „Ansehen“ und „10 Züge · noch nie geübt“, gemischte Titel (`5...Sf6: Db3 und Dxc3`), interner Text („Übernommen aus der POC…“) muss raus.
- **Analyse:** Widersprüchliche Texte („0-0-0: Bester Zug. Besser war 0-0.“) bereinigen; Zugliste konsistent als Tabelle statt Wechsel in Fließtext.
- **Gemischt-Auswahl / Übersicht:** Keine grünen Sonderrahmen um jede selektierte Zeile; Balken- und Diagrammbeschriftungen gut lesbar (`>= 0.75rem`).

---

## 3. Entschlackungs-Regeln: Untertitel & AI-Slop entfernen

**Grundregel:** Jeder Textblock muss eine konkrete Frage beantworten oder eine Aktion auslösen. Erklärende Untertitel in Kacheln, die dem Nutzer beim zweiten Öffnen keinen Mehrwert mehr bieten, werden **ersatzlos gestrichen**.

1. **Keine Hero-Untertitel:** Der aktive Tab benennt die Seite. Kein zweizeiliger Erklärsatz unter `Opening-Trainer`, `Gegen Maia` o. Ä. (Einleitungstexte wandern höchstens ins `?`-Hilfe-Menü.)
2. **Keine Untertitel in Kacheln:**
   - KPI-Leiste (`Openings`): Nur kurzes Label + Kennzahl/Titel. Weg mit `Weiß stürmt mit 3.e5 →`, `▲ 49 in den letzten Partien →` (falls Delta gezeigt wird, nur kompakt als `+49` neben der Zahl), `Ansehen, üben, wiederholen →`, sowie Wortdoppelung (`Neu lernen` / `3 neue Linien`).
   - Opening-Karten: Keine redundante Zeile `Noch nicht begonnen` ×14; kompakte Darstellung: Name + kleiner Farb-Indikator (Stein/Punkt statt Textzeile mit Pillen-Tag) + Fortschritt (`6/11` + dünne Progress-Bar inkl. ruhiger 0 %-Spur, damit jede Karte exakt gleich hoch und bündig ist) + fällige Zahl rechts/unten (`3 fällig`).
   - `Gegen Maia`: Kein Erklärungstext unter `Dein Repertoire`; kompakte Sektionstitel genügen.
   - `Wiederholen`: Keine Breadcrumb `Openings > Wiederholen`, keine redundante Anleitung (`Zieh eine Figur oder tippe Figur und Zielfeld an.`), kein `Spiel die Linie aus dem Gedächtnis.` Status-Leiste auf den Kern beschränken (`Du bist dran · Weiß`).
3. **Keine Pfeil-Inflation:** Trailing-Pfeile (`→`) überall entfernen.
4. **Keine Pillen-Tags** für `Weiß`, `Schwarz`, `mit Weiß` → dezentes Symbol/Punkt + Text nur wo nötig.
5. **Keine internen Texte** (POC, Level-Zahlen) in der Oberfläche.
6. **Titel automatisch trennen** (optional auf Opening-Liste): `"5...Sc6: Lange Rochade"` → Titel `"Lange Rochade"` + kompakter Zug-Anker `"ab 5…Sc6"`.
7. **Ein Mittel zur Abgrenzung:** Fläche **oder** `1px`-Haarlinie **oder** Abstand – niemals Fläche + Rahmen + Schatten gleichzeitig. Kein Box-in-Box-Nesting.

---

## 4. Schachbrett-Spezifikation (Chess.com-Anmutung)

Das Brett ist das zentrale Herzstück und orientiert sich optisch an Chess.com (ruhiges Grün/Creme, saubere Highlights, klare Vektor-Pfeile, integrierte Bewertungsleiste).

### Brett, Farben & Figuren
- **Feld-Farben:** Klassisches Chess.com-Grün-Schema als Tokens (`--board-light`: warmes Creme, z. B. `#EBECD0`; `--board-dark`: klares Olivgrün, z. B. `#739552`). Optional im Dark Mode minimal abdunkeln, damit es auf dunklem Hintergrund nicht blendet – Kontrast zwischen hellen und dunklen Feldern muss aber klar bleiben.
- **Form:** Keine Lücken zwischen den Feldern; äußeres Brett höchstens minimal abgerundet (`--r-xs: 4px`, passend zur Eval-Bar).
- **Figuren-Stil:** Ruhige, plastisch-klare `Neo`-Anmutung statt harter reiner `#000`/`#FFF`-Outlines:
  - Weiße Figuren: warmes Off-White mit feiner grauer Binnenschattierung und dünner dunkler Kontur.
  - Schwarze Figuren: weiches Anthrazit/Holzkohlegrau (`#4B4A48`-Bereich) statt tiefschwarzem Block, mit klaren Innenlinien.
  - *Lizenz-Hinweis für die Umsetzung:* Keine proprietären Chess.com-Assets kopieren; stattdessen einen freien Open-Source-SVG-Figurensatz (z. B. `staunty`, `maestro` oder umgefärbtes `cburnett`/`merida`) über CSS/SVG-Tokens entsprechend ruhig einfärben.
- **Koordinaten (`a–h`, `1–8`):**
  - *Innerhalb* der Randfelder platziert: Zahlen links oben, Buchstaben rechts unten.
  - Invertierte Gegenfarbe (auf hellem Feld in Dunkelgrün, auf dunklem Feld in Creme).
  - Halbfeld-Schriftgröße mit sauberem Abstand zur Feldkante (`padding` ~4–6 % der Feldgröße), sodass **keine Figur die Koordinaten berührt oder überdeckt**.

### Highlights, Züge & Feedback
- **Letzter Zug (Start- und Zielfeld):** Klares, warmes, halbtransparentes Gelb-Overlay (Chess.com-Anmutung: auf Creme helles Gelb, auf Grün sattes Gelb-Limette), eindeutig unterscheidbar von unmarkierten Feldern.
- **Auswahl & Drag:** Keine trüben/schmutzigen Doppel-Overlay-Farben und keine seltsamen halbtransparenten „Geisterfiguren“ wie aktuell auf `d6/d7`. Beim Draggen folgt die Figur sauber dem Cursor (`will-change: transform`, kleiner Schatten), das Ursprungsfeld bleibt ruhig markiert oder leer.
- **Legale Ziel-Indikatoren:**
  - Leeres Zielfeld: zentrierter, dezenter dunkel-transparenter Punkt (`rgba(0, 0, 0, 0.14)`, ca. 28–33 % der Feldbreite).
  - Schlagfeld: dezenter hohler Außenring (`rgba(0, 0, 0, 0.14)`) rund um die Zielfigur.

### Pfeile (SVG-Overlay über dem Brett)
- **Layer:** Ein gemeinsames SVG-Overlay exakt über dem Brett (`viewBox="0 0 800 800"`, `pointer-events: none`), darunter Figuren, darüber nichts außer gezogener Figur.
- **Form (Vorbild Chess.com):**
  - **Gerade Pfeile** (Linie, Reihe, Diagonale): Start leicht vom Feldzentrum abgesetzt (~35 % der Feldbreite Richtung Ziel, damit die Ausgangsfigur gut erkennbar bleibt), gleichmäßige Schaftstärke (~18–22 % einer Feldbreite), scharfe dreieckige Pfeilspitze exakt auf dem Zielzentrum (Flügelbreite ~42–48 %).
  - **Abgeknickte L-Pfeile** (Springerzüge / Umweg-Pfeile wie `f2 → f4 → e4`): rechtwinkliger Knick mit sauberer Gehrung.
  - **Wichtig:** Schaft, Knick und Spitze jedes Pfeils als **ein einziger geschlossener SVG-`<path>` bzw. `<polygon>`** zeichnen – keine übereinanderliegenden Linien, damit bei Transparenz keine dunklen Überlappungsnähte entstehen.
  - Keine verschwommenen Schlagschatten oder Außenkonturen um die Pfeile.
- **Farbcodierung (Tokens):**
  - Standard / Nutzer-Rechtsklick: warmes Orange/Bernstein (`~0.8` Opazität)
  - Guter Zug / Plan: gedämpftes Grün (`Shift`/Rechtsklick)
  - Fehler / Drohung: gedämpftes Rot (`Alt`/Rechtsklick)
  - Alternative / Hinweis: gedämpftes Blau (`Strg`/Rechtsklick)

### Bewertungsleiste (`EvalBar`)
- **Position:** **Senkrecht direkt links bündig ans Brett** (ersetzt die aktuelle waagrechte Leiste unterm Brett), exakt `100 %` der Bretthöhe.
- **Optik:** Schmaler vertikaler Balken, dunkles Anthrazit (Schwarz) oben / klares Off-White (Weiß) unten (bzw. gedreht mit Brettorientierung), weiche Höhen-Transition.
- **Beschriftung:** Numerischer Wert in `tabular-nums`, gut lesbar (`>= 0.6875rem` / `11px`, kräftig) im jeweils aktiven Balkenende oben oder unten.

---

## 5. Layout-Architektur: Scroll-less & Symmetrie-Vertrag

Diese Regeln sind **Pflicht für alle bestehenden und künftigen Tabs/Features** (insbesondere `Openings`, `Wiederholen`, `Perfektionieren`, `Gegen Maia`, `Meine Partien`, `Rating`):

1. **Viewport-Shell (Desktop `>= 1024px`):**
   - Root-Container: `h-dvh w-full overflow-hidden flex flex-col`.
   - Jedes Flex- und Grid-Kind, das Platz teilt oder scrollen kann, bekommt **`min-h-0 min-w-0`**, damit Inhalte niemals Container sprengen (verhindert Bugs wie das Clipping in `Gegen Maia`).
   - Zielwert bei `1440×900`, `1280×720` und `1920×1080`: `document.documentElement.scrollHeight - window.innerHeight === 0` und `scrollWidth - window.innerWidth === 0`.
2. **Kein Überdecken durch Sticky-Footer:**
   - Aktionsleisten (z. B. `1 Opening · 11 Variationen` + `Partie starten` in `Gegen Maia`) dürfen **nicht** als `position: fixed`/`absolute` über Inhalten schweben.
   - Richtiges Muster: `flex-col` mit fixem Header (`shrink-0`), intern scrollendem Mittelbereich (`flex-1 min-h-0 overflow-y-auto` mit dezenter Scrollbar) und fixem Footer (`shrink-0`) *darunter*.
3. **Segment-Controls & Pills dürfen nie überlaufen:**
   - Kurze, knappe Labels wählen (z. B. `Frei | Repertoire` statt `Spielt frei wie ein Mensch | Bleibt in meinem Repertoire`).
   - Falls mehr Platz nötig ist, Control auf volle Zellenbreite strecken oder sauber als eigenes Raster-Element anordnen – niemals über den Eltern-Container hinauslaufen lassen.
4. **Raster-Symmetrie & Bündigkeit:**
   - Alle Spalten eines Screens (z. B. linke Info-Spalte, Brett + Eval-Bar, rechte Zug-Spalte) schließen oben und unten exakt auf derselben Y-Linie ab.
   - Keine unbalancierten Reihen wie `3 Controls oben + 1 verlorener Slider unten` in `Gegen Maia`. Entweder symmetrisches `2×2`-Raster oder klar getrennte Spalten (z. B. in `Gegen Maia` links Repertoire-Auswahl, rechts die Karte „Partie“ – komplett ohne Scrollen!).
   - Das Schachbrett skaliert über `aspect-square` dynamisch nach der verfügbaren Viewport-Höhe (`min(...)`), sodass es inkl. Topbar und kompaktem Status-Strip bei `1280×720` und `1440×900` vollständig sichtbar ist.
   - Die Sprechblase / Statuszeile über dem Brett hat eine **feste Mindesthöhe**, damit das Brett bei wechselnden Texten nie vertikal springt.
5. **Seiten-spezifische Struktur-Vorgaben:**
   - **`Openings`:** Einzeilige kompakte Header-/Aktionszeile → symmetrische 4er-KPI-Leiste (identische Höhe/Baseline in allen 4 Feldern) → Suche + Filter (`Alle | Weiß | Schwarz`) → kompaktes Kartenraster (feste Kartenhöhe, identische Slots, ggf. 4 Spalten bei `>= 1280px`, damit alle sichtbaren Openings ohne Seiten-Scroll reinpassen; bei mehr Openings scrollt nur der Grid-Container intern).
   - **`Wiederholen` / Training:** Schlanke linke Spalte mit echtem Mehrwert (Kernidee/Pfeil-Legende, kompakte Nachbar-Linien/Session-Queue oder Fortschrittspunkte – **keine** 70 % leere Box) → Mitte: fester 1–2-zeiliger Status-Strip + Eval-Bar bündig links + Brett + kompakte Aktionsleiste (`Tipp`, `Zug zeigen`, `Erst ansehen`) → Rechts: flache Karte **ohne** Box-in-Box-Nesting, Tabs `Züge | KI-Chat`, Zugtabelle mit internem Scroll, Navigations-Icons, `Neu starten` und ruhige Toggles getrennt durch `1px`-Divider.
   - **`Gegen Maia`** (Entscheidung des Nutzers, 20.12.2026, Variante C aus drei Vorschlägen): links breit die Repertoire-Auswahl mit Schnellfiltern, Weiß und Schwarz als zwei Spalten mit internem Scroll; rechts eine schmale Karte „Partie“ mit den Einstellungen oben (Seite, Theorie, Gegner, Stärke; Schalter `2.5rem` hoch) und unten Auswahl-Zusammenfassung plus breitem `Partie starten`. Kein eigener Footer, keine leere Fläche zwischen gestreckten Controls. Verworfen: Einstellungen als Leiste oben (A) und Startkarte links (B).

---

## 6. Design-Tokens (für `app.css` / E2)

| Gruppe | Tokens | Regeln & Verwendung |
|---|---|---|
| Abstände | `--s-1` `0.25rem` · `--s-2` `0.5rem` · `--s-3` `0.75rem` · `--s-4` `1rem` · `--s-5` `1.5rem` · `--s-6` `2rem` · `--s-7` `3rem` | striktes 4px-Raster für alle `gap`, `padding`, `margin` |
| Rundungen | `--r-xs` `4px` · `--r-s` `8px` · `--r-m` `10px` · `--r-l` `12px` · `--r-pill` `999px` | `xs`: Brett/Eval-Bar · `s`: Zugzeile/Mini-Brett · `m`: Eingabe/Status-Strip · `l`: Hauptkacheln/Karten · `pill`: nur Nav-Segment, Schalter, kompakte Hauptaktion |
| Schatten | `--e-1` (Haarschatten) · `--e-2` (schwebendes Menü) · `--e-3` (Dialog/gezogene Figur) | Karten, Kacheln, Zeilen und Nebenbuttons **ohne** Schatten |
| Schrift | `--t-xs` `0.8125rem` · `--t-s` `0.875rem` · `--t-m` `1rem` · `--t-l` `1.125rem` · `--t-xl` `1.375rem` · `--t-2xl` `1.75rem` | `tabular-nums` Pflicht für alle Zahlen (Elo, Züge, `6/11`, `1/22`, Eval, Timer). Fließtext/Pläne mindestens `--t-m`. |
| Gewichte | `Inter` 400/500/600, `Bricolage Grotesque` 600/700/800 | Bricolage sparsam für kompakte Titel und große Kennzahlen (kein nicht-geladenes `'Inter Tight'`) |
| Farben (UI) | Ruhiges Schiefer/Anthrazit als Basis (`--bg`, `--surface`, `--surface-2`, `--border`, `--ink`, `--mute`) | **Exakt eine** gedämpfte grüne Akzentfarbe (`--accent`), angeglichen zwischen Logo, Fortschrittsbalken, Toggles und Zug-Highlight (kein Neon-Mint, kein grelles `#FFFFFF` auf großen Pill-Buttons). Streak: `--fire` (warmes Orange/Rot) und `--ice` (ruhiges Blau/Grau). |
| Farben (Brett) | `--board-light`, `--board-dark`, `--hl-last`, `--hl-select`, `--dot-legal`, `--arrow-default`, `--arrow-good`, `--arrow-danger`, `--arrow-alt` | Einheitlich in allen Modi (Training, Ansehen, Analyse, Gegen Maia, Mini-Bretter) |

Bewegung (`--spring`, Dauern) bleibt wie in `ANFORDERUNGEN.md` 10.9.

---

## 7. Checkliste für neue Features & Tabs (für `impeccable`)

Jeder neue Tab, jedes Modal und jeder Umbau muss vor Abschluss diese 8 Punkte bestehen:
1. Keine neuen Hero-Blöcke, Breadcrumbs oder selbsterklärenden Untertitel in Kacheln.
2. Keine Trailing-Pfeile (`→`) und keine Pillen-Tags für Farben/Metadaten.
3. `min-h-0 min-w-0` auf allen Flex-/Grid-Containern; keine abgeschnittenen Segment-Controls oder Texte.
4. Keine `position: fixed`-Leisten, die Inhalt überdecken.
5. Bündige obere und untere Außenkanten aller Hauptspalten (`gap` konsistent aus `--s-*`).
6. Alle Zahlen mit `tabular-nums`.
7. Desktop (`1440×900`, `1280×720`, `1920×1080`): `scrollHeight <= innerHeight` und `scrollWidth <= innerWidth`; Mobil (`390×844`): Tippflächen `>= 2.75rem`, kein horizontaler Überlauf.
8. Keine Box-in-Box-Verschachtelungen und keine fest kodierten Hex-Farben oder Schriften in Komponenten.

---

## 8. Umsetzungsschritte (E2–E6, in docs/TASKS.md als J2–J6)

- **E2 – Tokens & App-Shell:** `app.css` bereinigen (Akzentfarbe harmonisieren, Rundungen reduzieren, Brett-/Pfeil-Tokens anlegen), feste Styles aus `EvalBar`/`AnalysisPanel`/`StatsPanel`/`ThemeToggle` ziehen, globale `h-dvh overflow-hidden`-Shell sichern.
- **E3 – Schachbrett-Upgrade (Chess.com-Anmutung):** Ruhige Open-Source-Figuren tokenisieren, Koordinaten-Abstand korrigieren, Highlights/Punkte/Drag säubern, einheitliches SVG-Pfeil-System (gerade + L-Pfeile) umsetzen, senkrechte `EvalBar` links am Brett integrieren.
- **E4 – `Openings`-Übersicht entsloppen:** Header eindampfen, Untertitel raus, 4er-KPI-Leiste symmetrisch ziehen, Opening-Karten auf feste kompakte Höhe bringen (scroll-less auf Desktop).
- **E5 – `Wiederholen` / Training + `Gegen Maia`:** Linke Spalte sinnvoll füllen (oder verschlanken), Status-Strip fixieren (kein Springen), Box-in-Box rechts auflösen; `Gegen Maia` auf 2-Spalten-Raster ohne Clipping und ohne überdeckenden Footer umbauen.
- **E6 – Browser-Audit & Polish (`/impeccable audit`, `harden`, `polish`):** Playwright-Screenshots & JS-Overflow-Check bei `1440×900`, `1280×720`, `1920×1080` und `390×844`, plus `npx impeccable detect` ohne offene Fehler.

---

## 9. Rest-Entscheidungen (vor E3)

**Entschieden (20.12.2026):** Figurensatz `staunty` (nicht-kommerzielle Lizenz ist zulässig, weil die App nur lokal genutzt wird); Brett im Dark Mode bei ~90 % Helligkeit über Tokens. Punkt 3 (linke Spalte) ist noch offen.


1. **Figurensatz (Open Source):** Welcher freie Lichess-SVG-Stil soll als Basis für die ruhige `Neo`-Umfärbung dienen – `staunty`, `maestro` oder umgefärbtes `merida`/`cburnett`?
2. **Brett-Helligkeit im Dark Mode:** Original-Chess.com-Grün/Creme (`100 %` Helligkeit) oder minimal gedämpfte Dark-Mode-Variante (~88–92 % Helligkeit), damit das Brett abends weniger blendet?
3. **Linke Spalte im Training (`Wiederholen`):** Kernidee + Pfeil-Legende + Fortschrittspunkte (wie Entwurf C) oder lieber kompakte Queue der nächsten fälligen Linien (wie Entwurf A)?