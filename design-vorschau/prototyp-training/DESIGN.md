# Prototypen der Trainingsseite (Stand 25.12.2026)

Eine Seite, sechs Designs, umschaltbar oben oder mit 1 bis 6. Nichts davon ist in der App.

- **Favoriten des Nutzers (`favoriten.js`):** Zugband (`zugband.css`, Archivo, blaues Brett, Gelb), Linie (Schibsted Grotesk, Grautöne, Rot nur für Fehler), Spiel (Fredoka, dicke Tasten, Serie, Sterne).
- **Neu, noch nicht bewertet (`neu.js`):** Karten, Klapptafel, Mosaik.
- **Gemeinsam:** flaches, zweifarbiges Brett, daneben EIN Träger der Bewegung. Nur dunkel. Eingabe nie gesperrt, richtig ca. 0,2 bis 0,3 s, Fehler ca. 0,3 bis 0,6 s, geschafft ca. 1,2 s.
- **Verworfen und gelöscht:** Demobrett, Schachuhr, Bühne, Gebiet, Holz.
- Modus „Ansehen“ mit `?ansehen=1`, einzelnes Design mit `?v=1` bis `?v=6`.

Anzeigen: `sh vorschau.sh`, dann http://127.0.0.1:8000/prototyp/index.html
