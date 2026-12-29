> Überlass Weiß das Zentrum, rochiere schnell und schlag dann zu: meist mit ...e5 oder ...c5. Danach zeigt die Bauernkette, wo du angreifst.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2
pfeile: [%cal Ge7e5,Gc7c5] [%csl Yd4]
text: Dein König steht sicher. Jetzt greifst du d4 mit e5 oder c5 an.
```

## Die Idee
Weiß darf drei Bauern ins Zentrum stellen. Du stellst den Springer nach f6, den Läufer nach g7 und den Bauern nach d6. Dann greifst du das Zentrum an.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5
pfeile: [%cal Ge5d4,Rd4e5] [%csl Yd4]
seite: schwarz
text: 6...e5 greift d4 an. Weiß muss tauschen, decken oder schließen.
```

## Was wäre, wenn du nicht zuerst rochierst?
Dann tauscht Weiß die Damen, du verlierst die Rochade und einen Bauern.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 e5 6.dxe5 dxe5 7.Qxd8+ Kxd8 8.Nxe5
pfeile: [%cal Re5f7]
seite: schwarz
text: Der Springer e5 hat den Bauern geholt und schielt auf f7.
```

## Die Kette zeigt den Weg
Nach d5 zeigt Weiß zum Damenflügel und will c5. Deine Kette d6 und e5 zeigt zum Königsflügel: ...f5, ...f4, ...g5.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5 7.O-O Nc6 8.d5 Ne7 9.Ne1 Nd7 10.Be3 f5 11.f3 f4 12.Bf2 g5
pfeile: [%cal Gg5g4,Rc4c5]
seite: schwarz
text: Ein Wettlauf: ...g4 gegen den König, c5 gegen den Damenflügel.
```

## Was wäre, wenn Weiß die Damen tauscht?
Dann gibt es keinen Königsangriff mehr. Jetzt zählen aktive Figuren, die offene d-Linie und das Feld d4.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5 7.dxe5 dxe5 8.Qxd8 Rxd8 9.Bg5 Re8
pfeile: [%cal Rc3d5]
text: Dein Turm ist aus der Fesselung heraus. Weiß droht mit dem Springer nach d5.
```

## Gegen f3, f4 und Lg5: ...c5
Baut Weiß groß, greifst du d4 von der Seite an. Nach d5 folgt e6, dann tauschst du auf d5.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.f3 O-O 6.Be3 c5 7.Nge2 Nc6 8.d5 Ne5 9.Ng3 e6 10.Be2 exd5 11.cxd5 a6
pfeile: [%cal Gb7b5]
text: Am Damenflügel hast du mehr Bauern. Dort rückst du mit b5 vor, nicht am König.
```

## Welcher Plan wann?
Nach deinem ersten Schlag entscheidet Weiß, wie es weitergeht.
### Er schließt nach c5 mit d5
Dann öffnest du die e-Linie.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Be2 O-O 6.Bg5 c5 7.d5 e6 8.Qd2 exd5 9.exd5 Re8 10.Nf3 Bf5
pfeile: [%cal Ge8e2]
text: Der Turm drückt auf der offenen Linie gegen den Läufer e2.
```

### Er stellt den Läufer nach g2
Dann tauschst du auf d4 und greifst e4 an.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nf3 Bg7 4.g3 O-O 5.Bg2 d6 6.O-O Nbd7 7.Nc3 e5 8.e4 c6 9.h3 exd4 10.Nxd4 Re8
pfeile: [%cal Ge8e4,Gd7c5]
text: Der Turm zielt auf e4. Der Springer kommt über c5 dazu.
```

### Er spielt ruhig mit dem Läufer auf f4
Dann nimmst du dir mit e5 die Mitte.

```brett
züge: 1.d4 Nf6 2.Bf4 g6 3.e3 Bg7 4.Nf3 d6 5.Bd3 O-O 6.c3 Nbd7 7.Nbd2 e5
pfeile: [%cal Ge5f4,Ge5d4]
text: e5 greift den Läufer f4 und den Bauern d4 zugleich an.
```

## Was der Gegner will
Im geschlossenen Zentrum will Weiß c5 und die c-Linie. Gegen ...c5 will er e5 oder Druck auf d6.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5 7.O-O Nc6 8.d5 Ne7 9.b4
pfeile: [%cal Rc4c5,Gf6h5] [%csl Yf5]
text: Weiß will nach c5. Du antwortest mit dem Springer nach h5 und dann f5.
```

## Der Keil auf f4
Dieser Bauer trägt deinen ganzen Königsangriff.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5 7.O-O Nc6 8.d5 Ne7 9.Ne1 Nd7 10.Be3 f5 11.f3 f4
pfeile: [%cal Gf4e3,Gg6g5]
text: Er vertreibt den Läufer e3 und nimmt Weiß die Luft. Danach kommen g5 und g4.
```

## Stärken
Dein Angriff läuft fast von allein, weil alles zum König zeigt.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5 7.O-O Nc6 8.d5 Ne7 9.Ne1 Nd7 10.Be3 f5 11.f3 f4 12.Bf2 g5 13.Rc1 Ng6
pfeile: [%cal Gg6h4,Gg5g4]
text: Der Springer geht nach h4, der Bauer nach g4.
```

## Schwächen
Bleibt die Mitte zu, ist dein bester Läufer eingesperrt.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5 7.d5
pfeile: [%csl Yg7,Ye5]
text: Der Läufer g7 schaut nur auf den eigenen Bauern e5.
```

## Langfristige Chancen
Geht die Diagonale auf, wird aus demselben Läufer deine stärkste Figur.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.f3 O-O 6.Be3 c5 7.dxc5 dxc5 8.Qxd8 Rxd8 9.Bxc5 Nc6 10.Nge2 Nd7
pfeile: [%cal Gg7c3,Gd7c5]
text: Der Läufer trifft c3 und dahinter b2. Der Springer greift den Läufer c5 an.
```

## Risiken
Es ist ein Wettlauf. Kommt Weiß zuerst durch, hilft dein Angriff nicht mehr.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5 7.O-O Nc6 8.d5 Ne7 9.Ne1 Nd7 10.Be3 f5 11.f3 f4 12.Bf2 g5 13.Rc1
pfeile: [%cal Rc4c5] [%csl Yc7]
text: Weiß bricht mit c5 durch und zielt auf c7.
```

## Praxis statt Engine
Weiß hat mehr Raum und steht etwas besser. In der Praxis ist dein Plan leichter zu spielen, denn Weiß muss den eigenen König genau verteidigen.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5 7.O-O Nc6 8.d5 Ne7 9.Ne1 Nd7 10.Be3 f5 11.f3 f4 12.Bf2 g5
pfeile: [%cal Gg5g4] [%csl Yg1]
text: Deine Bauern laufen auf den König g1 zu. Als Nächstes kommt g4.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 Sf6 2.c4 g6 3.Sc3 Lg7 4.e4 d6 5.f3 0-0 6.Le3 c5 7.dxc5 dxc5 8.Dxd8 Txd8 9.Lxc5 Sc6: **10.Lxe7?** Antwort: **10...Sxe7** (+5,5 für dich, Häufigkeit etwa 13 %). Der Läufer ist für zwei Bauern verloren.
