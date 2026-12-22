# Design-Prompt (zum Kopieren)

Alles ab der nächsten Zeile an das andere Modell schicken, zusammen mit `HANDOUT.md` als Anhang oder eingefügt.

---

Du bist Senior Product Designer und Frontend-Entwickler. Entwirf die **Openings-Übersicht** eines Schach-Opening-Trainers und den Übergang ins Training. Das Ergebnis muss **seriös, ruhig und alltagstauglich** wirken, wie ein gutes Werkzeug (Vorbilder: Linear, Lichess, Notion-Tabellen), nicht wie eine Demo.

## Produkt
Lernen von Schach-Eröffnungen durch Selbstspielen: Man spielt die Zugfolge seiner Seite, der Trainer spielt den Gegner und korrigiert. Es gibt 50 bis 100 Openings (z. B. Italian Game, Sicilian: Najdorf, Caro-Kann Defense, Queen's Gambit, King's Indian Defense). Pro Opening: Name (englisch), ECO-Code, Seite (Weiß oder Schwarz), Zugfolge, Partienzahl, Anteil Weiß/Remis/Schwarz, Lernstand 0 bis 100 %, fällige Wiederholungen, Anzahl Linien. Oberfläche und Texte auf Deutsch.

## Aufgabe
Entwirf **drei deutlich unterschiedliche, seriöse Varianten**, wie man bei vielen Openings schnell findet, was man lernen oder wiederholen will, und von dort ohne Bruch ins Training kommt:
1. **Übersichts-Raster:** Alle Openings gleichzeitig sichtbar (ohne Scrollen auf 1440×900), nach Familie gruppiert (1.e4 offen, 1.e4 halboffen, 1.d4, Flügel). Kompakte Kacheln mit Name, ECO, Lernstand als schmaler Balken, Zahl fälliger Wiederholungen. Gruppieren und Filtern (Alle, Weiß, Schwarz, Fällig, Neu) per Segment-Schalter. Detail als schmales Seitenpanel rechts (die Übersicht bleibt in voller Größe).
2. **Repertoire-Baum:** Horizontaler Zugbaum. Züge ohne Abzweigung sind zu einem Eintrag zusammengefasst („Bc4 Bc5 c3 · +3 Züge“). Die Linienstärke zwischen den Einträgen zeigt die Häufigkeit. Brett mit Pfeilen zu den Fortsetzungen im Seitenpanel, kleine Übersichtskarte (Minimap) des gesamten Baums.
3. **Sortierbare Tabelle:** Spalten Name, ECO, Seite, Partien (mit Balken), Gewinnanteile (dreiteiliger Balken), Lernstand (Balken), Fällig. Sortieren per Klick auf den Spaltenkopf, Zeilenauswahl per Maus und Pfeiltasten, Brett und Linie im Seitenpanel, Tastaturkürzel ⌘K für die Suche.

Alle drei teilen dasselbe Training: Ein Button „Üben“ im Detailpanel öffnet **ohne Seitenwechsel** eine Trainingsansicht (großes Brett in der Mitte, links die Zugliste mit verdeckten Folgezügen, rechts Opening-Name, Hinweistext, Button „Tipp“, oben ein schmaler Fortschrittsbalken). Falscher Zug: kurze rote Markierung und Meldung „Das ist nicht der Repertoire-Zug.“, nach zwei Fehlversuchen erscheint der Tipp als Pfeil. Am Ende ein ruhiger Abschluss mit Treffsicherheit und zwei Buttons („Nochmal“, „Zurück“).

## Gestaltungsregeln (verbindlich)
**Ton:** ruhig, hell oder dunkel, Grün als einzige Akzentfarbe, viel Weißraum, klare Rasterlinien. Keine Marketing-Optik, keine Hero-Blöcke, keine Verläufe, keine Glassmorphism-Karten, keine Schlagschatten-Orgien.
**Bewegung:** höchstens diese vier: Panel ein/aus (150 ms, ease-out, nur Position/Deckkraft), Zug auf dem Brett (Figur gleitet 200 ms), Hover-Zustände (Farbe, 100 ms), Balkenbreite beim Filtern (200 ms). **Verboten:** Federn und Überschwingen, Dauerschleifen, Glow, Partikel, Parallax, 3D-Transformationen, Kamerafahrten, Zoom-Morphs, animierte Zahlen. Bei `prefers-reduced-motion` alles auf 0 ms.
**Farbe (Tokens, hell / dunkel):**
- Grund `#fbfbf8` / `#141a17`, Fläche `#f1f3ee` / `#1c2420`, erhöht `#e8ece6` / `#232d28`, Haarlinie `#dde3df` / `#26302b`
- Text `#121a16` / `#e8efe9`, gedämpft `#5a665f` / `#9aa8a0`
- Akzent Grün `#1d5c43` / `#5fae8a` (Fläche `#e3f1ea` / `#16382a`)
- Gut `#1f7a3f` / `#5fcf86`, Fehler `#b3261e` / `#ff8a80`, Warnung `#a86200` / `#f2b24c`, gemeistert (Gold) `#8a6100` / `#e2b54f`
- Brett: helle Felder `#ebecd0` (dunkel `#d4d5bb`), dunkle Felder `#739552` (dunkel `#688549`), letzter Zug gelb `rgba(255,255,51,.5)`; Pfeile Orange `#ffa600`, Grün `#7fcf3a`, Rot `#f2545b`, Blau `#3fa9f5`
Lernstand als Balken in Grün, fällig als kleine Zahl in Warn-Orange. Keine weiteren Akzentfarben. Weiß/Remis/Schwarz neutral (hell/grau/dunkel).
**Schrift:** Überschriften „Bricolage Grotesque“ (Fallback system-ui), Text „Inter“, Zahlen tabellarisch (`font-variant-numeric: tabular-nums`). Hierarchie über Größe und Gewicht, nicht über Farbe. Keine Großbuchstaben-Labels mit Sperrung.
**Form:** Radius 6 bis 10 px, Haarlinien statt Schatten. Pillenform nur für Buttons, Schalter, Suche, Filter, Tabs. Größen in `rem`, Abstände im 4-px-Raster.
**Text:** knapp, deutsch, keine Füllsätze und keine Untertitel, die das Offensichtliche wiederholen, keine Emojis, kein „→“ in jedem Button.
**Layout:** Auf Desktop (ab 1024 px) passt jede Ansicht in einen Viewport (`100dvh`), kein Seiten-Scrollen; nur Listen und Tabellen scrollen innen. Mobil (390 px) benutzbar: Seitenpanel wird zum unteren Blatt, Tippflächen mindestens 44 px. Tastaturbedienung mit sichtbarem Fokusring, Kontrast mindestens AA.

## Technische Vorgaben für die Prototypen
- Pro Variante **eine eigenständige HTML-Datei** (HTML, CSS, JS inline oder daneben, keine Frameworks, keine externen Dateien, keine CDNs). Hell und Dunkel per `prefers-color-scheme` plus einem Umschalter.
- Das Brett als SVG oder Grid mit Unicode-Figuren ist ausreichend. Schachlogik (legale Züge) kann `chess.js` übernehmen, wenn du es einbindest; sonst genügt eine fest vorgegebene Zugfolge für das Training mit Klick auf Start- und Zielfeld.
- Erzeuge **70 bis 80 Beispiel-Openings** mit echten Namen, ECO und gültigen Zugfolgen. Häufigkeit, Gewinnanteile, Lernstand und Fälligkeit dürfen erzeugte Zahlen sein (deterministisch, nicht zufällig bei jedem Laden).

## Abgabe
1. Drei lauffähige Dateien, dazu je ein Screenshot hell und dunkel bei 1440×900 und 390×844.
2. Pro Variante höchstens fünf Sätze: Was ist die Idee, wofür ist sie gut, wo liegt die Schwäche.
3. Eine ehrliche Empfehlung, welche Variante (oder welche Kombination) du bauen würdest, mit zwei Sätzen Begründung.
4. Prüfe dich vor der Abgabe selbst: Findet man ein bestimmtes Opening in unter drei Sekunden? Ist etwas animiert, das nichts erklärt? Gibt es Text, den man streichen kann? Streiche, was durchfällt.
