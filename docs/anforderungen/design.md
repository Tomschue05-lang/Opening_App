# Anforderungen: Design und Oberfläche

Teil der [Anforderungen](../ANFORDERUNGEN.md). Abschnittsnummern wie im Gesamtdokument, damit Verweise wie „10.5“ gültig bleiben.

## 10. Design und Oberfläche

Stand 19.12.2026. Dieser Abschnitt beschreibt das verbindliche Aussehen und Verhalten der Oberfläche. Neue Seiten und Komponenten halten sich daran; Änderungen am Design werden hier nachgetragen. Die zentralen Stile liegen in [frontend/src/app.css](../../frontend/src/app.css).

### 10.1 Grundsätze ✅
- **Ruhig, hell, funktional:** viel Weißraum, wenige Farben, Grün als Akzent. Farben und Layout stammen aus der POC (grünes Brett, helles und dunkles Farbschema).
- **Details mit Bewegung, aber dezent:** kleine, federnde Übergänge machen die Oberfläche hochwertig, ohne abzulenken. Vorbild war ein Referenzvideo des Nutzers zu „High Craft Transitions“ (siehe 10.9).
- **Relative Größen:** alle Größen in `rem`, nicht in `px` (Ausnahme: 1px-Haarlinien und Media-Query-Breakpoints). Die Grundschrift skaliert mit der Bildschirmbreite: `clamp(0.875rem, 0.5rem + 0.6vw, 1.125rem)`, also etwa 14–18 px, rund 16 px bei 1280–1440 px Breite.
- **Pillen nur, wo sie eine Funktion haben:** Buttons, Schalter, Suchleiste und der Filter Alle/Weiß/Schwarz sind Pillen. **Nicht** als Deko für Texte und Labels (z. B. „du spielst Weiß“ steht als schlichte Zeile, nicht als Pille), keine „A · B“-Zeilen überall, kein Karten-Baukasten, keine Großbuchstaben-Labels. (Beim Merge am 19.12.2026 so mit Tom abgestimmt.)
- **Design-Skills** für Claude Code: **`ui-ux-pro-max`** ([UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)), **`design-taste-frontend`** und **`taste-copywriting`** (taste-skill von Leonxlnx) sowie `frontend-design` (Anthropic). Bei jeder Design-Arbeit `ui-ux-pro-max` und den taste-skill verwenden (Wunsch des Nutzers, 19.12.2026). Installation: [TASKS.md](../TASKS.md), Task A1.
- **Bei Änderungen an der Oberfläche** will der Nutzer **erst eine Vorschau sehen**, bevor committet und gepusht wird.

### 10.2 Farben und Farbschema ✅
- **Hell und dunkel:** Alle Farben sind als Paar definiert (`light-dark()`). Ohne eigene Wahl gilt die Systemeinstellung; mit dem Schalter (10.5, 10.8) wird `data-theme="light|dark"` an `<html>` gesetzt und im `localStorage` gespeichert (`opening-trainer-theme`). Ein kleines Skript in `index.html` setzt die Wahl schon vor dem ersten Zeichnen, damit nichts aufblitzt.

| Variable | Hell | Dunkel | Verwendung |
|---|---|---|---|
| `--bg` | #fbfbf8 | #141a17 | Seitenhintergrund (minimal warm) |
| `--ink` | #121a16 | #e8efe9 | Text, Hauptbutton-Fläche |
| `--mute` | #5a665f | #9aa8a0 | Nebentext, Platzhalter, Metadaten |
| `--line` | #dde3df | #26302b | Rahmen, Trennlinien, leere Balken |
| `--panel` | #f1f3ee | #1c2420 | Kacheln, Panels, normale Buttons |
| `--acc` | #1d5c43 | #5fae8a (gedämpft, kein Neon-Mint; J2) | Akzent: Links, eingeschaltete Schalter, Fortschritt, Fokus der Suche |
| `--accbg` | #e3f1ea | #16382a | Hintergrund von Tags |
| `--good` / `--bad` / `--warn` | grün / rot / orange | heller | Feedback, Sterne (`--warn`) |
| `--plan` / `--threat` | grün / dunkelrot | heller | eigene Ideen / Ideen des Gegners; `--plan` auch Fokusrahmen |
| `--board-light` / `--board-dark` (Alias `--sq-*`) | #ebecd0 / #739552 | #d4d5bb / #688549 (~90 %) | Brettfelder (J3) |

- **Schatten:** `--shadow-sm` (Buttons, Variationen beim Hover) und `--shadow-lg` (Hauptbutton, Kacheln beim Hover), beide weich und mehrlagig.
- **Kein farbiger Seitenhintergrund**, keine Verläufe auf Flächen.
- Farben für Pfeile, Felder und Zug-Symbole auf dem Brett: siehe 10.7.

### 10.3 Schrift ✅
- **Schriften lokal eingebunden** (npm `@fontsource-variable/…`, offline-fähig): **Inter** für Text (`--font`), **Bricolage Grotesque** für Überschriften (`--font-head`). Neue Komponenten verwenden immer diese Variablen.
- **Fließtext:** 1rem, Zeilenhöhe 1.55, geglättet (`-webkit-font-smoothing: antialiased`).
- **Überschriften:** fett. `h1` skaliert mit `clamp(1.875rem, 4vw, 2.75rem)`, `h2` 1.375rem, `h3` 0.9375rem halbfett (Textschrift).
- **Buttons:** halbfett, 0.9375rem. **Tags:** 0.8125rem halbfett.
- **Untertitel** (`.sub`): gedämpfte Farbe, höchstens 70 Zeichen breit.
- **Züge** in deutscher Notation (siehe 1.); Zugnummern gedämpft.

### 10.4 Layout ✅
- **Inhaltsbreite** höchstens 77.5rem, mittig (außer Trainingsseite, `.band.wide`); seitlicher Abstand 4vw (mindestens 1rem).
- **Kopfleiste** über jeder Seite: rechts der Hell/Dunkel-Schalter. Seit N1a gibt es keine Brotkrumen-Zeile mehr; die App-Leiste (10.13) trägt die Navigation, und das Brett passt ohne Scrollen ins Fenster.
- **Kopfzeile der Übersichtsseiten** (Opening-Seite; die Startseite hat seit J4 keine Überschrift mehr, ihr Button „Alle gemischt üben“ steht in der Werkzeugzeile): Überschrift links, Hauptbutton rechts **in derselben Zeile**. Der Button ist genau so hoch wie die sichtbare Schrift der Überschrift (Oberkante der Großbuchstaben bis Grundlinie, per `text-box: trim-both cap alphabetic`) und bleibt in jeder Fenstergröße bündig, auch im maximierten Fenster. Darunter der Untertitel mit etwas mehr Abstand (1.125rem). Auf sehr schmalen Bildschirmen rutscht der Button unter die Überschrift.
- **Werkzeugzeile** unter der Kopfzeile: links die Suchleiste, rechts (Startseite) der Filter Alle/Weiß/Schwarz.
- **Startseite:** Kacheln im Raster, mindestens 17.5rem breit, Abstand 1rem.
- **Opening-Seite:** Variationen als Liste nach Gruppen; bei Unter-Openings oben der Link „Teil von …“ (N1c). Brotkrumen entfallen seit N1a.
- **Trainingsseite:** volle Fensterbreite, drei Spalten mit großem Brett in der Mitte, siehe 10.6.

### 10.5 Komponenten ✅

**Buttons**
- **Textbuttons sind Pillen** (vollständig abgerundet), Höhe `--ctl-m` (2.75rem), `.sm` 2.25rem, `.lg` 3rem. **Icon-Buttons (`.ib`) sind quadratisch mit `--r-s`**, nicht rund (N1a, abgelöst: „alle Buttons Pillen“). Schatten nur nach `--e-*`.
- **Normaler Button:** Fläche `--panel`, 1px-Rahmen `--line`. Hover: Rahmen etwas kräftiger.
- **Hauptbutton** (`.pri`): Pille in `--pri-bg`/`--pri-fg`, hell dunkel, im dunklen Modus gedämpftes Grün statt Weiß, ohne Schatten. Keine Pfeile „→“ in Buttons (J2, DESIGN.md §3).
- **Klick:** Der Button drückt sich federnd leicht ein (auf 96 %). Tastaturfokus: Ring `--focus`.
- **Deaktiviert:** halb durchsichtig, ohne Schatten.

**Schalter** (Hell/Dunkel, „Auch die Züge des Gegners selbst ziehen“, „Top-4-Züge von Stockfish anzeigen“)
- Pillenförmige Schiene, weißer runder Knopf mit kleinem Schatten. Aus: Schiene grau, Knopf links. An: Schiene grün (`--acc`), Knopf rechts.
- **Toggle squash:** Beim Drücken wird der Knopf länger (×1.4), beim Loslassen gleitet er federnd auf die andere Seite.
- **Hell/Dunkel-Schalter:** etwas größer, im Knopf ein Sonnen- bzw. Mond-Symbol; eingeschaltet (dunkel) ist die Schiene dunkelgrau statt grün.

**Suchleiste**
- Pille mit Lupe links und Tastenkürzel-Hinweis rechts (⌘K bzw. „Strg K“). ⌘K / Strg+K oder `/` springt hinein, Escape leert bzw. verlässt das Feld.
- **Search expand:** schmal (17rem), beim Fokus oder mit Text breiter (26rem). Beim Fokus grüner Rand, weicher grüner Ring und leichter Schatten, kein eckiger Fokusrahmen.
- Mit Text erscheint ein runder ×-Knopf zum Leeren.
- Startseite: „Openings suchen …“; Opening-Seite: „Variationen suchen …“ mit Trefferzahl daneben („9 von 40 Variationen“). Ohne Treffer ein mittiger Hinweis in gedämpfter Farbe.

**Filter Alle / Weiß / Schwarz**
- Segment-Auswahl als Pille auf leicht grauer Fläche. Die gewählte Option liegt auf einer weißen (im dunklen Modus dunklen) Pille mit Schatten.
- **Tap pill glide:** Die Pille gleitet federnd zur gewählten Option und passt ihre Breite an.

**Opening-Kacheln** (Startseite)
- Seit J4 (20.12.2026): feste Höhe 5rem, Fläche `--panel`, 1px-Rahmen, Rundung `--r-l`, kein Schatten. Inhalt: kleiner Farbstein Weiß/Schwarz und Name (bei „Familie: Variante“ nur der Teil nach dem Doppelpunkt, voller Name im Tooltip), darunter `gelöst/gesamt` und „x fällig“, ganz unten ein dünner Balken, auch bei 0 % als Spur.
- Hover: Rahmen etwas kräftiger, Fläche `--surface-2`, kein Anheben.

**Variationen** (Opening-Seite)
- Zeilen mit Fläche `--panel`: Name der Linie (1.125rem, halbfett, senkrecht mittig), rechts bündig Sterne, „13 Züge“, Status und Button „Ansehen“; **keine Zugvorschau, keine „·“-Trenner** (H3, 10.11).
- Hover: rückt leicht nach rechts (0.125rem), kleiner Schatten, kräftigerer Rahmen.

**Tags**: kleine grüne Pillen (`--accbg` / `--acc`), z. B. Seite, „Entwurf“, „mit Weiß“.

**Feedback-Boxen** (z. B. Fehlermeldungen; Erklärungen im Training stehen in der Sprechblase, 10.6): abgerundet (0.625rem); richtig = grün getönt mit grünem Rahmen, falsch = rot getönt, Info = neutral mit grauem Rahmen.

**Panels**: Fläche `--panel`, 1px-Rahmen, Rundung 0.75rem.

**Abschluss-Symbol** (Checkmark draw): Bei „Zugfolge geschafft!“ ploppt das grüne Symbol in der Sprechblase (10.6) federnd auf, der Stern zeichnet sich ein und füllt sich dann. (Die frühere Ergebnisbox mit gezeichnetem Häkchen entfiel mit der neuen Trainingsseite; beim Merge am 19.12.2026 so mit Tom abgestimmt.)

**Platzhalter** (Skeleton handoff): Solange geladen wird, erscheinen graue Formen in der Größe der späteren Inhalte (Kacheln bzw. Überschrift, Suche und Liste) mit einem wandernden Schimmer. Danach blenden die Inhalte weich ein (aus leichter Unschärfe und von leicht unten); Kacheln nacheinander, je 60 ms versetzt.

### 10.6 Trainingsseite: großes Brett, Erklärungen über dem Brett (vom Kollegen auf `segads-branch`, 19.12.2026) ✅
Wunsch des Nutzers: Das Brett war zu klein, und die Erklärungen standen zu ausführlich in der Seitenleiste. Vorbild ist **Chessigma**: kurze Erklärung direkt über dem Brett, das Warum wird mit Pfeilen gezeigt.
- **Brett in der Mitte und groß:** Die Trainingsseite nutzt die volle Fensterbreite. Drei Spalten: links Opening und das Aufklapp-Menü der Variation, in der Mitte das Brett, rechts Fortschritt, Zugliste, Optionen und die Buttons nach dem Abschluss bzw. das Analyse-Panel.
- **Linke Spalte linksbündig** oben in der Spalte (Brotkrumen entfallen seit N1a). Oben eine schlichte Zeile mit Figur-Symbol: „<Opening>, du spielst Weiß/Schwarz“ (keine Pille).
- **Alles zur Variation steckt in einem Aufklapp-Menü** (Komponente `ConceptPanel.svelte`). Der Pfeil ist ein **eigenes kleines Feld links neben dem Titel** (› zugeklappt, ⌄ offen), der Inhalt ist bündig mit dem Titeltext. Zugeklappt steht nur der Titel da.
  - Inhalt, bewusst knapp: **ein Satz Kernidee** (`why`, sonst `intro`, nur der erste Satz), **„Deine Pläne“** und **„Gegner“** als kurze Stichpunkte, **„So geht es weiter“** in einer Zeile.
  - **Pläne mit Pfeilen:** Enthält ein Plan `[%cal …]` oder `[%csl …]`, zeigt das Brett die Pfeile beim Darüberfahren, ein Klick hält sie fest. Weil sich die Pläne auf die Endstellung beziehen, geht das erst **nach der Linie** und in der Analyse. Vorher steht ein kurzer Hinweis.
  - **Am Ende klappt das Menü automatisch auf.** Im gemischten Modus gibt es das Menü erst, wenn feststeht, welche Variation es war.
  - Die **Einleitung** (`intro`) erscheint zum Start als „Deine Aufgabe“ in der Sprechblase über dem Brett, nicht in der Spalte.
- **Rechte Spalte als eine geordnete Karte** (19.12.2026, vorher lose Elemente ohne Ordnung), so hoch wie Sprechblase und Brett, von oben nach unten:
  0. **Name der Eröffnung** ✅ (Task H2) wie bei chess.com ganz oben, direkt über der Zugliste: z. B. „Pirc Defense: Main Line, Byrne Variation“, wechselt mit jedem Zug (siehe 4.11).
  1. **Fortschritt:** „Fortschritt“ links, „3 / 10“ rechts, darunter ein dünner grüner Balken.
  2. **Zugliste** als Tabelle (Nummer, Weiß, Schwarz), scrollt innen. Jeder Zug ist anklickbar und springt zu dieser Stellung. Der gezeigte Zug ist hervorgehoben. In der Analyse steht hier das Analyse-Panel.
  3. **Navigationsleiste** mit Symbolen: Anfang, zurück, vor, Ende, dann abgesetzt Brett drehen und Ton an/aus.
  4. **Aktionen:** im Training „Neu starten“ und „Gegnerzüge selbst ziehen“, nach der Linie „Zur Analyse“ (Hauptbutton), „Nochmal“, „Nächste“; in der Analyse „Nächste Variation“, „Endstellung“, „Nochmal“. Ganz unten der Hinweis zum Rechtsklick.
  - Das Brett ist so groß, wie die Fensterhöhe erlaubt, ohne dass die Seite scrollt.
- **Züge durchgehen** (19.12.2026), auch schon im Training: Pfeiltasten ← → (↑ Anfang, ↓ aktuelle Stellung, auch Pos1/Ende), die Buttons der Navigationsleiste oder ein Klick auf einen Zug. Im Training ist das ein **Rückblick**: Das Brett zeigt die frühere Stellung, die Sprechblase „Rückblick: 2... exd4“, ziehen, Tipp und Zug zeigen gehen erst wieder in der aktuellen Stellung. Zieht der Gegner, springt das Brett zurück zur aktuellen Stellung.
- **Zug-Sounds** (19.12.2026) ähnlich wie bei chess.com: Holz-Klick beim Ziehen, härter beim Schlagen, doppelt bei der Rochade, mit hellem Ton bei Schach und Umwandlung, ein tiefer Ton bei einem falschen Zug, ein kurzer Akkord, wenn die Linie geschafft ist. Liegen Sounddateien in `frontend/public/sounds/` (`move-self`, `move-opponent`, `capture`, `castle`, `move-check`, `promote`, `illegal`, `game-end` als mp3), spielt die App diese ab, eigene und gegnerische Züge klingen dann unterschiedlich. Die Dateien von chess.com liegen seit 19.12.2026 im Repo (Wunsch des Nutzers, damit Tom sie auch hat). Das ist nur vertretbar, solange das Repo **privat** ist: Die Rechte liegen bei chess.com. Wird das Repo öffentlich, müssen die Dateien vorher aus dem Repo und aus der Git-Historie entfernt werden. Fehlen die Dateien, erzeugt der Browser einen ähnlichen Holz-Klick selbst (Web Audio, [sound.ts](../../frontend/src/lib/sound.ts)). Ton an/aus in der Navigationsleiste, gespeichert im Browser.
  - Mittlere Breite (bis 1100 px): Brett links, beide Spalten rechts untereinander.
  - Schmal (bis 760 px, Handy): alles untereinander, Brett in voller Breite.
- **Sprechblase über dem Brett (Coach):** ein Symbol (✓ richtig, ✗ falsch, i Info, ★ geschafft, beim Abschluss animiert, siehe 10.5), der Zug fett und **nur der erste Satz** des Kommentars. Der Zug-Präfix aus dem PGN („6...Sbd7: “) wird weggelassen. Der Rest des Kommentars lässt sich mit „mehr“ aufklappen. Am Ende stehen dort Sterne, Fehler und Tipps.
- **Symbol auf dem Zielfeld** wie bei chess.com/Chessigma: grünes ✓ nach einem richtigen Zug, rotes ✗ nach einem falschen, gelbes ! bei einer Alternative, die „auch spielbar“ ist.
- **Tipp** und **Zug zeigen** stehen direkt unter dem Brett (nur im Training). Brett drehen und die Navigation sind in der rechten Karte. Daneben steht vor dem ersten eigenen Zug **„Erst ansehen“** als Button im selben Stil, nicht als Textlink (Wunsch des Nutzers, 19.12.2026, Task F2).
- **Rechte Karte mit zwei Tabs:** „Züge“ und „KI-Chat“ (5.3). Die Navigationsleiste bleibt in beiden Tabs sichtbar.
- In der **Analyse** zeigt die Sprechblase die Bewertung des eigenen Zugs („Fehler. Besser war …“).

### 10.7 Pfeile im Stil von chess.com, modern gezeichnet ✅
- Pfeile zeichnet ein **eigenes SVG über dem Brett**, markierte Felder färbt chessground als eigene Klassen ein (`mark-orange` usw.), damit sie **unter den Figuren** liegen ([frontend/src/components/Board.svelte](../../frontend/src/components/Board.svelte), Formen in [frontend/src/lib/shapes.ts](../../frontend/src/lib/shapes.ts)), nicht mehr chessground.
- Form wie bei chess.com (seit J3, 20.12.2026): Start 35 % eines Feldes vom Ausgangszentrum abgesetzt, Schaft 20 %, **scharfe dreieckige Spitze** exakt auf dem Zielzentrum, **Springerzüge als „L“** mit rechtwinkligem Knick. Jeder Pfeil ist **ein geschlossenes Polygon** (keine Nähte), **ohne Schatten und Kontur**, Opazität 0.8; neue Pfeile blenden kurz ein.
- **Brett** in eigenem Grün (`--sq-light`, `--sq-dark`, siehe 10.2) statt des braunen chessground-Bretts. **Letzter Zug und ausgewählte Figur** gelblich hinterlegt wie bei chess.com.
- **Markierte Felder färben das ganze Feld** wie bei chess.com ✅ (Wunsch des Nutzers, 19.12.2026, Task H1): Das Feld wechselt vollflächig die Farbe (halbtransparent über der Feldfarbe, unter den Figuren), **ohne Rahmen, ohne Rundung, ohne „Box“ im Feld**. Gilt für alle Markierungen: Rechtsklick, `[%csl …]` aus Kommentaren und Plänen, Tipp-Stufe 2 (Figur markieren) und das rote Feld bei einem falschen Zug. Hell und dunkel gleich. Pfeile bleiben, wie sie sind.
- **Zug-Symbole** (✓, ✗, !) als saubere Icons statt Schriftzeichen, mit Schatten und kurzem „Aufploppen“. Die Sprechblase nutzt dieselben Icons und Farben.
- **Mögliche Züge** als dezente dunkle Punkte, Schlagfelder als Ring (die grünen Punkte von chessground waren auf dem grünen Brett kaum sichtbar).
- Farben über Tokens `--arrow-default/good/danger/alt`: orange `#ffa600`, grün `#7fcf3a`, rot `#f2545b`, blau `#3fa9f5`.
- **Figuren:** Satz `staunty` (Lichess, sadsnake1, CC BY-NC-SA 4.0; zulässig, weil die App nur lokal läuft), 90 % des Feldes; beim Ziehen keine Geisterfigur (J3).
- **Bewertungsleiste** senkrecht links bündig am Brett, volle Bretthöhe, Wert kurz am Balkenende (J3, ersetzt die waagrechte Leiste aus 10.13).
  - grün = eigener Plan, rot = Idee des Gegners / falscher Zug, orange = wichtig / Tipp / markiertes Feld, blau = Stockfish (bester Zug kräftig, Züge 2–4 blasser).
- **Selbst zeichnen** wie bei chess.com: Rechtsklick ziehen = Pfeil (ohne Taste orange, Shift grün, Strg rot, Alt blau), Rechtsklick auf ein Feld färbt es ein, nochmal entfernt es. Linksklick oder ein neuer Zug löscht das Selbstgezeichnete.
- Bei reduzierter Bewegung (Systemeinstellung) entfallen die Animationen.

### 10.7a Koordinaten (Brettbeschriftung) ✅
- Wie bei chess.com: **Zahlen oben links** in der linken Spalte, **Buchstaben unten rechts** in der unteren Reihe, **klein geschrieben**, fett, in der **Gegenfarbe des Feldes**, damit sie auf hellen und dunklen Feldern lesbar sind. Die Größe wächst mit dem Brett (ca. 2,3 % der Brettbreite).
- Vorher: feste 9 px, Großbuchstaben, und auf dem grünen Brett waren manche Zahlen unsichtbar, weil chessground die Farben für die rechte Brettseite setzt.

### 10.8 Hell/Dunkel-Wechsel ✅
- **Dark mode wipe wie Wasser:** Beim Klick auf den Schalter breitet sich das neue Farbschema vom Klickpunkt aus als Tropfen mit **unregelmäßig welligem, schwappendem Rand** aus, nicht als symmetrischer Kreis. Vier überlagerte Wellen mit zufälliger Phase und Laufrichtung; am Anfang stark gewellt, zum Ende ruhig, mit leichtem Nachschwappen. Dauer 1,25 s. Die Wellen sind bei jedem Klick etwas anders.
- Technik: View Transitions API mit animiertem `clip-path: polygon(…)` ([frontend/src/lib/theme.svelte.ts](../../frontend/src/lib/theme.svelte.ts)). Browser ohne View Transitions wechseln sofort.
- Eine noch welligere, „verschachtelte“ Variante mit feiner Kräuselung wurde am 19.12.2026 ausprobiert und vom Nutzer zurückgenommen.

### 10.9 Bewegung ✅
- **Federkurve** `--spring` (`cubic-bezier(0.34, 1.56, 0.64, 1)`) für alles, was federn soll: Eindrücken, Pfeil, Schalterknopf, Filter-Pille, Anheben beim Hover.
- **Dauer** über die Tokens `--dur-1…4` (140/220/380/500 ms) und `--ease-out`, `--ease-in-out`, `--spring` (N1a); Richtwerte: Hover und Klick 0,18–0,25 s, Schalter 0,38 s, Filter-Pille 0,4 s, Einblenden 0,5 s, Häkchen 0,6 + 0,35 s.
- Übernommen aus dem Referenzvideo: Toggle squash, Dark mode wipe, Search expand, Tap pill glide, Skeleton handoff, Checkmark draw (als animiertes Abschluss-Symbol), Buttons im Stil „Get started →“. Pfeile, Zug-Symbole und Koordinaten auf dem Brett haben eigene kurze Animationen (10.7). Nicht übernommen, weil es in der App kein Gegenstück gibt: u. a. Hold to confirm, Origin aware menu, Velocity tilt, Liquid heart, Number odometer, Text decode, Drag lift, Avatar fan-out, Toast stack, Swipe actions, Carousel depth, Delete collapse.
- **Barrierefreiheit:** Wer im System „Bewegung reduzieren“ eingestellt hat, bekommt alles ohne Animation (auch den Hell/Dunkel-Wechsel). Tastatur-Fokus ist überall sichtbar (3px-Rahmen in `--plan`, bei der Suche der grüne Ring). Schalter sind als `role="switch"`, der Filter als `radiogroup` ausgezeichnet.

### 10.10 Leitlinie für Inhalte: lernen ohne viel lesen
Wunsch des Nutzers: Konzepte und Linien sollen sich **ganz einfach lernen lassen, ohne viel lesen zu müssen**.
- `intro` und `why`: **je ein kurzer Satz**.
- `my_ideas` / `opponent_ideas`: **höchstens 3 Stichpunkte**, je **höchstens ca. 8 Wörter**, möglichst mit Pfeil oder Feld (`[%cal Gb2f6]`, `[%csl Ge5]`, bezogen auf die Endstellung).
- `continuation`: die Züge plus ein paar Wörter Bewertung.
- Zugkommentare im PGN: ein Satz, das Warum zeigt ein Pfeil.
- Umgesetzt beim Danish Gambit (beide Variationen).
- Umgesetzt für die Pläne aller Variationen (Pirc und Danish), siehe 8.3. `validate` warnt bei zu langen oder zu vielen Plänen (8.2).

### 10.11 Verworfen (nicht wieder einbauen, außer der Nutzer fragt danach)
- **Magnet-Effekt:** Buttons folgten dem Mauszeiger ein Stück; am 19.12.2026 entfernt.
- **Liquid Glass:** Glas beim Hover (auch mausgesteuert mit Lichtbrechung, Glanz und Verformung) sowie Glas-Linsen bei Schaltern und Filter-Pille; am 19.12.2026 komplett zurückgenommen, ebenso die farbigen Flächen im Seitenhintergrund, die dafür nötig waren.
- **Seitenleiste und Startseite mit Platzhalter-Icon** (siehe 3.4).
- **Notationshinweis** am Seitenende.
- **Markierte Felder als abgerundeter Rahmen mit leichter Füllung** („Box im Feld“); am 19.12.2026 ersetzt durch vollflächig gefärbte Felder (10.7).
- **Zugvorschau in den Variationszeilen** der Opening-Seite („… 11.Ld2 Sgf6 12.0-0-0“); am 19.12.2026 vom Nutzer als unnötig entfernt (3.2, Task H3). Die Suche findet Variationen weiter über ihre Züge. Seit 10.16 stehen nur die Züge, die eine Variation ausmachen, klein unter dem Namen.
- **Mini-Bretter auf den Kacheln der Startseite** (Stellung des Openings als kleines Brett, Task E4); am 20.12.2026 vom Nutzer wieder entfernt: Man erkennt das Opening am Namen, die Bilder helfen nicht. Gilt weiter für die Liste. Im Repertoire-Baum sind sie gewollt, weil sie dort die nächste Stellung zeigen (10.16).
- **Fortschrittsbalken auf den Karten im Repertoire-Baum** (grüne Linie am unteren Rand, X1); am 24.12.2026 vom Nutzer entfernt (Task X5). Die Zahl der gelösten Variationen bleibt, ebenso der Balken in der Liste (`#/liste`).
- **Zoom des Bretts im Repertoire-Baum** (kleines Brett wächst zum großen und zurück, Karten fächern sich auf; X1, entfernt mit X4): anstrengend anzusehen und ohne Nutzen.

### 10.12 Offen ⬜
- Das Design wird weiter gemeinsam verfeinert, insbesondere die Analyseseite (Zugliste, Engine-Züge), die noch weitgehend dem Stand der POC entspricht.
- Pirc-Kommentare gekürzt, mit Pfeilen, `why` und Fortsetzung ergänzt: ✅ (Task I8).
- Optional: nach jedem eigenen Zug automatisch einen Pfeil zeigen, wenn der Kommentar keinen hat.

### 10.14 Design entsloppen (Runde 5, 20.12.2026) 🟡 (Tasks J1–J6)
Verbindlich ist [docs/DESIGN.md](../DESIGN.md): Tokens, Scroll-less-Vertrag, Brett-Spezifikation und Checkliste für neue Seiten. J1–J5 sind umgesetzt, J6 (Audit) ist offen und Sejat zugeteilt. J2 (Rundungen 4/8/10/12, ein gedämpftes Grün, Shell ohne Seiten-Scroll), J3 (Brett) und J4 (Openings-Übersicht) lösen ältere Festlegungen ab (Kacheln, Rundungen, Pfeile, Bewertungsleiste, siehe 10.2, 10.5, 10.7).

### 10.13 Design-Überarbeitung: weg vom Vorlagen-Look ✅ (Tasks B1, B3, B4, E1–E6)
Wunsch des Nutzers (19.12.2026): Das Design wirkt noch zu sehr nach KI-Vorlage. **Das Brett bleibt, wie es ist.**
- **Rechte Spalte der Trainingsseite etwas breiter** (etwa 17–26rem statt 13–21rem), ohne dass das Brett auf großen Bildschirmen kleiner wird.
- **Erst ein Audit mit Zielbild** (`docs/DESIGN.md`, 2–3 Entwürfe), der Nutzer wählt aus, dann wird umgesetzt. Erste Befunde:
  - Startseite mit 14 gleichen Kacheln samt Pillen-Tag, „0 gelöst“ und leerem Balken;
  - ein schwebender Hell/Dunkel-Schalter ohne App-Leiste und ohne Navigation zu den Modi;
  - unterstrichene Standard-Links in den Brotkrumen;
  - gleiche Zugvorschau bei allen Variationen;
  - leere linke Spalte im Training;
  - zu kleine Beschriftungen;
  - Rundungen und Schatten bunt gemischt.
- **Zielrichtung:**
  - eine App-Leiste mit den Modi (Openings, Wiederholen, Perfektionieren, Gegen Maia, Rating);
  - eine Startseite, die zeigt, was heute zu tun ist;
  - Kacheln mit kleinem Brett und Status (perfekt, zuletzt geübt);
  - Opening-Seite mit Aktionen und Status je Variation;
  - feste Design-Tokens für Abstände, Rundungen, Schatten und Schriftgrößen;
  - keine Deko-Pillen;
  - Hilfe zu Tastenkürzeln in einem „?“-Fenster statt als Fußnote.
---

**Entscheidung des Nutzers (19.12.2026) nach dem Audit (E1, `docs/DESIGN.md`):**
- **Trainingsseite nach Entwurf C „Brett zuerst“:** linke Spalte als getönte Fläche mit Titel, Fortschrittspunkten, Kernidee und Plänen mit Pfeil-Legende (grüner Pfeil = eigener Plan, roter Pfeil = Gegner); Sprechblase als Kopfzeile direkt am Brett; Bewertungsleiste waagrecht unter dem Brett (am 20.12.2026 mit J3 ersetzt durch die senkrechte Leiste links, DESIGN.md §4); rechte Karte als getönte Fläche mit Tabs „Züge“ / „KI-Chat“.
- **App-Leiste im Stil von C** auf jeder Seite: links „Opening-Trainer“, in der Mitte ein Segment-Schalter mit „Openings“, „Wiederholen“, „Perfektionieren“, „Gegen Maia“, „Rating“; rechts Streak-Flammen, „?“ und Hell/Dunkel. Die heutige Startseite bleibt unverändert und ist der Tab „Openings“; die übrigen Tabs werden später gefüllt.
- **Änderung 21.12.2026 (Wunsch des Nutzers):** „Rating“ ist kein Eintrag der App-Leiste mehr, der Zugang liegt bei „Gegen Maia“ (maia.md 7.4).
- Entwürfe A und B werden nicht umgesetzt; der Rest des Designs bleibt vorerst, wie er ist.

### 10.15 Einheitliche Komponenten und Seitenwechsel 🟡 (Tasks N1, N2, 21.12.2026)
Wunsch des Nutzers: Alle Komponenten gleich aufgebaut, besonders Buttons (gleiche Paddings, Abstände, Farben, Zustände), jede Komponente nur an einer Stelle definiert. Seitenwechsel mit einem einheitlichen, ruhigen Übergang (View Transitions API, Bewegungs-Tokens), bei reduzierter Bewegung ohne Animation.
- **N1a ✅ (in `main`):** Buttons in einer Quelle in `app.css`: Textbuttons sind Pillen (Standard m = `--ctl-m` 2.75rem, `.sm` = `--ctl-s` 2.25rem, `.lg` = `--ctl-l` 3rem), **Icon-Buttons (`.ib`) quadratisch mit `--r-s`**, Varianten primär (`.pri`), sekundär, `.ghost`. Zustände hover, active (96 %), focus-visible, disabled. **Brotkrumen entfallen**; auf Unter-Openings steht „Teil von …“ (N1c).
- **Neue Tokens:** `--ctl-s/m/l` (Höhen), `--dur-1…4` (140/220/380/500 ms), `--ease-out`, `--ease-in-out`, `--spring`, `--spring-soft`, `--focus` (Fokusring, = `--plan`) und `--focus-w`.
- **N2 ✅:** Seitenwechsel per View Transitions (`lib/page-transition.ts`), bei reduzierter Bewegung sofort.
- **N1b ✅:** Trainings- und Spielseite.
- **N3 ✅:** restliche Tokens `--flame-core`, `--font-mono`, Abstände `--s-0`, `--s-1h`, `--s-2h`, `--s-3h`, `--s-4h`; aktiver Zustand von Filter-Pillen und Schaltern über `aria-pressed` in der Button-Basis; Breakpoints auf 600/760/1024/1100 vereinheitlicht (offen: AppBar 900, Meine Partien 960).

### 10.16 Repertoire-Baum und vier Designs ✅ (Tasks X1, X2, 22.12.2026)
Wunsch des Nutzers nach drei Design-Labs: ein Design mit starken, aber dezenten Animationen, bei dem man sich einfach durchklicken will, dazu mehrere Designs. Wo dieser Abschnitt älteren Festlegungen widerspricht (10.2 nur Hell und Dunkel, 10.11 Mini-Bretter), gilt er.
- **Äste:** alle 2px, kein Unterschied nach Größe des Zweigs. Form je Design: geschwungen (Hell, Dunkel), rund abgebogen (Modern), geknickt (Neon). Viele Äste durch einen schmalen Spalt teilen sich einen Stamm, sonst lägen sie als dickes Band übereinander.
- **Bewegung** (Task X4; Rückmeldung an den Nutzer, 22.12.2026): Beim Ziehen bewegen sich nur die Figuren. Das Brett steht still, der Baum daneben ist sofort umgestellt. Öffnet man ein Opening, rückt das Brett ohne Animation in die Mitte, weil links die Variationen stehen; dreht es sich dabei, stehen die Figuren sofort richtig.
- **Vorschau nur bei echter Mausbewegung:** Rutscht eine Zeile oder Karte unter den stehenden Zeiger, passiert nichts.
- **Reduzierte Bewegung:** Auch die Figuren stehen sofort.

| Design | Grund | Akzent | Schrift | Brett |
|---|---|---|---|---|
| Hell | warmes Weiß | Waldgrün | Inter, Bricolage Grotesque | grün, wie bisher |
| Dunkel | Grüngrau | gedämpftes Grün | wie Hell | grün, gedimmt |
| Modern | Graphit | Koralle | Schibsted Grotesk | grau |
| Neon | Nachtblau | Cyan | Oxanium | blau, Figuren hell und magenta |

- Alle vier sind reine Variablen-Sätze in `app.css`; Komponenten kennen kein Design. Die Neon-Figuren sind umgefärbte Staunty-Figuren (`assets/pieces/staunty-neon/`, Lizenz siehe `THIRD_PARTY.md`). Leuchten gibt es nur in Neon und nur am großen Brett.
- Text erreicht in allen vier Designs mindestens 4,5:1.
