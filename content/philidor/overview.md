> Halte e5, bis dein König sicher steht. Dann wird aus der engen Stellung Gegenspiel: ...b5 am Damenflügel oder ein Schlag in der Mitte.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 Nf6 4.Nc3 Nbd7 5.Bc4 Be7 6.O-O O-O 7.Re1 c6
pfeile: [%cal Gd6e5,Gd7e5,Gb7b5]
text: Bauer d6 und Springer d7 halten e5. Weil dort nichts fällt, kannst du ...b5 vorbereiten.
```

## 1. Ein Bauer deckt e5
Mit ...d6 deckst du e5 mit einem Bauern statt mit einer Figur. Der Preis: Dein Königsläufer steht hinter dem eigenen Bauern.

```brett
züge: 1.e4 e5 2.Nf3 d6
pfeile: [%cal Gd6e5] [%csl Yf8]
text: Der Bauer d6 deckt e5. Dem Läufer auf f8 bleibt dafür nur der Weg nach e7.
```

## 2. Der Springer macht e5 fest
Tauscht Weiß auf e5, ist der Bauer d6 weg und die d-Linie offen. Darum kommt der erste Springer nach f6 und der zweite nach d7.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 Nf6 4.Nc3 Nbd7
pfeile: [%cal Gd7e5] [%csl Yd7]
text: Der Springer deckt e5 auch nach einem Tausch. Auf d7 versperrt er der weißen Dame den Weg nach d8.
```

### Was wäre, wenn du zuerst den Läufer nach e7 stellst?
Dann tauscht Weiß auf e5 und danach die Damen. Für e5 bleibt kein Verteidiger.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 Nf6 4.Nc3 Be7 5.dxe5 dxe5
pfeile: [%cal Rd1d8,Rf3e5]
text: Weiß schlägt erst auf d8. Nimmst du zurück, holt sich der Springer den Bauern e5.
```

## 3. Dann f7 sichern
Der Springer d7 verstellt deinem Läufer c8 den Weg nach e6. Also ist f7 schwach, und du rochierst schnell.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 Nf6 4.Nc3 Nbd7 5.Bc4 Be7 6.Ng5 O-O
pfeile: [%cal Rc4f7,Rg5f7,Gf8f7]
text: Zwei Figuren greifen f7 an. Turm und König decken den Punkt, der Angriff bringt nichts ein.
```

### Was wäre, wenn Weiß sofort auf f7 opfert?
Nimm den Läufer und geh mit dem König zurück nach g8. Auf g6 stünde er mitten im Angriff.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 Nf6 4.Nc3 Nbd7 5.Bc4 Be7 6.Bxf7+ Kxf7 7.Ng5+
pfeile: [%cal Gf7g8,Rg5e6]
text: Der Springer will nach e6 zur Dame. Sie weicht dann nach e8 aus, und du behältst Vorteil.
```

### Was wäre, wenn der Turm zu früh nach e8 geht?
Dann fehlt f7 ein Verteidiger und der Dame ein Fluchtfeld. Spiel zuerst ...c6.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 Nf6 4.Nc3 Nbd7 5.Bc4 Be7 6.O-O O-O 7.Re1 Re8 8.Bxf7+ Kxf7 9.Ng5+ Kg8 10.Ne6
pfeile: [%cal Re6d8] [%csl Yc7]
text: Die Dame ist gefangen. Mit dem Bauern auf c6 statt c7 käme sie heraus.
```

## 4. Raum am Damenflügel
Jetzt stehen e5 und f7 fest. Mit ...c6 und der Dame auf c7 bereitest du ...b5 vor und holst dir den fehlenden Raum.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 Nf6 4.Nc3 Nbd7 5.Bc4 Be7 6.O-O O-O 7.Re1 c6 8.Bb3 Qc7 9.h3 b5
pfeile: [%cal Gb5b4] [%csl Yc3,Ye4]
text: Der Bauer will nach b4. Er vertreibt den Springer c3, und e4 verliert einen Verteidiger.
```

## Welcher Plan wann?
Schau, ob Weiß in der Mitte wartet, tauscht oder dich zum Tausch zwingt.
### Er verhindert ...b5 mit a4
Dann hältst du mit ...a5 dagegen. Nach dem Tausch auf d4 bekommt dein Springer ein sicheres Feld auf c5.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 Nf6 4.Nc3 Nbd7 5.Bc4 Be7 6.O-O O-O 7.a4 c6 8.Re1 a5 9.h3 exd4 10.Nxd4 Nc5
pfeile: [%cal Gc5e4,Gf6e4,Ga5b4]
text: a5 bewacht b4, so vertreibt kein Bauer den Springer c5. Beide Springer greifen e4 an.
```

### Du tauschst selbst auf d4
Dann hältst du e5 nicht mehr, sondern machst e4 zum Ziel.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 exd4 4.Nxd4 Nf6 5.Nc3 Be7 6.g3 O-O 7.Bg2 c6 8.O-O Re8
pfeile: [%cal Gf6e4,Ge7f8]
text: Der Springer greift e4 an. Geht der Läufer nach f8, drückt auch der Turm e8 auf e4.
```

### Er tauscht früh auf e5
Ohne Springer auf d7 nimmst du nicht zurück, sondern schlägst auf e4.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 Nf6 4.dxe5
pfeile: [%cal Gf6e4,Rd1d8]
text: Nimmst du e5, öffnet sich die d-Linie für den Damentausch, und e5 fällt. Auf e4 holst du den Bauern sofort zurück.
```

### Er stellt zuerst den Läufer nach c4
Dann geht dein Läufer nach e7. Folgt d4, tauschst du gleich, weil dein Springer noch nicht auf d7 steht.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.Bc4 Be7 4.d4
pfeile: [%cal Ge5d4,Ge7g5]
text: Mit dem Schlag auf d4 kommst du dem Tausch auf e5 zuvor. Der Läufer e7 bewacht g5 gegen den Springer.
```

## Bauernstruktur und Hebel
Deine Hebel sind ...b5, der Tausch auf d4 und ...d5. Für ...d5 brauchst du ...c6 als Stütze.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.Bc4 Be7 4.c3 Nf6 5.d3 O-O 6.O-O c6 7.Re1 Nbd7 8.Nbd2 d5
pfeile: [%cal Gd5c4,Gd5e4,Gc6d5]
text: c6 stützt den Vorstoß. Der Bauer d5 greift den Läufer c4 und den Bauern e4 zugleich an.
```

## Was Weiß will
Er hat mehr Raum und will, dass es so bleibt. Darum bremst er deinen Damenflügel.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 Nf6 4.Nc3 Nbd7 5.g3 c6 6.Bg2 Be7 7.O-O O-O 8.a4 Qc7 9.Re1 Re8
pfeile: [%cal Ra4a5] [%csl Yd4,Ye4]
text: d4 und e4 sichern ihm Raum. Mit a5 legt er auch deinen Damenflügel fest.
```

## Stärken
Deine Bauern stehen eng beieinander und geben keine Einbruchsfelder her.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 Nf6 4.Nc3 Nbd7 5.Be2 c6 6.a4 Be7 7.O-O O-O 8.Re1 a5
pfeile: [%cal Gc6d5] [%csl Yc3]
text: Der Bauer c6 bewacht d5. Der Springer c3 kommt deshalb nicht nach vorn.
```

## Schwächen
Nach dem Tausch auf d4 lockt ...c5. Der Vorstoß jagt den Springer d4, kostet aber ein Feld.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 exd4 4.Nxd4 Nf6 5.Nc3 Be7 6.Be2 O-O 7.O-O c5 8.Nb3 Nc6
pfeile: [%cal Rc3d5] [%csl Yd6]
text: Kein Bauer kann d5 mehr bewachen, also steht dort ein Springer gut. d6 musst du nun mit Figuren decken.
```

## Langfristige Chancen
Jeder Tausch lindert deinen Raummangel. Gibt Weiß dabei einen Läufer her, behältst du das Läuferpaar.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 exd4 4.Qxd4 Nc6 5.Bb5 Bd7 6.Bxc6 Bxc6
pfeile: [%cal Gc6e4,Gg8f6]
text: Der Läufer c6 hat freie Sicht auf e4. Mit dem Springer auf f6 greifst du den Bauern ein zweites Mal an.
```

## Risiken
Zwei Dinge gehen schief, wenn du ohne Plan entwickelst.
### Der Läufer auf g4
Fesselt er f3, bevor f7 sicher ist, darf Weiß manchmal sogar die Dame opfern.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.Bc4 Bg4 4.Nc3 h6 5.Nxe5 Bxd1 6.Bxf7+ Ke7 7.Nd5#
pfeile: [%cal Rd5e7] [%csl Ye5,Yf7]
text: Dein Läufer hat die Dame genommen, trotzdem ist es matt. Der Springer e5 und der Läufer f7 nehmen dem König die Felder.
```

### Die lange Rochade
Rochiert Weiß lang, läuft sein h-Bauer gegen deinen König. Antworte in der Mitte.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 exd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.Qd2 O-O 8.O-O-O Nc6 9.f3
pfeile: [%cal Rh2h4,Gd6d5]
text: h4 soll deinen Königsflügel öffnen. d5 greift vorher e4 an und öffnet die Mitte vor seinem König.
```

## Praxis statt Engine
Stockfish gibt Weiß etwa +0,4 bis +0,6. Dafür spielst du fast immer denselben Aufbau, auch gegen den frühen Läufer auf c4.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.Bc4 Be7 4.O-O Nf6 5.d3 O-O 6.h3 c6 7.a4 Re8
pfeile: [%cal Ge7f8,Gd6d5]
text: Auch hier stehen die Bauern auf d6 und c6. Der Läufer macht dem Turm auf e8 Platz, danach wird d5 möglich.
```
