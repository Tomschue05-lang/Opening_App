> Lass Weiß das große Zentrum bauen und mach den Bauern d4 zum Ziel. Läufer, ...c5 und Springer greifen ihn gemeinsam an.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5 5.e4 Nxc3 6.bxc3 Bg7
pfeile: [%cal Gg7d4,Gc7c5] [%csl Yd4]
text: Weiß hat die Mitte, du hast das Ziel: Der Läufer zielt auf d4, gleich kommt c5 dazu.
```

## 1. Das Zentrum herauslocken
Mit ...d5 lädst du Weiß ein, zu tauschen und e4 zu spielen. Dein Springer wird angegriffen und tauscht sich ab.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5 5.e4
pfeile: [%cal Re4d5,Gd5c3]
text: e4 greift den Springer an. Du schlägst auf c3, so verlierst du keine Zeit mit einem Rückzug.
```

### Warum nicht zurück nach b6?
Dort greift dein Springer nichts an, und Weiß behält seine Mitte ohne Sorgen.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5 5.e4 Nb6
pfeile: [%cal Rc3e4,Rc3d5]
text: Der Springer c3 bleibt auf dem Brett. Er deckt e4 und hilft beim Vorstoß nach d5.
```

## 2. Mit ...c5 den Druck eröffnen
Ohne deinen Königsspringer ist die Diagonale des Läufers frei. Darum greifst du d4 jetzt mit allem an, was dorthin schaut.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5 5.e4 Nxc3 6.bxc3 Bg7 7.Bc4 c5 8.Ne2 Nc6
pfeile: [%cal Gc5d4,Gc6d4,Gg7d4]
text: Bauer, Springer und Läufer greifen d4 an. Weiß braucht seine Figuren jetzt zum Decken.
```

### Was wäre, wenn Weiß auf c5 nimmt?
Dann hat er den Bauern nur kurz, denn sein Zentrum bricht auseinander.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5 5.e4 Nxc3 6.bxc3 Bg7 7.Bc4 c5 8.dxc5
pfeile: [%cal Gg7c3] [%csl Yd4]
text: d4 ist leer, die Diagonale offen: Dein Läufer schlägt c3 mit Schach.
```

### Was wäre, wenn du ...c5 weglässt?
Dann muss Weiß nichts decken und greift deinen König an.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5 5.e4 Nxc3 6.bxc3 Bg7 7.Bc4 O-O 8.Ne2 b6 9.h4
pfeile: [%cal Rh4h5] [%csl Yg6]
text: Der h-Bauer läuft nach h5 gegen g6. Weiß hat Zeit dafür, weil ihn in der Mitte nichts drängt.
```

## 3. Die Verteidiger von d4 angreifen
Weiß deckt d4 mit Bauer, Springer, Läufer und Dame. Kommst du so nicht durch, nimm ihm einen Verteidiger.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5 5.e4 Nxc3 6.bxc3 Bg7 7.Nf3 c5 8.Be3 Qa5 9.Qd2 Bg4
pfeile: [%cal Gg4f3,Rf3d4]
text: Der Springer f3 deckt d4. Dein Läufer greift ihn an und will ihn tauschen.
```

### Was wäre, wenn der weiße Läufer schon auf c4 steht?
Dann greifst du den Springer f3 mit dem Läufer erst nach der Rochade an. Vorher ist f7 zu schwach.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5 5.e4 Nxc3 6.bxc3 Bg7 7.Bc4 c5 8.Nf3 Nc6 9.Be3 Bg4 10.Bxf7+ Kxf7 11.Ng5+
pfeile: [%cal Rg5f7,Rd1g4]
text: Nach dem Opfer auf f7 gibt der Springer Schach und macht den Weg frei. Die Dame holt sich g4.
```

## 4. Danach kommt e4 an die Reihe
Hält Weiß d4 fest, sind seine Figuren daran gebunden. Dann richtest du den zweiten Läufer auf den Nachbarn e4.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5 5.e4 Nxc3 6.bxc3 Bg7 7.Bc4 c5 8.Ne2 Nc6 9.Be3 O-O 10.O-O Na5 11.Bd3 b6
pfeile: [%cal Gc8b7] [%csl Ye4]
text: b6 deckt c5 und macht das Feld b7 frei. Von dort zielt der Läufer auf e4.
```

## Welcher Plan wann?
Schau, ob Weiß auf d5 tauscht und welche Figur danach d4 deckt.
### Läufer nach c4, Springer nach e2
Der Läufer hilft, d5 vorzubereiten, und lässt sich leicht vertreiben. Rochiere und greif ihn dann an.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5 5.e4 Nxc3 6.bxc3 Bg7 7.Bc4 c5 8.Ne2 Nc6 9.Be3 O-O 10.O-O Na5
pfeile: [%cal Ga5c4,Rc4f7]
text: Der Springer greift den Läufer c4 an. Zieht er nach d3, schaut er nicht mehr auf f7.
```

### Springer nach f3, Turm nach b1
Der Turm hat a2 verlassen. Rochiere, tausche auf d4 und hol dir diesen Bauern.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5 5.e4 Nxc3 6.bxc3 Bg7 7.Nf3 c5 8.Rb1 O-O 9.Be2 cxd4 10.cxd4 Qa5+ 11.Bd2
pfeile: [%cal Ga5a2]
text: Dein Schach auf a5 hat den Läufer nach d2 gezwungen. Jetzt nimmt die Dame den Bauern a2.
```

### Dame nach b3
Dann schlägst du auf c4. Die Dame muss zurückschlagen und wird selbst zum Ziel deiner Figuren.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.Nf3 Bg7 5.Qb3
pfeile: [%cal Gd5c4,Rb3d5]
text: Die Dame drückt auf d5. Du löst das Problem, indem du auf c4 nimmst.
```

### Läufer nach f4
Hier gibt es noch kein großes Zentrum. ...c5 kommt trotzdem, denn d4 bleibt das Ziel.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.Bf4 Bg7 5.e3 O-O 6.Rc1 c5
pfeile: [%cal Gc5d4,Rd4c5]
text: c5 greift d4 an. Nimmt Weiß auf c5, entwickelst du den Läufer nach e6 und spielst aktiv.
```

## Bauernstruktur und Hebel
Dein erster Hebel ist ...c5. Weicht Weiß mit d5 aus, folgt der zweite: ...e6.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.Nf3 Bg7 5.Qb3 dxc4 6.Qxc4 O-O 7.e4 Na6 8.Be2 c5 9.d5
pfeile: [%cal Ge7e6] [%csl Yd5]
text: e6 greift die Spitze auf d5 an. Nach dem Tausch öffnet sich die e-Linie für deinen Turm.
```

## Was Weiß will
Er will d4 sicher decken und dann vorrücken. Der Läufer auf c4 unterstützt das und schaut auf f7.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5 5.e4 Nxc3 6.bxc3 Bg7 7.Bc4
pfeile: [%cal Rd4d5,Rc4f7]
text: Der Vorstoß d5 nimmt dir Platz, der Läufer zielt auf f7. Darum antwortest du sofort mit c5.
```

## Stärken
Weil wenige Bauern in der Mitte stehen, finden deine Figuren schnell offene Linien.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.Nf3 Bg7 5.Qb3 dxc4 6.Qxc4 O-O 7.e4 Na6 8.Be2 c5 9.d5 e6 10.O-O exd5 11.exd5 Bf5
pfeile: [%cal Gf8e8,Ga6b4]
text: Der Turm geht nach e8 auf die offene Linie. Der Springer geht nach b4, dort deckt ihn c5.
```

## Schwächen
Weiß behält oft zwei Bauern in der Mitte. Gerät deine Dame auf Bauernjagd, fehlt sie zur Abwehr.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5 5.e4 Nxc3 6.bxc3 Bg7 7.Nf3 c5 8.Rb1 O-O 9.Be2 cxd4 10.cxd4 Qa5+ 11.Bd2 Qxa2 12.O-O
pfeile: [%csl Yd4,Ye4,Ya2]
text: d4 und e4 stehen nebeneinander. Deine Dame steht auf a2 weit weg, darum greifst du sofort weiter an.
```

## Langfristige Chancen
Nach dem Tausch auf d4 bist du am Damenflügel in der Mehrheit. Im Endspiel wird daraus ein Freibauer.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5 5.e4 Nxc3 6.bxc3 Bg7 7.Nf3 c5 8.Be3 Qa5 9.Qd2 cxd4 10.cxd4 Qxd2+ 11.Bxd2
pfeile: [%csl Ya7,Yb7,Ya2]
text: Deine Bauern a7 und b7 haben nur a2 gegen sich. Je mehr Figuren verschwinden, desto wichtiger wird das.
```

## Risiken
Dein Läufer auf g7 greift d4 an und schützt den König. Tausch ihn nicht ohne guten Grund.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5 5.e4 Nxc3 6.bxc3 Bg7 7.Bc4 c5 8.Ne2 Nc6 9.Be3 O-O 10.O-O Na5 11.Bd3 b6 12.Qd2
pfeile: [%cal Re3h6] [%csl Yg7]
text: Weiß will über h6 deinen Läufer g7 tauschen. Danach wären die Felder um deinen König schwach.
```

## Praxis statt Engine
Stockfish gibt Weiß nur etwa +0,2 bis +0,6. Verloren gehen Partien, in denen Schwarz den Druck auf d4 vergisst. Frag bei jedem Zug: Was greift d4 an?

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.Nf3 Bg7 5.Qb3 dxc4 6.Qxc4 O-O 7.e4 Bg4 8.Be3 Nfd7
pfeile: [%cal Gg7d4,Gg4f3] [%csl Yd4]
text: Der Springer hat f6 geräumt, der Läufer g7 sieht wieder d4. Der andere Läufer greift den Verteidiger f3 an.
```
