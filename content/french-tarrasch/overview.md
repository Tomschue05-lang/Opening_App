> Der Springer auf d2 deckt e4 und lässt sich nicht fesseln. Weil c3 frei bleibt, kann dein c-Bauer später d4 stützen, und deine Mitte hält.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 Nf6 4.e5 Nfd7 5.Bd3 c5 6.c3 Nc6 7.Ne2
pfeile: [%cal Gc3d4,Gd4e5]
text: c3 stützt d4, und d4 stützt e5. So bleibt deine Bauernkette stehen, wenn Schwarz sie angreift.
```

## 1. Der Springer deckt e4 von d2 aus
Schwarz greift e4 an. Du deckst den Bauern und hältst dir c3 frei.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2
pfeile: [%cal Gd2e4,Gc2c3]
text: Der Springer deckt e4. Der c-Bauer kann später nach c3, weil dort keine Figur steht.
```

### Warum nicht den Springer nach c3?
Auch das ist gut. Du musst dann aber mit einer Fesselung rechnen.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4
pfeile: [%cal Rb4c3] [%csl Yc2]
text: Der Läufer fesselt den Springer an den König. Außerdem kommt dein Bauer c2 nicht mehr nach c3.
```

## 2. Nimm mit e5 Raum
Geht der Springer nach f6, vertreibst du ihn. Danach kann Schwarz deine Mitte nur noch mit Bauern aufbrechen.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 Nf6 4.e5
pfeile: [%cal Ge5f6]
text: Der Bauer greift den Springer an. Weicht er nach d7 aus, verstellt er seinem eigenen Läufer c8 den Weg.
```

## 3. c3 hält die Kette
Schwarz greift mit ...c5 den Fuß der Kette an. Jetzt zahlt sich aus, dass c3 frei war.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 Nf6 4.e5 Nfd7 5.Bd3 c5 6.c3
pfeile: [%cal Rc5d4,Gc3d4]
text: Schlägt Schwarz auf d4, nimmst du mit dem c-Bauern zurück. e5 behält seine Stütze.
```

### Was wäre, wenn du auf c5 schlägst?
Dann entfernst du selbst die Stütze von e5.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 Nf6 4.e5 Nfd7 5.Bd3 c5 6.dxc5
pfeile: [%cal Rd7e5]
text: Der Springer nimmt e5, denn auf d4 steht kein Bauer mehr, der ihn deckt. Danach ist deine Mitte weg.
```

## 4. Beide Springer decken d4
c3 allein reicht nicht, denn Schwarz bringt Springer und Dame gegen d4. Darum geht ein Springer nach e2, und der andere wechselt von d2 nach f3.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 Nf6 4.e5 Nfd7 5.Bd3 c5 6.c3 Nc6 7.Ne2 Qb6 8.Nf3
pfeile: [%cal Ge2d4,Gf3d4,Rc6d4]
text: Beide Springer decken d4. Von f3 aus gibt der zweite auch dem Läufer c1 den Weg frei.
```

### Was wäre, wenn du vorher rochierst?
Dann nimmt Schwarz d4. Als Opfer ist das spielbar, aber deine feste Mitte ist weg.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 Nf6 4.e5 Nfd7 5.Bd3 c5 6.c3 Nc6 7.Ne2 Qb6 8.O-O cxd4 9.cxd4 Nxd4
pfeile: [%cal Ge2d4,Rb6d4]
text: Du kannst den Springer schlagen, doch die Dame nimmt zurück. Ein Bauer ist verloren.
```

## 5. Auf ...f6 schlägst du
Unten hält die Kette, also greift Schwarz oben an. Du tauschst auf f6 und spielst gegen e6.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 Nf6 4.e5 Nfd7 5.Bd3 c5 6.c3 Nc6 7.Ne2 cxd4 8.cxd4 f6 9.exf6 Nxf6 10.Nf3 Bd6 11.O-O O-O 12.Bf4
pfeile: [%cal Gf4d6] [%csl Ye5,Ye6]
text: Dein Läufer tauscht einen Bewacher von e5. So kommt dein Springer leichter dorthin, und e6 bleibt schwach.
```

### Was wäre, wenn ...f6 sofort kommt?
Dann ist die Diagonale zum König offen, bevor Schwarz entwickelt ist.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 Nf6 4.e5 Nfd7 5.Bd3 f6 6.Qh5+
pfeile: [%cal Gh5e8]
text: Die Dame gibt Schach. Der König muss nach e7, denn ...g6 scheitert am Läufer d3.
```

## Welcher Plan wann?
Entscheidend ist, ob Schwarz im dritten Zug e4 oder d4 angreift. Geht sein Springer nach f6, baust du die Kette aus Schritt 2 bis 4.
### Er spielt ...c5 und nimmt mit dem Bauern zurück
Dann bekommt er einen einzelnen Bauern auf d5, und du stellst dich davor.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 c5 4.exd5 exd5 5.Ngf3 Nc6 6.Bb5 Bd6 7.dxc5 Bxc5 8.O-O Ne7 9.Nb3
pfeile: [%cal Gb3c5] [%csl Yd4,Yd5]
text: Der Springer greift den Läufer c5 an. Später blockiert er von d4 aus den einzelnen Bauern d5.
```

### Er spielt ...c5 und nimmt mit der Dame zurück
Dann gewinnst du Zeit gegen die Dame und holst d4 in Ruhe zurück.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 c5 4.exd5 Qxd5 5.Ngf3 cxd4 6.Bc4 Qd6 7.O-O Nf6 8.Nb3
pfeile: [%cal Gb3d4,Gf3d4]
text: Beide Springer greifen d4 an. Dein König ist schon rochiert, der schwarze steht noch in der Mitte.
```

### Er tauscht auf e4
Dann gibt es keine Kette, aber du hast mehr Raum und entwickelst dich frei.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 dxe4 4.Nxe4 Nd7 5.Nf3 Ngf6 6.Nxf6+ Nxf6 7.Bd3
pfeile: [%cal Gd3h7] [%csl Yd4]
text: Dein Bauer d4 sichert dir Raum in der Mitte. Der Läufer zielt auf h7.
```

## Bauernstruktur und Hebel
Lässt Schwarz d4 in Ruhe, greifst du mit f4 und f5 an.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 Nf6 4.e5 Nfd7 5.Bd3 c5 6.c3 Nc6 7.Ne2 cxd4 8.cxd4 Nb6 9.O-O Bd7 10.f4
pfeile: [%cal Gf4f5] [%csl Ye6]
text: Der f-Bauer will weiter nach f5. Dort greift er e6 an, die Stütze von d5.
```

## Was Schwarz will
Er sammelt Figuren gegen d4 und greift dann mit ...f6 auch e5 an.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 Nf6 4.e5 Nfd7 5.Bd3 c5 6.c3 Nc6 7.Ne2 Qb6 8.Nf3 cxd4 9.cxd4
pfeile: [%cal Rb6d4,Rc6d4,Rf7f6]
text: Dame und Springer drücken auf d4. Mit f6 will Schwarz zusätzlich e5 auflösen.
```

## Stärken
Der Läuferzug nach b4, der gegen den Springer auf c3 so lästig ist, bringt hier nichts.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 Bb4 4.c3
pfeile: [%cal Gc3b4]
text: c3 greift den Läufer an und stützt zugleich d4. Schwarz hat einen Zug verloren.
```

## Schwächen
Der Springer auf d2 steht zunächst deinen eigenen Figuren im Weg.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 c5
pfeile: [%cal Rc5d4] [%csl Yd1,Yc1]
text: Auf d2 verstellt er der Dame d1 den Blick auf d4 und sperrt den Läufer c1 ein.
```

## Langfristige Chancen
Gegen den einzelnen Bauern d5 hast du auch im Endspiel ein klares Ziel.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 c5 4.exd5 exd5 5.Ngf3 Nf6 6.Bb5+ Bd7 7.Bxd7+ Nbxd7 8.O-O Be7 9.dxc5 Nxc5 10.Nb3
pfeile: [%cal Gb3d4] [%csl Yd5]
text: Kein Bauer kann d5 decken. Dein Springer kann sich auf d4 davorstellen.
```

## Risiken
Hat die Dame auf d5 geschlagen, darfst du d4 nicht sofort zurücknehmen.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 c5 4.exd5 Qxd5 5.Ngf3 cxd4 6.Nxd4
pfeile: [%cal Rd5d4]
text: Dein Springer d2 verstellt der Dame den Weg. Darum ist d4 ungedeckt, und du verlierst eine Figur.
```

## Praxis statt Engine
Greift Schwarz im dritten Zug mit ...c5 an, sieht die Engine fast ein Gleichgewicht, höchstens 0,3 für dich. Deine Züge findest du aber leichter.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 c5 4.exd5 exd5 5.Ngf3 Nc6 6.Bb5 Bd6 7.dxc5 Bxc5 8.O-O Ne7 9.Nb3 Bd6 10.Re1
pfeile: [%cal Ge1e7,Gb5c6]
text: Der Turm drückt auf der offenen Linie gegen e7, der Läufer gegen c6. Deine Figuren haben klare Aufgaben.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e6 2.d4 d5 3.Sd2 Le7 4.Ld3 c5 5.dxc5 Sf6 6.De2 a5 7.Sgf3: **7...Lxc5?** Antwort: **8.exd5** (+1,1 für dich, Häufigkeit etwa 87 %). Nach ...Dxd5 kommt Se4 mit Angriff auf c5.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 c5 4.exd5 cxd4 5.Lb5+ Ld7 6.dxe6: **6...Lxb5?** Antwort: **7.exf7+** (+3,1 für dich, Häufigkeit etwa 57 %). Der König muss ins Freie.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 Sf6 4.e5 Sfd7 5.Ld3 f6 6.Dh5+: **6...g6?** Antwort: **7.Lxg6+** (+4,2 für dich, Häufigkeit etwa 55 %). Nach ...hxg6 nimmt die Dame den Turm h8.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 dxe4 4.Sxe4 Dd5 5.Ld3 f5 6.Sg3: **6...Dxg2?** Antwort: **7.Sf3** (+4,3 für dich, Häufigkeit etwa 52 %). Die Dame ist fast gefangen.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 c5 4.exd5 Dxd5 5.Sgf3 cxd4 6.Lc4 Dd8 7.0-0 Sc6 8.Sb3: **8...e5?** Antwort: **9.Te1** (+2,4 für dich, Häufigkeit etwa 48 %). Der Bauer e5 ist an den König gefesselt.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 c5 4.exd5 Dxd5 5.Sgf3 cxd4 6.Lc4 Dh5 7.0-0: **7...Ld6?** Antwort: **8.Se4** (+2,7 für dich, Häufigkeit etwa 28 %). Du jagst den Läufer und bist weit voraus.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 dxe4 4.Sxe4 Dd5 5.Ld3: **5...Dxd4?** Antwort: **6.Lb5+** (+5,5 für dich, Häufigkeit etwa 28 %). Das Schach öffnet die d-Linie, die Dame fällt.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 c5 4.exd5 Dxd5 5.Sgf3 cxd4 6.Lc4 Dd6 7.0-0 Sf6 8.Sb3: **8...e5?** Antwort: **9.Te1** (+2,7 für dich, Häufigkeit etwa 25 %). Der Bauer e5 ist an den König gefesselt.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 c5 4.exd5 exd5 5.Sgf3 Sf6 6.Lb5+ Ld7 7.Lxd7+ Sbxd7 8.0-0: **8...cxd4?** Antwort: **9.Te1+** (+1,4 für dich, Häufigkeit etwa 25 %). Schwarz kommt nicht bequem zur Rochade.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 c5 4.exd5 Dxd5 5.Sgf3 cxd4 6.Lc4 Dd6 7.0-0: **7...e5?** Antwort: **8.Sxe5** (+5,7 für dich, Häufigkeit etwa 17 %). Nach ...Dxe5 gewinnt Te1 die Dame.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 b6 4.Sgf3 Lb7 5.Lb5+ Lc6 6.Ld3 dxe4 7.Sxe4: **7...f5?** Antwort: **8.Seg5** (+5,4 für dich, Häufigkeit etwa 12 %). Der Springer greift den schwachen Bauern e6 an.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 dxe4 4.Sxe4 Le7 5.Sf3 Sf6 6.Sxf6+ Lxf6 7.Ld3: **7...Lxd4?** Antwort: **8.Sxd4** (+5,6 für dich, Häufigkeit etwa 12 %). Nach ...Dxd4 gewinnt Lb5+ die Dame.
