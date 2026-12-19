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

Stand 19.12.2026. Dieser Abschnitt beschreibt das verbindliche Aussehen und Verhalten der Oberfläche. Neue Seiten und Komponenten halten sich daran; Änderungen am Design werden hier nachgetragen. Die zentralen Stile liegen in [frontend/src/app.css](../frontend/src/app.css).

### 10.1 Grundsätze ✅
- **Ruhig, hell, funktional:** viel Weißraum, wenige Farben, Grün als Akzent. Farben und Layout stammen aus der POC (grünes Brett, helles und dunkles Farbschema).
- **Details mit Bewegung, aber dezent:** kleine, federnde Übergänge machen die Oberfläche hochwertig, ohne abzulenken. Vorbild war ein Referenzvideo des Nutzers zu „High Craft Transitions“ (siehe 10.7).
- **Relative Größen:** alle Größen in `rem`, nicht in `px` (Ausnahme: 1px-Haarlinien und Media-Query-Breakpoints). Die Grundschrift skaliert mit der Bildschirmbreite: `clamp(0.875rem, 0.5rem + 0.6vw, 1.125rem)`, also etwa 14–18 px, rund 16 px bei 1280–1440 px Breite.
- **Bei Änderungen an der Oberfläche** will der Nutzer **erst eine Vorschau sehen**, bevor committet und gepusht wird.

### 10.2 Farben und Farbschema ✅
- **Hell und dunkel:** Alle Farben sind als Paar definiert (`light-dark()`). Ohne eigene Wahl gilt die Systemeinstellung; mit dem Schalter (10.5) wird `data-theme="light|dark"` an `<html>` gesetzt und im `localStorage` gespeichert (`opening-trainer-theme`). Ein kleines Skript in `index.html` setzt die Wahl schon vor dem ersten Zeichnen, damit nichts aufblitzt.

| Variable | Hell | Dunkel | Verwendung |
|---|---|---|---|
| `--bg` | #ffffff | #0f1513 | Seitenhintergrund |
| `--ink` | #121a16 | #e8efe9 | Text, Hauptbutton-Fläche |
| `--mute` | #5a665f | #9aa8a0 | Nebentext, Platzhalter, Metadaten |
| `--line` | #dde3df | #26302b | Rahmen, Trennlinien, leere Balken |
| `--panel` | #f3f6f4 | #161f1b | Kacheln, Panels, normale Buttons |
| `--acc` | #1d5c43 | #6cc79b | Akzent: Links, eingeschaltete Schalter, Fortschritt, Fokus der Suche |
| `--accbg` | #e3f1ea | #16382a | Hintergrund von Tags |
| `--good` / `--bad` / `--warn` | grün / rot / orange | heller | Feedback, Sterne (`--warn`) |
| `--plan` / `--threat` | grün / dunkelrot | heller | eigene Ideen / Ideen des Gegners; `--plan` auch Fokusrahmen |

- **Schatten:** `--shadow-sm` (Buttons, Variationen beim Hover) und `--shadow-lg` (Hauptbutton, Kacheln beim Hover), beide weich und mehrlagig.
- **Kein farbiger Seitenhintergrund**, keine Verläufe auf Flächen.

### 10.3 Schrift ✅
- **Fließtext:** Inter (Fallback system-ui), 1rem, Zeilenhöhe 1.55.
- **Überschriften:** Inter Tight, fett. `h1` skaliert mit `clamp(1.875rem, 4vw, 2.75rem)`, `h2` 1.375rem, `h3` 0.9375rem halbfett.
- **Buttons:** Inter halbfett, 0.9375rem. **Tags:** 0.8125rem halbfett.
- **Untertitel** (`.sub`): gedämpfte Farbe, höchstens 70 Zeichen breit.
- **Züge** in deutscher Notation (siehe 1.); Zugnummern gedämpft.

### 10.4 Layout ✅
- **Inhaltsbreite** höchstens 77.5rem, mittig; seitlicher Abstand 4vw (mindestens 1rem).
- **Kopfleiste** über jeder Seite: rechts der Hell/Dunkel-Schalter.
- **Kopfzeile der Übersichtsseiten** (Startseite, Opening-Seite): Überschrift links, Hauptbutton rechts **in derselben Zeile**. Der Button ist genau so hoch wie die sichtbare Schrift der Überschrift (Oberkante der Großbuchstaben bis Grundlinie, per `text-box: trim-both cap alphabetic`) und bleibt in jeder Fenstergröße bündig, auch im maximierten Fenster. Darunter der Untertitel mit etwas mehr Abstand (1.125rem). Auf sehr schmalen Bildschirmen rutscht der Button unter die Überschrift.
- **Werkzeugzeile** unter der Kopfzeile: links die Suchleiste, rechts (Startseite) der Filter Alle/Weiß/Schwarz.
- **Startseite:** Kacheln im Raster, mindestens 17.5rem breit, Abstand 1rem.
- **Opening-Seite:** Brotkrumen-Link oben, Variationen als Liste nach Gruppen.
- **Trainingsseite:** links Brett mit Bewertungsleiste, rechts das Panel mit Linie, Feedback und Buttons.

### 10.5 Komponenten ✅

**Buttons**
- Alle Buttons sind **Pillen** (vollständig abgerundet), mindestens 2.75rem hoch, mit weichem Schatten.
- **Normaler Button:** Fläche `--panel`, 1px-Rahmen `--line`. Hover: Rahmen etwas kräftiger.
- **Hauptbutton** (`.pri`): dunkle Pille (`--ink`) mit heller Schrift, im dunklen Modus umgekehrt hell mit dunkler Schrift; größerer Schatten, beim Hover noch etwas mehr. Die Hauptbuttons in der Kopfzeile tragen einen Pfeil „→“, der beim Hover ein Stück nach rechts rückt.
- **Klick:** Der Button drückt sich federnd leicht ein (auf 96 %).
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
- Fläche `--panel`, 1px-Rahmen, Rundung 0.875rem. Inhalt: Tag „Weiß“/„Schwarz“, Name, darunter Anzahl Variationen und gelöst, Fortschrittsbalken (0.25rem, grün).
- Hover: hebt sich leicht an (0.125rem), größerer Schatten, kräftigerer Rahmen.

**Variationen** (Opening-Seite)
- Zeilen mit Fläche `--panel`, Rundung 0.75rem: Titel (halbfett), Sterne (orange), Zugvorschau und Länge in Zügen (gedämpft).
- Hover: rückt leicht nach rechts (0.125rem), kleiner Schatten, kräftigerer Rahmen.

**Tags**: kleine grüne Pillen (`--accbg` / `--acc`), z. B. Seite, „Entwurf“, „mit Weiß“.

**Feedback-Boxen** (Training): abgerundet (0.625rem); richtig = grün getönt mit grünem Rahmen, falsch = rot getönt, Info = neutral mit grauem Rahmen.

**Panels**: Fläche `--panel`, 1px-Rahmen, Rundung 0.75rem.

**Häkchen** (Checkmark draw): Bei „Zugfolge geschafft!“ zeichnet sich links ein grüner Kreis, dann das Häkchen darin.

**Platzhalter** (Skeleton handoff): Solange geladen wird, erscheinen graue Formen in der Größe der späteren Inhalte (Kacheln bzw. Überschrift, Suche und Liste) mit einem wandernden Schimmer. Danach blenden die Inhalte weich ein (aus leichter Unschärfe und von leicht unten); Kacheln nacheinander, je 60 ms versetzt.

### 10.6 Hell/Dunkel-Wechsel ✅
- **Dark mode wipe wie Wasser:** Beim Klick auf den Schalter breitet sich das neue Farbschema vom Klickpunkt aus als Tropfen mit **unregelmäßig welligem, schwappendem Rand** aus, nicht als symmetrischer Kreis. Vier überlagerte Wellen mit zufälliger Phase und Laufrichtung; am Anfang stark gewellt, zum Ende ruhig, mit leichtem Nachschwappen. Dauer 1,25 s. Die Wellen sind bei jedem Klick etwas anders.
- Technik: View Transitions API mit animiertem `clip-path: polygon(…)` ([frontend/src/lib/theme.svelte.ts](../frontend/src/lib/theme.svelte.ts)). Browser ohne View Transitions wechseln sofort.
- Eine noch welligere, „verschachtelte“ Variante mit feiner Kräuselung wurde am 19.12.2026 ausprobiert und vom Nutzer zurückgenommen.

### 10.7 Bewegung ✅
- **Federkurve** `--spring` (`cubic-bezier(0.34, 1.56, 0.64, 1)`) für alles, was federn soll: Eindrücken, Pfeil, Schalterknopf, Filter-Pille, Anheben beim Hover.
- **Dauer:** Hover und Klick 0,18–0,25 s, Schalter 0,38 s, Filter-Pille 0,4 s, Einblenden 0,5 s, Häkchen 0,6 + 0,35 s.
- Übernommen aus dem Referenzvideo: Toggle squash, Dark mode wipe, Search expand, Tap pill glide, Skeleton handoff, Checkmark draw, Buttons im Stil „Get started →“. Nicht übernommen, weil es in der App kein Gegenstück gibt: u. a. Hold to confirm, Origin aware menu, Velocity tilt, Liquid heart, Number odometer, Text decode, Drag lift, Avatar fan-out, Toast stack, Swipe actions, Carousel depth, Delete collapse.
- **Barrierefreiheit:** Wer im System „Bewegung reduzieren“ eingestellt hat, bekommt alles ohne Animation (auch den Hell/Dunkel-Wechsel). Tastatur-Fokus ist überall sichtbar (3px-Rahmen in `--plan`, bei der Suche der grüne Ring). Schalter sind als `role="switch"`, der Filter als `radiogroup` ausgezeichnet.

### 10.8 Verworfen (nicht wieder einbauen, außer der Nutzer fragt danach)
- **Magnet-Effekt:** Buttons folgten dem Mauszeiger ein Stück; am 19.12.2026 entfernt.
- **Liquid Glass:** Glas beim Hover (auch mausgesteuert mit Lichtbrechung, Glanz und Verformung) sowie Glas-Linsen bei Schaltern und Filter-Pille; am 19.12.2026 komplett zurückgenommen, ebenso die farbigen Flächen im Seitenhintergrund, die dafür nötig waren.
- **Seitenleiste und Startseite mit Platzhalter-Icon** (siehe 3.4).
- **Notationshinweis** am Seitenende.

### 10.9 Offen ⬜
- Das Design wird weiter gemeinsam verfeinert, insbesondere Trainings- und Analyseseite (Brett, Bewertungsleiste, Zugliste), die noch weitgehend dem Stand der POC entsprechen.

---

## 11. Nächste Schritte (Vorschlag)

1. Eine echte PGN-Datei aus chess.com testen und den Import anpassen.
2. Design und Oberfläche gemeinsam verfeinern.
3. Engine-Ideen und Drohungsanalyse aus der POC übernehmen.
4. Den menschlichen Gegner mit Elo umsetzen: Häufigkeiten aus der Lichess-Datenbank, Maia-2, Elo-Regler.
5. Die Inhalte vervollständigen: Zusammenfassungen und Tipps bei Pirc, Danish Gambit fachlich prüfen und ausbauen.
