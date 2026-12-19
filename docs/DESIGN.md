# Design: Audit, Zielbild und Entwürfe (Task E1)

Stand 19.12.2026. Grundlage: Screenshots der laufenden App (Build von 14:38) auf allen Seiten (Start, Opening, Übersicht, Gemischt-Auswahl, Training am Anfang, mittendrin, nach falschem Zug und am Ende, Analyse, Ansehen), hell und dunkel, bei 1440×900, 1920×1080 und 390×844. Die Screenshots liegen nicht im Repo.
Verbindlich bleibt [ANFORDERUNGEN.md](ANFORDERUNGEN.md), Abschnitt 10. Dieses Dokument schlägt vor; **der Nutzer entscheidet** (Liste am Ende), danach folgen E2–E6.

Entwürfe zum Ansehen: [design/index.html](design/index.html) (im Browser öffnen, am besten Chrome).

---

## 1. Audit

### Überall
- **Keine App-Leiste.** Der Hell/Dunkel-Schalter schwebt allein oben rechts, es gibt keinen Weg zu den Modi und keinen Ort für Hilfe und Streak. Jede Übersichtsseite beginnt mit einer 2,75rem großen Überschrift, die nur den Namen der App wiederholt.
- **Brotkrumen** sind unterstrichene grüne Standard-Links.
- **Sechs Button-Arten:** Hauptbutton (schwarze Pille, großer Schatten), normaler Button (Fläche, Rahmen, Schatten), „Ansehen“ auf der Opening-Seite (weiße Pille mit grüner Schrift), „mehr“ in der Sprechblase (winzige umrandete Pille), „Erst ansehen“ als unterstrichener Link, „Alle“ in der Gemischt-Auswahl (grün getönte Pille).
- **Kästen um alles:** Kacheln, Zeilen, Panels, Karte, Sprechblase, Bewertungsleiste und Buttons haben gleichzeitig Fläche, Rahmen und oft Schatten. Ergebnis: Karten-Baukasten, nichts hebt sich ab.
- **Kleiner grauer Text als Normalfall:** 21× `0.875rem`, 15× `0.8125rem`, dazu 0.75, 0.6875 und 0.625rem. Hierarchie entsteht fast nur über Grau gegen Schwarz.
- **Tokens:** 13 verschiedene Rundungen (0.1875 bis 1rem, 2px, 14 %, 50 %, 999px und einmal `62.4375rem`), Schatten auch auf Nebenbuttons.
- **Feste Werte in Komponenten:** `EvalBar` (Farben, `0.625rem`, Schrift `Inter` statt Variable), `AnalysisPanel` (`'Inter Tight'`, die gar nicht geladen wird), `StatsPanel`, `ThemeToggle` (Symbolfarbe auch im Dunkelmodus fest).
- **Handy:** Der Hauptbutton unter der Überschrift ist nur so hoch wie die Großbuchstaben (ca. 1,1rem), weit unter 2,75rem Tippfläche.

### Startseite
- 14 gleiche Kacheln: Pillen-Tag „Weiß/Schwarz“ (widerspricht 10.1), Titel, „0 gelöst“, leerer Balken, 14× „noch nie geübt“. Keine Hierarchie, kein Bild der Eröffnung, nichts dazu, was heute zu tun ist.
- Unter-Openings (Center Game, Alien, Alapin) stehen als gleichrangige Kacheln da; dass Alien und Alapin Weiß-Systeme **gegen** Schwarz-Openings sind, sieht man nicht.
- Mit „Wiederholen“ (C3) kommt ein zweiter schwarzer Hauptbutton dazu, ohne eigenen Platz.

### Opening-Seite
- 40 gleiche Zeilen (Pirc); jede trägt „Ansehen“ als eigene Button-Art und „10 Züge · noch nie geübt“. Die Wiederholung erschlägt die Unterschiede.
- „Übersicht“ und das Unter-Opening „Center Game“ sind die einzigen Elemente mit grünem Rahmen.
- „mit Weiß“ als Pillen-Tag.
- Titel mischen Notation und Prosa („5...Sf6: Db3 und Dxc3“, „9...Sxe4?? Matt auf g7 (Falle)“).
- Interner Text sichtbar: Pirc-Beschreibung endet mit „Übernommen aus der POC (9 Level, 40 Zugfolgen).“
- Handy: Titel und Zugvorschau brechen auf drei Zeilen um, weil Metadaten und Button rechts stehen bleiben.

### Trainingsseite
- **Linke Spalte leer:** unter Titel und grauer Zeile „♔ Danish Gambit, du spielst Weiß · noch nie geübt“ (bricht unschön um) bleiben bei 1440 px drei Viertel der Höhe, bei 1920 px fast die ganze 28rem-Spalte leer. Auf dem Handy steht der Titel ganz unten.
- **Das Brett springt:** Die Sprechblase ist 1–3 Zeilen hoch, das Brett rutscht dadurch je nach Kommentar um bis zu 2rem (gemessen 133 → 141 → 167 px).
- **Sprechblase:** „Deine Aufgabe Schwarz entwickelt mit …Sc6 und …Lb4+. [mehr]“ liest sich holprig (Label ohne Satzzeichen, „mehr“ als angeklebte Mini-Pille). Am Ende stehen Sterne, Fehler, „Noch unsicher: 5.Lxb2“ (unterstrichener Link) und Kommentar in einem Block.
- **Bewertungsleiste:** Beschriftung 0,625rem, kaum lesbar.
- **Rechte Karte:** „Fortschritt“ klein und grau; zu Beginn eine große leere Fläche; „Neu starten“ als volle Pille mit Schatten.
- **„Erst ansehen“** als unterstrichener Link neben zwei Pillen (F2).
- **Analyse:** „0-0-0: Bester Zug. Besser war 0-0.“ widerspricht sich (gleich guter Zug), „Stockfish hätte 0-0 gespielt (0,0 Bauern Verlust)“; die Zugliste wechselt vom Tabellen- zum Fließtext-Format.

### Übersicht und Gemischt-Auswahl
- Übersicht: inhaltlich gut; Balkenbeschriftungen ca. 0,6rem, Diagramme klein. Gehört nicht zu E1, profitiert aber von denselben Tokens.
- Gemischt-Auswahl: jede gewählte Zeile hat einen grünen Rahmen, die Schnellwahl ist eine weitere Pillen-Art; Alapin steht ohne Bezug unter Weiß.

---

## 2. Zielbild

1. **Wirkung:** Der Trainer wirkt wie ein gutes Brett auf einem aufgeräumten Tisch: ruhig, präzise, und auf jeder Seite ist sofort klar, was als Nächstes zu tun ist; Brett und nächster Zug sind laut, alles andere leise.
2. **Vorbilder:** Lichess (sachlich, dicht, ohne Deko), Chessigma und die Lektionen von chess.com (ein kurzer Satz direkt am Brett) und Werkzeuge wie Linear oder Things (wenige Flächen, klare Typografie, eindeutige Zustände).
3. **Nicht:** kein Dashboard aus gleichen Karten mit Pillen, Schatten und grauem Kleingedruckten, kein Spiel mit Konfetti und Maskottchen, keine Landingpage mit großen Überschriften ohne Aufgabe.

---

## 3. Token-Vorschlag (für E2, gilt für alle Entwürfe)

| Gruppe | Tokens | Verwendung |
|---|---|---|
| Abstände | `--s-1` 0.25 · `--s-2` 0.5 · `--s-3` 0.75 · `--s-4` 1 · `--s-5` 1.5 · `--s-6` 2 · `--s-7` 3rem | nur diese Werte für `gap`, `padding`, `margin` |
| Rundungen | `--r-s` 0.5rem · `--r-m` 0.75rem · `--r-l` 1rem · `--r-pill` 999px | s: Listenzeile, Zug, Mini-Brett; m: Sprechblase, Eingabe; l: Karte, Dialog; Pille nur Button, Schalter, Suche, Segment-Auswahl |
| Schatten | `--e-1` (Haarschatten), `--e-2` (Hauptbutton, Menü), `--e-3` (Dialog) | Nebenbuttons, Kacheln, Zeilen und Karten **ohne** Schatten |
| Schrift | `--t-xs` 0.8125 · `--t-s` 0.875 · `--t-m` 1 · `--t-l` 1.125 · `--t-xl` 1.375 · `--t-2xl` 1.75 · `--t-3xl` clamp(2rem, …, 3rem) | `xs` nur für Koordinaten, Tastenkürzel, Bewertungszahl (Minimum); Inhalt, den man lesen muss (Pläne, Züge, Fortschritt), mindestens `m` |
| Gewichte | Inter 400/500/600, Bricolage 600/700/800 | Bricolage nur für Überschriften und große Zahlen |
| Farben | bleiben wie in `app.css`; neu nur `--fire`/`--ice` für die Streak | `--mute` nur für Metadaten, nie für Pläne oder Fortschritt |

Bewegung (`--spring`, Dauern) bleibt wie in 10.9.

## 4. Regeln: was wegfällt

1. **Pillen-Tags** („Weiß“, „Schwarz“, „mit Weiß“) → Figur-Symbol ♔/♚ oder Text in der Zeile.
2. **Ein Mittel zur Abgrenzung**, nicht drei: Fläche **oder** Haarlinie **oder** Abstand. Nie Fläche + Rahmen + Schatten zugleich.
3. **Schatten** nur für Hauptbutton und Schwebendes (Dialog, Menü, gezogene Figur).
4. **Unterstrichene Links** in Brotkrumen und als Aktion → Brotkrumen in `--mute`, aktuelles Element in `--ink`; Aktionen sind Buttons („Erst ansehen“, „Noch unsicher: …“).
5. **Wiederholte Metadaten** pro Zeile („noch nie geübt“ ×14, „10 Züge“ ×40, „Ansehen“ ×40) → Status nur zeigen, wenn er etwas sagt; „Ansehen/Spielen“ beim Darüberfahren (E5).
6. **Leere Balken und „0 gelöst“** → „Noch nicht begonnen“.
7. **Grüne Sonderrahmen** (Übersicht, Unter-Opening, gewählte Zeilen) → gleiche Zeile mit eigenem Symbol.
8. **Feste Farben und Schriften** in Komponenten → Variablen.
9. **Interne Texte** (POC, Level-Zahlen) raus aus der Oberfläche.
10. **Kein Höhensprung:** Die Sprechblase reserviert zwei Zeilen, „mehr“ ist ein Pfeil am Satzende.
11. **Titel trennen:** „5...Sc6: lange Rochade“ wird angezeigt als Titel „Lange Rochade“ und Vorspann „ab 5…Sc6“ (automatisch am „: “ trennen, Inhalte bleiben).
12. Weiter verworfen (10.11): Magnet-Effekt, Liquid Glass, Seitenleiste, Notationshinweis.

---

## 5. Die Entwürfe

Alle drei: App-Leiste mit Openings, Wiederholen (Zahl), Perfektionieren, Gegen Maia, Rating; „?“-Hilfe und Hell/Dunkel rechts; „Heute“ oben auf der Startseite; kleines Brett je Opening (Stellung nach dem Kennzug, aus der Sicht der eigenen Seite); Trainingsseite mit Sprechblase über dem Brett, rechter Karte mit Tabs **Züge** und **KI-Chat**, „Erst ansehen“ als normaler Button (F2), Bewertung mit Beschriftung ≥ 0,75rem, linke Spalte mit Kernidee und Plänen. Das Brett ist unverändert (Farben, Figuren, Koordinaten, Pfeile, Symbole). Auf den Trainingsseiten schaltet die Leiste unten links zwischen Anfang, Mitte und Ende.

| | **A · Werkbank** | **B · Repertoire-Buch** | **C · Brett zuerst** |
|---|---|---|---|
| Idee | Ruhiges Werkzeug wie Lichess | Das Repertoire als eigenes Schachbuch | Jedes Opening als Stellungsbild |
| Trennung | Haarlinien, ein Rahmen um „Heute“ | Linien und Typografie, 2px-Linie unter dem Kopf, keine Karten | Getönte Flächen, keine Linien, größere Rundungen |
| Navigation | Textreiter mit grünem Unterstrich | Text im Kopf („Zeitungskopf“), Unterstrich | Segment-Schalter (gleitende Pille) |
| Startseite | „Heute“ als Leiste mit drei Feldern (fällig, weiter, gemischt), darunter Repertoire als zweispaltige Liste mit Mini-Brett, Status rechts | Große Schlagzeile „Sechs Linien sind heute fällig.“, Repertoire als Inhaltsverzeichnis mit Kapitelnummern und Punktlinien; rechts ein mitlaufendes Diagramm, das beim Darüberfahren die Stellung zeigt | „Heute“-Fläche mit großem Brett und den fälligen Openings, darunter Galerie aus Brettern je Seite mit Fortschrittsbalken |
| Training links | Kernidee, Pläne mit Farbpunkt, Nachbar-Linien der Gruppe zum Springen | Großer Titel, Kernidee als Zitat, Pläne als nummerierte Randnotizen | Fortschritt als Punkte (ein Punkt je eigenem Zug), Kernidee, Pläne als Pfeil-Legende (grün/rot wie auf dem Brett) |
| Sprechblase | Wie heute, feste Höhe, „mehr ›“ | Papierweiß mit dunkler Linie, größere Schrift | Als Kopfzeile direkt am Brett, gleich breit |
| Rechte Karte | Gleitende Tabs über der Karte (wie F1 geplant), Zugtabelle | Text-Tabs, Züge als kommentierte Notation wie im Buch | Getönte Karte, Segment-Tabs innen, große Zugtabelle |
| Bewertung | Senkrechte Leiste, Zahl darüber | Senkrechte Leiste, Zahl darüber | **Abweichung:** waagrechte Leiste unter dem Brett mit „Weiß / Schwarz −0,5“ |
| Risiko | gering, nächster Schritt vom heutigen Stand | mittel, viel Typografie-Feinarbeit, Inhaltsverzeichnis wird bei vielen Openings lang | mittel, viele Mini-Bretter (Leistung), getönte Flächen müssen im Dunkelmodus fein abgestimmt sein |

**Streak (neuer Wunsch):** In allen Entwürfen sitzt sie in der App-Leiste rechts vor „?“ und dem Schalter: rote Flamme mit Zahl (Tage in Folge), daneben eine kleinere blaue Flamme mit Zahl (Linien in Folge ohne Fehler). Ohne Rahmen und ohne Pille, Erklärung im Tooltip. Auf der Trainingsseite bleibt sie an derselben Stelle; nach einer fehlerfreien Linie ploppt die blaue Zahl federnd auf (Zustand „Ende“ in den Entwürfen), ein Fehler setzt sie still auf 0.

**Empfehlung: A als Gerüst, mit zwei Teilen aus C.** A löst alle Befunde mit dem kleinsten Umbau und bleibt dicht genug für 14+ Openings und 40 Linien je Opening. Aus C lohnen sich die Pfeil-Legende links (macht die Pfeilfarben lernbar, „das Warum über Pfeile“) und die Fortschrittspunkte (passen zu Perfektionieren, C2). B ist der eigenständigste Look, kostet aber am meisten Feinarbeit und skaliert schlechter.

---

## 6. Entscheidungsliste für den Nutzer (vor E2)

1. **Richtung:** A, B, C oder A mit Teilen aus C (Empfehlung)?
2. **Startseite:** Liste (A), Inhaltsverzeichnis (B) oder Galerie (C)?
3. **Navigation:** Unterstrich-Reiter (A/B) oder Segment-Schalter (C)? Welche Einträge sofort (nur vorhandene Modi, E3)?
4. **Linke Spalte im Training:** Nachbar-Linien (A), Randnotizen (B) oder Pfeil-Legende mit Punkten (C)?
5. **Bewertungsleiste:** senkrecht wie heute oder waagrecht unter dem Brett (C, Abweichung von 10.6)?
6. **Tabs der rechten Karte:** gleitende Pille über der Karte (A, wie in F1 geplant), Text-Reiter (B) oder Segment in der Karte (C)?
7. **Titel trennen** („Lange Rochade“ + „ab 5…Sc6“) automatisch: ja oder nein?
8. **Token-Tabelle** (Abschnitt 3) so übernehmen?

Die Entscheidung wird danach in ANFORDERUNGEN 10 eingetragen.
