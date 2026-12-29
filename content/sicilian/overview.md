> Dein c-Bauer kämpft um d4: Kommt Weiß dorthin, tauschst du und spielst auf der c-Linie. Kommt er nicht, gehört d4 dir.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4
pfeile: [%cal Gc5d4]
text: Weiß steht auf d4: Du tauschst deinen c-Bauern gegen den d-Bauern und öffnest die c-Linie.
```

## Der Tausch um d4
Du gibst einen Flügelbauern für einen Mittelbauern. Danach hast du zwei Mittelbauern gegen einen und die halb offene c-Linie.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4
pfeile: [%csl Yd6,Ye7,Ye4]
text: Du hast noch zwei Mittelbauern (d6 und e7), Weiß nur den auf e4.
```

## Erst b5 sichern
...a6 nimmt den weißen Figuren das Feld b5. Danach gehen ...e5 und ...b5 ohne Störung.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6
pfeile: [%cal Ga6b5,Gb7b5,Ge7e5]
text: Najdorf: ein kleiner Zug, der zwei Pläne vorbereitet.
seite: schwarz
```

### Was wäre, wenn du ...e5 sofort spielst?
Dann gibt der Läufer auf b5 Schach, und du verlierst Zeit, während d5 schwach bleibt.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 e5 6.Bb5+
pfeile: [%cal Rb5e8] [%csl Yd5]
text: Der Läufer gibt von b5 aus Schach gegen den König, und d5 bleibt schwach.
```

## Der Preis von ...e5
Du jagst den Springer und nimmst Raum, aber d5 wird zum Loch. Bewache es mit dem Läufer auf e6 und dem Springer auf f6.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3 e5 7.Nb3 Be6
pfeile: [%cal Ge6d5,Gf6d5] [%csl Yd5]
text: Läufer und Springer halten d5.
seite: schwarz
```

### Was wäre, wenn du zu früh ...d5 spielst?
Dein König steht noch in der Mitte, und Weiß ist nach dem Abtausch besser entwickelt.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3 e5 7.Nb3 Be6 8.f3 d5 9.exd5
pfeile: [%cal Rd5e6]
text: Der Bauer auf d5 greift schon den Läufer e6 an. Erst rochieren, dann d5.
```

## Der Hebel ...b5
...b5 nimmt Raum, ...b4 verjagt den Springer c3. Damit verlieren e4 und d5 einen Verteidiger.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3 e5 7.Nb3 Be6 8.f3 Be7 9.Qd2 O-O 10.O-O-O Nbd7 11.g4 b5 12.g5
pfeile: [%cal Gb5b4,Rg5f6] [%csl Yc3]
text: Weiß jagt f6, du antwortest zuerst mit ...b4.
seite: schwarz
```

## Die c-Linie
Nach dem Tausch auf d4 gehört dir die halb offene c-Linie. Gegen die lange Rochade ist das sehr stark.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.Bc4 Bd7 10.O-O-O Rc8 11.Bb3 Ne5
pfeile: [%cal Gc8c3,Ge5c4]
text: Der Turm drückt auf c3. Der Springer geht nach c4 mitten in die weiße Stellung.
```

## Wenn Weiß d4 liegen lässt
Spielt Weiß f4, g3 oder den Springer nach c3, besetzt du d4 selbst, mit Springer oder Bauern.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.f4 g6 4.Nf3 Bg7 5.Bb5
pfeile: [%cal Gc6d4,Gg7d4] [%csl Yd4]
text: Das freie Feld d4 gehört dir.
seite: schwarz
```

## Wenn Weiß c3 spielt
Gegen die Alapin schlägst du sofort mit ...d5. Der Springer b1 kann nicht mehr nach c3, deine Dame steht sicher.

```brett
züge: 1.e4 c5 2.c3 d5 3.exd5 Qxd5
pfeile: [%csl Yc3,Yd5]
text: Auf c3 steht ein Bauer. Darum kann kein Springer deine Dame von d5 vertreiben.
```

## Welcher Plan wann?
Schau, wohin der weiße König geht.
### Er rochiert lang
Dann zählt jeder Zug, denn beide greifen an.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3 e5 7.Nb3 Be6 8.f3 Be7 9.Qd2 O-O 10.O-O-O Nbd7 11.g4 b5
pfeile: [%cal Gb5b4] [%csl Yc1]
text: Deine Bauern laufen gegen den König auf c1. b4 vertreibt zuerst den Springer davor.
```

### Er rochiert kurz
Dann hast du Zeit und stellst die Figuren in Ruhe auf.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be2 e5 7.Nb3 Be7 8.O-O O-O 9.Be3 Be6 10.Qd2 Nbd7 11.a4 Rc8
pfeile: [%cal Gc8c3,Ge6d5,Gf6d5]
text: Der Turm drückt auf c3, Läufer und Springer bewachen d5.
```

### Sein Läufer steht auf c4 oder b3
Dann machst du ihm die Diagonale zu.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Bc4 e6 7.Bb3 b5
pfeile: [%cal Rb3e6,Gb5b4]
text: Der Läufer prallt an e6 ab. Mit b4 nimmst du danach Raum.
```

## Was Weiß will
Er entwickelt schneller und greift am Königsflügel an, oft mit f5 oder g5. Auf d5 will er einen Springer festsetzen.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3 e5 7.Nb3 Be6 8.f3 Be7
pfeile: [%cal Rg2g4,Rd1d2]
text: Weiß will die Dame nach d2 stellen, lang rochieren und mit g4 angreifen.
```

## Stärken
Gelingt dir d5, ist die weiße Mitte weg.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.f3 e5 6.Bb5+ Nbd7 7.Nf5 d5
pfeile: [%cal Gd5e4]
text: d5 greift e4 an. Mit deinem zweiten Mittelbauern dahinter stehst du bequem.
```

## Schwächen
Wer e5 spielt, gibt das Feld d5 her.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 e5 6.Ndb5 d6 7.Bg5 a6 8.Na3 b5 9.Nd5
pfeile: [%cal Rd5f6] [%csl Yd5]
text: Der Springer sitzt auf d5 fest, kein Bauer kann ihn vertreiben. Von dort drückt er auf f6.
```

## Langfristige Chancen
Gegen die Alapin bleibt Weiß oft ein einzelner Bauer in der Mitte.

```brett
züge: 1.e4 c5 2.c3 d5 3.exd5 Qxd5 4.d4 Nf6 5.Nf3 e6 6.Be2 Nc6 7.O-O cxd4 8.cxd4 Be7 9.Nc3 Qd6
pfeile: [%cal Gc6d4,Gd6d4]
text: Springer und Dame greifen d4 an. Kein weißer Bauer kann ihn noch decken.
```

## Risiken
Weiß ist schneller entwickelt und zielt auf deinen König.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Bc4 e6 7.Bb3 b5 8.O-O Be7 9.Qf3 Qc7 10.Qg3 O-O 11.Bh6
pfeile: [%cal Rg3g7,Rh6g7,Gf6e8]
text: Dame und Läufer drohen Matt auf g7. Der Springer geht nach e8 und deckt.
```

## Praxis statt Engine
Du spielst auf Gewinn, denn die Stellung ist nicht symmetrisch. Unter 1800 Elo triffst du oft auf Nebenwege statt auf 3.d4.

```brett
züge: 1.e4 c5 2.c3
pfeile: [%cal Gd7d5] [%csl Ye4]
text: Ein häufiger Nebenweg ist c3. Dann greifst du mit d5 sofort e4 an.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.Sc3 Sc6 3.f4 g6 4.Sf3 Lg7 5.Lb5 Sd4 6.0-0 a6: **7.La4?** Antwort: **7...b5 8.Lb3 c4** (+5,7 für dich, Häufigkeit etwa 16 %). Die Bauern fangen den Läufer.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Le3 Lg7 7.f3 0-0 8.Dd2 Sc6 9.Lc4 Ld7 10.0-0-0 Tc8: **11.g4?** Antwort: **11...Sxd4 12.Lxd4 Txc4** (+5,7 für dich, Häufigkeit etwa 14 %). Dein Springer macht die c-Linie frei, und der Läufer c4 ist ungedeckt.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 a6 6.Lg5 e6 7.f4 Le7 8.Df3 Dc7 9.0-0-0 Sbd7 10.g4 b5: **11.e5?** Antwort: **11...Lb7** (+4,6 für dich, Häufigkeit etwa 14 %). Der Läufer greift die Dame an, dahinter steht der Turm h1.
- Nach 1.e4 c5 2.Sf3 d6 3.Lb5+ Ld7 4.Lxd7+ Dxd7 5.c4 Sc6 6.Sc3 Sf6 7.d4 cxd4 8.Sxd4 g6 9.f3 Lg7: **10.0-0?** Antwort: **10...Sxe4** (+2,4 für dich, Häufigkeit etwa 13 %). Nach dem Abzug ist der Sd4 zweimal angegriffen.
