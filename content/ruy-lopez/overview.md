> Alles beginnt bei e5: Du bedrohst den Bauern, bis Schwarz ihn fest deckt. Dann nimmst du die Mitte mit c3 und d4, danach kommt der Königsflügel.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 d6
pfeile: [%cal Gf3e5,Gc2c3,Gd2d4]
text: Der Springer drückt auf e5. Mit c3 und d4 baust du danach deine Mitte.
```

## 1. Druck auf e5
Nur der Springer c6 deckt e5, also greifst du ihn an.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5
pfeile: [%cal Gb5c6,Gf3e5,Rc6e5]
text: Der Läufer greift den einzigen Verteidiger von e5 an.
```

### Warum nicht sofort nehmen?
Weil dein e4 noch ungedeckt ist.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Bxc6 dxc6 5.Nxe5 Qd4
pfeile: [%cal Rd4e5,Rd4e4]
text: Zu früh: Die Dame greift den Springer e5 und den Bauern e4 an, der Bauer ist wieder weg.
```

### Ab wann droht es wirklich?
Sobald der Turm e4 deckt. Darum spielt Schwarz jetzt ...b5.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1
pfeile: [%cal Ge1e4,Ga4c6,Gf3e5]
text: e4 ist gedeckt: Tauschst du auf c6, nimmt der Springer danach e5 umsonst.
```

## 2. Die Mitte: c3, h3, d4
Mit ...d6 steht e5 fest. Jetzt willst du d4, aber die Reihenfolge zählt.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 d6 8.c3 O-O 9.h3
pfeile: [%cal Gd2d4,Gb3c2,Gh3g4]
text: c3 bereitet d4 vor und macht c2 für den Läufer frei. h3 nimmt Schwarz das Feld g4.
```

### Was wäre, wenn du c3 weglässt?
Dann läuft dein Läufer in eine alte Falle.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 d6 8.d4 Nxd4 9.Nxd4 exd4 10.Qxd4 c5
pfeile: [%cal Rc5d4,Rc5c4] [%csl Yb3]
text: Die Dame muss weg, dann fängt der c-Bauer auf c4 den Läufer b3.
```

### Was wäre, wenn du h3 weglässt?
Dann fesselt Schwarz den Springer, der d4 deckt.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 d6 8.c3 O-O 9.d4 Bg4
pfeile: [%cal Rg4f3,Rc6d4,Re5d4]
text: Spielbar, aber d4 steht sofort unter Druck.
```

## 3. Der Springer wandert
Steht die Mitte, bringst du den Springer b1 nach g3: über d2 und f1.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 d6 8.c3 O-O 9.h3 Nb8 10.d4 Nbd7 11.Nbd2
pfeile: [%cal Gd2f1] [%csl Yg3,Yf5]
text: Der Springer geht über f1 nach g3. Von dort zielt er auf f5.
```

### Wenn f5 zu ist
Dann wechselst du die Seite: b5 ist seit ...b5 dein zweites Ziel.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 d6 8.c3 O-O 9.h3 Nb8 10.d4 Nbd7 11.Nbd2 Bb7 12.Bc2 Re8 13.Nf1 Bf8 14.Ng3 g6 15.a4
pfeile: [%cal Ga4b5,Rg6f5]
text: Der Bauer g6 nimmt dir f5. Also greifst du mit a4 den Bauern b5 an.
```

## Welcher Plan wann?
Schau, was Schwarz mit e5 macht.
### Er hält e5
Dann hältst du die Spannung und bringst den Springer nach g3.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 d6 8.c3 O-O 9.h3 Nb8 10.d4
pfeile: [%cal Gd4e5,Gb1d2] [%csl Yg3]
text: d4 drückt auf e5. Der Springer geht über d2 und f1 nach g3.
```

### Sein Läufer steht auf c5
Dann gewinnt d4 ein Tempo.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O b5 6.Bb3 Bc5 7.c3 d6 8.d4
pfeile: [%cal Gd4c5,Gd4e5]
text: Ein Bauer greift zwei Ziele an: den Läufer c5 und den Bauern e5.
```

### Er gibt e5 auf
Dann schlägst du mit dem c-Bauern zurück und hast die ganze Mitte.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 g6 4.c3 a6 5.Ba4 Bg7 6.d4 exd4 7.cxd4
pfeile: [%csl Yd4,Ye4]
text: Deine Bauern auf d4 und e4 nehmen Schwarz den Raum.
```

### Du tauschst auf c6
Dann willst du Figuren tauschen, denn das Bauernendspiel ist gut für dich.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Bxc6 dxc6 5.O-O f6 6.d4 exd4 7.Nxd4
pfeile: [%csl Ye4,Yf2,Yg2,Yh2,Yc6,Yc7]
text: Du hast rechts vier Bauern gegen drei. Sein Mehrbauer links zählt wenig, weil c6 und c7 hintereinander stehen.
```

## Was Schwarz will
Mit ...c5 greift er d4 an, mit ...d5 will er die Mitte sprengen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O 8.c3 d5
pfeile: [%cal Rd5e4] [%csl Yb1,Yc1,Ya1]
text: Schwarz opfert einen Bauern, weil bei dir b1, c1 und a1 noch nicht im Spiel sind.
```

## Stärken
Du spielst in fast jeder Linie denselben Plan.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.d3 Bc5 5.c3 O-O 6.O-O d6 7.Nbd2 a6 8.Ba4 Ba7 9.h3 Ne7 10.Re1 Ng6 11.Nf1 Re8 12.Ng3
pfeile: [%cal Gg3f5] [%csl Yf5]
text: Auch hier steht der Springer am Ende auf g3 und schaut nach f5.
```

## Schwächen
In der Berliner Mauer verschwinden die Damen früh, dein Angriff mit ihnen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 5.d4 Nd6 6.Bxc6 dxc6 7.dxe5 Nf5 8.Qxd8+ Kxd8
pfeile: [%csl Yd8]
text: Der König auf d8 darf nicht mehr rochieren, steht ohne Damen aber sicher.
```

## Langfristige Chancen
Hat Schwarz auf c6 Doppelbauern, arbeitet das Endspiel für dich.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 5.d4 Nd6 6.Bxc6 dxc6 7.dxe5 Nf5 8.Qxd8+ Kxd8 9.Nc3 Ke8 10.h3 h5 11.Bf4 Be7 12.Rad1
pfeile: [%csl Ye5,Yf2,Yg2,Yh3]
text: Vier Bauern (e5, f2, g2, h3) gegen drei: Daraus wird später ein Freibauer.
```

## Risiken
Zwei Gefahren kommen immer wieder.
### Dein Läufer auf b3
Schwarz will ihn mit dem Springer tauschen oder mit den Bauern fangen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 d6 8.c3 O-O 9.h3 Na5
pfeile: [%cal Ra5b3,Gb3c2]
text: Der Springer greift b3 an. Weil c3 gespielt ist, kann der Läufer nach c2.
```

### Der Marshall-Angriff
Schwarz gibt einen Bauern und zielt auf deinen König. Mit a4 statt c3 im achten Zug gehst du dem aus dem Weg.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O 8.c3 d5 9.exd5 Nxd5 10.Nxe5 Nxe5 11.Rxe5 c6 12.d4 Bd6 13.Re1 Qh4
pfeile: [%cal Rh4h2,Rd6h2]
text: Dame und Läufer zielen beide auf h2. Nur g3 hilft.
```

## Praxis statt Engine
Unter 1800 Elo brauchst du keine 20 Züge Theorie. c3, d4 und der Weg des Springers nach g3 genügen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 d6 8.c3 O-O 9.h3 Nb8 10.d4 Nbd7
pfeile: [%cal Gb1d2] [%csl Yf1,Yg3]
text: Deine Bauern stehen schon auf c3 und d4. Jetzt geht der Springer über d2 und f1 nach g3.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.Lxc6 dxc6 5.0-0 f6 6.d4 exd4 7.Sxd4: **7...Lc5?** Antwort: **8.Dh5+ g6 9.Dxc5** (+8,2 für dich, Häufigkeit etwa 46 %). Doppelangriff auf König und Läufer.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.La4 Sf6 5.0-0 Sxe4 6.d4 b5 7.Lb3 d5 8.dxe5: **8...Lg4?** Antwort: **9.Dxd5 Dxd5 10.Lxd5** (+7,3 für dich, Häufigkeit etwa 21 %). Der Läufer greift c6 und e4 an.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Lc5 4.0-0 d6 5.c3: **5...Sf6?** Antwort: **6.d4 Lb6 7.d5** (+5,1 für dich, Häufigkeit etwa 19 %). Der Springer c6 ist gefesselt und fällt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.La4 Sf6 5.0-0 Sxe4 6.d4 b5 7.Lb3: **7...d6?** Antwort: **8.Ld5** (+4,0 für dich, Häufigkeit etwa 17 %). Doppelangriff auf c6 und e4.
