# Prototypen der Trainingsseite (Stand 25.12.2026)

Eine Seite, fünf Designs, umschaltbar oben oder mit 1 bis 5. Nichts davon ist in der App.

**Ziel des Nutzers:** Im Spiel zu jedem Zug die Antwort wissen, und wenn nicht, sie aus dem Plan herleiten. Seriös, kein Gimmick; jedes Element muss dem Verständnis dienen. Brett in der Mitte oder leicht links. Neben dem Brett Zug und ein Satz.

- **Zugband** (`zugband.js`, `zugband.css`): Favorit, unverändert.
- **Linie:** führt vom Satz auf das entscheidende Feld.
- **Aufstellung:** zeigt blass, wo die eigenen Figuren am Ende stehen.
- **Antwort:** Schwarz oben mit seiner Absicht, die eigene Aufgabe unten. Ein Fehler führt die Drohung kurz aus.
- **Fokus:** das umkämpfte Feld, wer angreift und wer deckt. Am Ende die Bauernstruktur.
- **Gemeinsam für 2 bis 5 (`lernen.js`):** vor dem Zug das Ziel, danach das Warum, drei Fragen am Brett, Fehlertext mit berechneter Folge. Texte und Pfeile sind für diese eine Linie von Hand geschrieben.
- **Verworfen:** Demobrett, Schachuhr, Bühne, Gebiet, Holz, Spiel, Karten, Klapptafel, Mosaik.
- Einzelnes Design mit `?v=1` bis `?v=5`, Modus „Ansehen“ mit `&ansehen=1`.

Anzeigen: `sh vorschau.sh`, dann http://127.0.0.1:8000/prototyp/index.html
