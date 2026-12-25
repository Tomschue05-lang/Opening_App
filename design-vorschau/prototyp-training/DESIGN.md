# Prototypen der Trainingsseite (Stand 25.12.2026)

Eine Seite, drei Designs, umschaltbar oben oder mit 1 bis 3. Nichts davon ist in der App.

**Ziel des Nutzers:** aktiv nachdenken statt auswendig lernen. Immer sehen, was gerade das Problem ist. Seriös, Brett in der Mitte oder leicht links, daneben Zug und ein Satz.

- **Zugband v2** (`zugband.js`, `zugband.css`): Favorit. Bei einer Frage füllt die gelbe Kerbe das ganze Fenster, nach der Linie läuft das Band in die Fortsetzung weiter.
- **Linie v2** (`designs.js`): Favorit. Die Linie führt vom Satz auf das Feld, bei einer Frage auf das Feld, nach dem gefragt wird.
- **Kapitel** (`designs.js`): neu. Die Linie als vier Probleme; ist eins gelöst, bleibt ein Merksatz stehen. Look von Fokus.

**Gemeinsam**
- `kampf.js`: die Idee aus „Fokus“. Hell ist nur das umkämpfte Feld und wer daran beteiligt ist, dazu die Zeile Weiß gegen Schwarz.
- `lernen.js`: Ziel vor dem Zug, Warum danach, drei Fragen, Fehlertext mit berechneter Folge, Vorführung nach der Linie (`tour`).
- `FOLGE` in `training.js`: 16…Tae8 17.Sd2 Te6 18.Df1, mit Stockfish geprüft (jeweils erste oder zweite Wahl).
- `shapes.js`: Pfeile, erzeugt aus `frontend/src/lib/shapes.ts`. Malen wie in der App: rechte Maustaste orange, Shift grün, Strg rot, Alt blau, Linksklick löscht.
- Texte, Fragen und Pfeile sind für diese eine Linie von Hand geschrieben.

**Verworfen:** Demobrett, Schachuhr, Bühne, Gebiet, Holz, Spiel, Karten, Klapptafel, Mosaik, Antwort (gefiel gar nicht), Aufstellung (verwirrt auf Dauer). Fokus ist in den drei Designs aufgegangen. Die Vorversionen von Zugband und Linie liegen im Commit 2c0545b5.

Einzelnes Design mit `?v=1` bis `?v=3`, Modus „Ansehen“ mit `&ansehen=1`. Anzeigen: `sh vorschau.sh`, dann http://127.0.0.1:8000/prototyp/index.html
