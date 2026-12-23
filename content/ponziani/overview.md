> c3 bereitet d4 vor: Du baust ein Bauernzentrum auf und zwingst Schwarz zu einer Antwort im Zentrum.

## Die Idee
Nach 3.c3 droht 4.d4 mit einem Bauernzentrum e4/d4. Schwarz muss sofort handeln: mit 3...d5 oder 3...Sf6 greift er das Zentrum an, mit 3...d6 baut er passiv auf. Dein c-Bauer deckt d4 und gibt der Dame das Feld c2.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3
pfeile: [%cal Gc3d4,Gd2d4] [%csl Yd4]
text: Ponziani: c3 bereitet d4 vor.
```

## Bauernhebel
- **d2-d4**: der zentrale Hebel, meist sofort nach 3...Sf6.
- **e4xd5** gegen 3...d5: Spiel zuerst 4.Da4. Das fesselt den Sc6, der e5 deckt, und danach nimmst du auf d5.
- Schwarz kontert mit **...d5** oder **...exd4**.

## Stärken und Schwächen
- Stärke: Du kennst die Pläne, wenig Theorie nötig.
- Schwäche: Der Sb1 hat nicht das Feld c3.
- Chance: Gegen 3...Sf6 4.d4 Sxe4 5.d5 gewinnst du Raum.

## Wichtige Felder
- **d4**: Hierhin willst du den d-Bauern stellen.
- **e4**: Dein c3 nimmt dem Springer das Feld, darum greift Schwarz genau hier an.
- **c6**: Der Springer dort wird mit d5 vertrieben.

## Langfristige Chancen
- Bleibt deine Mitte mit d4 und e4 stehen, hast du dauerhaft mehr Raum.

## Risiken
- Gegen 3...d5 brauchst du genaue Züge, sonst ist Schwarz schneller entwickelt.
- Der Sb1 kommt spät ins Spiel. Rochiere, bevor du angreifst.

## Praxis statt Engine
Stockfish sieht dich minimal hinten (−0,2), einen Vorteil gibt es objektiv nicht. Unter 1800 Elo kennen wenige die richtige Antwort 3...Sf6 oder 3...d5, und du bekommst oft die volle Mitte.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d4 Sxe4 5.d5 Se7 6.Sxe5: **6...d6?** Antwort: **7.Lb5+ c6 8.dxc6 bxc6 9.Sxc6** (+6,4 für dich, Häufigkeit etwa 57 %). ...d6 hat die Diagonale von b5 nach e8 geöffnet.
- Nach 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d4 Sxe4 5.d5 Se7 6.Sxe5 Sg6 7.Dd4 Df6 8.Dxe4: **8...Sxe5?** Antwort: **9.f4** (+6,1 für dich, Häufigkeit etwa 81 %). Der Springer ist auf der e-Linie gefesselt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d4 Sxe4 5.d5: **5...Sa5?** Antwort: **6.b4** (+3,5 für dich, Häufigkeit etwa 23 %). Der Springer am Rand hat kein gutes Feld.
