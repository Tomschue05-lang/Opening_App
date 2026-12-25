# Prototypen (Stand 25.12.2026)

## Linie für die ganze App: `linie.html`

Wunsch des Nutzers: „erstelle jetzt ein Prototyp von Linie für die ganze Seite“. Aufteilung überall gleich: links, wo du bist, in der Mitte das Brett, rechts, wohin es geht. Eine Linie verbindet die gewählte Zeile mit ihrem Feld.

- `seite.js`, `seite.css`: Baum, Opening, Training, Ansehen, Konzepte, Perfektionieren, Puzzles, Gegen Maia, Analyse, Insights (Openings, Zeiten, Übung), Suche. Daten kommen lesend aus der API, gespeichert wird nichts.
- `laden.js`: macht aus jeder der 3215 Variationen eine trainierbare Linie. Fragen, umkämpfte Felder und Kapitel sind berechnet, Merksätze der erste kurze Satz aus den Kommentaren. Von Hand geschrieben ist nur der Marshall-Angriff.
- **Runde 2 (Rückmeldung des Nutzers):** Weiß oder Schwarz wählen dreht das Brett. Gezeigt wird nur der Pfeil des gewählten Zugs; Figur unter der Maus wählt die Zeile, ziehen darf man alles. Rechts stehen immer alle Züge, links nur das Repertoire.
- **Runde 5:** Ein gewähltes Opening öffnet immer seine Seite, trainiert wird erst nach „Üben“. Die Suche kennt nur Openings, schreibt den besten Treffer grau weiter (Tab übernimmt) und wächst beim Klick aus der Pille der Kopfzeile. Reiter sind gleich breite Linien, die aktive leuchtet.
- **Übersprungene Züge:** Die erste Variation läuft ab Zug 1, jede weitere ab dort, wo sie von allen früheren abweicht (`abHalbzug`, mindestens drei eigene Züge bleiben). „Von Zug 1“ steht unter Mehr.
- **Keine Markierung ohne Grund:** Am Ende ist immer nur ein Plan auf dem Brett, markiert sind nur Felder, die sein Satz nennt (`felder` in `laden.js`).
- **Konzepte:** Jede Aussage hat ihr eigenes Brett mit Pfeil oder Feld und einen Satz dazu (`content/<id>/overview.md`, ` ```brett `-Blöcke). Gelb ist nur, wovon der Satz spricht: Der letzte Zug bleibt unmarkiert, ohne eigenes Brett zeigt die Seite die Grundstellung. Fertig für 20 Openings (Caro-Kann, Ruy Lopez, Danish, Pirc, Königsindisch beide Seiten und 14 weitere).
- **Fallen** spielt das Brett vor: Pfeil kündigt den Zug an, dann kommt er; daneben ein Satz. Notation in Konzepten wird in Worte übersetzt (`worte`), Zugfolgen mit eigenem Aufbau (Benko, Benoni) bleiben Text.
- **Repertoire:** Standard sind die zwei meistgespielten Openings je Farbe, änderbar über das Zahnrad. Gemerkt im `localStorage` unter `prototyp-linie`, getrennt vom Lernstand.
- **Gelb (`--feld`)** heißt überall „schau auf dieses Feld“, Rot bleibt Fehlern vorbehalten.
- **Suchfelder** sind Pillen, um die ein Stück Linie läuft (`pille` in `seite.js`), Wunsch des Nutzers. Kein SVG dafür: Firefox zeichnete es im Dialog nur halb. Der Nutzer nutzt Firefox, also dort prüfen.
- **Pfeile:** weiß = weiße Figur, schwarz = schwarze Figur, dünner Strich ohne Spitze = wer noch beteiligt ist, Rot nur für Fehler. Selbst gemalt: weiß, Shift grau, Strg rot, Alt schwarz. Farbige Pfeile passten dem Nutzer nicht zu Linie.
- **Merksätze** aus Kapitel stehen links vom Brett, auch in Linie v2.
- Nicht gebaut: Insights-Reiter Muster, Taktik, Spielweise, Engine, Repertoire; Rating, Konto, Hilfe, Lizenzen, KI-Chat. Maia ist nicht installiert, der Gegner spielt Züge aus dem Repertoire.

## Trainingsseite: `index.html`

Eine Seite, drei Designs, umschaltbar oben oder mit 1 bis 3. Nichts davon ist in der App.

**Ziel des Nutzers:** aktiv nachdenken statt auswendig lernen. Immer sehen, was gerade das Problem ist. Seriös, Brett in der Mitte oder leicht links, daneben Zug und ein Satz.

- **Zugband v2** (`zugband.js`, `zugband.css`): Favorit. Bei einer Frage füllt die gelbe Kerbe das ganze Fenster, nach der Linie läuft das Band in die Fortsetzung weiter.
- **Linie v2** (`designs.js`): Favorit. Die Linie führt vom Satz auf das Feld, bei einer Frage auf das Feld, nach dem gefragt wird.
- **Kapitel** (`designs.js`): neu. Die Linie als vier Probleme; ist eins gelöst, bleibt ein Merksatz stehen. Look von Fokus.

**Gemeinsam**
- `kampf.js`: die Idee aus „Fokus“. Hell ist nur das umkämpfte Feld und wer daran beteiligt ist, dazu die Zeile Weiß gegen Schwarz.
- `lernen.js`: Ziel vor dem Zug, Warum danach, drei Fragen, Fehlertext mit berechneter Folge, Vorführung nach der Linie (`tour`).
- `FOLGE` in `training.js`: 16…Tae8 17.Sd2 Te6 18.Df1, mit Stockfish geprüft (jeweils erste oder zweite Wahl).
- `shapes.js`: Pfeile, erzeugt aus `frontend/src/lib/shapes.ts`. Malen wie in der App: rechte Maustaste orange, Shift grün, Strg rot, Alt blau, Linksklick löscht. Linie zeichnet sie schwarz-weiß (`strich` in `designs.js`).
- Texte, Fragen und Pfeile sind für diese eine Linie von Hand geschrieben.

**Verworfen:** Demobrett, Schachuhr, Bühne, Gebiet, Holz, Spiel, Karten, Klapptafel, Mosaik, Antwort (gefiel gar nicht), Aufstellung (verwirrt auf Dauer). Fokus ist in den drei Designs aufgegangen. Die Vorversionen von Zugband und Linie liegen im Commit 2c0545b5.

Einzelnes Design mit `?v=1` bis `?v=3`, Modus „Ansehen“ mit `&ansehen=1`. Die Dateien liegen in `frontend/public/prototyp/` und kommen mit jedem Build in die App, http://127.0.0.1:8000/prototyp/index.html
