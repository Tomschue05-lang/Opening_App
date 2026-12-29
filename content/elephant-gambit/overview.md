> 1.e4 e5 2.Sf3 d5: Du greifst e4 sofort an und opferst notfalls einen Bauern für schnelle Entwicklung und Fallen.

## Die Idee
Der Elefant ist objektiv zweifelhaft, aber in Blitz und Rapid unangenehm. Nach 3.exd5 e4 vertreibst du den Springer, nach 3.Sxe5 schlägst du auf e4 und entwickelst dich mit Tempo.

```brett
züge: 1.e4 e5 2.Nf3 d5 3.exd5 e4
pfeile: [%cal Ge4f3]
seite: schwarz
text: 3...e4: Der Bauer vertreibt den Springer.
```

## Bauernhebel
- **...d5**: der Gambitzug, greift e4 an.
- **...e4**: nach 3.exd5 vertreibt er den Springer.
- **...c6 und ...f6**: unterstützen später das Zentrum.

## Wichtige Felder
- **e4 und e5**: Die Mitte entscheidet die Partie.
- **d5**: Du schlägst hier mit Dame oder Springer zurück.
- **e2**: Die Fesselung De2 gegen e4 ist die Hauptidee von Weiß.

```brett
züge: 1.e4 e5 2.Nf3 d5 3.exd5 e4 4.Ne5 Qxd5 5.Nc3 Qxe5
pfeile: [%cal Gf8b4] [%csl Ye5]
seite: schwarz
text: Die Falle: Nach 5.Sc3? gewinnt ...Dxe5 den ungedeckten Springer. Danach kann ...Lb4 den Sc3 fesseln.
```

## Stärken
- Überraschungseffekt, wenig Theorie.
- Einige Fallen, zum Beispiel 3.exd5 e4 4.Se5 Dxd5 5.Sc3? Dxe5.
- Schnelle Entwicklung.

## Schwächen
- Objektiv stehst du nach 3.exd5, 3.Sxe5 und 3.d4 schlechter.
- Die Dame kommt früh heraus.
- Weiß kann mit 3.d4 oder 3.Sc3 ruhig Vorteil halten.

## Langfristige Chancen
- Nach 3.exd5 e4 hast du erst einen Bauern weniger. Holst du d5 zurück, ist das Material wieder gleich.
- Gute Entwicklung und aktives Figurenspiel.

## Risiken
- Gegen 3.Sxe5 stehst du schlechter, aber mit Gegenspiel.
- Spiel nicht blind ...e4 gegen jede Antwort.

## Praxis statt Engine
Die Engine sieht Weiß fast einen Bauern vorn. Auf 500 bis 1800 Elo macht Weiß trotzdem oft Fehler, weil er das Gambit nicht kennt. Spiel es nur, wenn du Verwicklungen magst.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 d5 3.Sxe5 dxe4 4.Lc4 Dg5: **5.Sxf7?** Antwort: **5...Dxg2 6.Tf1 Lg4** (+4,4 für dich, Häufigkeit etwa 53 %). Dein Angriff auf den König zählt mehr als der Turm h8.
- Nach 1.e4 e5 2.Sf3 d5 3.Sc3 d4: **4.Sd5?** Antwort: **4...c6** (+4,0 für dich, Häufigkeit etwa 47 %). Alle Rückzugsfelder des Springers sind gedeckt.
- Nach 1.e4 e5 2.Sf3 d5 3.Sxe5 dxe4 4.Lc4 Dg5 5.Lxf7+ Kd8: **6.0-0?** Antwort: **6...Lh3** (+4,8 für dich, Häufigkeit etwa 20 %). Es droht Matt auf g2, und der Springer e5 hängt.
