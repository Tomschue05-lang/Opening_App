# Design-Lab 2: Zusammenfassung

12 Versionen in 4 Runden, alle unter `http://127.0.0.1:8000/design-lab/v2/index.html`, durchblättern mit ← →, Theme mit T, Kritik mit R.
Beispieldaten: 73 echte Openings mit gültigen Zügen, erzeugte Zahlen.

| Runde | A (Kern) | B | C |
|---|---|---|---|
| 1 | Raster 7,5 | Tabelle 8,5 | Repertoire-Baum 6,5 |
| 2 | Raster mit Gruppen 8 | Spalten 8 | Treemap 6,5 |
| 3 | Raster mit Tastatur 8,5 | Lernstand-Spalten 8,5 | **Matrix 9** |
| 4 | **Arbeitsplatz 9** | Suche zuerst 8,5 | Zugfluss 8 |

## 1. Favorit und Erkenntnisse

**Arbeitsplatz (`r4-a`)**: alle 73 Openings auf einen Blick, Brett und „Üben“ immer daneben, dazu Wiederholen und Insights mit derselben Auswahl. Die Matrix aus `r3-c` steckt bereits darin.

1. **Ein Symbol schlägt einen Balken.** 73 Balken unter 73 Namen wirken wie Streifen (`r1-a`). Ein Kreis (leer, halb, voll, Gold) vor dem Namen sagt dasselbe und lässt die Liste ruhig.
2. **Varianten gehören unter ihre Hauptlinie.** Sortieren nach Häufigkeit reißt Caro-Kann auseinander (`r2-a`), Einrücken löst es (`r3-a`).
3. **Häufigkeit taugt nicht für jede Zeile.** Die Partienzahlen streuen um den Faktor 200, fast alle Balken sind gleich kurz. Im Detailpanel und als Gruppierung reicht sie.
4. **Zahlen, die man anklicken kann, ersetzen Diagramme.** Die Matrix zeigt Lücken und ist zugleich der Filter.
5. **Die erste Frage ist „Was ist dran?“, nicht „Was gibt es?“.** Tabelle und Lernstand-Spalten beantworten sie sofort. Darum hat der Arbeitsplatz „Wiederholen“ mit Dringlichkeit und einem Knopf für alles.
6. **Zugstruktur ist eine Detailfrage.** Baum, Spalten und Zugfluss erklären gut, zeigen aber immer nur einen Teil. Sie passen auf die Seite eines Openings.
7. **Fester Platz für das Detail.** Weil das Panel nie auf- und zuklappt, springt nichts, und es braucht keine Animation.

### Messwerte (1440×900)
| Version | sichtbar von 73 | sichtbar von 100 | Najdorf mit Maus |
|---|---|---|---|
| r1-a, r2-a, r3-a, r4-a | 73 | 100 | 1 Klick |
| r2-c Treemap | 73 | 100 | 1 Klick, ohne Lesereihenfolge |
| r3-b Lernstand-Spalten | 73 | 100, davon 43 gekürzt | 1 Klick |
| r3-c Matrix | 73 | 75 | 1 Klick |
| r4-b Suche zuerst | 73 | 87 | 1 Klick |
| r1-b Tabelle | 28 | 28 | Scrollen und 1 Klick |
| r2-b Spalten, r4-c Zugfluss | eine Familie | eine Familie | 2 Klicks |
| r1-c Baum | 14 Zeilen | 14 Zeilen | 4 Klicks |

Per Suche überall Strg K, „najd“, Enter (6 Anschläge, in `r4-b` 5). Die Oberfläche war dabei je nach Lauf in 70 bis 170 ms fertig, einschließlich Tippen durch das Skript.
**Die Drei-Sekunden-Frage ist damit nicht bewiesen:** Gemessen sind Schritte und Reaktionszeit, nicht Menschen. Nach dem üblichen Rechenmodell für Bedienzeiten liegen 6 Anschläge oder 1 gezielter Klick bei knapp 3 Sekunden. Das Absuchen der Liste mit den Augen kommt dazu. Ein Test mit zwei, drei Spielern würde es klären.

## 2. Vergleich mit Teil 1

**Ruhiger geworden**
- Bewegung: nur noch fünf Arten (Farbe beim Überfahren, Balkenbreite, Figur gleitet, Panel, Training einblenden), keine über 200 ms. `check.mjs` prüft das in jeder Version. Bei reduzierter Bewegung ist alles aus.
- Eine Akzentfarbe statt sechs, Gold nur für „gemeistert“, Orange nur für „fällig“. Kein Glow, keine Schatten.
- Das Brett spielt bei Sprüngen nicht mehr die ganze Partie nach, jede Figur gleitet einmal an ihr Ziel.
- Training funktioniert in allen 12 Versionen, in Teil 1 nur in dreien.

**Verloren gegangen**
- Der Wow-Moment. Keine Version eignet sich als Titelbild oder Werbung.
- Wiedererkennbarkeit: Die Versionen sehen sich ähnlich, weil sie sich nur im Aufbau unterscheiden.
- Das räumliche Gefühl für das Repertoire (Orbit, Gebirge). Am ehesten ersetzt es der Zugfluss.

## 3. Selbst getroffene Entscheidungen

- **Eigenes Brett** (`v2/shared/board.js`) statt `../shared/board.js`: Das alte federt und leuchtet, und Teil 1 durfte ich nicht ändern. Figuren sind `staunty` wie in der App (Kopie mit Lizenzdatei, CC BY-NC-SA).
- **Gemeinsames Training und Detailpanel** (`v2/shared/ui.js`) für alle Versionen, damit nur der Aufbau verglichen wird. Die Versionen brauchen deshalb den Ordner `shared/`.
- **Drittes Theme:** „Graphit und Blau“, neutral dunkel mit einem Blau als Akzent.
- **HUD als Fußzeile** über die volle Breite statt schwebend, damit es nichts verdeckt.
- **Esc** gehört dem HUD. Es reicht die Taste an die Seite weiter, so schließt Esc auch Training und Panel.
- **Pfeil links/rechts** blättern zwischen Versionen, darum nutzen Spalten und Lernstand-Spalten Komma und Punkt. In der echten App wären es die Pfeiltasten.
- **Daten ergänzt:** Trainingslinie von mindestens 7 Halbzügen und ein Satz zur Idee je Opening. Züge sind per chess.js geprüft, die Texte sind Beispieltexte und nicht fachlich gegengelesen. Openings mit Fälligem gelten nie als „Neu“ (Teil 1 hatte 10 solche Widersprüche).
- **Lernstand-Stufen:** Neu 0 %, Lernen bis 40 %, Sicher bis 70 %, darüber Gemeistert. Die echte App hat eigene Regeln, die gelten.
- **Fortschritt** aus dem Training gilt nur bis zum Neuladen.
- **Ablauf:** A schrieb ich selbst, B und C je ein Sonnet-Subagent, immer nur einer gleichzeitig. Die Zwischenprüfungen liefen über `check.mjs` bei mir und den Subagenten statt über `helfer`, die Abschlussprüfung über `helfer`. Die Kern-Versionen für spätere Runden entstanden vorab, während Subagenten arbeiteten, und wurden nach den Roasts angepasst.
- **Noten** sind meine eigene Kritik, kein Nutzertest.
- **Nicht committet:** `HANDOUT.md`, `DESIGN-PROMPT.md` und `SPRINT-PROMPT-2.md` lagen schon vorher unversioniert im Ordner und sind deine Dateien.

## 4. Empfehlung für die echte App

**`r4-a` als Openings-Seite**, dazu aus `r4-b` die Suche mit Worten („schwarz fällig“). Der Zugfluss (`r4-c`) kommt später auf die Seite eines einzelnen Openings. Die Tabelle (`r1-b`) lohnt sich nur, wenn jemand wirklich sortieren will.

**Kleinster erster Schritt:** Auf der vorhandenen Openings-Seite die Kacheln durch das einzeilige Raster ersetzen (Lernstand-Symbol, Name, fällige Zahl, nach Familie gruppiert), ein Klick führt wie bisher zur Opening-Seite. Das braucht keine neuen Daten und kein neues Training. Erst wenn sich das bewährt, folgt das Detailpanel mit Brett, danach die Matrix.

**Vorher zu entscheiden**
- Die App hat heute 15 Openings (Ordner in `content/`), nicht 73. Bei so wenigen wirkt das Raster leer. Lohnt sich der Umbau jetzt oder erst mit mehr Inhalt?
- Detailpanel in der Übersicht oder weiter eine eigene Opening-Seite? Beides zusammen wäre doppelt.

## 5. Bekannte Schwächen
- Bei 1024×768 scrollen Matrix, Lernstand-Spalten und Suche-zuerst innen, das Raster nicht.
- In den Lernstand-Spalten (`r3-b`) sind bei 1024 px mehrere lange Namen gekürzt.
- Minimap (`r1-c`) und Zug-Knoten (`r4-c`) gehen nur mit der Maus.
- In `r4-b` tippen T und R im Suchfeld Buchstaben, statt Theme und Kritik zu schalten.
- „Fällig“ zählt in `r2-b` und `r1-c` je Ast Linien, sonst Openings.
- Nur in Chrome geprüft, nicht in Safari oder Firefox und nicht mit einem Screenreader.
