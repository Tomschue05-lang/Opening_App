> Mit c4 greifst du d5 sofort an. Dafür nimmst du oft einen einzelnen Bauern auf d4 in Kauf: Er gibt deinen Figuren Platz, solange du aktiv bleibst.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 e6 6.Nf3 Be7 7.cxd5 Nxd5 8.Bd3 Nc6 9.O-O O-O 10.Re1
pfeile: [%cal Gd3h7] [%csl Yd4,Ye5]
text: Der Bauer d4 steht allein, bewacht aber e5. Hinter ihm haben deine Figuren freie Bahn, etwa der Läufer nach h7.
```

## 1. c4 greift d5 an
Caro-Kann-Spieler wollen einen festen Bauern auf d5. Genau dort setzt du an.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4
pfeile: [%cal Gc4d5]
text: Dein Bauer greift d5 an. Schwarz muss sofort entscheiden, ob er den Bauern hält oder auf c4 schlägt.
```

### Warum nicht ruhig den Läufer nach d3?
Das ist spielbar. Aber dann steht Schwarz so bequem, wie er es mag.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.Bd3 Nc6 5.c3 Nf6 6.Bf4 Bg4
pfeile: [%cal Rg4d1] [%csl Yd5]
text: Niemand greift d5 an. Darum hat Schwarz Zeit für den Läufer, der hier schon deine Dame angreift.
```

## 2. Der zweite Angreifer kommt
Schwarz deckt d5 mit dem Springer. Darum schickst du gleich die nächste Figur gegen den Bauern.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3
pfeile: [%cal Gc4d5,Gc3d5,Rf6d5]
text: Bauer und Springer greifen d5 an. Der Springer f6 hält dagegen.
```

### Was wäre, wenn der Läufer c8 jetzt schon herauskommt?
Dann fehlt er bei der Verteidigung von b7. Deine Dame nutzt das sofort.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 Bf5 6.Qb3
pfeile: [%cal Gb3b7,Gc4d5]
text: Die Dame greift b7 an, dein Bauer d5. Beides zugleich kann Schwarz kaum decken.
```

## 3. Tausche, bevor d4 fällt
Schwarz schlägt zurück, indem er d4 angreift. Darum löst du jetzt die Spannung auf d5.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 Nc6 6.Nf3 Bg4
pfeile: [%cal Rg4f3,Rc6d4,Gc4d5]
text: Verschwindet dein Springer f3, fällt d4. Du kommst dem mit dem Tausch auf d5 zuvor.
```

### Der Tausch bringt deine Dame ins Spiel
Nimmt der Springer auf d5 zurück, hat deine Dame gleich zwei Ziele.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 Nc6 6.Nf3 Bg4 7.cxd5 Nxd5 8.Qb3
pfeile: [%cal Gb3d5,Gb3b7]
text: Von b3 greift die Dame den Springer d5 und den Bauern b7 an. Der Läufer g4 kann b7 nicht mehr decken.
```

### Was wäre, wenn du den Läufer mit h3 fragst?
Er tauscht auf f3, und der Verteidiger von d4 ist weg.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 Nc6 6.Nf3 Bg4 7.h3 Bxf3 8.Qxf3 Nxd4
pfeile: [%cal Rd4f3]
text: Der Springer hat d4 genommen und greift auch noch deine Dame an.
```

## 4. Nutze den Platz am Königsflügel
Nach dem Tausch auf d5 steht d4 allein. Darum wartest du nicht, sondern richtest deine Figuren auf den König.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 e6 6.Nf3 Be7 7.cxd5 Nxd5 8.Bd3 Nc6 9.O-O O-O 10.Re1 Nf6 11.a3 b6 12.Bg5
pfeile: [%cal Gg5f6,Gd3h7]
text: Der Springer f6 schützt h7. Dein Läufer g5 greift ihn an, der andere zielt schon auf h7.
```

### Was wäre, wenn Schwarz d5 aus den Augen lässt?
Dann läuft dein einzelner Bauer los und öffnet die Mitte.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 dxc4 5.Bxc4 e6 6.Nf3 Nf6 7.O-O Be7 8.Nc3 O-O 9.Qe2 Nbd7 10.Bb3 a6 11.Rd1 b5
pfeile: [%cal Gd4d5,Gb3d5,Gc3d5]
text: Läufer und Springer decken d5. Darum kann der Bauer vorstoßen, bevor Schwarz seinen Läufer c8 entwickelt hat.
```

## Welcher Plan wann?
Schau, wie Schwarz auf den Druck gegen d5 antwortet. Nach ...e6 gilt der Plan aus Schritt 4.
### Er spielt ...g6
Dann gewinnst du d5 und hältst den Mehrbauern mit Figuren fest.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 g6 6.Qb3 Bg7 7.cxd5 O-O 8.Be2 Nbd7 9.Bf3
pfeile: [%cal Gf3d5,Gb3d5]
text: Läufer und Dame decken deinen Bauern d5. Schwarz muss viel Zeit aufwenden, um ihn zurückzuholen.
```

### Er schlägt auf c4, und sein Springer steht auf c6
Dann ist d5 frei, und dein Bauer gewinnt Zeit.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 Nc6 6.Nf3 dxc4 7.d5
pfeile: [%cal Gd5c6]
text: Der Bauer greift den Springer c6 an und nimmt Raum. Den Bauern c4 holst du später.
```

### Er wartet mit ...a6
Dann nimmst du mit c5 Raum am Damenflügel.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 Nc6 6.Nf3 a6 7.c5
pfeile: [%csl Yb6,Yd6]
text: Dein Bauer auf c5 nimmt den schwarzen Figuren die Felder b6 und d6.
```

## Bauernstruktur und Hebel
Dein Hebel ist d5. Tauscht Schwarz auf c3, ist d4 nicht mehr allein.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 Nc6 6.Nf3 Bg4 7.cxd5 Nxd5 8.Qb3 Nxc3 9.bxc3
pfeile: [%cal Gc3d4,Gb3b7]
text: Dein b-Bauer steht jetzt auf c3 und deckt d4. Zugleich greift die Dame b7 an.
```

## Was Schwarz will
Er stellt eine Figur vor deinen einzelnen Bauern und hält ihn so auf.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 e6 6.Nf3 Be7 7.cxd5 Nxd5 8.Bd3 O-O 9.O-O b6
pfeile: [%cal Gc3d5] [%csl Yd5]
text: Der Springer blockiert d5. Tausch ihn ab: Schlägt der Bauer e6 zurück, steht er dem Läufer im Weg, der nach b7 will.
```

## Stärken
Du hast mehr Raum und bringst deine Figuren schneller zum König.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 e6 6.Nf3 Be7 7.cxd5 Nxd5 8.Bd3 Nc6 9.O-O O-O 10.Re1 Nf6 11.a3 b6 12.Bg5 Bb7 13.Bc2 Rc8 14.Qd3
pfeile: [%cal Gd3h7] [%csl Yc2]
text: Vor dem Läufer c2 steht die Dame auf derselben Linie. Schwarz muss auf h7 aufpassen.
```

## Schwächen
Kein Bauer kann d4 mehr decken. Diese Arbeit müssen deine Figuren übernehmen.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 e6 6.Nf3 Be7 7.cxd5 Nxd5 8.Bd3 Nc6 9.O-O O-O 10.Re1 Nf6
pfeile: [%cal Rc6d4,Rd8d4]
text: Springer und Dame blicken auf d4. Je mehr Figuren getauscht werden, desto schwächer wird der Bauer.
```

## Langfristige Chancen
Tauscht Schwarz auf b3 die Damen, bekommst du eine offene Linie dazu.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 Bf5 6.Qb3 Qb6 7.cxd5 Qxb3 8.axb3
pfeile: [%cal Ga1a7,Gc3b5]
text: Dein Turm drückt auf der a-Linie gegen a7, und der Springer kann nach b5.
```

## Risiken
Nach dem Tausch auf d5 kann dein Springer c3 unter Druck geraten. Deck ihn sofort.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 e6 6.Nf3 Bb4 7.cxd5 Nxd5
pfeile: [%cal Rb4c3,Rd5c3,Gc1d2]
text: Zwei Figuren greifen c3 an. Dein Läufer geht nach d2, deckt den Springer und hebt die Fesselung auf.
```

## Praxis statt Engine
Die lange Variante mit dem Läufer auf g4 führt in ein fast ausgeglichenes Endspiel (etwa 0,1 bis 0,4 für dich). Kaum ein Gegner kennt sie aber bis hierher.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 Nc6 6.Nf3 Bg4 7.cxd5 Nxd5 8.Qb3 Bxf3 9.gxf3 e6 10.Qxb7 Nxd4 11.Bb5+ Nxb5 12.Qc6+ Ke7 13.Qxb5
pfeile: [%csl Ye7,Yf2,Yf3]
text: Der schwarze König steht auf e7 in der Mitte. Dafür hast du Doppelbauern auf f2 und f3.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Sf6 5.Sc3 g6 6.Db3 Sc6 7.cxd5: **7...Sxd4?** Antwort: **8.Da4+** (+5,1 für dich, Häufigkeit etwa 73 %). Du greifst König und Springer zugleich an.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 dxc4 5.Lxc4 Sc6 6.Sf3 Lg4 7.d5: **7...Se5?** Antwort: **8.Sxe5** (+7,4 für dich, Häufigkeit etwa 64 %). Nimmt Schwarz die Dame, holt Lb5+ sie zurück, und du behältst eine Figur mehr.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Sf6 5.Sc3 e6 6.Sf3 Le7 7.cxd5 Sxd5 8.Ld3 Sc6 9.0-0 0-0 10.Te1 Sf6 11.a3: **11...Sxd4?** Antwort: **12.Sxd4** (+5,4 für dich, Häufigkeit etwa 54 %). Nach ...Dxd4 gewinnt Lxh7+ die Dame.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Sf6 5.Sc3 Sc6 6.Sf3 dxc4 7.d5: **7...Sb4?** Antwort: **8.Da4+** (+4,5 für dich, Häufigkeit etwa 52 %). Der Springer b4 geht verloren.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Sf6 5.Sc3 dxc4 6.Lxc4 Sc6 7.Sf3: **7...Lg4?** Antwort: **8.d5** (+2,6 für dich, Häufigkeit etwa 50 %). Der Springer c6 muss fliehen, danach ist sein König schwach.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 dxc4 5.Lxc4 Sf6 6.Sf3: **6...Lg4?** Antwort: **7.Lxf7+** (+2,5 für dich, Häufigkeit etwa 27 %). Nach ...Kxf7 holt Se5+ den Läufer g4 zurück.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Sf6 5.Sc3 Sc6 6.Sf3 Lg4 7.cxd5 Sxd5 8.Db3 Lxf3 9.gxf3: **9...Sxd4?** Antwort: **10.Lb5+** (+5,1 für dich, Häufigkeit etwa 26 %). Nimmt Schwarz auf b5, nimmt deine Dame mit Schach zurück, und d5 fällt.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Lf5 5.cxd5 Dxd5 6.Sc3 Da5 7.Db3: **7...b6?** Antwort: **8.Lb5+** (+6,4 für dich, Häufigkeit etwa 29 %). Auf ...Ld7 greift Dd5 den Turm a8 an.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Da5+ 5.Ld2 Db6 6.cxd5 e6 7.Sc3: **7...Dxb2?** Antwort: **8.Tb1** (+6,2 für dich, Häufigkeit etwa 32 %). Die Dame gerät in eine Jagd.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Sf6 5.Sc3 g6 6.Db3 Sc6 7.cxd5: **7...Sxd5?** Antwort: **8.Dxd5** (+5,2 für dich, Häufigkeit etwa 18 %). Nach ...Dxd5 nimmt dein Springer zurück, und du hast eine Figur mehr.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Sf6 5.Sc3 Lf5 6.Db3 Db6 7.cxd5: **7...Dxd4?** Antwort: **8.Le3** (+6,8 für dich, Häufigkeit etwa 10 %). Du jagst die Dame, und b7 hängt.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Sf6 5.Sc3 Da5 6.cxd5 Sxd5 7.Ld2: **7...Db6?** Antwort: **8.Sxd5** (+7,0 für dich, Häufigkeit etwa 11 %). Du nimmst den Springer und greifst die Dame an.
