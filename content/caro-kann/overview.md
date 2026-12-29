> ...c6 stützt ...d5, der Damenläufer kommt möglichst vor ...e6 heraus, dann kommt der Hebel gegen d4.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5
pfeile: [%cal Gc8f5,Gc6c5] [%csl Yd4]
text: Erst kommt der Läufer nach f5, dann greift c5 den Bauern d4 an.
```

## Der rote Faden
Du greifst e4 mit ...d5 an und hast den Bauern gedeckt. Danach bleibt dein Damenläufer frei, anders als im Französischen.

```brett
züge: 1.e4 c6 2.d4 d5
pfeile: [%cal Gc6d5,Gc8f5,Gd5e4]
text: c6 deckt d5, und dein Läufer hat freie Bahn nach f5.
```

## Schritt 1: Läufer vor ...e6
Nach dem Tausch auf e4 kommt dein Läufer nach f5 und greift den Springer an. Nach ...e6 wäre der Läufer eingesperrt.

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5
pfeile: [%cal Gf5e4,Rh2h4] [%csl Yh7]
text: Dein Läufer greift den Springer an. Weiß jagt ihn bald mit h4, darum braucht er h7.
```

## Schritt 2: Der Hebel ...c5
Steht der Läufer draußen, stützt der Bauer e6 deinen auf d5. Dann greift ...c5 die Basis d4 an, im Vorstoß sofort.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2
pfeile: [%cal Gc6c5] [%csl Yd4,Ye5]
text: Der Bauer d4 stützt e5: Fällt d4, wackelt die ganze Kette.
```

## Was, wenn du ...e6 zu früh spielst?
Antwortest du auf h4 mit e6, folgen g4, f3 und h5, und dein Läufer hat kein Feld mehr. Spiel zuerst ...h5.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.h4 e6 5.g4 Be4 6.f3 Bg6 7.h5
pfeile: [%cal Rh5g6]
text: Der Läufer auf g6 hat kein freies Feld mehr.
```

## Was, wenn Weiß am Flügel stürmt?
Nach 5.g4 antwortest du mit ...Lg6 und dann ...c5 gegen die Mitte. Gegen h4 hilft ...h5.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nc3 e6 5.g4 Bg6 6.Nge2
pfeile: [%cal Gc6c5]
seite: schwarz
text: Ein Flügelangriff verträgt keinen Schlag in der Mitte.
```

## Wann gilt die Ausnahme?
Im Panow, in der Fantasy und bei Karpow kommt ...e6 zuerst. Dafür entwickelt sich der Königsläufer aktiv, etwa nach b4 oder d6.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 e6 6.Nf3 Bb4
pfeile: [%cal Gb4c3,Gf6d5]
text: Der Läufer fesselt den Springer c3, und dein Springer deckt d5.
```

## Welcher Plan wann?
Schau, was Weiß mit seinem e-Bauern macht.
### Er schiebt nach e5 und deckt d4 fest
Dann greifst du nicht den Fuß der Kette an, sondern die Spitze.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Be3 e6 5.Nd2 Nd7 6.c3
pfeile: [%cal Gf7f6] [%csl Ye5]
text: f6 greift e5 an, denn d4 ist hier zu gut gedeckt.
```

### Er tauscht auf d5
Dann spielst du am Damenflügel, wo du weniger Bauern hast als er.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.Bd3 Nc6 5.c3 Nf6 6.Bf4 Bg4 7.Qb3 Qd7 8.Nd2 e6 9.Ngf3 Bxf3 10.Nxf3 Bd6 11.Bxd6 Qxd6 12.O-O O-O
pfeile: [%cal Gb7b5] [%csl Yb4,Yc3]
text: Der b-Bauer läuft über b5 nach b4 und greift c3 an.
```

### Er bringt beide Springer
Dann kommt dein Läufer nach g4 statt nach f5.

```brett
züge: 1.e4 c6 2.Nc3 d5 3.Nf3 Bg4
pfeile: [%cal Gg4f3,Gd5e4]
text: Der Läufer fesselt den Springer f3 an die Dame, d5 drückt auf e4.
```

## Was der Gegner will
Weiß jagt deinen Lf5 mit g4 oder h4, nimmt mit e5 Raum oder opfert auf e6. Rette zuerst den Läufer.

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4
pfeile: [%cal Rh4h5,Gh7h6] [%csl Yh7]
text: Weiß will mit h5 den Läufer fangen. h6 schafft ihm das Fluchtfeld h7.
```

## Stärken
Deine Stellung hat keine Schwächen, die du später verteidigen musst.

```brett
züge: 1.e4 c6 2.d4 d5 3.Nd2 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.Nf3 Nd7 7.Bd3 e6 8.O-O Ngf6 9.Bxg6 hxg6 10.c4 Be7
pfeile: [%cal Ge8g8]
text: Kein Bauer ist schwach, alle Leichtfiguren sind im Spiel. Jetzt rochierst du nach g8.
```

## Schwächen
Im Vorstoß bekommt Weiß mehr Raum.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nc3 e6 5.Nf3
pfeile: [%csl Yd4,Ye5,Yf6]
text: Die Bauern d4 und e5 engen dich ein. Der Springer kann nicht nach f6 und geht nach e7.
```

## Langfristige Chancen
Nach dem Tausch auf e4 wartet ein gutes Endspiel.

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4 h6 7.Nf3 Nd7 8.h5 Bh7 9.Bd3 Bxd3 10.Qxd3 e6 11.Bd2 Ngf6 12.O-O-O Be7 13.Kb1 O-O
pfeile: [%csl Ye6,Yf7,Yg7,Yh6]
text: Am Königsflügel hast du vier Bauern (e6, f7, g7, h6) gegen drei. Daraus kann ein Freibauer werden.
```

## Risiken
Zwei Stellen musst du kennen, dann passiert dir nichts.
### Das Matt auf d6
Kommt die Dame nach e2, darf der Königsspringer nicht nach f6.

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nd7 5.Qe2 Ngf6 6.Nd6#
pfeile: [%cal Rd6e8,Re2e7]
text: Der Bauer e7 ist gefesselt und darf auf d6 nicht schlagen: matt.
```

### Das Opfer auf e6
Weiß gibt einen Springer, um deinen König freizulegen.

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng5 Bg6 6.N1f3 h6 7.Ne6 fxe6 8.Ne5
pfeile: [%cal Re5g6,Gg6f5]
text: Der zweite Springer greift den Läufer an. Zieh ihn nach f5, dann bleibt dir die Mehrfigur.
```

## Praxis statt Engine
Weiß hat selten mehr als einen kleinen Vorteil. Du gewinnst über die bessere Struktur, nicht über den schnellen Angriff.

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4 h6 7.Nf3 Nd7 8.h5 Bh7 9.Bd3 Bxd3 10.Qxd3 e6
pfeile: [%cal Gc6c5] [%csl Yd4]
text: Weiß hat in der Mitte nur den Bauern d4. Mit c5 greifst du ihn an.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Lf5 5.Sg5 Lg6 6.S1f3 h6 7.Se6 fxe6 8.Se5 Lf5: **9.Dh5+?** Antwort: **9...g6 10.Sxg6 Sf6** (+5,3 für dich, Häufigkeit etwa 76 %). Der Springer greift die Dame an, und Weiß fehlt eine Figur.
- Nach 1.e4 c6 2.d4 d5 3.e5 Lf5 4.g4 Ld7 5.c4 e6 6.Sc3 c5 7.cxd5 exd5: **8.Sxd5?** Antwort: **8...Lc6 9.Sf4 Lxh1** (+3,5 für dich, Häufigkeit etwa 59 %). Der Läufer greift Springer und Turm h1 an.
- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Lf5 5.Sc5 b6: **6.Sb7?** Antwort: **6...Dd7** (+5,6 für dich, Häufigkeit etwa 19 %). Der Springer kommt aus b7 nicht mehr heraus.
- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Lf5 5.Sg5 Lg6 6.S1f3 h6 7.Se6 fxe6 8.Se5 Lf5 9.g4 Lh7: **10.Df3?** Antwort: **10...Sf6** (+5,0 für dich, Häufigkeit etwa 55 %). Der Springer unterbricht die Diagonale nach f7.
