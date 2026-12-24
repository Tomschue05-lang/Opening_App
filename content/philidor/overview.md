> Deck e5 mit einem Bauern, sichere f7 und schlag dann im richtigen Moment zurück.

## Die Idee
...d6 deckt e5 mit einem Bauern. Dafür ist dein Läufer f8 eingesperrt und du hast weniger Raum.

```brett
züge: 1.e4 e5 2.Nf3 d6
pfeile: [%cal Gd6e5] [%csl Yf8]
seite: schwarz
text: Der Bauer d6 hält e5, aber der Lf8 sieht nur e7.
```

## Erst der Springer, dann der Läufer
...Sbd7 kommt vor ...Le7: Der Springer deckt e5 und sperrt die d-Linie. So droht kein Damentausch.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 Nf6 4.Nc3 Nbd7
pfeile: [%cal Gd7e5] [%csl Yd7]
seite: schwarz
text: Nach 5.dxe5 dxe5 steht der Sd7 zwischen den Damen.
```

## f7 ist die wunde Stelle
Lc4 und Sg5 zielen auf f7. ...Le7 bewacht g5, die Rochade holt den Turm dazu.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 Nf6 4.Nc3 Nbd7 5.Bc4 Be7 6.O-O O-O
pfeile: [%cal Rc4f7,Rf3g5,Ge7g5,Gf8f7]
seite: schwarz
text: Sg5 ist gedeckt, f7 hat zwei Verteidiger.
```

## Was wäre, wenn 4...Le7?
Dann folgt 5.dxe5 dxe5 6.Dxd8+ Lxd8 7.Sxe5, und dein Bauer ist weg.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 Nf6 4.Nc3 Be7
pfeile: [%cal Rd4e5,Rd1d8]
seite: schwarz
text: Ohne Sd7 tauscht Weiß die Damen und gewinnt e5.
```

## Was wäre, wenn 6.Lxf7+?
Ruhig bleiben: 6...Kxf7 7.Sg5+ Kg8, und der Angriff reicht nicht für die Figur.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 Nf6 4.Nc3 Nbd7 5.Bc4 Be7 6.Bxf7+ Kxf7 7.Ng5+
pfeile: [%cal Gf7g8]
seite: schwarz
text: Der König geht nach g8, nicht nach g6.
```

## Der zweite Weg: ...exd4
Du gibst die Mitte auf und drückst mit Sf6 und Te8 auf e4. ...Lf8 oder ...g6 macht deinen Läufer stark.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 exd4 4.Nxd4 Nf6 5.Nc3 Be7 6.g3 O-O 7.Bg2 c6 8.O-O Re8
pfeile: [%cal Gf6e4,Ge8e4,Ge7f8]
seite: schwarz
text: Springer und Turm zielen auf e4.
```

## Welcher Plan wann?
Steht dein Sd7 bereit, halte e5 (Hanham). Kommt Weiß mit 3.d4, kannst du auch sofort tauschen und e4 angreifen. Nach 3.Lc4 gehört ...Le7 zuerst.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.Bc4 Be7
pfeile: [%cal Ge7g5] [%csl Yg5]
seite: schwarz
text: Gegen 3.Lc4 bewacht der Läufer zuerst g5.
```

## Hebel
...b5 holt Raum am Damenflügel, ...d5 öffnet die Mitte, ...c5 jagt den Sd4 und gibt d5 auf.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 Nf6 4.Nc3 Nbd7 5.Bc4 Be7 6.O-O O-O 7.Re1 c6 8.Bb3 Qc7 9.h3 b5
pfeile: [%cal Gc8b7,Gb5b4]
seite: schwarz
text: e5 steht fest, jetzt geht es am Damenflügel los.
```

## Was der Gegner will
f7 angreifen, die Damen auf e5 tauschen und dich mit mehr Raum einengen.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 Nf6 4.Nc3 Nbd7 5.Bc4 Be7 6.O-O O-O 7.Qe2 c6 8.a4 Qc7 9.Re1
pfeile: [%cal Rc4f7,Rf3g5,Rd4e5]
seite: schwarz
text: Vor ...Te8 erst ...h6 spielen, sonst hängt f7.
```

## Stärken und Risiken
- Stärke: kaum Schwächen, klare Pläne.
- Risiko: Du hast weniger Raum. Ohne ...exd4, ...b5 oder ...d5 wirst du langsam eingeengt.

## Praxis statt Engine
Stockfish gibt Weiß rund +0,4, denn du hast weniger Raum. Dafür ist der Aufbau immer gleich: ...d6, ...Sf6, ...Sbd7, ...Le7, ...0-0, ...c6. Unter 1800 Elo wissen viele Gegner nicht, wie sie dich angreifen sollen.
