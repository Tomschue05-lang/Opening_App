# Anforderungen: Seiten, Training, Analyse, gemischter Modus

Teil der [Anforderungen](../ANFORDERUNGEN.md). Abschnittsnummern wie im Gesamtdokument, damit Verweise wie „10.5“ gültig bleiben.

## 3. Navigation und Seiten

### 3.1 Startseite: Liste der Openings ✅ (Tasks Z8, Z12, 30.12.2026)
Die Liste ist die Startseite (`#/`). Der Repertoire-Baum (X1) ist entfallen, `#/liste` und `#/z/…` führen zur Liste.
- **Eine Kachel pro Opening** (5rem hoch, 4 Spalten ab 1101px, nur das Raster scrollt): Farbstein, Name (bei „Familie: Variante“ nur der Teil nach dem Doppelpunkt), **„2/4 Kapitel“** und ein dünner Balken dazu, auch bei 0 als Spur. Partie und Vertiefen zählen nicht mit. Keine Beschreibung, keine Zugfolge.
- **Gold** heißt wie bisher: alle Variationen perfekt gespielt (4.7). Das hängt nicht an den Kapiteln, eine goldene Kachel kann also „0/4 Kapitel“ zeigen.
- **Suche** (⌘K / Strg+K oder `/`) über Openings und jede einzelne Variation (Titel und Buchname), ohne Rücksicht auf Groß-/Kleinschreibung und Umlaute. Trifft nur eine Variation, steht ihr Name auf der Kachel; der Klick führt zum Opening.
- Filter **Alle / Weiß / Schwarz**. Filter und Scrollstand bleiben, bis die App neu geladen wird.
- Unter-Openings haben eine eigene Kachel; die Suche findet sie auch über das Eltern-Opening.

### 3.2 Opening-Seite ✅ (Task Z7, 30.12.2026)
`#/o/<id>`: ein Brett, ein Satz, ein großer Knopf.
- **Das Brett gleitet genau einmal von rechts herein** (ohne Zoom), dann spielen sich die ersten Züge vor. Danach bewegen sich nur noch die Figuren. Bei reduzierter Bewegung steht alles sofort da.
- Daneben Name, ein Satz und **„Lernen“** (4.13). Klein darunter: Gemischt, Puzzles, Gegen Maia, Konzepte, dazu „Schwachstellen“, wenn es welche gibt. Unter-Openings zeigen „Teil von <Eltern-Opening>“.
- Vorgespielt werden die gemeinsamen Züge aller Variationen oder `position` (8.1a).
- **Beim Wechsel zu „Lernen“ und zurück bleibt das Brett stehen:** Beide Seiten nutzen dasselbe Raster (`lesson-layout.css`), es gibt keine Überblendung.
- Eine Liste der Variationen gibt es hier nicht mehr, sie steht auf der Lernseite. `#/o/<id>/v/<vid>` funktioniert weiter (Insights und Schwachstellen nutzen es).

### 3.2a Übersichtsseite je Opening ✅
Wunsch des Nutzers (19.12.2026): Für jedes Opening, auch für Unter-Openings, gibt es eine Übersichtsseite (`#/o/<id>/uebersicht`). Sie wird auf der Opening-Seite über „Konzepte“ geöffnet.
- **Primär Text**, ergänzt durch Diagramme: Merksatz, Die Idee, Bauernhebel, Wichtige Felder, Stärken, Schwächen, Langfristige Chancen, Risiken. Zwei bis drei Bretter mit Pfeilen und markierten Feldern stehen rechts neben ihrem Abschnitt, mit Bildunterschrift.
- Oben eine Zeile mit Sprungmarken zu den Abschnitten. Die Bretter sind nicht spielbar, Rechtsklick-Zeichnen funktioniert.
- **Was gespielt wird** (nach „Die Idee“): meistgespielte Züge ab der gemeinsamen Anfangsstellung aller Variationen, jeweils mit Anteil, Partienzahl und einem Balken Siege Weiß / Remis / Siege Schwarz in Prozent; dazu die acht meistgespielten Linien (6 Halbzüge) mit denselben Balken und ein Brett mit den drei häufigsten Zügen als blaue Pfeile. Züge und Linien, die in den eigenen Variationen vorkommen, tragen den Hinweis „Repertoire“.
- Datenquelle ist die Lichess-Eröffnungsdatenbank (JSON-API), im Voraus mit `uv run trainer stats` geladen und als `stats.json` gespeichert, damit die App offline bleibt. Ohne Token sind es **Meisterpartien** (die Datenbank der Online-Partien verlangt seit 2026 ein Lichess-API-Token); mit `LICHESS_TOKEN` die Online-Partien mit Elo 1600–2200. Zugumstellungen werden zusammengefasst. Wo die gemeinsame Anfangsstellung zu früh liegt, setzt `stats_from` in der `opening.toml` die Ausgangsstellung (Vienna ab 3.f4, Alien ab 5.Sg5, Pirc ab 3...g6, Königsindisch ab 4...d6). Bei Gambits, die Meister selten spielen (Danish, Englund, Alien), gibt es nur wenige Partien; die Seite weist darauf hin.
- Format: `content/<id>/overview.md`, siehe [content/README.md](../../content/README.md). `validate` prüft die Diagramme (legale Züge, Pfeile passend zur Stellung).

### 3.3 Allgemein ✅
- **Design-Menü** oben rechts auf jeder Seite: Hell, Dunkel, Modern, Neon (10.16; vorher Hell/Dunkel-Schalter). Ohne eigene Wahl gilt **Dunkel** (Task Z9), nicht die Systemeinstellung; die Wahl wird im Browser gespeichert.
- **Kein Notationshinweis** am Seitenende, auf keiner Seite (entfernt am 19.12.2026).
- Navigation über Hash-URLs, z. B. `#/`, `#/o/pirc`, `#/lernen/pirc`, `#/o/pirc/v/g1`, `#/mixed`, `#/mixed/pirc`.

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
- **Zuletzt geübt:** Die Trainingsseite zeigt, wann eine Variation zuletzt geübt wurde („heute“, „gestern“, „vor 3 Tagen“, „noch nie geübt“). Gezählt wird jeder abgeschlossene Durchgang in jedem Modus.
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
- **Schwachstellen üben:** Jeder falsche Zug wird mit seiner Stelle gezählt, ein späterer richtiger Zug zählt ihn wieder herunter. Am Ende einer Linie steht „Noch unsicher: …“; auf der Opening-Seite startet „Schwachstellen“ die Variationen direkt vor den unsicheren Zügen.
- **Erst ansehen:** Noch nie gespielte Variationen kann man zuerst Zug für Zug mit Erklärung und Pfeilen ansehen, ohne Wertung. Danach „Jetzt selbst spielen“.
- **Neue Openings lernt man mit Kapiteln** (4.13). Der frühere Modus „Neu lernen“ mit Tageslimit (I7) ist entfallen, alte Stände bleiben lesbar.
- **Ansehen als Standard für neue Linien** ✅ (Wunsch des Nutzers, 19.12.2026, Task H4), gilt beim Einstieg über eine einzelne Variation:
  - Ein Klick auf eine **noch nie geübte** Variation öffnet zuerst das **Ansehen** (`#/o/<id>/v/<vid>/ansehen`), nicht das Training. Man klickt sich mit → bzw. dem Vor-Button durch die Linie.
  - Am Ende des Ansehens steht als Hauptbutton **„Jetzt üben →“**. Er startet das normale Training dieser Linie, in dem Fehler wie gewohnt angezeigt und gezählt werden (4.2).
  - Wer die Linie schon kennt, kann jederzeit mit einem zweiten, ruhigen Button „Direkt üben“ ins Training springen.
  - Ist die Variation schon einmal geübt (ein abgeschlossener Durchgang), startet der Klick wie bisher direkt das Training.
  - Gilt auch für den Button „Nächste“ nach einer Linie: Ist die nächste Variation neu, beginnt sie im Ansehen.
- **Plan-Quiz (optional):** Am Ende zeichnet man den Plan selbst als Pfeil, bevor die App ihn zeigt. Braucht ein eigenes Inhaltsfeld mit Frage und Lösung.

### 4.11 Name der Eröffnung über der Zugliste ✅ (Wunsch des Nutzers, 19.12.2026, Task H2)
Vorbild ist chess.com („Spiel vs. Bots“): Über der Zugliste steht, welche Eröffnung und Variation gerade auf dem Brett ist, und der Name wechselt mit jedem Zug.
- **Ort:** ganz oben in der rechten Karte, im Tab „Züge“ direkt über der Zugliste, eine Zeile, bei Überlänge mit „…“ und vollem Namen im Tooltip (10.6).
- **Inhalt:** der Name der tiefsten benannten Stellung, die bisher erreicht wurde, aus dem Buch (D3: benannte Linien von Lichess, Englisch wie bei chess.com), z. B. „Pirc Defense“ nach 1.e4 d6 2.d4, „Pirc Defense: Main Line, Byrne Variation“ nach 4.Lg5. Zugumstellungen werden erkannt. Verlässt die Partie das Buch, bleibt der letzte Name stehen.
- **Beim Durchgehen** der Züge (Rückblick, Analyse) zeigt die Zeile den Namen der gerade gezeigten Stellung.
- **Wo:** Training, Ansehen, Lernen (4.13), Analyse und gegen Maia (dort schon in D4 vorgesehen). In Modi mit verborgenem Titel (gemischt, Wiederholen, Perfektionieren) erscheint der Name erst am Ende der Linie, damit er nichts verrät.
- Vor dem ersten Zug und ohne Treffer bleibt die Zeile ruhig leer (keine Platzhalter wie „Unbekannt“).

### 4.12 Opening-Puzzles ✅ (Wunsch des Nutzers, 21.12.2026, Task U1)
Man steht mitten in einem Opening und findet die nächsten Buchzüge. Bereich „Puzzles“ in der App-Leiste.
- **Auswahl:** welche Openings dabei sind (wie „Gemischt üben“, eigene gemerkte Auswahl). Danach unbegrenzt Puzzles. Die Opening-Seite startet direkt mit ihrem Opening.
- **Stellung:** frühestens nach Halbzug 4, die Repertoire-Seite ist am Zug; der letzte Gegnerzug wird sichtbar vorgespielt. Gezeigt werden Opening, Variation (wenn eindeutig) und der Buchname (4.11).
- **Länge:** 2–3 eigene Züge in Folge (weniger, wenn die Linie endet), der Gegner antwortet aus dem Buch. Gefragt werden nur eigene Züge.
- **Fehler:** mehrere Versuche; nach zwei Fehlern ein Tipp, nach drei der Zug als Pfeil. „Auch spielbar“ zählt nicht als Fehler. Gewertet wird nur, ob alles beim ersten Mal richtig war (Tipp, Lösung und Überspringen zählen als nicht sauber).
- **Fortschritt:** Serie, beste Serie, heutige Trefferquote. Falsch gelöste Stellungen kommen nach 3–6 Puzzles und in späteren Sitzungen wieder. Kein eigenes Rating.

---

### 4.13 Lernen mit Kapiteln ✅ (Tasks Z1–Z6, Z10, Z11, 30.12.2026)
`#/lernen/<id>`, der Hauptweg zum Lernen eines Openings: links Kapitel und Linien, in der Mitte das Brett, rechts ein kurzer Satz und die Knöpfe an fester Stelle, darunter die Karte mit den Zügen. Über dem Brett steht die Kette der eigenen Züge. Ohne Opening (`#/lernen`) erscheint die Liste.
- **Inhalt je Opening:** 4 Kapitel, eine Partie und 7 Linien zum Vertiefen, dazu alle übrigen Variationen. Die Texte liegen in `frontend/src/lib/lessons/`.
- **Ablauf: zeigen, nachspielen, allein.** Erst drei neue Züge, danach je zwei, am Ende alles ohne Hilfe. Nach zwei Fehlern kommt Hilfe. Ein falscher Zug zeigt seine Folge und geht dann zurück. „Verstanden“ steht nur am Ende eines Häppchens und nach einem Fehler.
- **Karte rechts** (Wunsch von Tom, 30.12.2026) wie im Training und bei chess.com: oben der Name von Opening und Variation (4.11), darunter alle Züge der laufenden Runde als Tabelle, unten die Leiste zum Durchgehen. Falsche Versuche stehen nicht darin. Ein Klick auf einen Zug zeigt die Stellung von damals; geht die Lektion weiter, springt das Brett zurück. Unter 1024 px steht die Karte unter dem Brett.
- **Liste links:** Aufgeklappt ist nur das aktuelle Kapitel. Linien erscheinen, sobald ihr Kapitel sitzt, „Seltene Antworten“ nach allen vier Kapiteln. „Eigene Linien“ sind immer da und lassen sich dort löschen.
- **Alte Variationen** gehören zu dem Kapitel, mit dem sie die meisten Anfangszüge teilen, bei Gleichstand zu „Seltene Antworten“. Was ein Kapitel schon zeigt, fällt weg. Drei Sterne aus dem Training gelten als gelernt.
- **Einfache Namen:** höchstens 6 Wörter, keine Notation, je Kapitel eindeutig („Er tauscht sofort die Läufer“). Sie entstehen aus dem ersten abweichenden Zug; für acht große Openings sind 168 Namen von Hand geschrieben (`extra-names.ts`).
- **Partie:** erst die Eröffnung nach Häufigkeit, dann Maia mit 1100. Fehlt Maia oder braucht sie über 4 Sekunden, zieht ein einfacher Ersatz. Hilfen: „Was droht?“ und „Zug zurück“.
- **Tastatur:** Enter weiter, h Hilfe, Pfeiltasten gehen die Züge durch, Esc zum Opening.
- Der Stand liegt in `progress.lessons` und übersteht Neuladen, Backup und Import. Kapitel und Linien zählen im Wochenraster wie geübte Linien (fehlerfrei nur ohne Fehler und ohne Hilfe), die Partie wie eine gegen Maia.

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
