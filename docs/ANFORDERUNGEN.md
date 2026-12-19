# Anforderungen: Opening-Trainer

Stand: 19.12.2026. Dieses Dokument beschreibt, was die App fachlich und konzeptionell leisten soll, welche Entscheidungen schon gefallen sind und was noch offen ist. Es ist die Grundlage für jede weitere Arbeit an der App. Wird eine Anforderung umgesetzt oder geändert, wird dieses Dokument mitgepflegt.

Status-Markierungen: ✅ umgesetzt · 🟡 teilweise umgesetzt · ⬜ offen

---

## 1. Ziel und Idee

Ein Trainer, mit dem man Schach-Eröffnungen (Openings) **aktiv lernt, indem man sie selbst spielt**, statt sie nur zu lesen. Die Openings und ihre Variationen werden **von uns gepflegt**, also kuratiert und kommentiert. Der Lernende spielt die Zugfolge seiner Seite Zug für Zug. Der Trainer spielt die Züge des Gegners, korrigiert Fehler, gibt Tipps und erklärt zu jedem Zug die Idee. Ist eine Linie geschafft, gibt es eine Zusammenfassung mit den Plänen für die Fortsetzung. Danach kann die Stellung mit Stockfish analysiert werden.

Ausgangspunkt war eine POC als einzelne HTML-Datei, [pirc-lernapp.html](../pirc-lernapp.html), mit der Pirc-Verteidigung (9 Level, 40 Zugfolgen). Ihr fachlicher Ablauf (Feedback, Tipps, Analyse) ist die Vorlage. Technisch wurde die App neu aufgesetzt.

**Zielgruppe:** Schachspieler, die ein festes Repertoire lernen wollen. Die App läuft zunächst lokal bei Einzelpersonen.

**Sprache:** Oberfläche und Inhalte auf Deutsch. Züge werden in deutscher Notation angezeigt (K König, D Dame, T Turm, L Läufer, S Springer, 0-0 für die Rochade). Intern wird mit englischer SAN- bzw. UCI-Notation gearbeitet.

---

## 2. Begriffe

| Begriff | Bedeutung |
|---|---|
| **Opening** | Eine Eröffnung, z. B. Pirc-Verteidigung oder Danish Gambit. Hat eine Seite (Weiß oder Schwarz), aus deren Sicht sie gelernt wird. |
| **Variation / Linie** | Eine konkrete, gepflegte Zugfolge innerhalb eines Openings. Wird als „Level“ oder „Aufgabe“ trainiert. |
| **Gruppe** | Abschnitt innerhalb eines Openings, z. B. „Österreichischer Angriff“. Entspricht den Leveln der POC. |
| **Repertoire-Zug** | Ein Zug, den das gepflegte Repertoire in einer Stellung vorsieht. |
| **Alternative** | Ein Zug abseits der Linie, zu dem es eine Erklärung gibt: entweder „auch spielbar“ oder „Fehler“. |
| **Repertoire-Baum** | Alle Variationen eines oder mehrerer Openings, zu einem Zugbaum zusammengeführt. Grundlage für den gemischten Modus. |

---

## 3. Navigation und Seiten

### 3.1 Startseite ✅
- Überschrift „Opening-Trainer“, darunter ein kurzer Untertitel.
- Der Button **„Alle Openings gemischt üben“** steht **rechtsbündig in derselben Zeile wie die Überschrift**, vertikal mittig.
- Darunter eine **Suchleiste** („Openings suchen …“, ⌘K / Strg+K oder `/` springt hinein) und rechts daneben ein Filter **Alle / Weiß / Schwarz**. Die Suche findet Openings über Name, Beschreibung, Seite und Gruppen, ohne Rücksicht auf Groß-/Kleinschreibung und Umlaute. Passt nichts, erscheint ein Hinweis.
- Darunter eine **Kachel pro Opening**. Die Kacheln sind bewusst kompakt und zeigen nur:
  - oben hervorgehoben **nur „Weiß“ oder „Schwarz“**, ohne „mit“ und ohne „Entwurf“,
  - den **Namen** des Openings,
  - unten die **Anzahl der Variationen**, die **Anzahl gelöster Variationen** und einen **Fortschrittsbalken**.
  - **Keine** Beschreibung und keine Zugfolge in der Kachel.
- Klick auf eine Kachel öffnet die Opening-Seite.

### 3.2 Opening-Seite ✅
- Name und Beschreibung des Openings sowie der Button „Alle Variationen gemischt üben“, der nur dieses Opening mischt.
- Eine **Suchleiste** für die Variationen: findet über Titel, Einleitung, Gruppe und Züge, in deutscher wie englischer Notation (z. B. „Sf3“ oder „Nf3“). Angezeigt wird, wie viele Variationen passen.
- Die Variationen werden **nach Gruppen** aufgelistet. Jede Variation zeigt Titel, die ersten Züge als Vorschau, ihre Länge in Zügen und die erreichten Sterne.
- Klick auf eine Variation startet das Training dieser Linie.

### 3.3 Allgemein ✅
- **Hell/Dunkel-Schalter** oben rechts auf jeder Seite. Ohne eigene Wahl gilt die Systemeinstellung; die Wahl wird im Browser gespeichert.
- **Kein Notationshinweis** am Seitenende, auf keiner Seite (entfernt am 19.12.2026).
- Navigation über Hash-URLs, z. B. `#/`, `#/o/pirc`, `#/o/pirc/v/g1`, `#/mixed`, `#/mixed/pirc`.

### 3.4 Verworfener Entwurf (zur Info)
Am 19.12.2026 wurde ausprobiert: eine Seitenleiste links mit „Start“ und „Opening Trainer“, eine eigene Startseite mit Platzhalter-Icon, auf der Trainer-Seite zwei aufklappbare Buttons „Weiß“ und „Schwarz“ mit den Kacheln darunter und große Zurück-Buttons statt Brotkrumen-Links. Der Nutzer hat diesen Stand **komplett zurückgenommen**. Er ist nicht beauftragt, darf aber als Idee wieder aufgegriffen werden, wenn der Nutzer danach fragt.

---

## 4. Trainingsmodus (eine Variation)

### 4.1 Ablauf ✅
1. Der Lernende spielt seine Seite. Das Brett ist so gedreht, dass seine Seite unten steht.
2. Die Züge des Gegners spielt der Trainer automatisch nach einer kurzen Verzögerung (ca. 0,5 s).
3. Eine Variation kann **vorgespielte Züge** haben (`start`). Diese laufen automatisch ab, danach erscheint der Hinweis „Die Partie ist bis hier vorgespielt“.
4. Die Zugfolgen dürfen **lang** sein. Die Linie endet an der Stelle, die wir als sinnvoll gepflegt haben, typischerweise nach 10 bis 70 Halbzügen.
5. Ziehen geht per Drag & Drop oder per Klick auf Figur und Zielfeld. **Premoves** sind möglich, während der Gegner zieht.
6. Option „Auch die Züge des Gegners selbst ziehen“: Der Lernende zieht dann für beide Seiten.

### 4.2 Falsche Züge ✅
- Ein Zug, der nicht der Linie entspricht, wird **nicht ausgeführt**. Die Figur springt zurück, Start- und Zielfeld werden kurz rot markiert, und der Fehler wird gezählt.
- Ist der Zug als **Alternative** gepflegt, erscheint deren Erklärung:
  - „auch spielbar“: z. B. „…ist auch spielbar, aber in dieser Linie lernst du einen anderen Zug“,
  - „Fehler“: der gepflegte Kommentar, warum der Zug schwächer ist.
- Sonst erscheint ein allgemeiner Hinweis, dass es einen Tipp gibt.

### 4.3 Tipps ✅
Tipps kommen in drei Stufen, jeder Klick auf „Tipp“ geht eine Stufe weiter:
1. **Text:** der gepflegte Tipp oder, falls keiner gepflegt ist, „Ziehe mit einem Springer“ o. Ä.
2. **Figur markieren:** Die Figur, die ziehen muss, wird markiert.
3. **Pfeil:** Der Zug wird als Pfeil gezeigt, gespielt wird er aber selbst.

Zusätzlich führt „Zug zeigen“ den Zug direkt aus. Das zählt wie zwei Tipps.

### 4.4 Erklärung nach jedem Zug ✅
- Nach einem **richtigen** Zug erscheint kurz die **Idee des Zuges**, also warum man ihn spielt.
- Auch zu **Zügen des Gegners** kann ein Kommentar erscheinen, z. B. welche Drohung er aufstellt.
- Kommentare können **Pfeile** (grün = eigener Plan, rot = Idee des Gegners, gelb = wichtig) und **markierte Felder** auf das Brett zeichnen.

### 4.5 Abschluss und Wertung ✅
- Ist die Linie geschafft, wird sie gewertet: **3 Sterne** ohne Fehler und Tipps, **2 Sterne** bei höchstens 2 Fehlern oder Tipps, sonst **1 Stern**. Angezeigt werden auch die Anzahl der Fehler und die Anzahl der Tipps.
- Der Fortschritt wird gespeichert, je Variation die beste Sternzahl.

### 4.6 Zusammenfassung am Ende ✅ (Inhalte 🟡)
Nach dem Abschluss erscheint ein kurzer Überblick:
- **Warum diese Züge:** was die Idee der gespielten Linie war.
- **Deine nächsten Ideen:** Angriffs- und Verteidigungsideen der eigenen Seite.
- **Ideen des Gegners:** worauf man achten muss.
- **So geht es weiter:** wie man die Fortsetzung spielt.

Inhaltlich fehlen bei Pirc noch „Warum“ und „So geht es weiter“, weil die POC sie nicht hatte. Die Pläne sind übernommen.

Danach stehen zur Wahl: **Zur Analyse**, **Nochmal**, **Nächste Variation**.

---

## 5. Analysemodus

### 5.1 Umgesetzt ✅
- Die Analyse beginnt in der Endstellung der Linie. Man kann frei für beide Seiten weiterziehen und mit den Pfeiltasten oder den Buttons vor- und zurückgehen. Die Zugliste ist anklickbar, und Abweichungen von der gelernten Linie werden markiert.
- **Bewertungsleiste** neben dem Brett: zeigt, wer besser steht. Sie ist auch schon während des Trainings sichtbar.
- **Die 4 besten Züge** von Stockfish, jeweils mit Bewertung und Hauptvariante in deutscher Notation. Ein Klick spielt den Zug. Die Züge werden zusätzlich als blaue Pfeile auf dem Brett gezeigt und lassen sich ausblenden.
- **Bewertung des eigenen Zugs:** bester Zug, guter Zug, ungenau, Fehler oder grober Fehler, dazu was Stockfish gespielt hätte und wie viele Bauern der Zug kostet.
- Stockfish 19 läuft **lokal im Browser** (WASM, „lite single-threaded“), ohne CDN und offline-fähig.

### 5.2 Offen ⬜
- **Automatisch erzeugte Ideen unter den Engine-Zügen** („greift den Läufer an“, „Bauernhebel gegen e5“). Die POC hatte das, es wurde noch nicht übernommen.
- **Drohungsanalyse:** „Was der Gegner vorhat“, über einen Nullzug. Auch das war in der POC vorhanden und ist noch nicht übernommen.

---

## 6. Gemischter Modus ✅

- Man spielt **alle Openings und alle Variationen durcheinander**, oder nur alle Variationen eines Openings. Man **weiß nicht, welche Linie kommt**, und muss nur auf die Züge des Gegners reagieren.
- Technisch werden alle Variationen einer Seite zu einem **Repertoire-Baum** zusammengeführt. Der Gegner wählt an jeder Verzweigung zufällig eine Repertoire-Antwort. Die Seite (Weiß oder Schwarz) wird pro Runde gewichtet nach der Anzahl der Variationen gewählt.
- Falsche Züge werden **nicht akzeptiert**, sondern wie im Trainingsmodus als falsch markiert und zurückgenommen. Tipps sind verfügbar.
- Sieht das Repertoire in einer Stellung **zwei eigene Züge** vor, gelten im gemischten Modus **beide als richtig**, und es geht im jeweiligen Ast weiter. Die POC hatte genau hier Widersprüche: Je nach zufällig gezogener Aufgabe galt ein anderer Zug als richtig.
- Am Ende erscheint die Zusammenfassung der Variation, in der man gelandet ist.
- ⬜ **Offen:** Die Auswahl der gegnerischen Züge ist bisher gleich verteilt zufällig. Geplant ist eine Gewichtung nach realer Häufigkeit und Elo (siehe Abschnitt 7).

---

## 7. Menschlich spielender Gegner mit einstellbarer Elo ⬜

Der Gegner soll wie ein Mensch einer einstellbaren Spielstärke spielen, nicht wie eine abgeschwächte Engine. Die eingebaute Elo-Begrenzung von Stockfish (`UCI_Elo`) ist dafür ungeeignet: Sie spielt meist perfekt und streut dann zufällige Patzer ein.

Vorgeschlagener Ansatz in drei Ebenen:
1. **Innerhalb der Theorie: Häufigkeiten aus echten Partien.** Wenn der Gegner abweichen darf, wählt er Züge so oft, wie Spieler eines Ratingbereichs sie tatsächlich spielen. Die Daten kommen aus der Lichess-Datenbank, im Build-Schritt per Python vorberechnet, nur für die Stellungen des Repertoires und offline nutzbar.
2. **Nach der Theorie: Maia-2** (`pip install maia2`). Ein neuronales Netz, das menschliche Züge abhängig von der Elo vorhersagt, etwa im Bereich 1100 bis 2000. Es läuft im Python-Backend als optionales Extra, weil PyTorch groß ist. Damit wird „Nach der Linie weiterspielen gegen Bot (Elo X)“ möglich.
3. **Analyse:** Stockfish in voller Stärke, wie bisher.

Ein **Elo-Regler** in den Einstellungen steuert die Ebenen 1 und 2.

---

## 8. Inhalte pflegen

### 8.1 Format ✅
- Ein Opening ist ein Ordner unter `content/<id>/` mit einer `opening.toml` (Name, Seite, Beschreibung, Gruppen, Variationen mit Titel, Einleitung, vorgespielten Zügen und Zusammenfassung) und **einer PGN-Datei pro Variation**.
- Die PGN-Dateien werden **in der Analyse von chess.com gepflegt und exportiert**. Das hat der Nutzer entschieden, nicht Lichess-Studien.
- Was in der PGN-Datei steht:
  - **Hauptlinie** = die zu lernende Zugfolge,
  - **Kommentar nach einem Zug** = Idee des Zuges,
  - **Tipp:** `[%hint …]` oder als Fallback `Tipp: …` am Ende des Kommentars,
  - **Pfeile und Felder:** `[%cal Gd4e5]`, `[%csl Ye5]`,
  - **Nebenvariante zum eigenen Zug** = Alternative, mit `?`, `??` oder `?!` als Fehler, sonst „auch spielbar“, und mit dem Kommentar als Erklärung.
- Die genaue Beschreibung steht in [content/README.md](../content/README.md).

### 8.2 Prüfung ✅
`uv run trainer validate` prüft auf legale Züge, fehlende Tipps, fehlende Zusammenfassungen, doppelte IDs und Stellungen mit zwei eigenen Repertoire-Zügen.

### 8.3 Aktueller Inhalt
- **Pirc-Verteidigung** (Schwarz): 40 Variationen in 9 Gruppen, automatisch aus der POC übernommen ([tools/convert_poc.py](../tools/convert_poc.py)).
- **Danish Gambit** (Weiß): 2 Variationen als **Entwurf**. Das ist Beispielinhalt, der fachlich geprüft und ausgebaut werden muss.

### 8.4 Offen ⬜
- Noch ungeklärt ist, ob chess.com beim Export `[%hint …]` und Pfeile behält. Dafür braucht es eine **echte Export-Datei von chess.com**. Danach wird der Import angepasst.
- In der Zusammenfassung fehlen bei Pirc noch „Warum“ und „So geht es weiter“.
- Für einige Pirc-Züge fehlen eigene Tipps (Warnungen in `validate`).

---

## 9. Technische Anforderungen

### 9.1 Betrieb ✅
- **Local-first:** Die App wird zunächst von Einzelpersonen lokal betrieben. Sie muss **einfach zu starten** sein: `uv run trainer` baut beim ersten Mal das Frontend, startet den Server auf `http://127.0.0.1:8000` und öffnet den Browser.
- **Später deploybar:** Die Architektur soll einen Betrieb auf einem Server erlauben, z. B. per Docker, mit Benutzerkonten im Backend, ohne dass das Frontend umgebaut werden muss.
- Der **Fortschritt** liegt vorerst im `localStorage` des Browsers.

### 9.2 Stack (Entscheidungen des Nutzers)
| Teil | Technik |
|---|---|
| Backend | Python, FastAPI, python-chess. Start und Werkzeuge über uv. |
| Frontend | **Svelte 5** + TypeScript + Vite |
| Brett / Regeln | chessground (Brett von Lichess), chess.js |
| Engine | Stockfish 19 als WASM im Browser (npm `stockfish`) |
| Inhalte | PGN (aus chess.com) + TOML |
| Tests | pytest (Backend), vitest (Trainer-Logik; braucht ein laufendes Backend) |

### 9.3 Architekturprinzipien
- Der **Trainer arbeitet immer auf einem Zugbaum**. Eine einzelne Variation ist ein Baum mit genau einem Pfad, der gemischte Modus der zusammengeführte Baum. Dadurch gibt es nur eine Implementierung für beide Modi.
- Inhalte werden bei jedem API-Aufruf neu geladen, damit Änderungen in `content/` sofort sichtbar sind.
- **Lizenz:** Stockfish und chessground stehen unter GPLv3. Wer die App weitergibt, muss sie ebenfalls unter GPLv3 stellen.

---

## 10. Design und Oberfläche

- Das Design wird gemeinsam verfeinert. Grundlage sind Farben und Layout der POC (grünes Brett, helles und dunkles Farbschema).
- **Bewegung und Details** (19.12.2026, nach einem Referenzvideo des Nutzers zu „High Craft Transitions“):
  - Buttons als **Pillen** mit weichem Schatten, die beim Klick leicht eindrücken. Der Hauptbutton ist eine dunkle Pille (im dunklen Modus hell) mit Pfeil „→“, der beim Hover nach rechts rückt.
  - **Kein Magnet-Effekt:** Buttons folgen dem Mauszeiger nicht (vom Nutzer am 19.12.2026 wieder entfernt).
  - **Kein Liquid Glass:** Ausprobiert am 19.12.2026 (Glas beim Hover, auf die Maus reagierend, mit Lichtbrechung; auch für Schalter und Filter-Pille) und vom Nutzer **komplett zurückgenommen**. Beim Hover gibt es stattdessen dezente Zustände: Buttons bekommen einen kräftigeren Rand bzw. der Hauptbutton einen größeren Schatten, Kacheln und Variationen heben sich leicht mit Schatten an.
  - **Toggle squash:** Schalter (Hell/Dunkel, „Auch die Züge des Gegners selbst ziehen“, Stockfish-Pfeile) stauchen den Knopf beim Drücken und gleiten federnd um.
  - **Dark mode wipe:** Beim Wechsel des Modus breitet sich das neue Farbschema vom Klickpunkt aus **wie Wasser**: als Tropfen mit unregelmäßig welligem, schwappendem Rand, nicht als symmetrischer Kreis. Die Wellen sind bei jedem Klick etwas anders.
  - **Search expand:** Die Suchleiste ist eine Pille, die sich beim Fokus verbreitert und mit einem weichen Ring anhebt.
  - **Tap pill glide:** Beim Filter Alle/Weiß/Schwarz gleitet die helle Pille zur gewählten Option.
  - **Skeleton handoff:** Während des Ladens erscheinen schimmernde Platzhalter, danach blendet der Inhalt weich ein.
  - **Checkmark draw:** Bei „Zugfolge geschafft!“ zeichnet sich ein Häkchen im Kreis.
  - Wer im System „Bewegung reduzieren“ eingestellt hat, bekommt alles ohne Animation.
- Bereits getroffene Entscheidungen des Nutzers:
  - kompakte Kacheln auf der Startseite (siehe 3.1),
  - Button „Alle Openings gemischt üben“ in der Zeile der Überschrift,
  - kein Notationshinweis am Seitenende.
  - Opening-Seite: „Alle Variationen gemischt üben“ genauso in der Zeile der Überschrift wie auf der Startseite. Beide Buttons in der Kopfzeile sind nur so hoch wie die Überschrift, genauer: wie die sichtbare Schrift (Oberkante der Großbuchstaben bis Grundlinie), und bleiben in jeder Fenstergröße bündig mit ihr, auch im maximierten Fenster. Der Untertitel hat etwas mehr Abstand zur Überschrift.
  - **Relative Größen:** alle Größen in `rem`. Die Grundschrift skaliert mit der Bildschirmbreite (ca. 14–18 px).
- Bei Änderungen an der Oberfläche will der Nutzer **erst eine Vorschau sehen**, bevor committet und gepusht wird.

---

## 11. Nächste Schritte (Vorschlag)

1. Eine echte PGN-Datei aus chess.com testen und den Import anpassen.
2. Design und Oberfläche gemeinsam verfeinern.
3. Engine-Ideen und Drohungsanalyse aus der POC übernehmen.
4. Den menschlichen Gegner mit Elo umsetzen: Häufigkeiten aus der Lichess-Datenbank, Maia-2, Elo-Regler.
5. Die Inhalte vervollständigen: Zusammenfassungen und Tipps bei Pirc, Danish Gambit fachlich prüfen und ausbauen.
