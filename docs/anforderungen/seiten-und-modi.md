# Anforderungen: Seiten, Training, Analyse, gemischter Modus

Teil der [Anforderungen](../ANFORDERUNGEN.md). Abschnittsnummern wie im Gesamtdokument, damit Verweise wie „10.5“ gültig bleiben.

## 3. Navigation und Seiten

### 3.1 Startseite: Repertoire-Baum ✅ (Task X1)
Wunsch des Nutzers (22.12.2026, nach Design-Lab 3): Man klickt sich Zug für Zug durch das eigene Repertoire, bis man bei einem Opening ist.
- **Links das Brett, rechts die nächsten Züge** als Karten mit kleinem Brett, dahinter die Namen der Openings auf diesem Ast. Äste verbinden sie, alle gleich dick; farbig ist nur der Ast zur hervorgehobenen Karte.
- **Karten** (Wunsch des Nutzers, 24.12.2026; Task X5, 🟡 auf `2026-12-24/improvements`): Vorn stehen nur die Züge („1.f4“), darunter, wie viele Openings auf diesem Ast liegen. Erst wenn nur noch eins übrig ist, steht dessen Name vorn und die Züge darunter. Das gilt auf jeder Ebene, auch unter „Weitere Openings“ (3.2), und zählt nur die Openings des gewählten Filters. Der Lernstand steht als Zahl („34/643“), sobald etwas gelöst ist, ohne Balken. Das kleine Brett zeigt Weiß unten, außer dahinter liegen nur Openings mit Schwarz.
- **Gold im Baum** (Wunsch des Nutzers, 24.12.2026; Task X6, 🟡 auf `2026-12-24/liste-und-gold`): Eine Karte wird golden, wenn alle Openings dahinter ganz gemeistert sind (jede Variation, 4.7). Bei mehreren Openings zählt jedes davon, mit dem Filter Weiß/Schwarz nur die dieser Farbe. Am Opening sind die gemeisterten Variationen in der Liste links golden. Gleiches Gold wie in der Listenansicht, der Inhalt bleibt gleich.
- **Klick auf dem Brett:** Ein Klick auf das Zielfeld (z. B. e4) spielt den Zug und springt sofort in den Ast. Figur wählen oder ziehen geht auch. Steht ein Zug nicht im Repertoire, sagt das eine kurze Zeile unter dem Brett.
- **Zug zurücknehmen** (Wunsch des Nutzers, 22.12.2026): Ein Klick auf ein markiertes Feld des letzten Zugs geht einen Schritt zurück, wie der Zurück-Knopf; auch nach Zügen auf der Opening-Seite. Zeigt ein Pfeil auf das Feld (meist ein Schlagzug), geht es dort weiter; das andere Feld des Zugs nimmt dann zurück (beide sind nie zugleich belegt). Beim Überfahren ist nur der Pfeil kräftig, dem der Klick folgt, zum Zurücknehmen zeigt er rückwärts. Ein Doppelklick zählt einmal.
- **Übergang** (Task X4): Das Brett bleibt stehen, nur die Figuren ziehen. Karten, Äste, Namen und Texte wechseln sofort, ohne Animation. Beim Zurückgehen bleibt die Karte, aus der man kommt, hervorgehoben.
- **Halte nur, wo es etwas zu wählen gibt:** Züge ohne Alternative laufen durch. Die Zugfolge oben führt zu jedem Halt zurück.
- **Der Baum endet am Opening** (3.2), nicht bei den einzelnen Variationen.
- **Suche** (⌘K / Strg+K oder `/`) über Openings und jede einzelne Variation, ohne Rücksicht auf Groß-/Kleinschreibung und Umlaute. Treffer erscheinen darunter; ein Opening öffnet den Baum an seiner Stelle, eine Variation startet direkt.
- Filter **Alle / Weiß / Schwarz** und Umschalter **Baum / Liste**. Der Filter gilt für beide Ansichten, bis die App neu geladen wird.
- Unter dem Brett am Anfang „Zuletzt geübt“ (bis zu drei Openings), in einem Ast „Diesen Zweig gemischt üben“.
- **Tastatur:** ↑/↓ und Ziffern wählen eine Karte, → oder Enter geht hinein, ←, Rücktaste und Esc gehen zurück.
- Adressen: `#/`, `#/z/e4,e5`, `#/o/<id>`. Wo ein Opening im Baum steht: gemeinsame Züge aller Variationen oder `position` (8.1).
- **Liste** (`#/liste`): die bisherige Startseite mit einer Kachel pro Opening (J4: 5rem hoch, 4 Spalten ab 1280px, nur das Raster scrollt). Kachel: **Farbstein**, **Name** (bei „Familie: Variante“ nur der Teil nach dem Doppelpunkt), **gelöst/gesamt**, dünner **Fortschrittsbalken**, auch bei 0 % als Spur. Keine Beschreibung, keine Zugfolge. „x fällig“ entfällt (4.8). Unter-Openings haben eine eigene Kachel; die Suche findet sie auch über das Eltern-Opening. Ein Klick öffnet die Opening-Seite der Liste (3.2b), nicht den Baum.

### 3.2 Opening-Seite ✅ (Task X1)
Letzter Halt im Baum (`#/o/<id>`), ersetzt die frühere Seite `OpeningPage.svelte`.
- **Links die Variationen** nach Gruppen. **Der Name ist das Deutlichste** in der Zeile, die Züge stehen klein darunter. Besteht ein Titel nur aus Zügen, steht der englische Buchname vorn („Voronezh Variation“ statt „5.exd6 cxd6“). Rechts: Sterne, „Als Nächstes“ für den Vorschlag, „Falle“, „mit Weiß“, dann das Zeichen für den Lernstand, an dem der Ast vom Brett andockt.
- **Überfahren** zeigt die Stellung der Variation auf dem Brett und ihren Merksatz darunter. **Klick** startet; nie geübte Linien beginnen im Ansehen (4.10).
- **Züge auf dem Brett** grenzen die Liste ein (Caro-Kann: d4 → 11, e5 → 3 Variationen). Bleibt eine übrig, startet der Hauptbutton genau diese.
- Ab 13 Variationen steht über der Liste ein eigenes Suchfeld (Titel, Einleitung, Gruppe, Züge in deutscher und englischer Notation).
- **Rechts die Aktionen:** Hauptbutton nach Lernstand („Neu lernen“ oder „Gemischt üben“), dazu Schwachstellen, Perfektionieren, Puzzles, Gegen Maia, Konzepte und Pläne. Darunter „Weitere Openings“, die hinter dieser Stellung liegen.
- **Unter-Openings** stehen im Baum an ihrer eigenen Stelle; oben „Teil von <Eltern-Opening>“.
- Zurück aus dem Training ist die eben geübte Variation in der Liste zu sehen. Das Brett zoomt nicht zwischen Baum und Training, die Seiten blenden über wie überall (10.15).

### 3.2b Opening-Seite in der Listenansicht 🟡 (Task X7, auf `2026-12-24/liste-und-gold`)
Wunsch des Nutzers (24.12.2026): Im Listenmodus bleibt alles wie vor dem Baum. `#/liste/<id>` zeigt deshalb die frühere Opening-Seite, der Baum behält seine eigene (3.2).
- Oben Name, Beschreibung und die Aktionen als Buttons: Gemischt üben, Neu lernen, Perfektionieren, Puzzles, Schwachstellen üben, Gegen Maia.
- Darunter **„Übersicht: Konzepte und Pläne“ als eigener Eintrag**, dann die Suche über Titel, Einleitung, Gruppe und Züge (deutsch und englisch).
- Die Variationen nach Gruppen als **lange Kacheln**: Lernstand, Titel, Sterne, Länge in Zügen, „zuletzt …“; gemeisterte in Gold. „Ansehen“ und „Spielen“ erscheinen beim Überfahren. Unter-Openings stehen in ihrer Gruppe mit grünem Rahmen, oben auf ihrer Seite „Teil von <Eltern-Opening>“.
- „fällig“ und „auffrischen“ kommen nicht zurück (4.8).
- **Die App merkt sich die zuletzt benutzte Ansicht** (bis der Tab geschlossen wird): Aus Training, Übersicht, Insights und Rating geht es zur Opening-Seite dieser Ansicht zurück, und der Tab „Openings“ führt in der Listenansicht zur Liste.

### 3.2a Übersichtsseite je Opening ✅
Wunsch des Nutzers (19.12.2026): Für jedes Opening, auch für Unter-Openings, gibt es eine Übersichtsseite (`#/o/<id>/uebersicht`). Sie wird auf der Opening-Seite über einen Eintrag im Stil einer Variation geöffnet („Übersicht: Konzepte und Pläne“, grüner Rahmen, über der Suche).
- **Primär Text**, ergänzt durch Diagramme: Merksatz, Die Idee, Bauernhebel, Wichtige Felder, Stärken, Schwächen, Langfristige Chancen, Risiken. Zwei bis drei Bretter mit Pfeilen und markierten Feldern stehen rechts neben ihrem Abschnitt, mit Bildunterschrift.
- Oben eine Zeile mit Sprungmarken zu den Abschnitten. Die Bretter sind nicht spielbar, Rechtsklick-Zeichnen funktioniert.
- **Was gespielt wird** (nach „Die Idee“): meistgespielte Züge ab der gemeinsamen Anfangsstellung aller Variationen, jeweils mit Anteil, Partienzahl und einem Balken Siege Weiß / Remis / Siege Schwarz in Prozent; dazu die acht meistgespielten Linien (6 Halbzüge) mit denselben Balken und ein Brett mit den drei häufigsten Zügen als blaue Pfeile. Züge und Linien, die in den eigenen Variationen vorkommen, tragen den Hinweis „Repertoire“.
- Datenquelle ist die Lichess-Eröffnungsdatenbank (JSON-API), im Voraus mit `uv run trainer stats` geladen und als `stats.json` gespeichert, damit die App offline bleibt. Ohne Token sind es **Meisterpartien** (die Datenbank der Online-Partien verlangt seit 2026 ein Lichess-API-Token); mit `LICHESS_TOKEN` die Online-Partien mit Elo 1600–2200. Zugumstellungen werden zusammengefasst. Wo die gemeinsame Anfangsstellung zu früh liegt, setzt `stats_from` in der `opening.toml` die Ausgangsstellung (Vienna ab 3.f4, Alien ab 5.Sg5, Pirc ab 3...g6, Königsindisch ab 4...d6). Bei Gambits, die Meister selten spielen (Danish, Englund, Alien), gibt es nur wenige Partien; die Seite weist darauf hin.
- Format: `content/<id>/overview.md`, siehe [content/README.md](../../content/README.md). `validate` prüft die Diagramme (legale Züge, Pfeile passend zur Stellung).

### 3.3 Allgemein ✅
- **Design-Menü** oben rechts auf jeder Seite: Hell, Dunkel, Modern, Neon (10.16; vorher Hell/Dunkel-Schalter). Ohne eigene Wahl gilt die Systemeinstellung; die Wahl wird im Browser gespeichert.
- **Kein Notationshinweis** am Seitenende, auf keiner Seite (entfernt am 19.12.2026).
- Navigation über Hash-URLs, z. B. `#/`, `#/z/e4,e5`, `#/liste`, `#/o/pirc`, `#/o/pirc/v/g1`, `#/mixed`, `#/mixed/pirc`.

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

### 4.7 Perfektionieren ✅ (Task C2)
Wunsch des Nutzers: Ein Opening „perfektionieren“, also jede Variante einmal fehlerfrei aus dem Kopf spielen.
- Es kommt **zufällig eine Variante** aus der Auswahl (ein Opening oder mehrere), die in dieser Sitzung noch nicht perfekt war, nie zweimal dieselbe hintereinander. Der Titel ist bis zum Ende verborgen.
- **Ohne Hilfen:** kein Tipp, kein „Zug zeigen“, keine Erklärungen, keine Pfeile, keine Bewertungsleiste. Die Sprechblase zeigt nur ✓ oder ✗.
- **Der erste falsche Zug beendet den Versuch.** Das Brett zeigt den richtigen Zug als Pfeil mit kurzer Erklärung. Danach „Nächste Variante“ oder „Diese nochmal“.
- **Fehlerfrei bis zum Ende = perfekt.** Das Datum wird gespeichert. Fortschritt als „Perfekt 7 / 11“ mit einem Punkt je Variante.
- Variationen und Opening-Kacheln zeigen den Perfekt-Status (Symbol, keine Pille).

### 4.8 Zuletzt geübt ✅ (Wiederholung entfallen)
- **Zuletzt geübt:** Die Trainingsseite zeigt, wann eine Variation zuletzt geübt wurde („heute“, „gestern“, „vor 3 Tagen“, „noch nie geübt“). Die Startseite verlinkt die zuletzt geübten Openings. Gezählt wird jeder abgeschlossene Durchgang in jedem Modus.
- **Fällige Wiederholung entfällt grundsätzlich** (Wunsch des Nutzers, 22.12.2026): keine Termine, keine Stufen, kein „fällig“ und kein „auffrischen“, nirgends in der App. Der Reiter „Wiederholen“ war schon mit W2 weg. Alte Termine in gespeicherten Daten werden ignoriert und fallen beim nächsten Speichern weg; Sterne, Spielzahl, Meisterung und Schwachstellen bleiben.

### 4.9 Lernprinzipien (warum diese Modi)
Die Modi folgen bewährten Lerntechniken. Neue Funktionen sollen mindestens eine davon stärken:
- **Abrufen statt Lesen:** Man spielt die Züge selbst aus dem Gedächtnis; Texte sind kurz (10.10).
- **Verteilt wiederholen:** ohne feste Termine (4.8). Alte Linien kommen beim gemischten Üben, in Puzzles und über die Schwachstellen wieder.
- **Mischen:** Im gemischten Modus weiß man nicht, welche Linie kommt (6).
- **Fehler gezielt üben:** Züge, die oft falsch waren, kommen gezielt wieder (4.10).
- **Erst ein Beispiel, dann selbst:** Neue Linien kann man sich zuerst ansehen (4.10).
- **Prüfung ohne Hilfe:** Perfektionieren und das Spiel gegen Maia zeigen, ob es wirklich sitzt (4.7, 7).

### 4.10 Schwachstellen, Ansehen, Plan-Quiz ✅
- **Schwachstellen üben:** Jeder falsche Zug wird mit seiner Stelle gezählt, ein späterer richtiger Zug zählt ihn wieder herunter. Am Ende einer Linie steht „Noch unsicher: …“; auf der Opening-Seite startet „Schwachstellen üben“ die Variationen direkt vor den unsicheren Zügen.
- **Erst ansehen:** Noch nie gespielte Variationen kann man zuerst Zug für Zug mit Erklärung und Pfeilen ansehen, ohne Wertung. Danach „Jetzt selbst spielen“.
- **Ansehen als Standard für neue Linien** ✅ (Wunsch des Nutzers, 19.12.2026, Task H4):
  - Ein Klick auf eine **noch nie geübte** Variation öffnet zuerst das **Ansehen** (`#/o/<id>/v/<vid>/ansehen`), nicht das Training. Man klickt sich mit → bzw. dem Vor-Button durch die Linie.
  - Am Ende des Ansehens steht als Hauptbutton **„Jetzt üben →“**. Er startet das normale Training dieser Linie, in dem Fehler wie gewohnt angezeigt und gezählt werden (4.2).
  - Wer die Linie schon kennt, kann jederzeit mit einem zweiten, ruhigen Button „Direkt üben“ ins Training springen.
  - Ist die Variation schon einmal geübt (ein abgeschlossener Durchgang), startet der Klick wie bisher direkt das Training. Der Button „Ansehen“ in der Zeile bleibt für alle Variationen.
  - Gilt auch für den Button „Nächste“ nach einer Linie: Ist die nächste Variation neu, beginnt sie im Ansehen.
- **Plan-Quiz (optional):** Am Ende zeichnet man den Plan selbst als Pfeil, bevor die App ihn zeigt. Braucht ein eigenes Inhaltsfeld mit Frage und Lösung.

### 4.11 Name der Eröffnung über der Zugliste ✅ (Wunsch des Nutzers, 19.12.2026, Task H2)
Vorbild ist chess.com („Spiel vs. Bots“): Über der Zugliste steht, welche Eröffnung und Variation gerade auf dem Brett ist, und der Name wechselt mit jedem Zug.
- **Ort:** ganz oben in der rechten Karte, im Tab „Züge“ direkt über der Zugliste, eine Zeile, bei Überlänge mit „…“ und vollem Namen im Tooltip (10.6).
- **Inhalt:** der Name der tiefsten benannten Stellung, die bisher erreicht wurde, aus dem Buch (D3: benannte Linien von Lichess, Englisch wie bei chess.com), z. B. „Pirc Defense“ nach 1.e4 d6 2.d4, „Pirc Defense: Main Line, Byrne Variation“ nach 4.Lg5. Zugumstellungen werden erkannt. Verlässt die Partie das Buch, bleibt der letzte Name stehen.
- **Beim Durchgehen** der Züge (Rückblick, Analyse) zeigt die Zeile den Namen der gerade gezeigten Stellung.
- **Wo:** Training, Ansehen, Analyse und gegen Maia (dort schon in D4 vorgesehen). In Modi mit verborgenem Titel (gemischt, Wiederholen, Perfektionieren) erscheint der Name erst am Ende der Linie, damit er nichts verrät.
- Vor dem ersten Zug und ohne Treffer bleibt die Zeile ruhig leer (keine Platzhalter wie „Unbekannt“).

### 4.12 Opening-Puzzles ✅ (Wunsch des Nutzers, 21.12.2026, Task U1)
Man steht mitten in einem Opening und findet die nächsten Buchzüge. Bereich „Puzzles“ in der App-Leiste.
- **Auswahl:** welche Openings dabei sind (wie „Gemischt üben“, eigene gemerkte Auswahl). Danach unbegrenzt Puzzles. Die Opening-Seite startet direkt mit ihrem Opening.
- **Stellung:** frühestens nach Halbzug 4, die Repertoire-Seite ist am Zug; der letzte Gegnerzug wird sichtbar vorgespielt. Gezeigt werden Opening, Variation (wenn eindeutig) und der Buchname (4.11).
- **Länge:** 2–3 eigene Züge in Folge (weniger, wenn die Linie endet), der Gegner antwortet aus dem Buch. Gefragt werden nur eigene Züge.
- **Fehler:** mehrere Versuche; nach zwei Fehlern ein Tipp, nach drei der Zug als Pfeil. „Auch spielbar“ zählt nicht als Fehler. Gewertet wird nur, ob alles beim ersten Mal richtig war (Tipp, Lösung und Überspringen zählen als nicht sauber).
- **Fortschritt:** Serie, beste Serie, heutige Trefferquote. Falsch gelöste Stellungen kommen nach 3–6 Puzzles und in späteren Sitzungen wieder. Kein eigenes Rating.

---

## 4a. Serien (Streak-Flammen) ✅ (Task F3, Branch `feature/f3-streak-flammen`)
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

### 5.2 Offen 🟡
- **Automatisch erzeugte Ideen unter den Engine-Zügen** („greift den Läufer an“, „Bauernhebel gegen e5“). Die POC hatte das, es wurde noch nicht übernommen. ⬜
- **Drohungsanalyse:** „Was der Gegner vorhat“, über einen Nullzug ✅ (Task I13, „Was droht?“ in der Analyse).

### 5.3 KI-Chat zur Stellung ✅ (Task F1, Branch `feature/f1-ki-chat`)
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
- ✅ **Gewichtung** (Task I11): Die gegnerischen Züge werden nach realer Häufigkeit gewichtet (Mindestanteil 10 % je Zweig, O9); Elo-Gewichtung siehe Abschnitt 7.
- ✅ **Auswahl der Openings** (Wunsch des Nutzers, Task C1; Seite `#/mixed`, Auswahl in der URL als `#/mixed/s/<ids>`, Training `#/mixed/go/<ids>`): „Alle Openings gemischt üben“ öffnet zuerst eine Auswahl. Openings in zwei Spalten nach Weiß und Schwarz, alle Zeilen gleich breit und groß (ca. 3,75rem hoch, Rundung `--r-l` statt 1.25rem, G2 abgelöst durch J2); Unter-Openings (Center Game, Alien Gambit, Alapin) als eigene normale Zeile direkt hinter ihrem Eltern-Opening, ohne Einrückung und Verbindungsstrich (G1), mit Schnellwahl Alle / Keine / Nur Weiß / Nur Schwarz und der Zahl der gewählten Variationen. Die Auswahl wird gemerkt und steht in der URL. Der Button auf der Opening-Seite startet weiterhin direkt mit diesem Opening.
