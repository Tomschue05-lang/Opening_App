> Dein Läufer greift sofort den Springer f6 an. Weicht er aus, gewinnst du Zeit für die Mitte. Bleibt er stehen, gibst du Schwarz Doppelbauern.

```brett
züge: 1.d4 Nf6 2.Bg5
pfeile: [%cal Gg5f6,Re7f6]
text: Schlägt dein Läufer auf f6, muss ein Bauer zurückschlagen. Danach stehen zwei schwarze Bauern auf der f-Linie.
```

## 1. Der Springer f6 stört dich
Am liebsten hättest du Bauern auf d4 und e4. Genau das verhindert der Springer, darum greifst du ihn an.

```brett
züge: 1.d4 Nf6
pfeile: [%cal Rf6e4] [%csl Yd4]
text: Neben d4 fehlt dir noch der Bauer auf e4. Der Springer bewacht dieses Feld.
```

### Warum nicht immer sofort auf f6 schlagen?
Nach ...e6 kann die Dame zurückschlagen. Dann hast du den Läufer ohne Gegenwert abgegeben.

```brett
züge: 1.d4 Nf6 2.Bg5 e6 3.Bxf6 Qxf6
pfeile: [%csl Yf6,Yf7]
text: Die Dame steht auf f6, der Bauer weiter auf f7. Es gibt keinen Doppelbauern, und Schwarz hat das Läuferpaar.
```

## 2. Springt er nach e4, jagst du ihn
Dort greift er deinen Läufer an. Du ziehst ihn nach f4 zurück, und nun ist der Springer selbst das Ziel.

```brett
züge: 1.d4 Nf6 2.Bg5 Ne4 3.Bf4 c5 4.f3
pfeile: [%cal Gf3e4]
text: f3 greift den Springer an. Muss er zurück, bereitet derselbe Bauer deinen Vorstoß e4 vor.
```

### Was wäre, wenn du sofort f3 spielst?
Dann lässt du deinen Läufer stehen.

```brett
züge: 1.d4 Nf6 2.Bg5 Ne4 3.f3
pfeile: [%cal Re4g5]
text: Der Springer schlägt den Läufer auf g5, und du kannst nicht zurückschlagen. Darum zieht zuerst der Läufer nach f4.
```

### Was wäre, wenn er mit der Dame Schach gibt?
Das Schach rettet den Springer nicht. Du antwortest ruhig mit c3.

```brett
züge: 1.d4 Nf6 2.Bg5 Ne4 3.Bf4 c5 4.f3 Qa5+ 5.c3
pfeile: [%cal Gf3e4] [%csl Yc3]
text: Der Bauer auf c3 stoppt das Schach. Der Springer e4 bleibt angegriffen und muss jetzt ziehen.
```

## 3. Bleibt er stehen, tauschst du
Nach ...d5, ...c5 oder ...g6 deckt keine Figur, sondern nur ein Bauer den Springer. Jetzt lohnt sich der Tausch.

```brett
züge: 1.d4 Nf6 2.Bg5 d5 3.Bxf6 exf6 4.e3
pfeile: [%csl Yf6,Yf7]
text: Auf f6 und f7 stehen zwei Bauern hintereinander. In der Mitte fehlt Schwarz dafür der e-Bauer.
```

## 4. Nach ...e6 ist er gefesselt
Dann brauchst du nicht zu tauschen. Der Springer bewacht e4 nur noch scheinbar, also spielst du e4.

```brett
züge: 1.d4 Nf6 2.Bg5 e6 3.e4
pfeile: [%cal Ge4e5,Gg5f6] [%csl Yd8]
text: Der Springer verstellt den Blick auf die Dame d8. Darum steht e4 sicher, und e5 droht als Nächstes.
```

### Was wäre, wenn der Springer auf e4 schlägt?
Dann verliert Schwarz die Dame.

```brett
züge: 1.d4 Nf6 2.Bg5 e6 3.e4 Nxe4
pfeile: [%cal Gg5d8]
text: Der Springer hat die Diagonale geöffnet. Dein Läufer schlägt die Dame auf d8.
```

## Welcher Plan wann?
Schau auf seinen zweiten und dritten Zug: Welcher Bauer hat sich bewegt?
### Er spielt ...c5
Dann tauschst du auf f6 und gehst mit dem d-Bauern vorbei.

```brett
züge: 1.d4 Nf6 2.Bg5 c5 3.Bxf6 gxf6 4.d5
pfeile: [%cal Gd5c6] [%csl Yf6]
text: Der Bauer auf d5 nimmt dem Springer b8 das Feld c6. Der Doppelbauer auf f6 bleibt.
```

### Er spielt ...g6
Dann baust du nach dem Tausch mit e3 und c3 eine feste Kette.

```brett
züge: 1.d4 Nf6 2.Bg5 g6 3.Bxf6 exf6 4.e3 Bg7 5.c3
pfeile: [%cal Gc3d4] [%csl Yf6]
text: Der Läufer g7 blickt gegen seinen eigenen Bauern f6. Dein Bauer c3 hält d4 zusätzlich fest.
```

### Er spielt ...d5 und ...c5
Dann tauschst du auf f6 und nimmst auch auf c5.

```brett
züge: 1.d4 Nf6 2.Bg5 d5 3.e3 c5 4.Bxf6 gxf6 5.dxc5
pfeile: [%csl Yc5,Yf6,Yf7]
text: Du hast auf c5 einen Bauern genommen. Schwarz holt ihn zurück, behält aber den Doppelbauern auf f6 und f7.
```

### Er spielt ...e6 und ...h6
Dann schlägst du doch auf f6, denn du hast dafür schon die ganze Mitte.

```brett
züge: 1.d4 Nf6 2.Bg5 e6 3.e4 h6 4.Bxf6 Qxf6 5.c3
pfeile: [%cal Gc3d4] [%csl Ye4]
text: Schwarz hat das Läuferpaar, du die Bauern auf d4 und e4. c3 sichert d4 gegen die Dame auf f6.
```

## Bauernstruktur und Hebel
Steht ein Springer auf d5, vertreibst du ihn mit c4 und gewinnst Raum.

```brett
züge: 1.d4 Nf6 2.Bg5 e6 3.e4 Be7 4.e5 Nd5 5.Bxe7 Qxe7 6.c4
pfeile: [%cal Gc4d5] [%csl Yd4,Ye5]
text: c4 greift den Springer an. Zusammen mit d4 und e5 nimmst du Schwarz viel Platz.
```

## Was Schwarz will
Er greift d4 mit ...c5 an, solange dein Damenläufer unterwegs ist.

```brett
züge: 1.d4 Nf6 2.Bg5 Ne4 3.Bf4 d5 4.e3 c5
pfeile: [%cal Rc5d4,Ge3d4]
text: Der Bauer greift d4 an. Dein Bauer e3 deckt ihn, darum kannst du dich in Ruhe weiterentwickeln.
```

## Stärken
Schwarz verliert oft Zeit mit dem Springer, während deine Bauern vorrücken.

```brett
züge: 1.d4 Nf6 2.Bg5 Ne4 3.Bf4 c5 4.f3 Qa5+ 5.c3 Nf6 6.d5 Qb6 7.Bc1 e6 8.e4
pfeile: [%csl Yf6,Yd5,Ye4]
text: Der Springer ging nach e4 und wieder zurück nach f6. Du hast inzwischen Bauern auf d5 und e4.
```

## Schwächen
Dein Läufer hat c1 verlassen, darum ist b2 schwach. Gegen die Dame auf b6 hilft die Dame auf c1 oder der Läufer zurück nach c1.

```brett
züge: 1.d4 Nf6 2.Bg5 c5 3.Bxf6 gxf6 4.d5 Qb6 5.Nc3
pfeile: [%cal Rb6b2]
text: Hier hat Weiß b2 vergessen. Die Dame schlägt dort, und Schwarz steht klar besser.
```

## Langfristige Chancen
Ein Doppelbauer hilft im Endspiel wenig. In der Mitte hast du dafür einen Bauern mehr.

```brett
züge: 1.d4 Nf6 2.Bg5 d5 3.Bxf6 exf6 4.e3 Be6 5.Bd3 c6 6.c3 Bd6 7.Nd2 Nd7 8.Ngf3 O-O 9.O-O
pfeile: [%cal Gc3c4] [%csl Yf6,Yf7]
text: Später kannst du mit c4 gegen d5 spielen. Die Bauern f6 und f7 können sich gegenseitig nicht decken.
```

## Risiken
Nach dem Tausch auf f6 hat niemand deine schwarzen Felder im Griff, wenn sich die Stellung öffnet.

```brett
züge: 1.d4 Nf6 2.Bg5 c5 3.Bxf6 gxf6 4.d5 Qb6 5.Qc1 d6 6.Nc3 Bg7
pfeile: [%cal Rf6f5] [%csl Yc3]
text: Noch versperrt f6 dem Läufer g7 den Weg. Nach ...f5 zielt er bis zum Springer c3.
```

## Praxis statt Engine
Die Engine sieht Gleichstand. Dein Gegner muss aber schon ab dem zweiten Zug selbst denken, und in Meisterpartien gewinnt Weiß 34 %, Schwarz 28 %.

```brett
züge: 1.d4 Nf6 2.Bg5 h6 3.Bxf6 exf6 4.e4
pfeile: [%csl Yd4,Ye4,Yf6]
text: Wer dich mit ...h6 nur fragt, bekommt sofort den Doppelbauern auf f6. Du hast dafür die Bauern d4 und e4.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 Sf6 2.Lg5 Se4 3.Lf4 c5 4.f3 Da5+ 5.c3: **5...cxd4?** Antwort: **6.fxe4** (+5,1 für dich, Häufigkeit etwa 26 %). Der angegriffene Springer musste ziehen.
