> Du lässt Schwarz einen Bauern nach d5 stellen und greifst ihn mit c4 an. Er muss vorrücken, schlagen oder decken, und danach richtest du dich.

```brett
züge: 1.Nf3 d5 2.c4
pfeile: [%cal Gc4d5,Rd5d4,Rd5c4]
text: c4 greift d5 an. Der Bauer kann nach d4 vorgehen, auf c4 schlagen oder gedeckt stehen bleiben.
```

## 1. Erst beobachten, dann angreifen
Der Springer kontrolliert die Mitte, ohne dass du dort schon einen Bauern festlegst.

```brett
züge: 1.Nf3 d5
pfeile: [%cal Gf3e5,Gf3d4]
text: Der Springer bewacht e5 und d4. Schwarz kann ...e5 nicht einfach spielen, und du hast dich noch nicht festgelegt.
```

## 2. Rückt er vor, greifst du wieder an
Auf d4 nimmt der Bauer Raum, aber noch stützt ihn kein anderer Bauer. Darum folgt sofort e3.

```brett
züge: 1.Nf3 d5 2.c4 d4 3.e3
pfeile: [%cal Ge3d4,Gf3d4]
text: Bauer und Springer greifen d4 an. Schwarz muss den Bauern stützen oder tauschen.
```

### Was wäre, wenn du d4 gleich mit dem Springer schlägst?
Dann verlierst du ihn für einen Bauern.

```brett
züge: 1.Nf3 d5 2.c4 d4 3.Nxd4
pfeile: [%cal Rd8d4]
text: Die Dame deckt d4 von d8 aus und schlägt zurück. Erst mit e3 greift auch ein Bauer an.
```

### Was wäre, wenn seine Dame auf d4 landet?
Dann steht sie mitten im Brett, und du entwickelst dich mit Angriffen auf sie.

```brett
züge: 1.Nf3 d5 2.c4 d4 3.e3 Nc6 4.exd4 Nxd4 5.Nxd4 Qxd4 6.Nc3
pfeile: [%cal Gc3b5] [%csl Yd4,Yc7]
text: Der Springer kann später nach b5. Von dort trifft er die Dame auf d4 und den Bauern c7.
```

## 3. Schlägt er, gehört dir die Mitte
Nimmt der Bauer auf c4, verlässt er die Mitte. Du holst ihn zurück und hast dort mehr Bauern.

```brett
züge: 1.Nf3 d5 2.c4 dxc4 3.e3 Nf6
pfeile: [%cal Gf1c4] [%csl Yd2,Ye3]
text: Der Läufer holt den Bauern und steht gleich gut. Du hast noch die Bauern d2 und e3 für die Mitte, Schwarz nur den e-Bauern.
```

### Was wäre, wenn er c4 mit ...b5 festhält?
Dann greifst du die Kette von der Seite an.

```brett
züge: 1.Nf3 d5 2.c4 dxc4 3.e3 b5 4.a4
pfeile: [%cal Ga4b5,Gf1c4]
text: a4 greift b5 an. Geht dieser Bauer weg oder wird er getauscht, verliert c4 seine Stütze.
```

## 4. Deckt er, erhöhst du den Druck
Steht d5 fest, bringst du beide Läufer auf die langen Diagonalen. Der König ist vorher sicher.

```brett
züge: 1.Nf3 d5 2.c4 e6 3.g3 Nf6 4.Bg2 Be7 5.O-O O-O 6.b3 c5 7.Bb2
pfeile: [%cal Gb3c4,Gc4d5,Gb2e5]
text: b3 deckt c4, das weiter auf d5 drückt. Der Läufer b2 bewacht e5, damit ...e5 schwer wird.
```

### Was wäre, wenn du statt b3 den Springer nach c3 stellst?
Dann kommt ...d4 mit Zeitgewinn.

```brett
züge: 1.Nf3 d5 2.c4 e6 3.g3 Nf6 4.Bg2 Be7 5.O-O O-O 6.Nc3 d4
pfeile: [%cal Rd4c3]
text: Der Bauer greift den Springer an und nimmt Raum. Warte mit diesem Zug, bis d4 besser bewacht ist.
```

## Welcher Plan wann?
Schau, was mit dem Bauern auf d5 passiert ist.
### Er steht auf d4 und wird von ...c5 gestützt
Dann tauschst du auf d4 und spielst am Damenflügel.

```brett
züge: 1.Nf3 d5 2.c4 d4 3.e3 c5 4.exd4 cxd4 5.d3 Nc6 6.g3 Nf6 7.Bg2 e5 8.O-O Be7 9.a3
pfeile: [%cal Ga3b4,Gb2b4]
text: a3 bereitet b4 vor. Dort gewinnst du Raum und bringst deine Bauern ins Rollen.
```

### Er deckt mit ...c6 und spielt den Läufer nach f5
Dann nimmst du seinen Figuren mit d3 das Feld e4.

```brett
züge: 1.Nf3 d5 2.c4 c6 3.b3 Nf6 4.g3 Bf5 5.Bg2 e6 6.O-O Nbd7 7.Bb2 Be7 8.d3
pfeile: [%cal Gd3e4] [%csl Yf5,Yf6]
text: Läufer f5 und Springer f6 schauen beide auf e4. Der Bauer d3 bewacht das Feld, dort steht keine Figur sicher.
```

### Er deckt mit dem Springer von f6
Dann tauschst du auf d5, und er hat keinen Bauern mehr dort.

```brett
züge: 1.Nf3 d5 2.c4 Nf6 3.cxd5 Nxd5
pfeile: [%cal Ge2e4] [%csl Yd5]
text: Statt eines Bauern steht ein Springer auf d5. Ihn kannst du später mit e4 vertreiben.
```

### Er spielt gar kein ...d5
Dann nimmst du am Damenflügel Raum mit b4.

```brett
züge: 1.Nf3 Nf6 2.c4 g6 3.g3 Bg7 4.Bg2 O-O 5.O-O d6 6.Nc3 e5 7.d3
pfeile: [%cal Ga1b1,Gb2b4]
text: Der Turm geht nach b1 und stützt b4. Schwarz spielt am Königsflügel, du auf der anderen Seite.
```

## Bauernstruktur und Hebel
Dein später Hebel ist d4. Er kommt, wenn deine Figuren stehen und d5 getauscht ist.

```brett
züge: 1.Nf3 d5 2.c4 e6 3.g3 Nf6 4.Bg2 Be7 5.O-O O-O 6.b3 c5 7.Bb2 Nc6 8.e3 b6 9.Nc3 Bb7 10.cxd5 Nxd5 11.Nxd5 exd5 12.d4
pfeile: [%cal Gd4c5] [%csl Yd5]
text: d4 greift c5 an. Tauscht Schwarz auf d4, bleibt sein Bauer d5 ohne Nachbarn und wird zum Ziel.
```

## Was Schwarz will
Er möchte mit Bauern auf d4 und e5 Raum gewinnen und deine Figuren einengen.

```brett
züge: 1.Nf3 d5 2.c4 d4 3.e3 c5 4.exd4 cxd4 5.d3 Nc6 6.g3 Nf6 7.Bg2 e5
pfeile: [%cal Re5d4,Rd4c3]
text: e5 stützt den Bauern d4. Dieser nimmt deinem Springer b1 das Feld c3.
```

## Stärken
Du bleibst beweglich und kannst jederzeit in andere Eröffnungen wechseln.

```brett
züge: 1.Nf3 d5 2.c4 e6 3.g3 Nf6 4.Bg2 Be7 5.O-O O-O 6.d4
pfeile: [%csl Yc4,Yd4,Yg2]
text: Mit d4 wird daraus Katalanisch. Die Bauern c4 und d4 kämpfen um die Mitte, der Läufer g2 unterstützt sie.
```

## Schwächen
Weil du die Mitte nicht sofort besetzt, entwickelt sich Schwarz leichter.

```brett
züge: 1.Nf3 d5 2.c4 c6 3.e3 Nf6 4.b3 Bf5
pfeile: [%cal Rf5d3,Re7e6]
text: Der Läufer ist schon draußen. Erst danach zieht Schwarz ...e6 und sperrt ihn deshalb nicht ein.
```

## Langfristige Chancen
Der Läufer g2 wird stark, sobald der Springer f3 wegzieht und die Mitte offen ist.

```brett
züge: 1.Nf3 c5 2.c4 Nc6 3.Nc3 g6 4.g3 Bg7 5.Bg2 Nf6 6.O-O O-O 7.d4 cxd4 8.Nxd4 Nxd4 9.Qxd4
pfeile: [%cal Gg2b7]
text: Die Diagonale ist frei. Der Läufer drückt auf b7, und der Läufer c8 muss den Bauern bewachen.
```

## Risiken
Auch am Damenflügel darfst du nicht blind vorgehen.

```brett
züge: 1.Nf3 d5 2.c4 Nf6 3.cxd5 Nxd5 4.g3 g6 5.Bg2 Nb6 6.O-O Bg7 7.d3 O-O 8.Nc3 Nc6 9.a3 e5 10.b4
pfeile: [%cal Re5e4] [%csl Yc3]
text: Hier kommt b4 zu früh. ...e4 greift f3 an und öffnet dem Läufer g7 die Diagonale bis c3.
```

## Praxis statt Engine
Die Engine sieht Gleichstand. Viele Gegner kennen diese Stellungen kaum und entwickeln einen Läufer zu sorglos.

```brett
züge: 1.Nf3 d5 2.c4 dxc4 3.e3 Nf6 4.Bxc4 Bg4
pfeile: [%cal Gc4f7,Gf3e5]
text: Der Läufer opfert sich auf f7. Danach gibt der Springer auf e5 Schach und holt den Läufer g4.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.Sf3 d5 2.c4 dxc4 3.e3 Sf6 4.Lxc4: **4...Lg4?** Antwort: **5.Lxf7+ Kxf7 6.Se5+ Ke8 7.Sxg4** (+2,3 für dich, Häufigkeit etwa 17 %). Der Springer gabelt König und Läufer.
