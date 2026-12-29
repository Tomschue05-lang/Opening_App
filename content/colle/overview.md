> Du stellst deine Figuren hinter die Bauern und bereitest e4 vor. Dieser eine Zug macht ihnen dann den Weg frei.

```brett
züge: 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3 Nbd7 5.Nbd2 Be7 6.O-O O-O 7.c3 b6
pfeile: [%cal Ge3e4,Gd2e4,Gd3e4]
text: Springer d2 und Läufer d3 stützen das Feld e4. Alles ist bereit, jetzt kommt der Vorstoß.
```

## 1. Der Läufer d3 sieht zwei Ziele
e4 ist dein Zug der Partie, und der Läufer bereitet ihn vor. Zugleich schaut er auf den Königsflügel.

```brett
züge: 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3
pfeile: [%cal Gd3e4,Gd3h7]
text: Von d3 aus stützt der Läufer e4 und zielt auf h7, wo später oft der König steht.
```

## 2. c3 hält ihm den Platz frei
Schwarz will den Läufer mit ...c4 von dieser Diagonale vertreiben. Darum folgt auf ...c5 der Zug c3.

```brett
züge: 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3 c5 5.c3
pfeile: [%cal Gc3d4] [%csl Yc2]
text: Der Bauer deckt d4 und räumt c2. Nach ...c4 weicht der Läufer dorthin aus und behält e4 im Blick.
```

### Was wäre, wenn du c3 weglässt?
Dann verliert der Läufer seine Diagonale. Wer nicht c3 spielt, braucht deshalb b3 gegen ...c4.

```brett
züge: 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3 c5 5.O-O c4
pfeile: [%cal Rc4d3] [%csl Yc2]
text: Der Bauer greift den Läufer an. Auf c2 steht dein eigener Bauer, also geht der Läufer zurück nach e2.
```

## 3. Der Springer d2 macht e4 möglich
Der Läufer allein genügt nicht. Erst mit dem Springer kannst du auf e4 mit einer zweiten Figur zurückschlagen.

```brett
züge: 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3 Nbd7 5.Nbd2 Be7 6.O-O
pfeile: [%cal Gd2e4,Gd3e4]
text: Zwei Figuren zielen auf e4, und dein König ist sicher. Jetzt darf sich die Mitte öffnen.
```

### Was wäre, wenn du e4 ohne den Springer spielst?
Dann verlierst du eine Figur.

```brett
züge: 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3 Nbd7 5.e4 dxe4
pfeile: [%cal Re4d3,Re4f3]
text: Der Bauer greift Läufer und Springer zugleich an. Schlägt der Läufer ihn, nimmt der Springer f6 zurück.
```

## 4. e4 befreit deine Figuren
Tauscht Schwarz auf e4, stehen Bauer und Springer deinem Läufer c1 nicht mehr im Weg.

```brett
züge: 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3 Nbd7 5.Nbd2 Be7 6.O-O O-O 7.c3 b6 8.e4 dxe4 9.Nxe4
pfeile: [%cal Gc1g5] [%csl Ye4]
text: Der Springer steht stark auf e4. Der Läufer c1 kann danach zum ersten Mal ins Spiel, etwa nach g5.
```

### Was wäre, wenn Schwarz auf e4 nicht tauscht?
Dann rückst du oft weiter nach e5 vor.

```brett
züge: 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3 Nbd7 5.Nbd2 Be7 6.O-O O-O 7.c3 b6 8.e4 Bb7 9.e5
pfeile: [%cal Ge5f6,Gd3h7]
text: e5 greift den Springer f6 an. Zieht er weg, verliert h7 seinen Verteidiger.
```

## Welcher Plan wann?
Schau, ob Schwarz ...c5 spielt und wohin sein Läufer von c8 geht.
### Er spielt ...c5 und entwickelt sich
Dann nimmst du erst auf c5 und spielst danach e4.

```brett
züge: 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.O-O O-O
pfeile: [%cal Gd4c5] [%csl Ye4]
text: Schlage zuerst auf c5. So bleibt nach e4 kein einzelner Bauer auf d4 zurück, den du decken musst.
```

### Der Läufer kommt nach f5
Dann tauschst du ihn, denn er bewacht e4. Danach fehlt er am Damenflügel.

```brett
züge: 1.d4 d5 2.Nf3 Nf6 3.e3 Bf5 4.Bd3 Bxd3 5.Qxd3 e6 6.O-O Bd6 7.Nbd2 O-O 8.e4 dxe4 9.Nxe4 Nxe4 10.Qxe4
pfeile: [%cal Ge4b7]
text: Die Läufer sind getauscht, e4 ist gespielt. Deine Dame greift von e4 aus b7 an, das niemand mehr deckt.
```

### Der Läufer kommt nach g4
Er fesselt deinen Springer, hält e4 aber nicht auf.

```brett
züge: 1.d4 d5 2.Nf3 Nf6 3.e3 Bg4 4.Bd3 Nbd7 5.h3 Bh5 6.Nbd2 e6 7.c3 Bd6 8.O-O O-O
pfeile: [%cal Ge3e4,Gd2f3]
text: Der Läufer h5 fesselt f3 an deine Dame. Der Springer d2 deckt f3, darum kannst du e4 trotzdem spielen.
```

### Er spielt ...g6
Dann prallt dein Läufer an g6 ab. Du nimmst auf c5 und spielst am Damenflügel.

```brett
züge: 1.d4 d5 2.Nf3 Nf6 3.e3 g6 4.Bd3 Bg7 5.c3 O-O 6.Nbd2 c5 7.O-O Nc6 8.dxc5 Qc7
pfeile: [%cal Gb2b4] [%csl Yc5]
text: Du hast auf c5 einen Bauern genommen. b4 deckt ihn, und Schwarz muss dafür Gegenspiel suchen.
```

## Bauernstruktur und Hebel
Tauscht Schwarz früh auf d4, nimmst du mit dem e-Bauern zurück. Dann brauchst du e4 nicht mehr.

```brett
züge: 1.d4 d5 2.Nf3 e6 3.e3 Nf6 4.Bd3 c5 5.c3 Nc6 6.Nbd2 cxd4 7.exd4 Bd6 8.O-O O-O 9.Re1
pfeile: [%cal Ge1e5,Gf3e5]
text: Die e-Linie ist offen. Turm und Springer kontrollieren e5, dort steht später dein Springer gut.
```

### Der andere Aufbau mit b3
Hier greifst du d5 mit dem c-Bauern an, statt e4 vorzubereiten.

```brett
züge: 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3 c5 5.b3 Nc6 6.O-O Bd6 7.Bb2 O-O 8.Nbd2 b6 9.c4
pfeile: [%cal Gc4d5,Gb3c4]
text: c4 greift d5 an, b3 deckt c4. Der Läufer steht auf b2 schon außerhalb der Bauernkette.
```

## Was Schwarz will
Auch er möchte mit seinem e-Bauern die Mitte öffnen.

```brett
züge: 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.O-O O-O
pfeile: [%cal Re6e5,Rd6e5,Rc6e5]
text: Läufer und Springer stützen ...e5. Warte nicht zu lange, sonst kommt er dir damit zuvor.
```

## Stärken
Du brauchst wenig Theorie, denn deine Figuren stehen gegen viele Aufbauten gleich.

```brett
züge: 1.d4 d5 2.Nf3 Nf6 3.e3 c6 4.Bd3 Bg4 5.Nbd2 e6 6.h3 Bh5 7.c3 Nbd7 8.O-O
pfeile: [%csl Yd3,Yd2,Yc3]
text: Auch hier, gegen ...c6 und den Läufer auf h5, stehen Läufer d3, Springer d2 und Bauer c3 auf ihren Plätzen.
```

## Schwächen
Bis e4 kommt, spielt eine deiner Figuren nicht mit.

```brett
züge: 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3 c5 5.c3 Nc6 6.Nbd2
pfeile: [%csl Yc1,Yd2,Ye3]
text: Der Springer d2 und der Bauer e3 versperren dem Läufer c1 den Weg. Das ist der Preis des Aufbaus.
```

## Langfristige Chancen
Nach dem Tausch auf c5 und e4 hast du am Damenflügel einen Bauern mehr.

```brett
züge: 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.O-O O-O 8.dxc5 Bxc5 9.e4 dxe4 10.Nxe4 Nxe4 11.Bxe4
pfeile: [%csl Ya2,Yb2,Yc3]
text: Drei Bauern stehen dort gegen zwei. Im Endspiel kannst du daraus einen Freibauern machen.
```

## Risiken
Das Läuferopfer auf h7 braucht den Springer auf g5. Prüfe vorher, ob Schwarz dieses Feld bewacht.

```brett
züge: 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3 Nbd7 5.Nbd2 Be7 6.O-O O-O 7.c3 b6 8.e4 Bb7 9.e5 Ne8 10.Bxh7+ Kxh7 11.Ng5+
pfeile: [%cal Re7g5]
text: Der Läufer e7 schlägt den Springer einfach. Damit ist der Angriff vorbei, und dir fehlen zwei Figuren.
```

## Praxis statt Engine
Die Engine sieht fast Gleichstand. Nach e4 reicht aber ein natürlicher Zug von Schwarz, und du gewinnst Material.

```brett
züge: 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.O-O O-O 8.dxc5 Bxc5 9.e4 dxe4 10.Nxe4 Nxe4 11.Bxe4 b6 12.Qc2
pfeile: [%cal Ge4h7,Ge4c6]
text: Nach ...b6 stützt die Dame den Läufer auf e4. Er droht auf h7 und auf c6 zu schlagen.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 d5 2.Sf3 Sf6 3.e3 e6 4.Ld3 c5 5.c3 Sc6 6.Sbd2 Ld6 7.0-0 0-0 8.dxc5 Lxc5 9.e4: **9...d4?** Antwort: **10.Sb3** (+2,1 für dich, Häufigkeit etwa 12 %). Der Springer greift c5 und d4 an.
