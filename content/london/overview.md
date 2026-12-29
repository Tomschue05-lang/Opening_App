> Erst der Läufer, dann e3 und c3: Die Pyramide hält die Mitte, dein Springer landet auf e5.

```brett
züge: 1.d4 d5 2.Bf4 Nf6 3.e3
pfeile: [%cal Gc2c3,Gg1f3] [%csl Ye5]
text: Der Läufer ist draußen. c3 stützt d4, der Springer geht über f3 nach e5.
```

## Der rote Faden
Der Damenläufer muss vor e3 raus, sonst bleibt er eingesperrt. Auf f4 schielt er auf c7 und bewacht e5.

```brett
züge: 1.d4 d5 2.Bf4 Nf6 3.e3
pfeile: [%cal Gf4c7] [%csl Ye5]
text: Von f4 aus schaut der Läufer über e5 bis c7. Jetzt darf der e-Bauer ziehen.
```

## Die Pyramide c3-d4-e3
c3 und e3 halten d4. Mit fester Mitte findet dein Springer auf e5 Halt.

```brett
züge: 1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2
pfeile: [%cal Gc3d4,Ge3d4,Gf3e5]
text: c3 und e3 halten d4. Der Springer geht nach e5.
```

## Angriff am Königsflügel
Der Läufer zielt von d3 nach h7, dann folgen Springer nach e5 und f4. Der zweite Weg ist der Vorstoß nach e4.

```brett
züge: 1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 Bd6 5.Bg3 O-O 6.Nbd2 c5 7.c3 Nc6 8.Bd3
pfeile: [%cal Gd3h7,Gf3e5]
text: Der Läufer zielt auf h7, der Springer geht nach e5. Der Vorstoß mit dem e-Bauern kommt später.
```

## Wann c3, wann c4?
Gegen c5 und die Dame auf b6 brauchst du c3. Fehlt ...c5, drückst du oft mit c4 selbst gegen d5.

```brett
züge: 1.d4 e6 2.Bf4 d5 3.e3 Bd6 4.Bg3 Bxg3 5.hxg3 Nf6 6.Nd2 Nc6 7.Ngf3 Qe7 8.c4
pfeile: [%cal Gc4d5,Gh1h7]
text: c4 greift d5 an, der Turm zielt auf h7.
```

## Was, wenn die Dame nach b6 geht?
Dein Läufer deckt b2 nicht mehr. Mit der Dame auf b3 bietest du den Damentausch an.

```brett
züge: 1.d4 d5 2.Bf4 Nf6 3.e3 c5 4.c3 Qb6 5.Qb3
pfeile: [%cal Gb3b6] [%csl Yb2]
text: Deine Dame deckt b2 und bietet den Tausch auf b6 an.
```

## Was, wenn ...g6?
Auf d3 prallt der Läufer gegen g6, also geht er nach e2. h3 gibt dem Lf4 das Feld h2, Raum holst du am Damenflügel.

```brett
züge: 1.d4 Nf6 2.Bf4 g6 3.Nf3 Bg7 4.e3 O-O 5.h3 d6 6.Be2
pfeile: [%cal Gf4h2,Ga2a4]
text: Der Läufer kann nach h2 ausweichen. Raum holst du mit a4.
```

## Was, wenn du e4 zu früh spielst?
Ohne Vorbereitung verlierst du Material. e4 kommt erst, wenn Figuren es stützen.

```brett
züge: 1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 Bd6 5.Bg3 O-O 6.Nbd2 c5 7.c3 Nc6 8.e4 Bxg3 9.hxg3 dxe4
pfeile: [%cal Re4f3]
text: Der Springer f3 ist angegriffen.
```

## Welcher Plan wann?
Der Aufbau bleibt gleich, das Ziel danach nicht.
### Er stellt den Läufer nach d6
Dann besetzt du e5 und greifst am Königsflügel an.

```brett
züge: 1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 Bd6 5.Bg3 O-O 6.Nbd2 Nbd7 7.c3 b6 8.Bd3 Bb7 9.Qe2 Re8 10.Ne5
pfeile: [%cal Gf2f4] [%csl Ye5]
text: Der Springer steht auf e5. Mit f4 stützt du ihn, und der Angriff beginnt.
```

### Er stellt den Läufer nach f5
Dann tauschst du ihn, denn er ist seine beste Figur.

```brett
züge: 1.d4 d5 2.Bf4 Nf6 3.e3 Bf5 4.Nf3 e6 5.Nh4
pfeile: [%cal Gh4f5]
text: Der Springer greift den Läufer auf f5 an. Weicht er aus, folgst du ihm.
```

### Er lässt d5 weg
Dann nimmst du dir die Mitte.

```brett
züge: 1.d4 Nf6 2.Bf4 e6 3.e3 b6 4.Nf3 Bb7 5.Nbd2 Be7 6.h3 O-O 7.Bd3 c5 8.c3 Nc6 9.O-O d6 10.e4
pfeile: [%cal Ge4e5]
text: Alles ist entwickelt, e4 steht. Als Nächstes droht e5 gegen den Springer.
```

## Was der Gegner will
Er tauscht deinen Lf4 mit dem Läufer auf d6 oder dem Springer auf h5. Oder er sprengt die Mitte mit ...c5 oder ...e5.

```brett
züge: 1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 Bd6
pfeile: [%cal Rd6f4,Gf4g3]
text: Schwarz will auf f4 tauschen. Geh nach g3, dort bleibt der Läufer auf seiner Diagonale.
```

## Stärken
Du baust gegen fast jeden Gegner dieselbe Pyramide.

```brett
züge: 1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.c3 Nf6 5.Nd2 e6 6.Ngf3 Bd6 7.Bg3 O-O 8.Bd3
pfeile: [%csl Yc3,Yd4,Ye3]
text: Die Bauern c3, d4 und e3 halten die Mitte, alle Leichtfiguren sind draußen.
```

## Schwächen
Dein Läufer fehlt am Damenflügel.

```brett
züge: 1.d4 d5 2.Bf4 c5 3.e3 Qb6
pfeile: [%cal Rb6b2]
text: Seit der Läufer weg ist, deckt niemand b2.
```

## Langfristige Chancen
Tauscht Schwarz auf g3, bekommst du eine Angriffslinie geschenkt.

```brett
züge: 1.d4 d5 2.Bf4 e6 3.e3 Bd6 4.Bg3 Bxg3 5.hxg3 Nf6 6.Nd2 Nc6 7.Ngf3
pfeile: [%cal Gh1h7,Gf1d3]
text: Der Turm zielt auf h7. Der Läufer kommt nach d3 und hilft ihm.
```

## Risiken
Gegen g6 wird dein Läufer gejagt, wenn er kein Rückzugsfeld hat.

```brett
züge: 1.d4 Nf6 2.Bf4 g6 3.Nf3 Bg7 4.e3 O-O 5.Be2 d6 6.O-O Nh5
pfeile: [%cal Rh5f4] [%csl Yh2]
text: Der Springer greift den Läufer f4 an. Mit h3 vorher hätte er das Feld h2.
```

## Praxis statt Engine
Die Engine sieht fast Gleichstand. Dafür kennst du deinen Plan besser als viele Gegner.

```brett
züge: 1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.c3 Nf6 5.Nd2 e6 6.Ngf3 Bd6 7.Bg3 O-O 8.Bd3
pfeile: [%cal Gf3e5,Gd3h7]
text: Der Plan bleibt fast immer gleich: Springer nach e5, der Läufer zielt auf h7.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 Ld6 5.Lg3 0-0 6.Sbd2 Sbd7 7.c3 b6 8.Ld3 Lb7 9.De2: **9...c5?** Antwort: **10.Lxd6** (+7,6 für dich, Häufigkeit etwa 21 %). Nach c5 deckt kein Bauer mehr den Läufer d6.
