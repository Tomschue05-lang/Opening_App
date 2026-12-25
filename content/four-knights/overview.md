> Die Stellung ist gespiegelt, aber du bist am Zug. Nutze dieses eine Tempo: Setze e5 unter Druck und öffne die Mitte mit d4, bevor Schwarz es mit ...d5 tut.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6
pfeile: [%cal Gf1b5,Gd2d4]
text: Zwei gute Wege: Der Läufer greift von b5 den Verteidiger von e5 an, oder d4 öffnet sofort die Mitte.
```

## 1. Druck auf e5
Dein Springer c3 deckt e4 schon. Darum ist der Läufer auf b5 hier sofort eine echte Drohung.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5
pfeile: [%cal Gb5c6,Gf3e5,Gc3e4]
text: Tauschst du auf c6, kann dein Springer e5 nehmen. Der Springer c3 deckt e4, deshalb muss Schwarz etwas tun.
```

### Was wäre, wenn du sofort auf e5 nimmst?
Dann gibst du einen Springer für einen Bauern. Das ist das Halloween-Gambit: viel Raum, aber objektiv zu wenig.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Nxe5 Nxe5 5.d4
pfeile: [%cal Gd4e5,Re5g6]
text: d4 greift den Springer e5 an, aber er weicht nach g6 aus. Dir fehlt eine Figur.
```

### Was wäre, wenn du nur d3 spielst?
Dann verschenkst du dein Tempo, und Schwarz öffnet die Mitte zuerst.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.d3 d5
pfeile: [%cal Rd5e4]
text: d5 greift e4 an. Jetzt spielt Schwarz den Vorstoß, den du haben wolltest.
```

## 2. Erst sichern, dann fesseln
Stellt Schwarz seinen Läufer nach b4, spiegelt er dich weiter. Du rochierst, deckst e4 mit d3 und fesselst seinen Springer.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5 Bb4 5.O-O O-O 6.d3 d6 7.Bg5
pfeile: [%cal Gg5f6] [%csl Yd8]
text: Der Läufer fesselt den Springer f6 an die Dame auf d8. Jetzt droht dein Springer c3 mit dem Sprung nach d5.
```

### Was wäre, wenn Schwarz auch das nachmacht?
Dann entscheidet das Tempo: Du bist zuerst am Ziel.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5 Bb4 5.O-O O-O 6.d3 d6 7.Bg5 Bg4 8.Nd5
pfeile: [%cal Gd5f6,Gg5f6]
text: Springer und Läufer greifen f6 an. Ein Tausch dort reißt die Bauern vor dem schwarzen König auf.
```

### Was wäre, wenn Schwarz sofort ...h6 spielt?
Solange sein Läufer auf b4 steht, ist das ein Fehler. Du nimmst auf f6, und er muss mit dem Bauern zurückschlagen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5 Bb4 5.O-O O-O 6.d3 d6 7.Bg5 h6 8.Bxf6 gxf6
pfeile: [%cal Gc3d5] [%csl Yf6]
text: Der Springer geht nach d5 und greift f6 an. Hätte die Dame dort genommen, würde er sie und den Läufer b4 angreifen.
```

## 3. Jetzt kommt d4
Schwarz tauscht deshalb meist auf c3. Damit gibt er dir den Bauern, der d4 stützt.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5 Bb4 5.O-O O-O 6.d3 d6 7.Bg5 Bxc3 8.bxc3 Qe7 9.Re1 Nd8 10.d4
pfeile: [%cal Gd4e5] [%csl Yc3,Ye1]
text: Der Bauer auf c3 stützt d4, der Turm auf e1 deckt e4. d4 greift e5 an, und die Mitte gehört dir.
```

## 4. Oder die Mitte sofort öffnen
Mit d4 im vierten Zug bekommst du freie Linien. Greift Schwarz mit dem Läufer von b4 deinen Springer c3 an, tauschst du erst auf c6 und deckst dann e4.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.d4 exd4 5.Nxd4 Bb4 6.Nxc6 bxc6 7.Bd3
pfeile: [%cal Gd3e4] [%csl Yc6,Yc7]
text: Der Läufer deckt e4. Schwarz hat nach dem Tausch Doppelbauern auf c6 und c7.
```

### Was wäre, wenn du e4 ohne den Tausch deckst?
Dann versperrt dein Läufer der Dame den Weg, und du verlierst eine Figur.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.d4 exd4 5.Nxd4 Bb4 6.Bd3 Nxd4
pfeile: [%csl Yd3,Yd4]
text: Der Läufer auf d3 steht zwischen deiner Dame und d4. Darum konnte Schwarz den Springer dort umsonst nehmen.
```

## Welcher Plan wann?
Schau, wie Schwarz auf den Läufer b5 antwortet.
### Er springt nach d4
Dann lässt er e5 ungedeckt. Der klare Weg ist der Tausch auf d4 und dann e5.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5 Nd4 5.Nxd4 exd4 6.e5
pfeile: [%cal Ge5f6,Rd4c3]
text: Beide Bauern greifen einen Springer an. Nimmt Schwarz auf c3, nimmst du zuerst auf f6.
```

### Er deckt e5 mit ...d6
Dann steckt sein Springer in einer Fesselung. Du greifst sofort an.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5 d6 5.d4
pfeile: [%cal Gd4e5,Gb5c6]
text: d4 greift e5 an. Der Springer c6 ist an den König gefesselt und kann nicht auf d4 schlagen.
```

### Er stellt den Läufer nach c5
Dann wird dein Springer c3 nicht angegriffen und deckt e4 zuverlässig. Rochiere und tausche auf c6.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5 Bc5 5.O-O O-O
pfeile: [%cal Gb5c6,Gc3e4]
text: Der Läufer nimmt auf c6 den Verteidiger von e5. Der Springer c3 hält dabei e4.
```

## Bauernstruktur und Hebel
Der Tausch auf c6 gibt Schwarz oft Doppelbauern. Dein Hebel bleibt d4, danach zielst du auf diese Schwächen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5 d6 5.d4 exd4 6.Nxd4 Bd7 7.Bxc6 bxc6
pfeile: [%csl Ya7,Yc6,Yc7]
text: Der Bauer a7 steht allein. Die Doppelbauern auf c6 und c7 können sich nicht gegenseitig decken.
```

## Was Schwarz will
Er wartet auf seinen eigenen Vorstoß ...d5. Stellst du den Läufer nach c4, bekommt er ihn mit einer Gabel.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bc4 Nxe4 5.Nxe4 d5
pfeile: [%cal Rd5c4,Rd5e4,Gc4d3]
text: d5 greift Läufer und Springer an. Geh mit dem Läufer nach d3, dann bleibt das Material gleich.
```

## Stärken
Deine Figuren arbeiten ohne lange Theorie zusammen. Oft reicht der Druck auf f6.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.d4 exd4 5.Nxd4 Bb4 6.Nxc6 bxc6 7.Bd3 d5 8.exd5 cxd5 9.O-O O-O 10.Bg5 c6 11.Qf3
pfeile: [%cal Gf3f6,Gg5f6]
text: Dame und Läufer greifen den Springer f6 an. Er ist an die Dame d8 gefesselt.
```

## Schwächen
Kennt Schwarz sich aus, werden früh viele Figuren getauscht. Dann ist dein Vorteil fast weg.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5 Nd4 5.Nxd4 exd4 6.e5 dxc3 7.exf6 Qxf6 8.dxc3 Qe5+ 9.Qe2 Qxe2+ 10.Bxe2
pfeile: [%csl Yc2,Yc3]
text: Damen und Springer sind getauscht, und du hast selbst Doppelbauern auf c2 und c3. Das Remis ist nah.
```

## Langfristige Chancen
Löst Schwarz seine Doppelbauern mit ...d5 auf, bleiben zwei Bauern in der Mitte als Ziel.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.d4 exd4 5.Nxd4 Bb4 6.Nxc6 bxc6 7.Bd3 d5 8.exd5 cxd5 9.O-O O-O 10.Bg5 c6 11.Na4 h6 12.Bh4 Re8
pfeile: [%cal Gc2c4] [%csl Yc6,Yd5]
text: Mit c4 greifst du d5 an. Der Bauer c6 muss ihn dann decken und bleibt selbst angreifbar.
```

## Risiken
Springt Schwarz nach d4 und ihr tauscht, zählt die Reihenfolge. Nimmst du zuerst auf c3 statt auf f6, verlierst du eine Figur.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5 Nd4 5.Nxd4 exd4 6.e5 dxc3 7.dxc3 Ne4
pfeile: [%csl Yc3,Ye4]
text: Auf c3 hast du deinen Springer verloren. Seiner ist nach e4 entkommen.
```

## Praxis statt Engine
Stockfish sieht fast Gleichstand (+0,2). Tauscht Schwarz aber auf d4, darfst du lang rochieren und angreifen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.d4 exd4 5.Nxd4 Nxd4 6.Qxd4 d6 7.Bf4 Be7 8.O-O-O O-O 9.f3
pfeile: [%cal Gg2g4] [%csl Yc1,Yg8]
text: Dein König steht auf c1, seiner auf g8. Darum darf dein g-Bauer vorstürmen, gestützt von f3.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lb5 Sd4 5.La4 Lc5 6.Sxe5 0-0 7.Sd3 Lb6 8.e5: **8...Te8?** Antwort: **9.0-0** (+3,0 für dich, Häufigkeit etwa 48 %). Der König verlässt die e-Linie, jetzt ist der Sf6 wirklich angegriffen.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lb5 Lb4 5.0-0 0-0 6.Lxc6 dxc6 7.Sxe5 Te8 8.Sd3: **8...Sxe4?** Antwort: **9.Sxb4** (+5,8 für dich, Häufigkeit etwa 16 %). Dein Springer greift von d3 den Läufer b4 an. Nimmt Schwarz auf c3, schlägst du zurück.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lb5 Sd4 5.La4 c6 6.Sxe5 d6 7.Sf3: **7...b5?** Antwort: **8.Sxd4** (+2,6 für dich, Häufigkeit etwa 19 %). Du tauschst zuerst den Springer und behältst den Mehrbauern.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.d4 exd4 5.Sxd4 Lb4 6.Sxc6 bxc6 7.Ld3 d5 8.exd5 cxd5 9.0-0 0-0 10.Lg5 c6 11.Df3: **11...Lg4?** Antwort: **12.Lxf6 Lxf3 13.Lxd8** (+6,0 für dich, Häufigkeit etwa 16 %). Beide Damen fallen, dir bleibt eine Figur mehr.
