> Deine Bauern d4 und e5 engen Schwarz ein. Er greift d4 an, du hältst ihn fest. Gelingt das, gehört dir der Raum an beiden Flügeln.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3
pfeile: [%cal Gc3d4,Gf3d4,Rc6d4]
text: Der Springer c6 drückt auf d4. Bauer c3 und Springer f3 halten dagegen, denn d4 trägt e5.
```

## 1. e5 macht es eng
Mit e5 legst du die Mitte fest. Schwarz muss sich um deine Bauern herum entwickeln.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5
pfeile: [%cal Ge5f6] [%csl Yf6,Yc8]
text: e5 bewacht f6, das beste Feld für den Springer g8. Der Läufer c8 bleibt hinter e6 eingesperrt.
```

### Warum nicht auf c5 schlagen?
Weil du damit die Stütze von e5 selbst entfernst.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.dxc5 Nc6 5.Nf3 Bxc5
pfeile: [%cal Rc5f2,Rc6e5]
text: Der Läufer kommt mit einem Zug nach c5 und zielt auf f2. Der Springer greift e5 an, dem jetzt d4 fehlt.
```

## 2. d4 bekommt eine Stütze
e5 steht nur so fest wie d4. Darum antwortest du auf ...c5 mit c3.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3
pfeile: [%cal Rc5d4,Gc3d4]
text: Schlägt Schwarz auf d4, nimmst du mit dem c-Bauern zurück. So steht dort wieder ein Bauer.
```

### Was wäre, wenn du den Springer nach c3 stellst?
Dann kann kein Bauer zurückschlagen, und deine Dame muss auf d4 nehmen.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.Nc3 cxd4 5.Qxd4 Nc6
pfeile: [%cal Rc6d4,Rc6e5]
text: Der Springer greift die Dame an und gewinnt Zeit. Er trifft auch e5, das kein Bauer mehr stützt.
```

## 3. Vertreibe einen Angreifer
c3 allein reicht nicht, denn Schwarz sammelt Figuren gegen d4. Du kannst nicht jede aufwiegen, also jagst du die Dame.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.a3 cxd4 7.cxd4 Nge7 8.Nc3 Nf5 9.Na4
pfeile: [%cal Ga4b6,Rf5d4,Rc6d4]
text: Der Springer greift die Dame b6 an. Geht sie weg, bleiben gegen d4 nur noch die Springer c6 und f5.
```

### Was wäre, wenn du einfach weiterentwickelst?
Dann zählt Schwarz drei Angreifer und du nur zwei Verteidiger: Dame und Springer f3.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.a3 cxd4 7.cxd4 Nge7 8.Nc3 Nf5 9.Be2
pfeile: [%cal Rf5d4,Rc6d4,Rb6d4]
text: Zwei Springer und die Dame zielen auf d4. Der Bauer geht verloren.
```

### Wozu war a3 gut?
Die Dame könnte mit Schach nach a5 ausweichen. Dank a3 hast du darauf eine starke Antwort.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.a3 cxd4 7.cxd4 Nge7 8.Nc3 Nf5 9.Na4 Qa5+ 10.b4
pfeile: [%cal Gb4a5,Ga3b4]
text: b4 stoppt das Schach und greift die Dame an. Der Bauer a3 deckt b4.
```

### Was wäre, wenn dein Läufer auf d3 steht?
Dann verdeckt er deiner Dame den Blick auf d4. Nimmt die schwarze Dame dort zu früh, schnappt aber eine Falle zu.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.Bd3 cxd4 7.cxd4 Nxd4 8.Nxd4 Qxd4
pfeile: [%cal Gd3b5,Gd1d4]
text: Der Läufer gibt auf b5 Schach und macht die d-Linie frei. Danach schlägt deine Dame auf d4.
```

## 4. Jetzt nutzt du den Raum
Ist die Dame vertrieben, hält d4. Nun gehen deine Bauern gegen den Springer f5 vor.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.a3 cxd4 7.cxd4 Nge7 8.Nc3 Nf5 9.Na4 Qc7 10.Be2 Bd7 11.O-O Be7
pfeile: [%cal Gg2g4] [%csl Yf5]
text: g4 vertreibt den Springer von f5. Damit verliert Schwarz noch einen Angreifer gegen d4.
```

## Welcher Plan wann?
Schau, welche Figur Schwarz zuerst gegen d4 oder e5 schickt.
### Die Dame kommt nach b6
Dann nimmst du mit a3 und b4 Raum am Damenflügel.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.a3 Bd7 7.b4 cxd4 8.cxd4 Rc8 9.Bb2
pfeile: [%cal Gb2d4] [%csl Yb4]
text: Der Bauer b4 hat das Feld b2 geräumt. Von dort deckt dein Läufer d4 ein weiteres Mal.
```

### Der Läufer kommt nach d7
Dann bleibt Zeit, d4 mit dem zweiten Springer zu decken.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Bd7 6.Be2 Qb6 7.O-O cxd4 8.cxd4 Nge7 9.Na3
pfeile: [%cal Ga3c2] [%csl Yd4]
text: Der Springer geht von a3 nach c2. Dort deckt er d4 und steht keiner Figur im Weg.
```

### Der Springer geht nach g6
Dann greift er e5 an statt d4, und du jagst ihn mit dem h-Bauern.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 Nc6 4.c3 Nge7 5.Nf3 Ng6 6.h4
pfeile: [%cal Gh4h5,Rg6e5]
text: h5 vertreibt den Springer g6, bevor er e5 lästig wird.
```

### Er spielt sofort ...c5
Ohne Bauer auf d5 gibt es keine Kette. Du nimmst den Raum dann mit d5.

```brett
züge: 1.e4 e6 2.d4 c5
pfeile: [%cal Gd4d5] [%csl Yc6]
text: Der Bauer geht an c5 vorbei. Auf d5 nimmt er dem Springer b8 das Feld c6.
```

## Bauernstruktur und Hebel
Schwarz hat zwei Hebel: ...c5 gegen d4 und ...f6 gegen e5. Auf ...f6 darfst du oft tauschen.

```brett
züge: 1.e4 e6 2.d4 c6 3.Nf3 d5 4.e5 c5 5.c3 Nc6 6.Bd3 Nge7 7.O-O cxd4 8.cxd4 f6 9.exf6 gxf6
pfeile: [%cal Gf1e1] [%csl Ye6]
text: Der f-Bauer deckt e6 nicht mehr, der Bauer ist jetzt schwach. Dein Turm zielt von e1 aus darauf.
```

## Was Schwarz will
Er tauscht auf d4 und bringt den zweiten Springer an den Bauern.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.a3 cxd4 7.cxd4 Nge7
pfeile: [%cal Re7f5,Rb6d4,Rc6d4]
text: Dame und Springer c6 zielen schon auf d4. Über f5 kommt der dritte Angreifer.
```

## Stärken
Wer wenig Raum hat, steht sich selbst im Weg.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 Nc6 4.c3 Nge7 5.Nf3 Ng6 6.h4 f6 7.h5 Nge7
pfeile: [%csl Yc8,Yf8]
text: Der Springer e7 verstellt den Läufer f8, der Bauer e6 den Läufer c8. Beide kommen kaum ins Spiel.
```

### Auch der Läufer hilft d4
Tauscht Schwarz früh auf d4, steht seine Dame noch nicht auf b6. Dann ist b5 frei für dich.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 cxd4 5.cxd4 Nc6 6.Nf3 Nge7 7.Nc3 Nf5 8.Bb5
pfeile: [%cal Gb5c6] [%csl Yd4]
text: Dein Läufer fesselt den Springer c6 an den König. Er darf nicht mehr auf d4 schlagen.
```

## Schwächen
Deine Kette entsteht erst, wenn Schwarz ...d5 spielt. Bleibt der Zug aus, etwa nach 2...b6, hältst du erst einmal e4.

```brett
züge: 1.e4 e6 2.d4 b6 3.Nc3 Bb7 4.Nf3 Bb4 5.Bd3
pfeile: [%cal Gd3e4,Rb7e4,Rb4c3]
text: Der Läufer b7 zielt auf e4, der andere fesselt den Springer c3. Darum deckt dein Läufer von d3 aus e4.
```

## Langfristige Chancen
Tauschst du den Springer auf f5, bekommt Schwarz eine Schwäche für das Endspiel.

```brett
züge: 1.e4 e6 2.d4 c6 3.Nf3 d5 4.e5 c5 5.c3 Nc6 6.Bd3 Nge7 7.O-O cxd4 8.cxd4 Nf5 9.Bxf5 exf5
pfeile: [%cal Gb1c3] [%csl Yd5]
text: Der e-Bauer musste nach f5. Kein Bauer deckt mehr d5, und dein Springer greift ihn von c3 aus an.
```

## Risiken
Zwei Wege geben d4 zu leicht her.
### Das Bauernopfer mit Läufer d3
Steht sein Läufer schon auf d7, gibt es kein Schach auf b5. d4 geht verloren, und dein Angriff ist den Bauern objektiv nicht ganz wert.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.Bd3 cxd4 7.cxd4 Bd7 8.O-O Nxd4 9.Nxd4 Qxd4 10.Nc3
pfeile: [%cal Rd4e5] [%csl Yd7]
text: Der Läufer d7 verhindert die Falle auf b5. Die Dame kann sogar noch e5 nehmen.
```

### f4 zu früh
f4 stützt nur e5. Angegriffen wird aber d4.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.f4 Qb6 6.Nf3 Nh6
pfeile: [%cal Rh6f5] [%csl Yd4]
text: Der Springer kommt schnell nach f5 und greift d4 an. Dein Zug f4 hilft dort nicht.
```

## Praxis statt Engine
Dein Vorteil ist klein, aber leicht zu spielen. Zähle vor jedem Zug, wer d4 angreift und wer ihn deckt.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.a3 cxd4 7.cxd4 Nge7 8.Nc3 Nf5 9.Na4 Qc7 10.Be2
pfeile: [%csl Yc6,Yf5,Yf3,Yd1]
text: Zwei Angreifer auf c6 und f5, zwei Verteidiger auf f3 und d1. d4 hält, du kannst in Ruhe rochieren.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Sc6 5.Sf3 Db6 6.Ld3 cxd4 7.cxd4 Sxd4 8.Sxd4: **8...Ld7?** Antwort: **9.Sf3** (+6,2 für dich, Häufigkeit etwa 10 %). Du bringst den Springer zurück und behältst die Mehrfigur.
- Nach 1.e4 e6 2.d4 b6 3.Sc3 Lb7 4.Sf3 Lb4 5.Ld3 Sf6 6.De2 d5 7.e5 Se4 8.Ld2: **8...0-0?** Antwort: **9.Sxe4 dxe4 10.Lxe4** (+2,5 für dich, Häufigkeit etwa 10 %). Du gewinnst einen Bauern.
