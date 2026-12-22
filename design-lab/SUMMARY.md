# Design-Lab: Zusammenfassung der Nacht

18 Versionen in 6 Runden (je Runde: A = Kern-Konzept, B und C = Wildcards), alle lauffähig unter
`http://127.0.0.1:8000/design-lab/index.html`, durchblättern mit ← →, Theme mit T, Roast mit R.
Daten sind Beispieldaten (73 echte Opening-Namen und Züge, erzeugte Zahlen).

| Runde | A (Kern) | B (Wildcard) | C (Wildcard) |
|---|---|---|---|
| 1 | Zugbaum-Kosmos | Opening-Orbit (Sonnensystem) | Holo-Brett |
| 2 | Zugbaum-Kosmos II (Kantenbreite, gleitende Figuren) | Sammelalbum (Karten) | Kontrollraum (Terminal) |
| 3 | Zugbaum-Kosmos III (Ketten, Minimap) | Strömung (Sankey) | Plakat (Kinetic Typography) |
| 4 | Zugbaum-Kosmos IV (Trainingsmodus) | Linienplan (U-Bahn) | Periodensystem |
| 5 | Atlas mit App-Shell (Wiederholen, Insights) | Tresor (Trommeln) | Gebirge (3D-Gelände) |
| 6 | Atlas final (mobil) | Sequenzer | Eröffnungs-Archiv (Bibliothek) |

## 1. Favorit

**Periodensystem der Eröffnungen (`r4-c`)** als Openings-Übersicht, mit dem **Atlas (`r6-a`)** als Arbeitsbild für Training, Wiederholen und Insights.

Warum: Das Periodensystem zeigt alle Openings gleichzeitig ohne Scrollen und passt zur bestehenden Kachel-Logik der App. Lernstand, Fälligkeit, Seite und Häufigkeit lesen sich ohne Erklärung (Reagenzglas-Füllstand, Punkt, Rahmen, Größe). Umgruppieren per FLIP (Familie, Seite, Lernstand, Häufigkeit) ersetzt Filterdialoge. Der Atlas liefert, was ihm fehlt: Zug-für-Zug-Navigation, Ketten für tiefe Linien, Brett-Morph ins Training.

Knapp dahinter, als emotionaler Einstieg (Hero, Launch-Bild): **Gebirge (`r5-c`)**. Als stärkster „Werkzeug“-Eindruck: **Kontrollraum (`r2-c`)**, passend zum früheren Neon-Terminal-Wunsch. Das **Eröffnungs-Archiv (`r6-c`)** ist die verständlichste Metapher für Laien.

### Wichtigste UX-Erkenntnisse
1. **Überblick schlägt Tiefe.** Die Versionen, die alle 73 Openings ohne Scrollen zeigen (Periodensystem, Archiv, Linienplan, Strömung), schneiden im Roast am besten ab. Baum und Orbit zeigen immer nur einen Ausschnitt.
2. **Tiefe Linien brauchen Kompression.** Ketten ohne Abzweigung zu einem Knoten (`+N Züge`, r3-a) und eine Minimap lösen das Skalierungsproblem; Spuren aus 14 gleichen Knoten sind keine Navigation.
3. **Das Brett muss mitspielen.** Gleitende Figuren (`shared/board.js`) machen jede Version lebendiger; Auswahl = Züge werden gespielt, nicht nur eine Stellung eingeblendet.
4. **Breite = Häufigkeit** (Sankey, Kantenbreite, Buchhöhe, Gipfelhöhe) ist die intuitivste Kodierung. Lernstand als Füllstand/Abnutzung/Grüngrenze funktioniert besser als Prozentzahlen.
5. **Entdecken muss ins Üben münden.** Der Sprung „Üben“ → Brett morpht ins Vollbild-Training (r4-a/r5-a) macht aus einer Visualisierung ein Produkt.
6. **Detail darf die Übersicht nicht verkleinern.** Periodensystem und Linienplan schrumpfen bei offenem Detail; besser als Overlay oder schmales Seitenpanel.
7. **Dichte ≠ Chaos, wenn Hierarchie stimmt.** Terminal und Strömung sind sehr dicht und trotzdem lesbar (Typo-Hierarchie, Mono-Zahlen, ruhige Flächen); das Plakat ist laut, ermüdet aber.
8. **Spielformen (Trommeln, Sequenzer, Karten) unterhalten, navigieren aber schlecht**: gut als Zusatz („Zufalls-Opening“, „Linie hören“), nicht als Hauptnavigation.
9. **Drei Themes pro Version** (Neon, Paper, Obsidian) zeigen, welche Konzepte tragen: Linienplan, Periodensystem, Archiv und Strömung funktionieren in Paper genauso gut wie in Neon; reine Glow-Konzepte (Orbit, Gebirge) verlieren dort.

## 2. Selbst getroffene Entscheidungen

- **Branch:** Gearbeitet wurde auf dem aktuellen Branch `feature/w3-meisterung-gold`, wie verlangt, auch wenn die Projektregel einen eigenen Branch pro Feature vorsieht. Nichts nach `main` gemerged, kein PR, kein Force-Push.
- **Ablage und Veröffentlichung:** Quellen in `design-lab/` (im Repo). Der Server liefert nur `frontend/dist` aus, deshalb kopiert `design-lab/publish.sh` nach `frontend/dist/design-lab/` (git-ignoriert; `npm run build` löscht den Ordner, dann einfach erneut `./publish.sh`). Am Backend wurde nichts geändert.
- **CSP:** Der Server erlaubt keine Inline-Skripte und keine iframes. Darum hat jede Version eine eigene JS-Datei, das HUD wird per `shared/hud.js` in jede Seite eingebunden, und die Galerie schaltet per Seitenwechsel (View Transitions) statt per iframe um. Schrift JetBrains Mono liegt lokal (`fonts/`, OFL).
- **Themes:** Drei gemeinsame Themes in `shared/lab.css`: Neon (genau deine Farben), Paper (Neo-Brutalist Paper), Obsidian (Gold/Smaragd).
- **Tasten:** HUD besitzt ← → T R Esc. Versionen nutzen stattdessen ↑↓, Leertaste, Buchstaben und ⌘K bzw. `/`.
- **Daten:** 73 Openings mit echten Namen und gültigen Zügen (per chess.js geprüft), Häufigkeit, Gewinnquote und Lernstand deterministisch erzeugt. Echte `stats.json`-Werte wurden nicht genutzt, damit alle Versionen dieselbe Basis haben.
- **Chess.js** (BSD) liegt als Kopie in `lib/`; Figuren sind Unicode-Glyphen (keine Lizenzfragen).
- **Arbeitsteilung:** Version A je Runde schrieb ich selbst (Evolution, Kontinuität), die Wildcards B und C je ein Sonnet-Subagent, höchstens einer gleichzeitig (Rechner schonen). Die Subagenten prüften selbst per Headless-Chrome (`check.mjs`), ich habe jede Version gegengeprüft.
- **Roast:** Von mir in der Opus-Rolle geschrieben (kein Opus-Subagent), kurz und ehrlich, in `roasts.json`.
- **Metaphern der Wildcards:** Orbit, Holo-Brett | Karten, Terminal | Sankey, Kinetic-Poster | Netzplan, Periodensystem | Trommeln, Gelände | Sequenzer, Bibliothek. Terminal ohne ASCII-Figuren, wie im früheren Neon-Wunsch.
- **Roast-Notizen R1–R5** wurden jeweils für die folgende Runde A genutzt (Kantenbreite, Ketten, Minimap, Training, App-Shell, mobil).
- **Nicht gemacht:** Keine Änderung an der App selbst, keine Doku-Änderung außerhalb von `design-lab/`, keine Übernahme in `docs/` (das braucht deine Entscheidung auf einem Doku-Branch).

## 3. Bekannte offene Punkte
- Üben/Wiederholen/Ansehen sind in den Wildcards nur visuell; echtes Training gibt es in `r4-a`, `r5-a`, `r6-a`.
- Ton (Sequenzer, Tresor) wurde nur auf Fehlerfreiheit geprüft, nicht gehört. Drehgefühl und Trägheit nur per Skript.
- Performance nur headless gemessen (Gebirge und Strömung ca. 45 fps ohne GPU).
- Mobil: A/r6-a ist brauchbar, die meisten Wildcards sind nur „benutzbar“.
