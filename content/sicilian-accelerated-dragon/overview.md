> Du stellst den Läufer nach g7 und lässt ...d6 weg. So kommt ...d5 in einem Zug statt in zwei, wenn Weiß es nicht verhindert.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.f3 O-O 8.Qd2 d5
pfeile: [%cal Gd5e4] [%csl Yd7]
text: Der d-Bauer kam in einem Zug von d7 nach d5. Er greift e4 an, bevor Weiß rochiert hat.
```

## 1. Sofort Druck auf d4
Der gesparte Zug geht in den Läufer. Er und der Springer c6 greifen den weißen Springer an, bevor Weiß fertig ist.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7
pfeile: [%cal Gg7d4,Gc6d4]
text: Läufer und Springer greifen d4 an, nur die weiße Dame deckt. Weiß muss sofort reagieren.
```

### Was wäre, wenn du die Diagonale mit ...e6 stützt?
Dann fehlt dem Feld d6 jeder Schutz durch einen Bauern.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 e6 7.Ndb5
pfeile: [%cal Rb5d6] [%csl Ye6]
text: Der Bauer e6 gibt d6 frei. Der Springer springt mit Schach dorthin und nimmt dir die Rochade.
```

## 2. Weiß deckt d4, du schlägst auf d5 zu
Mit f3 und der Dame auf d2 baut Weiß sich auf wie im normalen Drachen. Für d5 hat er dabei nichts getan. Du öffnest die Mitte, solange sein König dort steht.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.f3 O-O 8.Qd2 d5 9.exd5 Nxd5 10.Nxd5 Qxd5 11.O-O-O
pfeile: [%cal Gd5a2] [%csl Yc1]
text: Nach den Tauschzügen steht deine Dame auf d5. Weiß rochiert nach c1, und a2 ist ungedeckt.
```

### Warum nicht erst ...d6?
Das ist der normale Drache. Er ist spielbar, aber dein gesparter Zug ist weg.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.f3 O-O 8.Qd2 d6
pfeile: [%cal Rf1c4] [%csl Yd5]
text: Weiß hat nun Zeit, den Läufer nach c4 zu stellen. Von dort bewacht er d5.
```

## 3. Bewacht der Läufer d5, jagst du ihn
Gegen den Läufer auf c4 oder b3 geht ...d5 nicht sofort. Darum greifst du zuerst diesen Bewacher an.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.Bc4 O-O 8.Bb3 a5
pfeile: [%cal Ga5a4] [%csl Yb3]
text: Als Nächstes kommt a4 und greift den Läufer b3 an. Schlägt Weiß dort, verliert er einen Bewacher von e4 oder d5.
```

## 4. Der Preis: e5 ist möglich
Ohne ...d6 bewacht kein Bauer e5. Tauscht Weiß auf c6 und stößt vor, gehst du kurz zurück und greifst den Bauern an.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.Nxc6 bxc6 8.e5 Ng8
pfeile: [%cal Gg7e5] [%csl Yg8]
text: Der Springer steht wieder auf g8, damit die Diagonale frei ist. Dein Läufer greift e5 an.
```

### Was wäre, wenn du nach h5 ausweichst?
Dann ist der Springer am Rand gefangen.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.Nxc6 bxc6 8.e5 Nh5 9.g4
pfeile: [%cal Rg4h5] [%csl Ye5]
text: Der Bauer g4 greift den Springer an. Wegen e5 kann er nicht zurück nach f6.
```

## Welcher Plan wann?
Schau, wie Weiß das Feld d5 kontrolliert.
### Mit Läufer c4 und f3
Dann ist d4 überlastet. Deine Dame greift von b6 aus an.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.Bc4 O-O 8.f3 Qb6
pfeile: [%cal Gf6e4] [%csl Yd4]
text: Die Dame drückt auf d4. Oft kannst du danach auf e4 schlagen, denn dann wirkt auch der Läufer g7 auf d4.
```

### Mit dem Bauern auf c4
Das ist die Maróczy-Bindung. Du hast wenig Platz, also tauschst du Springer und greifst c4 an.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.c4 Nf6 6.Nc3 d6 7.Be2 Nxd4 8.Qxd4 Bg7 9.Be3 O-O 10.Qd2 Be6
pfeile: [%cal Ga7a5] [%csl Yc4]
text: Dein Läufer auf e6 drückt auf c4. Mit a5 und später a4 erschwerst du Weiß die Stütze b3.
```

### Gar nicht, die Dame geht ohne f3 nach d2
Dann ist g4 frei, und du holst dir den Läufer.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.Qd2 Ng4
pfeile: [%cal Gg4e3]
text: Der Springer greift den Läufer e3 an. Zieht er weg, verliert d4 eine Deckung.
```

### Er tauscht auf c6
Das stärkt deine Mitte. Nimm mit dem b-Bauern zurück.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nxc6 bxc6 6.Nc3 Bg7 7.Bd3 Nf6 8.O-O O-O 9.Be3 d5
pfeile: [%cal Gd5e4] [%csl Yc6]
text: Der Bauer kam von b7 nach c6 und stützt jetzt d5. Dort greifst du e4 an.
```

## Bauernstruktur und Hebel
...d5 ist dein Hebel, auch gegen ruhige Aufbauten. Prüfe ihn in jedem Zug.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.Be2 O-O 8.O-O d5
pfeile: [%cal Gd5e4] [%csl Ye2]
text: Der Läufer steht auf e2 und bewacht d5 nicht. Darum schlägst du sofort gegen e4 zu.
```

## Was Weiß will
Seine beste Antwort ist c4. Damit verhindert er ...d5, bevor du so weit bist.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.c4
pfeile: [%csl Yc4,Ye4,Yd5]
text: Die Bauern c4 und e4 bewachen beide d5. Dein Befreiungszug ist erst einmal gesperrt.
```

## Stärken
Weil du einen Zug sparst, scheitern viele natürliche weiße Züge an einer Taktik.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.Bc4 O-O 8.O-O Nxe4 9.Nxe4 d5
pfeile: [%cal Gd5c4,Gd5e4]
text: Du hast den Springer auf e4 geopfert. Der Bauer d5 gabelt Läufer und Springer und holt eine Figur zurück.
```

## Schwächen
Gegen c4 kannst du d5 nicht selbst besetzen. Weiß nutzt das Feld für seinen Springer.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.c4 Nf6 6.Nc3 d6 7.Be2 Nxd4 8.Qxd4 Bg7 9.Be3 O-O 10.Qd2 Be6 11.O-O
pfeile: [%cal Rc3d5] [%csl Ye7]
text: Der Springer kann nach d5 springen und e7 angreifen. Tausche ihn dort im richtigen Moment.
```

## Langfristige Chancen
Nach dem Tausch auf c6 gehört dir die b-Linie. Sie bleibt auch im Endspiel wertvoll.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.Bc4 O-O 8.O-O Nxe4 9.Nxe4 d5 10.Nxc6 bxc6 11.Bd3 dxe4 12.Bxe4 Qc7 13.c3 Rb8
pfeile: [%cal Gb8b2]
text: Der Turm steht auf der halb offenen b-Linie und greift b2 an. Weiß muss den Bauern dauerhaft decken.
```

## Risiken
Nach ...d5 öffnet sich die d-Linie. Tausche zuerst die Damen, bevor du auf c6 zurückschlägst.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.f3 O-O 8.Qd2 d5 9.O-O-O dxe4 10.Nxc6
pfeile: [%cal Gd8d2,Rd2d8]
text: Beide Damen stehen sich gegenüber. Nimmst du zuerst auf c6, schlägt Weiß deine Dame auf d8.
```

## Praxis statt Engine
Stockfish gibt Weiß mit c4 etwa +0,4. Viele spielen aber wie gegen den normalen Drachen, und dann wirken deine Taktiken.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.Bc4 O-O 8.f3 Qb6 9.Bb3 Nxe4 10.fxe4
pfeile: [%cal Gg7d4]
text: Weiß hat den Springer auf e4 geschlagen. Damit ist die Diagonale frei, und dein Läufer holt sich d4.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.Lc4 0-0 8.0-0 Sxe4 9.Sxe4 d5 10.Sxc6 bxc6: **11.Lxd5?** Antwort: **11...cxd5** (+2,1 für dich, Häufigkeit etwa 43 %). Dein Bauer greift den Springer e4 an. Weicht er nach c3, gabelt der Bauer von d4 aus Springer und Läufer.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.Lc4 0-0 8.f3 Db6 9.Lb3 Sxe4: **10.fxe4?** Antwort: **10...Lxd4** (+1,0 für dich, Häufigkeit etwa 52 %). Du behältst einen Bauern mehr, und der weiße König bleibt in der Mitte.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.Lc4 0-0 8.f3 Db6 9.Lb3 Sxe4: **10.Sxe4?** Antwort: **10...Lxd4** (+1,8 für dich, Häufigkeit etwa 21 %). Der Springer deckt d4 nicht mehr.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.Lc4 0-0 8.Dd2 Sg4: **9.Lf4?** Antwort: **9...Sxd4** (+5,0 für dich, Häufigkeit etwa 17 %). Ohne den Le3 ist der Springer nur einmal gedeckt.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.Lc4 0-0 8.Lb3 a5: **9.Dd2?** Antwort: **9...a4** (+0,9 für dich, Häufigkeit etwa 22 %). Der Läufer wird abgelenkt, danach fällt e4.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.f3 0-0 8.Dd2 d5 9.exd5 Sxd5 10.Sxd5 Dxd5: **11.0-0-0?** Antwort: **11...Dxa2** (+5,5 für dich, Häufigkeit etwa 29 %). Der Bauer ist weg, und der Sd4 fällt auch.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.f3 0-0 8.Dd2 d5 9.0-0-0 dxe4: **10.Sxe4?** Antwort: **10...Sxe4** (+1,8 für dich, Häufigkeit etwa 31 %). Dein Läufer schlägt danach auf d4. Schlägt Weiß zurück, greift dein Damenläufer von g4 aus den Turm d1 an.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.Dd2 Sg4: **8.0-0-0?** Antwort: **8...Sxe3** (+1,1 für dich, Häufigkeit etwa 18 %). Danach gewinnst du auf d4 Turm gegen Leichtfigur.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.c4 Sf6 6.Sc3 d6 7.Le2 Sxd4 8.Dxd4 Lg7 9.Le3 0-0 10.Dd2 Le6: **11.Lh6?** Antwort: **11...Lxh6** (+0,4 für dich, Häufigkeit etwa 56 %). Die Dame steht danach am Rand, und c4 wird schwach.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.c4 Sf6 6.Sc3 d6 7.Le2 Sxd4 8.Dxd4 Lg7 9.Lg5 0-0 10.Dd2 Le6: **11.b3?** Antwort: **11...Sxe4** (+3,0 für dich, Häufigkeit etwa 9 %). Der Lg7 gewinnt den Turm a1.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Lb5 Lg7 6.Lxc6 dxc6: **7.Le3?** Antwort: **7...c5** (+2,6 für dich, Häufigkeit etwa 52 %). Der Springer muss weg, und b2 fällt.
