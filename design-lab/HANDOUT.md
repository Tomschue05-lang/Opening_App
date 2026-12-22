# Handout: Opening-Trainer, Design-Richtung „seriös“

Stand: 22.12.2026. Zum Weitergeben an ein anderes Modell oder eine Person. Zusammen mit `DESIGN-PROMPT.md` verwenden (dort steht der Arbeitsauftrag). Dieses Handout erklärt, wofür und warum.

## 1. Das Produkt in drei Sätzen
Ein Schach-Opening-Trainer: Man lernt Eröffnungen, indem man die Zugfolge selbst spielt. Der Trainer spielt den Gegner, korrigiert Fehler und zeigt über Pfeile auf dem Brett, warum ein Zug gut ist. Dazu kommen Wiederholen (fällige Linien), Perfektionieren, Puzzles, Spiel gegen die Maia-Engine und Insights zur eigenen Statistik. Die App läuft lokal, hat deutsche Oberfläche (Opening-Namen englisch, z. B. „Caro-Kann Defense“) und soll für Spieler gedacht sein, die ein festes Repertoire lernen.

Die Aufgabe jetzt: **Wie entdeckt, filtert und wählt man bei 50 bis 100 Openings schnell das richtige Opening, und wie kommt man von dort ohne Bruch ins Training?**

## 2. Was bisher passiert ist
In einer Nacht entstanden 18 Prototypen (6 Runden à 3 Konzepte) als Design-Lab, jeweils in drei Themes. Ein Kern-Konzept (Zugbaum) und je zwei Wildcards pro Runde: Sonnensystem, Hologramm-Brett, Sammelkarten, Terminal, Sankey-Strom, Kinetic-Poster, U-Bahn-Plan, Periodensystem, Tresor-Trommeln, 3D-Gebirge, Sequenzer, Bibliothek.

## 3. Feedback des Auftraggebers (maßgeblich)
- Die Ideen sehen super aus.
- Es ist **zu viel Gimmick**. **Weniger Animation, weniger „verrückt“, mehr Seriosität.**
- Gewünscht ist ein Werkzeug, das ruhig und vertrauenswürdig wirkt und das man täglich benutzt, nicht eine Demo, die beeindrucken will.

### Was „seriös“ hier konkret heißt
1. Ruhige Flächen, wenig Farbe: neutrale Grundtöne und genau eine gedämpfte Akzentfarbe (Grün). Farbe nur mit Bedeutung (Lernstand, fällig, Fehler).
2. Bewegung nur dort, wo sie etwas erklärt: Auswahl bestätigen, Panel öffnen, Zug auf dem Brett. Kurz (120 bis 200 ms), keine Federn, kein Überschwingen, keine Dauerschleifen, kein Glow, keine Partikel, keine Parallax-Effekte, keine 3D-Kamerafahrten.
3. Klare Typografie-Hierarchie, Zahlen tabellarisch ausgerichtet, nichts Dekoratives.
4. Dichte ja, Spektakel nein: Tabellen, Raster und Listen mit sauberen Abständen.
5. Metaphern nur, wenn sie ohne Erklärung funktionieren. Verspielte Metaphern (Planeten, Karten, Trommeln, Gelände) fallen weg.

## 4. Was die 18 Prototypen gezeigt haben (Erkenntnisse, die bleiben)
1. **Überblick schlägt Tiefe.** Alle Openings auf einmal sichtbar (ohne Scrollen) wurde durchweg besser bewertet als Ansichten, die nur einen Ausschnitt zeigen.
2. **Lange Linien brauchen Kompression.** Züge ohne Abzweigung werden zu einem Eintrag („+9 Züge“), sonst werden Bäume unbenutzbar.
3. **Das Brett gehört in jede Auswahl.** Wer ein Opening oder eine Linie wählt, sieht sofort die Stellung samt Pfeilen zu den Fortsetzungen. Figuren, die kurz zum Zielfeld gleiten, reichen als einzige Animation.
4. **Breite oder Länge = Häufigkeit** ist die intuitivste Kodierung (Balken, Kantenbreite). Lernstand als Balken oder Füllstand, nicht als reine Prozentzahl.
5. **Entdecken muss ins Üben münden.** Ein Button „Üben“ bringt ohne Seitenwechsel ins Training (Brett groß, eigene Züge, sofortiges Feedback, Tipp).
6. **Details dürfen die Übersicht nicht verkleinern.** Detailansicht als schmales Seitenpanel oder Overlay, nicht als Layout, das die Übersicht schrumpft.
7. **Dichte Tabellen mit Balken** (Terminal-Prototyp, ohne den Terminal-Look) waren die lesbarste Form für Entscheidungen. Tastaturbedienung (Pfeile, Suche per ⌘K) wird geschätzt.
8. **Spielformen** (Sequenzer, Trommeln, Karten) unterhalten, eignen sich aber nicht als Hauptnavigation.

## 5. Was bleibt, was wegfällt
| Bleibt (in nüchterner Form) | Fällt weg |
|---|---|
| Alle Openings als geordnete Übersicht (Raster oder Tabelle), gruppierbar und filterbar | Orbit, Planeten, Kameraflüge |
| Zugbaum mit Ketten-Kompression, Kantenbreite = Häufigkeit, Minimap | Sammelkarten, Wurfphysik, Foil |
| Brett mit gleitenden Figuren und Pfeilen | Trommeln, Hebel, Sequenzer, Klänge |
| Suche per ⌘K | 3D-Gelände, Hologramm-Brett, Scanlines |
| Training: Brett morpht groß, Feedback, Tipp, Serie | Riesen-Typografie als Navigation, Kreis-Wipes |
| Wiederholen-Warteschlange, Insights mit Lernstand je Familie | Glow, Partikel, Dauerschleifen |
| Hell- und Dunkel-Modus | Neon-Farbpalette (Cyan/Magenta/Gelb) |

## 6. Rahmenbedingungen der App (müssen im Entwurf stimmen)
- Deutsche Oberfläche, knapper Text. Keine Füllsätze, keine Untertitel, die das Offensichtliche sagen, keine Emojis, keine Pfeil-Zeichen „→“ in jedem Button.
- Hell und Dunkel. Ein einziger Akzent (gedämpftes Grün). Gold nur für „gemeistert“. Pillenform nur für Buttons, Schalter, Suche, Filter, Tabs; keine Deko-Pillen, keine Großbuchstaben-Labels.
- Desktop ab 1024 px: **jede Ansicht passt in einen Viewport, kein Seiten-Scrollen**. Nur definierte Listen scrollen innen. Mobil 390 px muss benutzbar sein (Tippflächen mindestens 44 px).
- Brett im Chess.com-Stil (helle und grüne Felder, gelbe Zug-Markierung, schlanke Pfeile). Pfeile in den Farben Orange (Standard), Grün (gut), Rot (Gefahr), Blau (Alternative).
- Erklärung im Training steht kurz in einer Sprechblase über dem Brett, nicht in langen Texten daneben.
- Tastaturfokus sichtbar, Kontrast mindestens AA, reduzierte Bewegung respektieren.

## 7. Datenmodell für Entwürfe (Beispieldaten genügen)
Jedes Opening hat: Name, ECO, Seite (Weiß/Schwarz), Zugfolge (SAN), Partienzahl, Anteil Weiß/Remis/Schwarz, Lernstand 0 bis 100 %, Anzahl fälliger Wiederholungen, Anzahl Linien, Familie (erster Zug). Ein Zugbaum entsteht, indem alle Zugfolgen zusammengeführt werden. 70 bis 100 Openings, davon etwa 40 aus 1.e4, 20 aus 1.d4, der Rest Flügel- und Sonderanfänge.

## 8. Was zurückkommen soll
Drei gut unterscheidbare, seriöse Entwürfe der Openings-Übersicht samt Übergang ins Training, jeweils hell und dunkel, plus eine kurze Begründung je Entwurf. Details im Design-Prompt.

## 9. Offene Fragen an den Auftraggeber
- Soll es eine einzige Ansicht sein oder umschaltbar (Raster, Baum, Tabelle)?
- Wie wichtig ist der Zugbaum gegenüber der reinen Übersicht? (In den Tests war die Übersicht wichtiger.)
- Darf das Training ein Vollbild-Modus sein oder soll es in der Seite bleiben?
