> Nimm Weiß mit ...f5 das Feld e4. Bring dann deinen König in Sicherheit und schick die Dame über e8 zum Königsflügel.

```brett
züge: 1.d4 f5 2.Nf3 Nf6 3.g3 e6 4.Bg2 Be7 5.O-O O-O 6.c4 d6 7.Nc3 Qe8 8.Qc2 Qh5
pfeile: [%cal Gf5e4,Gf6e4,Gh5h2]
text: Bauer und Springer bewachen e4. Die Dame ist auf h5 angekommen und schaut auf h2.
```

## 1. Das Feld e4 besetzen, bevor Weiß es tut
Weiß hat d4 gespielt und möchte e4 folgen lassen. Dein f-Bauer kommt ihm zuvor, und der Springer hilft ihm.

```brett
züge: 1.d4 f5 2.c4 Nf6 3.Nc3
pfeile: [%cal Gf5e4,Gf6e4,Rc3e4]
text: Weiß hat einen Wächter für e4, du hast zwei. Darum kommt der weiße e-Bauer vorerst nicht dorthin.
```

### Was wäre, wenn Weiß trotzdem sofort e4 spielt?
Dann nimmst du den Bauern und entwickelst den Springer nach f6. Den Bauern mit ...d5 festzuhalten, geht schief.

```brett
züge: 1.d4 f5 2.e4 fxe4 3.Nc3 d5 4.Qh5+
pfeile: [%cal Rh5e8,Rh5d5]
text: Die Dame gibt dem König e8 Schach und schaut zugleich nach d5. Stellst du den g-Bauern dazwischen, nimmt sie d5.
```

## 2. Der Preis: erst der König
Der f-Bauer fehlt nun vor deinem König. Darum kommen Springer, Läufer und Rochade vor jedem Angriff.

```brett
züge: 1.d4 f5 2.c4 Nf6 3.g3 e6 4.Bg2 Be7 5.Nc3
pfeile: [%cal Gf6h5,Ge8g8]
text: Der Springer f6 bewacht h5 und verhindert dort später ein Damenschach. Jetzt rochierst du nach g8.
```

### Was wäre, wenn du den Läufer g5 mit Bauern jagst?
Mit ...h6 und ...g5 reißt du die letzten Bauern vor dem König weg. Nimmst du den Läufer auch noch, ist es aus.

```brett
züge: 1.d4 f5 2.Bg5 h6 3.Bh4 g5 4.e4 gxh4 5.Qh5#
pfeile: [%cal Rh5e8]
text: Matt: Zwischen Dame und König steht nichts mehr, und kein Bauer kann nach g6.
```

## 3. Jetzt entscheidet dein d-Bauer
Steht der König sicher, legst du die Mitte fest. Mit ...d5 baust du die Mauer Stonewall, mit ...d6 bereitest du ...e5 vor.

```brett
züge: 1.d4 f5 2.g3 Nf6 3.Bg2 e6 4.Nf3 d5 5.O-O Bd6 6.c4 c6 7.Nc3 O-O 8.Qc2 Ne4
pfeile: [%cal Gd5e4,Gf5e4]
text: In der Mauer decken d5 und f5 deinen Springer auf e4. Weiß kann ihn nur mit f3 vertreiben.
```

### Warum nicht sofort ...e5?
Weil der Bauer dort noch keine Stütze hat. Stell im Leningrader System mit ...g6 erst die Dame nach e8.

```brett
züge: 1.d4 f5 2.g3 Nf6 3.Bg2 g6 4.Nf3 Bg7 5.O-O O-O 6.c4 d6 7.Nc3 e5 8.dxe5 dxe5
pfeile: [%cal Rf3e5,Rd1d8]
text: Der Springer nimmt e5. Du kannst nur noch die Damen tauschen und hast einen Bauern weniger.
```

### Was wäre, wenn du in der Mauer zu früh auf e5 tauschst?
Dann schlägt Weiß mit dem Bauern zurück und gewinnt eine Figur. Zieh vorher deinen Springer nach e4.

```brett
züge: 1.d4 f5 2.g3 Nf6 3.Bg2 e6 4.Nf3 d5 5.O-O Bd6 6.b3 O-O 7.Bb2 c6 8.Ne5 Nbd7 9.Nd2 Nxe5 10.dxe5
pfeile: [%cal Re5f6,Re5d6]
text: Der Bauer e5 greift den Springer f6 und den Läufer d6 zugleich an.
```

## 4. Die Dame nutzt den freien Weg
Dein f-Bauer hat die Diagonale von e8 nach h5 geöffnet. Was anfangs eine Schwäche war, wird jetzt zum Weg für deine Dame.

```brett
züge: 1.d4 f5 2.c4 Nf6 3.g3 e6 4.Bg2 Be7 5.Nc3 O-O 6.Nf3 d6 7.O-O Qe8
pfeile: [%cal Ge8h5]
text: Über f7 und g6 ist der Weg nach h5 frei. Dort steht die Dame nahe am weißen König.
```

## Welcher Plan wann?
Schau, wohin Weiß seine ersten Leichtfiguren stellt: Jede kämpft auf andere Weise um e4.
### Er spielt g3 und später b3
Dann passt das Leningrader System: Mit der Dame auf e8 setzt du ...e5 durch und rückst weiter vor.

```brett
züge: 1.d4 f5 2.g3 Nf6 3.Bg2 g6 4.Nf3 Bg7 5.O-O O-O 6.c4 d6 7.b3 Qe8 8.Bb2 Na6 9.Nc3 c6 10.Re1 e5 11.dxe5 dxe5 12.e4
pfeile: [%cal Gf5f4] [%csl Yg3]
text: Der f-Bauer zieht nach f4 und greift g3 an, einen Bauern vor dem weißen König.
```

### Er stellt den Springer früh nach c3
Hat Weiß noch kein g3 gespielt, fesselst du den Springer. Damit fällt ein Wächter von e4 aus.

```brett
züge: 1.d4 f5 2.c4 Nf6 3.Nc3 e6 4.Nf3 Bb4
pfeile: [%cal Gb4c3] [%csl Ye4]
text: Hinter dem Springer c3 steht der König e1. Solange er gefesselt ist, hilft er nicht auf e4.
```

### Er tauscht seinen Läufer auf f6
Dann nimmst du mit dem e-Bauern zurück. Dein König bleibt geschützt, und du hast beide Läufer.

```brett
züge: 1.d4 f5 2.Bg5 Nf6 3.Bxf6 exf6 4.e3 d5 5.Nf3 Bd6 6.Bd3 O-O
pfeile: [%cal Gd5e4,Gf5e4,Gd6h2]
text: d5 und f5 bewachen e4 weiterhin. Der Läufer d6 hat freie Sicht auf h2.
```

### Er stellt den Läufer nach f4
Dann stellst du deinen zweiten Läufer nach b7. So bekommt e4 einen dritten Wächter.

```brett
züge: 1.d4 f5 2.Nf3 Nf6 3.Bf4 e6 4.e3 Be7 5.Bd3 b6 6.Nbd2 Bb7
pfeile: [%cal Gb7e4,Gf5e4,Gf6e4]
text: Läufer, Bauer und Springer treffen sich auf e4. Danach rochierst du.
```

## Bauernstruktur und Hebel
Mit dem Bauern auf d6 ist ...e5 dein wichtigster Hebel. Mit dem Bauern auf d5 bleibt die Mitte fest, und du spielst mit Figuren.

```brett
züge: 1.d4 f5 2.g3 Nf6 3.Bg2 g6 4.Nf3 Bg7 5.O-O O-O 6.c4 d6 7.b3 Qe8 8.Bb2 Na6 9.Nc3 c6 10.Re1
pfeile: [%cal Ge7e5] [%csl Yd5]
text: c6 nimmt dem Springer c3 das Feld d5, und die Dame steht hinter dem e-Bauern. Jetzt kommt e5.
```

## Was Weiß will
Er will e4 doch noch durchsetzen und die e-Linie öffnen, denn dort steht dein Bauer e6.

```brett
züge: 1.d4 f5 2.c4 Nf6 3.g3 e6 4.Bg2 Be7 5.Nc3 O-O 6.Nf3 d6 7.O-O Qe8 8.Re1
pfeile: [%cal Re2e4] [%csl Ye6]
text: Der Turm e1 stützt den Vorstoß nach e4. Du tauschst dort, danach musst du auf e6 aufpassen.
```

## Stärken
Selbst wenn Weiß e4 durchsetzt, bekommst du etwas dafür: Nach dem Tausch ist die f-Linie frei.

```brett
züge: 1.d4 f5 2.c4 Nf6 3.g3 e6 4.Bg2 Be7 5.Nc3 O-O 6.Nf3 d6 7.O-O Qe8 8.Re1 Qh5 9.e4 fxe4 10.Nxe4 Nxe4 11.Rxe4 Nc6
pfeile: [%cal Gf8f3,Gh5f3,Gc8e6]
text: Turm und Dame drücken auf den Springer f3. Der Läufer c8 deckt inzwischen e6.
```

## Schwächen
Stehen deine Bauern auf d5 und f5, kann kein Bauer mehr e5 bewachen. Dort setzt Weiß gern einen Springer hin.

```brett
züge: 1.d4 f5 2.g3 Nf6 3.Bg2 e6 4.Nf3 d5 5.O-O Bd6 6.b3 O-O 7.Bb2 c6 8.Ne5
pfeile: [%cal Gd6e5,Gb8d7]
text: Den Springer e5 vertreibt kein Bauer mehr. Dein Läufer greift ihn an, dein Springer kommt nach d7 dazu.
```

## Langfristige Chancen
Tauscht Weiß früh einen Läufer gegen deinen Springer, behältst du das Läuferpaar. Es wird stärker, wenn die Damen verschwinden.

```brett
züge: 1.d4 f5 2.e4 fxe4 3.Nc3 Nf6 4.Bg5 Nc6 5.d5 Ne5 6.Qd4 Nf7 7.Bxf6 exf6 8.Qxe4+ Qe7 9.Qxe7+ Bxe7
pfeile: [%csl Yc8,Ye7]
text: Deine Läufer auf c8 und e7 sind noch da, Weiß hat nur einen. Ohne Damen steht dein König sicherer.
```

## Risiken
Auf der Diagonale von b3 nach g8 fehlt dir der f-Bauer. Rechne dort immer mit einem Abzugsschach.

```brett
züge: 1.d4 f5 2.c4 Nf6 3.Nc3 d6 4.Nf3 g6 5.g3 Bg7 6.Bg2 O-O 7.O-O Qe8 8.Qb3 Na6 9.c5+
pfeile: [%cal Rb3g8,Gg8h8]
text: Der c-Bauer ist vorgerückt, und die Dame gibt Schach. Du gehst ruhig nach h8.
```

## Praxis statt Engine
Stockfish gibt Weiß etwa +0,5 bis +0,8, weil ...f5 den König schwächt. Dafür bekommst du früh ein eigenes Spiel, das viele Gegner selten sehen.

```brett
züge: 1.d4 f5 2.Nf3 Nf6 3.g3 e6 4.Bg2 Be7 5.O-O O-O 6.c4 d6 7.Nc3
pfeile: [%cal Gd8e8] [%csl Yf5,Ye6,Yd6]
text: Gegen g3 baust du oft so auf: f5, e6 und d6, König rochiert. Dann geht die Dame nach e8.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 f5 2.e4 fxe4: **3.Dh5+?** Antwort: **3...g6 4.Dh4** (+0,7 für dich, Häufigkeit etwa 31 %). Die weiße Dame verliert Zeit, du behältst den Bauern.
