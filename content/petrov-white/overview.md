> Nimm auf e5 und bleib ruhig: Erst sicher stehen, dann den Vorteil nutzen.

## Die Idee
Nach 1.e4 e5 2.Sf3 Sf6 schlägst du mit 3.Sxe5. Spielt Schwarz richtig 3...d6, gehst du mit 4.Sf3 zurück und greifst nach 4...Sxe4 mit 5.Sc3 an. Du tauschst, nimmst mit dem d-Bauern zurück und rochierst lang. Gegen 3...Sc6, das Stafford Gambit, behältst du den Bauern mit 5.d3.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4 5.Nc3 Nxc3 6.dxc3 Be7 7.Be3 O-O 8.Qd2 Nc6 9.O-O-O
pfeile: [%cal Gh2h4,Gf1d3,Gc1b1]
text: Lange Rochade steht. Jetzt Ld3, Kb1 und die Bauern nach vorn.
```

## Bauernhebel
- **d2-d4**: vertreibt im Stafford den Läufer von c5.
- **h2-h4** und **g2-g4**: dein Angriff nach der langen Rochade.
- **d4-d5**: gegen 3...De7 gewinnt der Stoß auf einen Springer c6 Material.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 Nc6 4.Nxc6 dxc6 5.d3 Bc5 6.Be2 h5 7.c3 Ng4 8.d4
pfeile: [%cal Gd4c5,Gh2h3,Rd8h4]
text: d4 greift den Läufer an. Auf ...Dh4 antwortest du mit g3.
```

## Wichtige Felder
- **f2**: Ziel im Stafford. Zieh nichts ab, was es deckt.
- **e4**: Nach 3...Sxe4 greifst du den Springer mit 4.De2 an. Zieht er weg, kann dein Se5 ein Abzugsschach geben.
- **c6**: gegen 4...Sf6 gewinnt Sc6+ die Dame.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 Nxe4 4.Qe2 Nf6
pfeile: [%cal Ge5c6] [%csl Yd8,Ye8]
text: 5.Sc6+ ist Abzugsschach und gewinnt die Dame.
```

## Stärken
- Viele ungenaue Züge von Schwarz verlieren sofort.
- Im Stafford stehst du mit genauen Zügen klar besser.

## Schwächen
- Gegen richtiges 3...d6 bleibt nur ein kleiner Vorteil.
- Der Doppelbauer auf der c-Linie zählt im Endspiel gegen dich.

## Langfristige Chancen
- Offene Linien für Türme und Läufer nach 6.dxc3.
- Ein Mehrbauer im Stafford oder nach 4.De2.

## Risiken
- Spiel im Stafford nie 6.Lg5?. Nach 6...Sxe4! verlierst du Material, und nach 7.Lxd8? Lxf2+ 8.Ke2 Lg4 bist du sogar matt.
- Nach der langen Rochade kann Schwarz am Damenflügel angreifen.

## Praxis statt Engine
Stockfish gibt dir rund +0,4, doch zwei Drittel der Meisterpartien enden remis. Unter 1800 Elo gewinnst du oft früher, weil Schwarz mit 3...Sxe4 in die Falle auf der e-Linie läuft.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Lc5 3.Sxe5 Sf6 4.d4 Lb6 5.Sc3 0-0 6.Le3: **6...Te8?** Antwort: **7.Lc4** (+5,4 für dich, Häufigkeit etwa 28 %). Der Turm fehlt jetzt bei der Deckung von f7.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sxe4 4.De2 d5 5.d3: **5...f6?** Antwort: **6.dxe4 fxe5 7.Dh5+** (+5,8 für dich, Häufigkeit etwa 13 %). Das Schach gewinnt den Bauern e5.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sf3 Sxe4 5.Sc3: **5...De7?** Antwort: **6.Sd5** (+5,2 für dich, Häufigkeit etwa 10 %). Der Springer greift die Dame und c7 an.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 De7 4.d4 d6 5.Sf3 Sxe4 6.Le2 Lg4 7.0-0: **7...Lxf3?** Antwort: **8.gxf3** (+6,2 für dich, Häufigkeit etwa 23 %). Der Springer muss weg, und Te1 trifft bald Dame und König.
