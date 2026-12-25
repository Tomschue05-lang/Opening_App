> Erst ...d5, dann ...c6: Dein Zentrum hält, der Lc8 kommt vor ...e6 heraus, und du drohst, auf c4 zu schlagen und den Bauern mit b5 zu halten.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3
pfeile: [%cal Gd5c4,Gb7b5,Gc8f5]
text: Du nimmst auf c4 und willst den Bauern mit b5 halten. Der Läufer geht nach f5.
```

## 1. ...c6 statt ...e6
c6 stützt d5 und lässt dem Lc8 den Weg frei. Der Preis: Dein Damenspringer verliert das Feld c6.

```brett
züge: 1.d4 d5 2.c4 c6
pfeile: [%cal Gc6d5,Gc8f5]
text: d5 ist gestützt, und der Läufer c8 kann nach f5.
```

## 2. Die Drohung: auf c4 schlagen, dann b5
Nimmst du auf c4, kann c6 den Bauern b5 stützen. Dann behältst du den Mehrbauern.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 dxc4 5.e3 b5
pfeile: [%cal Gc6b5,Gb5c4]
text: Der a-Bauer von Weiß steht noch zu Hause. Darum hält b5 den Bauern c4.
```

## 3. a4 verhindert ...b5, kostet aber b4
Nach a4 kann kein weißer Bauer mehr b4 angreifen. Dort wird dein Läufer später sitzen.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 dxc4 5.a4
pfeile: [%csl Gb4]
seite: schwarz
text: b4 ist ein Loch im weißen Damenflügel.
```

## 4. Erst ...Lf5, dann ...e6 und ...Lb4
Der Lc8 kommt heraus, dann darf ...e6 folgen. Der Läufer auf b4 fesselt den Springer c3 und bremst e4.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 dxc4 5.a4 Bf5 6.e3 e6 7.Bxc4 Bb4
pfeile: [%cal Gb4c3,Gf5e4]
seite: schwarz
text: Die Läufer auf f5 und b4 kämpfen beide gegen e4.
```

### Was wäre, wenn du sofort ...e6 spielst?
Dann bleibt dein Lc8 eingesperrt, wie im Damengambit.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 dxc4 5.a4 e6
pfeile: [%csl Yc8,Ye6]
text: Spielbar, aber der Läufer c8 steckt hinter e6 fest.
```

### Was wäre, wenn du ...b5 trotz a4 spielst?
Weiß schlägt zweimal auf b5, und deine Kette ist zerstört.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 dxc4 5.a4 b5 6.axb5 cxb5 7.Nxb5
pfeile: [%csl Yb5]
seite: schwarz
text: Zu früh: Die Bauernkette ist weg, der Springer b5 steht stark.
```

## Welcher Plan wann?
Die Frage ist, ob Weiß dir den Bauern c4 lässt.
### Er deckt c4 zu spät
Dann hältst du den Bauern und gewinnst Zeit.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 dxc4 5.e3 b5 6.a4 b4
pfeile: [%cal Gb4c3]
text: b4 vertreibt den Springer c3. Danach stützt dein Läufer c4 von a6 aus.
```

### Er spielt früh e3
Dann hat er seinen Läufer eingesperrt und deiner kommt heraus.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.e3 Bf5
pfeile: [%cal Ge7e6] [%csl Yf5]
text: Dein Läufer steht auf f5. Erst jetzt kommt e6.
```

### Er tauscht auf d5
Dann entscheidet, wer seine Figuren aktiver stellt.

```brett
züge: 1.d4 d5 2.c4 c6 3.cxd5 cxd5 4.Nc3 Nf6 5.Bf4 Nc6 6.e3 a6 7.Bd3 Bg4
pfeile: [%cal Gg4d1]
text: Die Bauern stehen gleich. Dein Läufer ist zuerst draußen und greift die Dame an.
```

### Er fesselt mit dem Läufer auf g5
Dann springst du mitten hinein.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nc3 Nf6 4.Bg5 Ne4
pfeile: [%cal Ge4g5,Ge4c3]
text: Der Springer greift den Läufer g5 und den Springer c3 an.
```

## Die Befreiungshebel
Steht alles, schlägst du mit ...c5 oder ...e5 gegen d4. Ohne einen davon stehst du passiv.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.e3 e6 5.Bd3 Nbd7 6.O-O Bd6 7.Nc3 O-O 8.e4 dxc4 9.Bxc4
pfeile: [%cal Ge6e5,Gd7e5,Gd6e5]
text: Jetzt geht e5: Springer und Läufer decken das Feld.
```

## Die Halbslawisch-Idee
Mit ...e6 bleibt der Lc8 erst drin. Schlägst du auf c4 und spielst b5, kommt er über b7.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6 5.e3 Nbd7 6.Bd3 dxc4 7.Bxc4 b5 8.Bd3 Bb7
pfeile: [%cal Gc6c5] [%csl Yb7,Ye4]
text: Folgt c5, schaut der Läufer von b7 bis nach e4.
```

## Was Weiß will
Er will e4 spielen und die Mitte besetzen. Fessle den Sc3 oder halte e4 mit Figuren im Blick.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 dxc4 5.a4 Bf5 6.e3 e6 7.Bxc4 Bb4 8.O-O O-O 9.Qe2
pfeile: [%cal Re3e4,Gf5e4]
text: Weiß will e4. Dein Läufer auf f5 bewacht das Feld.
```

## Stärken
Du stehst fest und trotzdem aktiv.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 dxc4 5.a4 Bf5 6.e3 e6 7.Bxc4 Bb4 8.O-O O-O 9.Qe2 Nbd7
pfeile: [%csl Yf5,Yb4]
text: Beide Läufer stehen gut auf f5 und b4, und du hast keinen schwachen Bauern.
```

## Schwächen
Lässt du Weiß in Ruhe e4 spielen, wirst du überrollt.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.e3 e6 5.Bd3 Nbd7 6.O-O Bd6 7.Nc3 O-O 8.e4
pfeile: [%cal Re4e5] [%csl Yd6,Yf6]
text: Es droht e5 mit Angriff auf d6 und f6. Tausch vorher auf c4.
```

## Langfristige Chancen
Im Halbslawischen laufen deine Bauern am Damenflügel.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6 5.e3 Nbd7 6.Bd3 dxc4 7.Bxc4 b5 8.Bd3 Bb7 9.O-O a6 10.e4 c5
pfeile: [%cal Gc5d4] [%csl Yb5]
text: c5 greift d4 an, b5 steht schon vorn. Daraus kann ein Freibauer werden.
```

## Risiken
Kommt der Läufer heraus, bevor du auf c4 genommen hast, fehlt er am Damenflügel.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 Bf5 5.cxd5 cxd5 6.Qb3
pfeile: [%cal Rb3b7,Rb3d5]
text: Die Dame greift b7 und d5 gleichzeitig an.
```

## Praxis statt Engine
Weiß steht minimal besser, viele Partien enden remis. Praktisch angenehm: Dein Damenläufer kommt meist heraus, und du hast kaum Schwächen.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 dxc4 5.a4 Bf5
pfeile: [%cal Gf5e4,Ge7e6]
text: Dein Damenläufer ist draußen und bewacht e4. Jetzt darf e6 kommen.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 d5 2.c4 c6 3.Sf3 Sf6 4.Sc3 dxc4 5.e4 b5 6.e5 Sd5: **7.Sxd5?** Antwort: **7...cxd5** (+1,6 für dich, Häufigkeit etwa 37 %). Deine Bauern stehen fest, du behältst den Mehrbauern.
- Nach 1.d4 d5 2.c4 c6 3.cxd5 cxd5 4.Sc3 Sf6 5.Lf4 Sc6: **6.Sb5?** Antwort: **6...e5** (+2,5 für dich, Häufigkeit etwa 21 %). Dein Bauer sperrt den Läufer f4 von c7 ab.
- Nach 1.d4 d5 2.c4 c6 3.Sf3 Sf6 4.Sc3 dxc4 5.e3 b5 6.a4 b4 7.Sb1 La6 8.Le2 e6 9.0-0 Le7: **10.b3?** Antwort: **10...c3** (+6,1 für dich, Häufigkeit etwa 14 %). Der Freibauer sperrt den Springer b1 ein.
- Nach 1.d4 d5 2.c4 c6 3.Sf3 Sf6 4.Sc3 e6 5.Lg5 dxc4 6.e4 b5 7.e5 h6: **8.exf6?** Antwort: **8...hxg5** (+2,3 für dich, Häufigkeit etwa 22 %). Du holst die Figur zurück und behältst den Mehrbauern.
