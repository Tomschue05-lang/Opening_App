# Anforderungen: Opening-Trainer

Stand: 19.12.2026 (neue Anforderungen in 4.7–4.10, 6, 7, 9.4 und 10.13, umgesetzt in Arbeitspaketen nach [TASKS.md](TASKS.md); neue Openings und Unter-Openings, siehe 3.1, 3.2, 8.3; davor das Zusammenführen von `segads-branch` und `toms-branch`, siehe 11). Dieses Dokument beschreibt, was die App fachlich und konzeptionell leisten soll, welche Entscheidungen schon gefallen sind und was noch offen ist. Es ist die Grundlage für jede weitere Arbeit an der App. Wird eine Anforderung umgesetzt oder geändert, wird dieses Dokument mitgepflegt.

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
- **Unter-Openings** (z. B. Alapin-Variante unter Sizilianisch) haben eine eigene Kachel, ohne Untertitel; die Suche findet sie auch über den Namen des Eltern-Openings.
- **Alle Kacheln sind gleich aufgebaut** (Wunsch des Nutzers, 19.12.2026): Seite, Titel in einer Zeile (zu lang: „…“), unten fest „11 Variationen · 0 gelöst“ links und „zuletzt gestern“ / „noch nie geübt“ / „auffrischen“ rechts in derselben Zeile, darunter der Balken.

### 3.2 Opening-Seite ✅
- Name und Beschreibung des Openings sowie der Button „Alle Variationen gemischt üben“, der nur dieses Opening mischt.
- Eine **Suchleiste** für die Variationen: findet über Titel, Einleitung, Gruppe und Züge, in deutscher wie englischer Notation (z. B. „Sf3“ oder „Nf3“). Angezeigt wird, wie viele Variationen passen.
- Die Variationen werden **nach Gruppen** aufgelistet. Jede Variation zeigt Titel, die ersten Züge als Vorschau, ihre Länge in Zügen und die erreichten Sterne.
- Klick auf eine Variation startet das Training dieser Linie.

- **Unter-Openings** erscheinen in der Gruppe, zu der sie gehören, als eigener Eintrag mit grünem Rahmen: Name, Anzahl Variationen mit Pfeil „→“, Beschreibung und „mit Weiß/Schwarz“, wenn die Seite abweicht. Klick öffnet die Opening-Seite des Unter-Openings; die Brotkrumen zeigen Openings › Eltern › Unter-Opening (auch auf der Trainingsseite). Wunsch des Nutzers (19.12.2026): Openings mit sehr vielen Buchzügen spalten sich eine Ebene tiefer auf, z. B. Sizilianisch › Alapin.

### 3.2a Übersichtsseite je Opening ✅
Wunsch des Nutzers (19.12.2026): Für jedes Opening, auch für Unter-Openings, gibt es eine Übersichtsseite (`#/o/<id>/uebersicht`). Sie wird auf der Opening-Seite über einen Eintrag im Stil einer Variation geöffnet („Übersicht: Konzepte und Pläne“, grüner Rahmen, über der Suche).
- **Primär Text**, ergänzt durch Diagramme: Merksatz, Die Idee, Bauernhebel, Wichtige Felder, Stärken, Schwächen, Langfristige Chancen, Risiken. Zwei bis drei Bretter mit Pfeilen und markierten Feldern stehen rechts neben ihrem Abschnitt, mit Bildunterschrift.
- Oben eine Zeile mit Sprungmarken zu den Abschnitten. Die Bretter sind nicht spielbar, Rechtsklick-Zeichnen funktioniert.
- **Was gespielt wird** (nach „Die Idee“): meistgespielte Züge ab der gemeinsamen Anfangsstellung aller Variationen, jeweils mit Anteil, Partienzahl und einem Balken Siege Weiß / Remis / Siege Schwarz in Prozent; dazu die acht meistgespielten Linien (6 Halbzüge) mit denselben Balken und ein Brett mit den drei häufigsten Zügen als blaue Pfeile. Züge und Linien, die in den eigenen Variationen vorkommen, tragen den Hinweis „Repertoire“.
- Datenquelle ist die Lichess-Eröffnungsdatenbank (JSON-API), im Voraus mit `uv run trainer stats` geladen und als `stats.json` gespeichert, damit die App offline bleibt. Ohne Token sind es **Meisterpartien** (die Datenbank der Online-Partien verlangt seit 2026 ein Lichess-API-Token); mit `LICHESS_TOKEN` die Online-Partien mit Elo 1600–2200. Zugumstellungen werden zusammengefasst. Wo die gemeinsame Anfangsstellung zu früh liegt, setzt `stats_from` in der `opening.toml` die Ausgangsstellung (Vienna ab 3.f4, Alien ab 5.Sg5, Pirc ab 3...g6, Königsindisch ab 4...d6). Bei Gambits, die Meister selten spielen (Danish, Englund, Alien), gibt es nur wenige Partien; die Seite weist darauf hin.
- Format: `content/<id>/overview.md`, siehe [content/README.md](../content/README.md). `validate` prüft die Diagramme (legale Züge, Pfeile passend zur Stellung).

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
- Kommentare können **Pfeile** (grün = eigener Plan, rot = Idee des Gegners, orange = wichtig) und **markierte Felder** auf das Brett zeichnen.
- Die Erklärung steht **in einer Sprechblase über dem Brett**, nicht in der Seitenleiste (siehe 10.6). Hat ein Gegnerzug keinen eigenen Kommentar, bleiben Erklärung und Pfeile zum eigenen Zug stehen.

### 4.5 Abschluss und Wertung ✅
- Ist die Linie geschafft, wird sie gewertet: **3 Sterne** ohne Fehler und Tipps, **2 Sterne** bei höchstens 2 Fehlern oder Tipps, sonst **1 Stern**. Angezeigt werden auch die Anzahl der Fehler und die Anzahl der Tipps.
- Der Fortschritt wird gespeichert, je Variation die beste Sternzahl.

### 4.6 Zusammenfassung am Ende ✅ (Inhalte 🟡)
Nach dem Abschluss klappt links das Menü der Variation mit einem kurzen Überblick auf (siehe 10.6):
- **Warum diese Züge:** was die Idee der gespielten Linie war.
- **Deine nächsten Ideen:** Angriffs- und Verteidigungsideen der eigenen Seite.
- **Ideen des Gegners:** worauf man achten muss.
- **So geht es weiter:** wie man die Fortsetzung spielt.

Inhaltlich fehlen bei Pirc noch „Warum“ und „So geht es weiter“, weil die POC sie nicht hatte. Die Pläne sind übernommen.

Danach stehen zur Wahl: **Zur Analyse**, **Nochmal**, **Nächste Variation**.

### 4.7 Perfektionieren ⬜ (Task C2)
Wunsch des Nutzers: Ein Opening „perfektionieren“, also jede Variante einmal fehlerfrei aus dem Kopf spielen.
- Es kommt **zufällig eine Variante** aus der Auswahl (ein Opening oder mehrere), die in dieser Sitzung noch nicht perfekt war, nie zweimal dieselbe hintereinander. Der Titel ist bis zum Ende verborgen.
- **Ohne Hilfen:** kein Tipp, kein „Zug zeigen“, keine Erklärungen, keine Pfeile, keine Bewertungsleiste. Die Sprechblase zeigt nur ✓ oder ✗.
- **Der erste falsche Zug beendet den Versuch.** Das Brett zeigt den richtigen Zug als Pfeil mit kurzer Erklärung. Danach „Nächste Variante“ oder „Diese nochmal“.
- **Fehlerfrei bis zum Ende = perfekt.** Das Datum wird gespeichert. Fortschritt als „Perfekt 7 / 11“ mit einem Punkt je Variante.
- Variationen und Opening-Kacheln zeigen den Perfekt-Status (Symbol, keine Pille).

### 4.8 Zuletzt geübt und Wiederholung 🟡 (B2 ✅, C3 offen)
- **Zuletzt geübt:** Für jedes Opening und jede Variation wird angezeigt, wann sie zuletzt geübt wurde, als „heute“, „gestern“, „vor 3 Tagen“, „vor 2 Wochen“ oder „noch nie geübt“ (Startseite, Opening-Seite, Trainingsseite). Gezählt wird jeder abgeschlossene Durchgang in jedem Modus. Nach mehr als 14 Tagen erscheint der Hinweis „auffrischen“.
- **Heute fällig (verteilte Wiederholung):** Jede gespielte Variation bekommt einen nächsten Termin. Stufen 1, 3, 7, 14, 30, 60, 120 Tage. Fehlerfrei: eine Stufe hoch; 1–2 Fehler oder Tipps: Stufe bleibt; mehr Fehler: zurück auf 1 Tag.
- Die Startseite zeigt, wie viele Linien heute fällig sind. „Wiederholen“ spielt jede fällige Variation **genau einmal** in zufälliger Reihenfolge, mit verborgenem Titel.

### 4.9 Lernprinzipien (warum diese Modi)
Die Modi folgen bewährten Lerntechniken. Neue Funktionen sollen mindestens eine davon stärken:
- **Abrufen statt Lesen:** Man spielt die Züge selbst aus dem Gedächtnis; Texte sind kurz (10.10).
- **Verteilt wiederholen:** Fällige Linien kommen nach wachsenden Abständen wieder (4.8).
- **Mischen:** Im gemischten Modus und beim Wiederholen weiß man nicht, welche Linie kommt (6, 4.8).
- **Fehler gezielt üben:** Züge, die oft falsch waren, kommen gezielt wieder (4.10).
- **Erst ein Beispiel, dann selbst:** Neue Linien kann man sich zuerst ansehen (4.10).
- **Prüfung ohne Hilfe:** Perfektionieren und das Spiel gegen Maia zeigen, ob es wirklich sitzt (4.7, 7).

### 4.10 Schwachstellen, Ansehen, Plan-Quiz 🟡 (C4 und C5 ✅, C6 offen)
- **Schwachstellen üben:** Jeder falsche Zug wird mit seiner Stelle gezählt, ein späterer richtiger Zug zählt ihn wieder herunter. Am Ende einer Linie steht „Noch unsicher: …“; auf der Opening-Seite startet „Schwachstellen üben“ die Variationen direkt vor den unsicheren Zügen.
- **Erst ansehen:** Noch nie gespielte Variationen kann man zuerst Zug für Zug mit Erklärung und Pfeilen ansehen, ohne Wertung. Danach „Jetzt selbst spielen“.
- **Plan-Quiz (optional):** Am Ende zeichnet man den Plan selbst als Pfeil, bevor die App ihn zeigt. Braucht ein eigenes Inhaltsfeld mit Frage und Lösung.

---

## 4a. Serien (Streak-Flammen) ⬜ (Task F3, Branch `feature/f3-streak-flammen`)
Wunsch des Nutzers (19.12.2026): Oben rechts auf jeder Seite, neben dem Hell/Dunkel-Schalter:
- **rote Flamme mit Zahl:** Tage in Folge, an denen die App geöffnet wurde (es gibt noch keine Konten; ein ausgelassener Tag setzt auf 1 zurück);
- **kleinere blaue Flamme mit Zahl:** Linien in Folge ohne Fehler und ohne Tipp; ein falscher Zug setzt sie sofort auf 0.
- Die Zahl poppt beim Steigen kurz auf; die Bestwerte stehen im Tooltip. Gespeichert unter eigenem Schlüssel im Browser.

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

### 5.3 KI-Chat zur Stellung ⬜ (Task F1, Branch `feature/f1-ki-chat`)
Wunsch des Nutzers (19.12.2026): Die rechte Karte der Trainingsseite hat oben **zwei Tabs: „Züge“** (Zugliste wie bisher) **und „KI-Chat“**. Im Chat fragt man zur Stellung auf dem Brett, und die KI erklärt ausführlich Bewertung, Drohungen und Pläne. Das Design bleibt wie in Abschnitt 10.
- **Lokal:** Qwen über Ollama, Standard `qwen3.5:9b` (Nachfolger von Qwen3-8B, ca. 6,6 GB, passt auf 16 GB RAM), austauschbar über `TRAINER_LLM_MODEL`. Ohne Ollama erscheint ein ruhiger Hinweis zur Installation; der Rest der App läuft unverändert.
- **Das Modell rechnet nicht.** Bewertung und beste Züge kommen von Stockfish, Material, Drohungen und Bauernstruktur von python-chess. Das Modell formuliert nur und nennt nur Züge aus diesem Kontext.
- **Nichts verraten:** Solange man die Linie noch spielt, nennt der Chat den nächsten eigenen Zug nicht. In Modi ohne Hilfen (Perfektionieren, gegen Maia) gibt es den Tab nicht.
- **Modellwahl wie in einem Claude-Chatfenster:** „Qwen 3.5 9B · lokal“ oder „Claude Opus 5.5 · API“ (privater Zugang des Nutzers über `ant auth login` oder `ANTHROPIC_API_KEY`, nur im Backend). So geht der Chat auch auf Geräten, die das lokale Modell nicht schaffen.
- Der Chat darf ausführlich sein. Er ist die Ausnahme zur Leitlinie „lernen ohne viel lesen“ (10.10), weil man ihn nur auf eigene Frage öffnet.
- Umsetzung: TASKS.md, Task F1.

---

## 6. Gemischter Modus ✅

- Man spielt **alle Openings und alle Variationen durcheinander**, oder nur alle Variationen eines Openings. Man **weiß nicht, welche Linie kommt**, und muss nur auf die Züge des Gegners reagieren.
- Technisch werden alle Variationen einer Seite zu einem **Repertoire-Baum** zusammengeführt. Der Gegner wählt an jeder Verzweigung zufällig eine Repertoire-Antwort. Die Seite (Weiß oder Schwarz) wird pro Runde gewichtet nach der Anzahl der Variationen gewählt.
- Falsche Züge werden **nicht akzeptiert**, sondern wie im Trainingsmodus als falsch markiert und zurückgenommen. Tipps sind verfügbar.
- Sieht das Repertoire in einer Stellung **zwei eigene Züge** vor, gelten im gemischten Modus **beide als richtig**, und es geht im jeweiligen Ast weiter. Die POC hatte genau hier Widersprüche: Je nach zufällig gezogener Aufgabe galt ein anderer Zug als richtig.
- Am Ende erscheint die Zusammenfassung der Variation, in der man gelandet ist.
- ⬜ **Offen:** Die Auswahl der gegnerischen Züge ist bisher gleich verteilt zufällig. Geplant ist eine Gewichtung nach realer Häufigkeit und Elo (siehe Abschnitt 7).
- ✅ **Auswahl der Openings** (Wunsch des Nutzers, Task C1; Seite `#/mixed`, Auswahl in der URL als `#/mixed/s/<ids>`, Training `#/mixed/go/<ids>`): „Alle Openings gemischt üben“ öffnet zuerst eine Auswahl. Openings in zwei Spalten nach Weiß und Schwarz, alle Zeilen gleich breit und groß (ca. 3,75rem hoch); Unter-Openings nur innen eingerückt mit einem kleinen Verbindungsstrich, mit Schnellwahl Alle / Keine / Nur Weiß / Nur Schwarz und der Zahl der gewählten Variationen. Die Auswahl wird gemerkt und steht in der URL. Der Button auf der Opening-Seite startet weiterhin direkt mit diesem Opening.

---

## 7. Gegen Maia spielen: Elo-Regler, Theorie-Ende und Opening-Elo ⬜ (Tasks D1–D6)

Wunsch des Nutzers: Das Repertoire gegen einen Gegner spielen, der **wie ein Mensch einer einstellbaren Elo** spielt, **bis man aus der Theorie ist**, und dafür **Elo-Punkte** bekommen: für eine gute Stellung am Ende und für viele Buchzüge.

### 7.1 Gegner: Maia
- Der Gegner ist **Maia-2** ([CSSLab/maia2](https://github.com/CSSLab/maia2), `pip install maia2`), ein Netz, das menschliche Züge abhängig von der Elo vorhersagt. Die eingebaute Elo-Begrenzung von Stockfish (`UCI_Elo`) ist ungeeignet: Sie spielt meist perfekt und streut dann zufällige Patzer ein.
- Maia läuft im **Python-Backend als optionales Extra**, weil PyTorch groß ist: `uv run --extra maia trainer`. Ohne Maia funktioniert die App wie bisher, der Modus zeigt dann, wie man ihn installiert.
- Der Gegner **zieht nicht immer den wahrscheinlichsten Zug**, sondern wählt gewichtet nach den Wahrscheinlichkeiten von Maia, wie ein echter Mensch dieser Stärke. Wahlweise **bleibt er im Repertoire** (Maia gewichtet nur unter den Antworten, die das Repertoire kennt), bis das Repertoire endet.
- **Messwerte aus dem Spike (D1, 19.12.2026):** maia2 0.11 mit torch 2.8 (CPU), Umgebung 1,4 GB, Modell `rapid` 280 MB (Download von Google Drive beim ersten Start), Laden 1 s, **etwa 17 ms pro Zug** auf CPU, rund 620 MB Arbeitsspeicher. Nur legale Züge, deterministisch. Elo in 11 Stufen (unter 1100, 1100–1999 in 100ern, ab 2000); Werte außerhalb werden still gekappt, daher Regler 1100–2000. Python 3.11/3.12 (nicht 3.13). **Lizenz MIT für Code und Gewichte** (laut [LICENSE](https://github.com/CSSLab/maia2/blob/main/LICENSE) und README von CSSLab), verträglich mit GPLv3.
- **Die ersten 10 Halbzüge:** Maia-2 ist ohne die ersten 10 Halbzüge jeder Partie trainiert und spielt dort unbrauchbar (nach 1.e4 e5 z. B. Ke2). Deshalb wählt der Gegner bis Halbzug 10 aus dem Repertoire (oder nach Lichess-Häufigkeit), erst danach zieht Maia.

### 7.2 Einstellungen
- **Elo-Regler** für den Gegner, Vorbild ist der Regler für den Denkaufwand in Claude: Linie mit Stufenpunkten (1100 bis 2000 in 100er-Schritten), darüber groß die gewählte Zahl, an den Enden „Einsteiger“ und „Stark“, per Tastatur bedienbar. Die Wahl wird gespeichert.
- Seite (Weiß / Schwarz / Zufall), welche eigenen Openings als Repertoire zählen, Gegner frei oder im Repertoire, und wie viele Züge nach der Theorie weitergespielt wird (0 / 3 / 6, Standard 3, damit man eine Abweichung des Gegners noch bestrafen kann).

### 7.3 Partie und Theorie-Ende
- Man zieht frei, jeder legale Zug ist erlaubt. Während der Partie gibt es **keine Hilfen**: keine Bewertungsleiste, keine Tipps, keine Erklärungen. Nach jedem eigenen Zug zeigt nur ein Symbol, ob es ein Repertoire-Zug, ein anderer Buchzug oder keiner war. Keine Rücknahme.
- **Theorie** (das „Buch“) ist jede Stellung, die vorkommt in: dem eigenen Repertoire (alle Openings), den benannten Linien von Lichess ([lichess-org/chess-openings](https://github.com/lichess-org/chess-openings), rund 3.500 Linien, Lizenz CC0 vor dem Einbau prüfen) oder den meistgespielten Zügen aus `stats.json`. Stellungen werden ohne Zugzähler verglichen, damit Zugumstellungen erkannt werden.
- Die Theorie endet mit dem ersten Zug, nach dem die Stellung in keiner Quelle mehr vorkommt, egal wer abweicht. Danach wird noch die eingestellte Zahl Züge gespielt, dann bewertet Stockfish die Endstellung. Spätestens nach 60 Halbzügen ist Schluss.

### 7.4 Wertung: Opening-Elo
- Ergebnis S zwischen 0 und 1 aus zwei Teilen:
  - **Stellung am Ende (60 %):** Gewinnchance aus der Stockfish-Bewertung mit der Formel von Lichess, `1 / (1 + e^(−0,00368208 · cp))`, aus Sicht des Lernenden.
  - **Buchzüge (40 %):** Anteil der eigenen Züge bis zum Theorie-Ende, die Buchzüge waren; Repertoire-Züge zählen voll, andere Buchzüge zu 80 %.
- Wie beim Schach-Elo: erwartetes Ergebnis E aus der eigenen Elo und der des Gegners, Änderung `K · (S − E)`, K = 40 in den ersten 10 Partien, danach 20. Start bei 1200.
- Es gibt eine **Gesamt-Elo** und eine **Elo je Opening** (das Repertoire-Opening, in dem die Partie die meisten eigenen Züge lief).
- **Nach der Partie:** die Punkte groß („+12“) mit der Rechnung dahinter (Stellung am Ende, Buchzüge, erwartetes Ergebnis), wo die Theorie verlassen wurde und von wem, dazu „Zur Analyse“ und „Nochmal“. Eine Rating-Seite zeigt den Verlauf.
- Die Gewichte sind erste Annahmen und werden nach etwa 20 Testpartien kalibriert. Die endgültigen Werte kommen hierher.

### 7.5 Später
- **Gemischter Modus mit echten Häufigkeiten:** Der Gegner wählt an Verzweigungen nicht gleich verteilt, sondern nach Maia bei der eingestellten Elo (dieselbe Funktion wie „im Repertoire bleiben“).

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
- **Übersicht:** `overview.md` (Markdown mit ```brett-Blöcken) und die erzeugte `stats.json`, siehe 3.2a.
- **Unter-Openings:** `parent = "<id>"` und `parent_group = "<gruppe des eltern-openings>"` in der `opening.toml`. Nur eine Ebene; die Seite darf vom Eltern-Opening abweichen.
- Die genaue Beschreibung steht in [content/README.md](../content/README.md).

### 8.2 Prüfung ✅
`uv run trainer validate` prüft auf legale Züge, fehlende Tipps, fehlende Zusammenfassungen, doppelte IDs und Stellungen mit zwei eigenen Repertoire-Zügen.

Zusätzlich (seit 19.12.2026) werden die **Pläne** geprüft:
- **Fehler:** Ein Pfeil in einem Plan beginnt in der Endstellung auf einem leeren Feld, auf einer Figur der falschen Seite (eigene Pläne = Figuren des Lernenden, Gegner-Pläne = Figuren des Gegners) oder zeigt in eine Richtung, die die Figur nie ziehen könnte. Die Richtung wird auf leerem Brett geprüft, Pfeile dürfen also durch Figuren hindurchgehen („Lb2 drückt auf g7“). Rochade gilt als Königspfeil (e1-g1, e8-c8).
- **Warnung:** mehr als 3 Pläne pro Seite, ein Plan mit mehr als 10 Wörtern, ein Pfeil in einem Zugkommentar, der auf einem leeren Feld beginnt.
- Ein Test (`tests/test_content.py`) stellt sicher, dass die mitgelieferten Inhalte keine Plan-Fehler haben.

### 8.3 Aktueller Inhalt
- **Pirc-Verteidigung** (Schwarz): 40 Variationen in 9 Gruppen, automatisch aus der POC übernommen ([tools/convert_poc.py](../tools/convert_poc.py)). Die **Pläne aller 40 Variationen sind am 19.12.2026 neu geschrieben**: kurz, mit Pfeilen und Feldern, gegen die Endstellung geprüft. Dabei korrigiert: Aussagen, die zur Endstellung nicht passten (z. B. „nach dem Damentausch“ in n4, obwohl Schwarz die Dame noch hat; „Dd3 gegen h7“ in n3, obwohl g6 die Diagonale sperrt; „...Kf8-e7“ in k3, obwohl der Turm auf f8 steht). Bei den Fallen-Variationen mit Weiß (o8, k6, a5, t1) und der Musterpartie (m2) steht die Lehre als Kernidee in `why`.
- **Danish Gambit** (Weiß): 11 Variationen (angenommen, abgelehnt), darunter die Fallen 9...Sxe4?? (Matt auf g7) und 5...Dg5?. Kein Entwurf mehr.
- Neu am 19.12.2026, je 8–14 Variationen, alle mit Stockfish geprüft (eigene Züge höchstens ca. 0,7 Bauern schlechter als der beste Zug; grobe Gegnerfehler nur in Linien mit „Falle“ im Titel):
  - Weiß: **Vienna Gambit** (14), **Italienische Partie** (10, mit Evans-Gambit, Zweispringerspiel, Fallen), **Königsgambit** (11), **Damengambit** (13, mit Slawisch, Albin, Tschigorin), **Center Game** (8, Unter-Opening des Danish Gambit, Gruppe „Statt 3.c3“), **Alien Gambit** (10, Witty Alien 5.Sg5/6.Sxf7 und Martian Gambit; Unter-Opening von Caro-Kann, objektiv riskant), **Alapin-Variante** (13, Unter-Opening von Sizilianisch).
  - Schwarz: **Französisch** (11), **Sizilianisch** (12, Najdorf und Anti-Sizilianer), **Caro-Kann** (11, inkl. Widerlegung des Martian Gambit), **Englund-Gambit** (8, objektiv schlecht, mit der Falle ...Dc1#), **Königsindisch** (10).
  - Seiten nach Entscheidung des Nutzers. Wo zwei eigene Züge in derselben Stellung kollidierten, wurde eine Linie umgebaut oder gestrichen; einzige bekannte Warnung: Italienisch (c3 gegen b4 beim Evans).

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
- Pfeile, Felder und Zug-Symbole zeichnet die App selbst (SVG über dem Brett). chessground ist nur noch für Figuren, Züge und Premoves zuständig, sein eigenes Zeichnen ist abgeschaltet.
- **Lizenz:** Stockfish und chessground stehen unter GPLv3. Wer die App weitergibt, muss sie ebenfalls unter GPLv3 stellen.

### 9.4 Fortschritt: Datenmodell v2 ⬜ (Task A2)
- Der Fortschritt im `localStorage` wird erweitert (neuer Schlüssel `opening-trainer-v2`, alte Sterne werden übernommen): je Variation beste Sterne, Anzahl Durchgänge, zuletzt geübt, perfekt seit, Stufe und Termin der Wiederholung, unsichere Züge; dazu Einstellungen, gemerkte Auswahl, Elo gesamt und je Opening sowie die letzten 200 Partien gegen Maia.
- Die Rechenlogik (Datum nach Kalendertagen, Wiederholung, Elo) liegt in eigenen Modulen ohne Svelte und ist mit vitest getestet.
- Später mit Benutzerkonten im Backend (9.1); deshalb ist das Format als JSON exportierbar zu halten.

---

## 10. Design und Oberfläche

Stand 19.12.2026. Dieser Abschnitt beschreibt das verbindliche Aussehen und Verhalten der Oberfläche. Neue Seiten und Komponenten halten sich daran; Änderungen am Design werden hier nachgetragen. Die zentralen Stile liegen in [frontend/src/app.css](../frontend/src/app.css).

### 10.1 Grundsätze ✅
- **Ruhig, hell, funktional:** viel Weißraum, wenige Farben, Grün als Akzent. Farben und Layout stammen aus der POC (grünes Brett, helles und dunkles Farbschema).
- **Details mit Bewegung, aber dezent:** kleine, federnde Übergänge machen die Oberfläche hochwertig, ohne abzulenken. Vorbild war ein Referenzvideo des Nutzers zu „High Craft Transitions“ (siehe 10.9).
- **Relative Größen:** alle Größen in `rem`, nicht in `px` (Ausnahme: 1px-Haarlinien und Media-Query-Breakpoints). Die Grundschrift skaliert mit der Bildschirmbreite: `clamp(0.875rem, 0.5rem + 0.6vw, 1.125rem)`, also etwa 14–18 px, rund 16 px bei 1280–1440 px Breite.
- **Pillen nur, wo sie eine Funktion haben:** Buttons, Schalter, Suchleiste und der Filter Alle/Weiß/Schwarz sind Pillen. **Nicht** als Deko für Texte und Labels (z. B. „du spielst Weiß“ steht als schlichte Zeile, nicht als Pille), keine „A · B“-Zeilen überall, kein Karten-Baukasten, keine Großbuchstaben-Labels. (Beim Merge am 19.12.2026 so mit Tom abgestimmt.)
- **Design-Skills** für Claude Code: **`ui-ux-pro-max`** ([UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)), **`design-taste-frontend`** und **`taste-copywriting`** (taste-skill von Leonxlnx) sowie `frontend-design` (Anthropic). Bei jeder Design-Arbeit `ui-ux-pro-max` und den taste-skill verwenden (Wunsch des Nutzers, 19.12.2026). Installation: [TASKS.md](TASKS.md), Task A1.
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
| `--acc` | #1d5c43 | #6cc79b | Akzent: Links, eingeschaltete Schalter, Fortschritt, Fokus der Suche |
| `--accbg` | #e3f1ea | #16382a | Hintergrund von Tags |
| `--good` / `--bad` / `--warn` | grün / rot / orange | heller | Feedback, Sterne (`--warn`) |
| `--plan` / `--threat` | grün / dunkelrot | heller | eigene Ideen / Ideen des Gegners; `--plan` auch Fokusrahmen |
| `--sq-light` / `--sq-dark` | #ecebd6 / #7b9a5c | gleich | Brettfelder (eigenes Grün statt chessground-Braun) |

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
- **Kopfleiste** über jeder Seite: rechts der Hell/Dunkel-Schalter. Auf der Trainingsseite sitzt er rechts in der Zeile der Brotkrumen-Links und nimmt keine eigene Höhe ein, damit das Brett ohne Scrollen ins Fenster passt.
- **Kopfzeile der Übersichtsseiten** (Startseite, Opening-Seite): Überschrift links, Hauptbutton rechts **in derselben Zeile**. Der Button ist genau so hoch wie die sichtbare Schrift der Überschrift (Oberkante der Großbuchstaben bis Grundlinie, per `text-box: trim-both cap alphabetic`) und bleibt in jeder Fenstergröße bündig, auch im maximierten Fenster. Darunter der Untertitel mit etwas mehr Abstand (1.125rem). Auf sehr schmalen Bildschirmen rutscht der Button unter die Überschrift.
- **Werkzeugzeile** unter der Kopfzeile: links die Suchleiste, rechts (Startseite) der Filter Alle/Weiß/Schwarz.
- **Startseite:** Kacheln im Raster, mindestens 17.5rem breit, Abstand 1rem.
- **Opening-Seite:** Brotkrumen-Link oben, Variationen als Liste nach Gruppen.
- **Trainingsseite:** volle Fensterbreite, drei Spalten mit großem Brett in der Mitte, siehe 10.6.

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

**Feedback-Boxen** (z. B. Fehlermeldungen; Erklärungen im Training stehen in der Sprechblase, 10.6): abgerundet (0.625rem); richtig = grün getönt mit grünem Rahmen, falsch = rot getönt, Info = neutral mit grauem Rahmen.

**Panels**: Fläche `--panel`, 1px-Rahmen, Rundung 0.75rem.

**Abschluss-Symbol** (Checkmark draw): Bei „Zugfolge geschafft!“ ploppt das grüne Symbol in der Sprechblase (10.6) federnd auf, der Stern zeichnet sich ein und füllt sich dann. (Die frühere Ergebnisbox mit gezeichnetem Häkchen entfiel mit der neuen Trainingsseite; beim Merge am 19.12.2026 so mit Tom abgestimmt.)

**Platzhalter** (Skeleton handoff): Solange geladen wird, erscheinen graue Formen in der Größe der späteren Inhalte (Kacheln bzw. Überschrift, Suche und Liste) mit einem wandernden Schimmer. Danach blenden die Inhalte weich ein (aus leichter Unschärfe und von leicht unten); Kacheln nacheinander, je 60 ms versetzt.

### 10.6 Trainingsseite: großes Brett, Erklärungen über dem Brett (vom Kollegen auf `segads-branch`, 19.12.2026) ✅
Wunsch des Nutzers: Das Brett war zu klein, und die Erklärungen standen zu ausführlich in der Seitenleiste. Vorbild ist **Chessigma**: kurze Erklärung direkt über dem Brett, das Warum wird mit Pfeilen gezeigt.
- **Brett in der Mitte und groß:** Die Trainingsseite nutzt die volle Fensterbreite. Drei Spalten: links Opening und das Aufklapp-Menü der Variation, in der Mitte das Brett, rechts Fortschritt, Zugliste, Optionen und die Buttons nach dem Abschluss bzw. das Analyse-Panel.
- **Linke Spalte linksbündig** unter dem Brotkrumen-Link „Openings“. Oben eine schlichte Zeile mit Figur-Symbol: „<Opening>, du spielst Weiß/Schwarz“ (keine Pille).
- **Alles zur Variation steckt in einem Aufklapp-Menü** (Komponente `ConceptPanel.svelte`). Der Pfeil ist ein **eigenes kleines Feld links neben dem Titel** (› zugeklappt, ⌄ offen), der Inhalt ist bündig mit dem Titeltext. Zugeklappt steht nur der Titel da.
  - Inhalt, bewusst knapp: **ein Satz Kernidee** (`why`, sonst `intro`, nur der erste Satz), **„Deine Pläne“** und **„Gegner“** als kurze Stichpunkte, **„So geht es weiter“** in einer Zeile.
  - **Pläne mit Pfeilen:** Enthält ein Plan `[%cal …]` oder `[%csl …]`, zeigt das Brett die Pfeile beim Darüberfahren, ein Klick hält sie fest. Weil sich die Pläne auf die Endstellung beziehen, geht das erst **nach der Linie** und in der Analyse. Vorher steht ein kurzer Hinweis.
  - **Am Ende klappt das Menü automatisch auf.** Im gemischten Modus gibt es das Menü erst, wenn feststeht, welche Variation es war.
  - Die **Einleitung** (`intro`) erscheint zum Start als „Deine Aufgabe“ in der Sprechblase über dem Brett, nicht in der Spalte.
- **Rechte Spalte als eine geordnete Karte** (19.12.2026, vorher lose Elemente ohne Ordnung), so hoch wie Sprechblase und Brett, von oben nach unten:
  1. **Fortschritt:** „Fortschritt“ links, „3 / 10“ rechts, darunter ein dünner grüner Balken.
  2. **Zugliste** als Tabelle (Nummer, Weiß, Schwarz), scrollt innen. Jeder Zug ist anklickbar und springt zu dieser Stellung. Der gezeigte Zug ist hervorgehoben. In der Analyse steht hier das Analyse-Panel.
  3. **Navigationsleiste** mit Symbolen: Anfang, zurück, vor, Ende, dann abgesetzt Brett drehen und Ton an/aus.
  4. **Aktionen:** im Training „Neu starten“ und „Gegnerzüge selbst ziehen“, nach der Linie „Zur Analyse“ (Hauptbutton), „Nochmal“, „Nächste“; in der Analyse „Nächste Variation“, „Endstellung“, „Nochmal“. Ganz unten der Hinweis zum Rechtsklick.
  - Das Brett ist so groß, wie die Fensterhöhe erlaubt, ohne dass die Seite scrollt.
- **Züge durchgehen** (19.12.2026), auch schon im Training: Pfeiltasten ← → (↑ Anfang, ↓ aktuelle Stellung, auch Pos1/Ende), die Buttons der Navigationsleiste oder ein Klick auf einen Zug. Im Training ist das ein **Rückblick**: Das Brett zeigt die frühere Stellung, die Sprechblase „Rückblick: 2... exd4“, ziehen, Tipp und Zug zeigen gehen erst wieder in der aktuellen Stellung. Zieht der Gegner, springt das Brett zurück zur aktuellen Stellung.
- **Zug-Sounds** (19.12.2026) ähnlich wie bei chess.com: Holz-Klick beim Ziehen, härter beim Schlagen, doppelt bei der Rochade, mit hellem Ton bei Schach und Umwandlung, ein tiefer Ton bei einem falschen Zug, ein kurzer Akkord, wenn die Linie geschafft ist. Liegen Sounddateien in `frontend/public/sounds/` (`move-self`, `move-opponent`, `capture`, `castle`, `move-check`, `promote`, `illegal`, `game-end` als mp3), spielt die App diese ab, eigene und gegnerische Züge klingen dann unterschiedlich. Die Dateien von chess.com legt jeder **nur lokal** dort ab, sie sind in `.gitignore` und kommen nicht ins Repo, weil die Rechte bei chess.com liegen. Fehlen die Dateien, erzeugt der Browser einen ähnlichen Holz-Klick selbst (Web Audio, [sound.ts](../frontend/src/lib/sound.ts)). Ton an/aus in der Navigationsleiste, gespeichert im Browser.
  - Mittlere Breite (bis 1100 px): Brett links, beide Spalten rechts untereinander.
  - Schmal (bis 760 px, Handy): alles untereinander, Brett in voller Breite.
- **Sprechblase über dem Brett (Coach):** ein Symbol (✓ richtig, ✗ falsch, i Info, ★ geschafft, beim Abschluss animiert, siehe 10.5), der Zug fett und **nur der erste Satz** des Kommentars. Der Zug-Präfix aus dem PGN („6...Sbd7: “) wird weggelassen. Der Rest des Kommentars lässt sich mit „mehr“ aufklappen. Am Ende stehen dort Sterne, Fehler und Tipps.
- **Symbol auf dem Zielfeld** wie bei chess.com/Chessigma: grünes ✓ nach einem richtigen Zug, rotes ✗ nach einem falschen, gelbes ! bei einer Alternative, die „auch spielbar“ ist.
- **Tipp** und **Zug zeigen** stehen direkt unter dem Brett (nur im Training). Brett drehen und die Navigation sind in der rechten Karte. Daneben steht vor dem ersten eigenen Zug **„Erst ansehen“** als Button im selben Stil, nicht als Textlink (Wunsch des Nutzers, 19.12.2026, Task F2).
- **Rechte Karte mit zwei Tabs:** „Züge“ und „KI-Chat“ (5.3). Die Navigationsleiste bleibt in beiden Tabs sichtbar.
- In der **Analyse** zeigt die Sprechblase die Bewertung des eigenen Zugs („Fehler. Besser war …“).

### 10.7 Pfeile im Stil von chess.com, modern gezeichnet ✅
- Pfeile zeichnet ein **eigenes SVG über dem Brett**, markierte Felder färbt chessground als eigene Klassen ein (`mark-orange` usw.), damit sie **unter den Figuren** liegen ([frontend/src/components/Board.svelte](../frontend/src/components/Board.svelte), Formen in [frontend/src/lib/shapes.ts](../frontend/src/lib/shapes.ts)), nicht mehr chessground.
- Form wie bei chess.com (breiter Schaft, dreieckige Spitze, **Springerzüge als „L“**), aber moderner (19.12.2026): **abgerundeter Anfang und abgerundete Spitze**, ein **weicher Schatten** lässt die Pfeile über dem Brett schweben, neue Pfeile **blenden kurz ein**. Leicht transparent, überlappende Teile werden nicht dunkler.
- **Brett** in eigenem Grün (`--sq-light`, `--sq-dark`, siehe 10.2) statt des braunen chessground-Bretts. **Letzter Zug und ausgewählte Figur** gelblich hinterlegt wie bei chess.com.
- **Markierte Felder** als abgerundeter farbiger Rahmen mit leichter Füllung, unter den Figuren.
- **Zug-Symbole** (✓, ✗, !) als saubere Icons statt Schriftzeichen, mit Schatten und kurzem „Aufploppen“. Die Sprechblase nutzt dieselben Icons und Farben.
- **Mögliche Züge** als dezente dunkle Punkte, Schlagfelder als Ring (die grünen Punkte von chessground waren auf dem grünen Brett kaum sichtbar).
- Farben (Farbtöne wie bei chess.com, etwas kräftiger): orange `#ffa600`, grün `#7fcf3a`, rot `#f2545b`, blau `#3fa9f5`.
  - grün = eigener Plan, rot = Idee des Gegners / falscher Zug, orange = wichtig / Tipp / markiertes Feld, blau = Stockfish (bester Zug kräftig, Züge 2–4 blasser).
- **Selbst zeichnen** wie bei chess.com: Rechtsklick ziehen = Pfeil (ohne Taste orange, Shift grün, Strg rot, Alt blau), Rechtsklick auf ein Feld färbt es ein, nochmal entfernt es. Linksklick oder ein neuer Zug löscht das Selbstgezeichnete.
- Bei reduzierter Bewegung (Systemeinstellung) entfallen die Animationen.

### 10.7a Koordinaten (Brettbeschriftung) ✅
- Wie bei chess.com: **Zahlen oben links** in der linken Spalte, **Buchstaben unten rechts** in der unteren Reihe, **klein geschrieben**, fett, in der **Gegenfarbe des Feldes**, damit sie auf hellen und dunklen Feldern lesbar sind. Die Größe wächst mit dem Brett (ca. 2,3 % der Brettbreite).
- Vorher: feste 9 px, Großbuchstaben, und auf dem grünen Brett waren manche Zahlen unsichtbar, weil chessground die Farben für die rechte Brettseite setzt.

### 10.8 Hell/Dunkel-Wechsel ✅
- **Dark mode wipe wie Wasser:** Beim Klick auf den Schalter breitet sich das neue Farbschema vom Klickpunkt aus als Tropfen mit **unregelmäßig welligem, schwappendem Rand** aus, nicht als symmetrischer Kreis. Vier überlagerte Wellen mit zufälliger Phase und Laufrichtung; am Anfang stark gewellt, zum Ende ruhig, mit leichtem Nachschwappen. Dauer 1,25 s. Die Wellen sind bei jedem Klick etwas anders.
- Technik: View Transitions API mit animiertem `clip-path: polygon(…)` ([frontend/src/lib/theme.svelte.ts](../frontend/src/lib/theme.svelte.ts)). Browser ohne View Transitions wechseln sofort.
- Eine noch welligere, „verschachtelte“ Variante mit feiner Kräuselung wurde am 19.12.2026 ausprobiert und vom Nutzer zurückgenommen.

### 10.9 Bewegung ✅
- **Federkurve** `--spring` (`cubic-bezier(0.34, 1.56, 0.64, 1)`) für alles, was federn soll: Eindrücken, Pfeil, Schalterknopf, Filter-Pille, Anheben beim Hover.
- **Dauer:** Hover und Klick 0,18–0,25 s, Schalter 0,38 s, Filter-Pille 0,4 s, Einblenden 0,5 s, Häkchen 0,6 + 0,35 s.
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

### 10.12 Offen ⬜
- Das Design wird weiter gemeinsam verfeinert, insbesondere die Analyseseite (Zugliste, Engine-Züge), die noch weitgehend dem Stand der POC entspricht.
- Die **Zugkommentare** in den Pirc-PGNs sind noch die langen Texte aus der POC und haben kaum Pfeile. Die Sprechblase zeigt nur den ersten Satz, aber kürzere Kommentare mit Pfeilen wären besser.
- Bei Pirc fehlen „Warum“ (`why`, außer bei den Fallen) und „So geht es weiter“.
- Optional: nach jedem eigenen Zug automatisch einen Pfeil zeigen, wenn der Kommentar keinen hat.

### 10.13 Design-Überarbeitung: weg vom Vorlagen-Look ⬜ (Tasks B1, B3, B4, E1–E6)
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

---

## 11. Zusammenarbeit und Branches

- **Ein Branch pro Feature** (Entscheidung des Nutzers, 19.12.2026): Jedes neue Feature bekommt einen eigenen Branch vom aktuellen `main`, `feature/<task>-<kurzname>`, wird dort committet und gepusht. So arbeiten mehrere Features und Personen parallel, ohne sich ständig gegenseitig Konflikte zu erzeugen. Die persönlichen Branches `toms-branch` und `segads-branch` sind für neue Features abgelöst. Niemand committet direkt auf `main`.
- **Gemeinsame Doku** (CLAUDE.md, ANFORDERUNGEN, TASKS) wird auf einem eigenen Doku-Branch gesammelt, nicht auf jedem Feature-Branch. Status „🟡 auf `feature/…`“, bis das Feature in `main` ist.
- **Nach `main`** kommen die Features erst, wenn der Nutzer es sagt, gemeinsam mit Claude: `main` holen, die Feature-Branches nacheinander in einen lokalen Vorschau-Branch mergen, Konflikte lösen (alle Features bleiben erhalten; bei echten Widersprüchen im Design entscheidet der Nutzer und die Entscheidung kommt hierher), testen, bauen, Vorschau zeigen, dann nach `main`. Gemergte Feature-Branches werden gelöscht.
- Erster Merge am 19.12.2026: `segads-branch` (neue Trainingsseite, Pfeile, Schriften) kam per Pull Request #1 nach `main`, danach wurde `toms-branch` (Hell/Dunkel, Suche, Pillen-Buttons, Übergänge) damit zusammengeführt. Abgestimmt: Pillen bleiben für Buttons, Schalter, Suche und Filter (10.1); das Abschluss-Symbol in der Sprechblase wird animiert statt der alten Ergebnisbox mit Häkchen (10.5).

---

## 12. Nächste Schritte (Vorschlag)

Die Arbeitspakete mit Reihenfolge, Abhängigkeiten und Abnahmekriterien stehen in **[TASKS.md](TASKS.md)** (Stand 19.12.2026). Die Liste hier bleibt als Überblick:

1. Eine echte PGN-Datei aus chess.com testen und den Import anpassen.
2. Design und Oberfläche gemeinsam verfeinern (siehe Abschnitt 10).
3. Engine-Ideen und Drohungsanalyse aus der POC übernehmen.
4. Den menschlichen Gegner mit Elo umsetzen: Häufigkeiten aus der Lichess-Datenbank, Maia-2, Elo-Regler.
5. Die Inhalte vervollständigen: Zusammenfassungen und Tipps bei Pirc, Danish Gambit fachlich prüfen und ausbauen.
