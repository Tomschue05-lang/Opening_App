# Design „Vereinsabend“ (25.12.2026)

Prototyp der Trainingsseite, vom Nutzer als „sehr sehr gut“ bewertet und gespeichert. Noch keine der drei Varianten gewählt, nichts davon in der App.

- Welt: Vereinsabend, blaues Turnierbrett, Demobrett, Schachuhr. Nur dunkel.
- Farben: Grund #131517, Fläche #262b30, Tinte #eceff1, Felder #c3ced9 / #5580b2, Gelb #f5c518 = „hier, jetzt“, Rot #f0605a = nur Fehler.
- Schrift: Archivo (Breite 116 % für Züge), Radius 4px, keine Pillen.
- Varianten: Demobrett (Figur), Zugband (Zugfolge), Schachuhr (Hebel). Jede hat einen Träger der Bewegung.
- Dauer: richtig 0,15–0,19 s, Fehler 0,28–0,38 s, geschafft ca. 1,2 s, Blättern 0,14 s. Eingabe nie gesperrt.
- Modus „Ansehen“ (`?ansehen=1`) mit Pfeiltasten. Schlussbildschirm mit isometrischem Brett (Hairline).

Anzeigen: `sh vorschau.sh`, dann http://127.0.0.1:8000/prototyp/index.html
