> Dein Läufer zielt auf f7, deine Bauern wollen nach d4. Trödelt Schwarz, spielst du d4 sofort. Sonst bereitest du es vor.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5
pfeile: [%cal Gc4f7,Gd2d4]
text: Der Läufer zielt auf f7. Auf den Vorstoß d4 arbeitest du hin.
```

## 1. Das Ziel f7
f7 deckt nur der König. Darum geht dein Läufer nach c4.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4
pfeile: [%cal Gc4f7] [%csl Yf7]
text: Von c4 aus schaut der Läufer auf den schwächsten Punkt.
```

## 2. c3 bereitet d4 vor
Mit c3 kann auf d4 ein Bauer zurücknehmen. So bleiben zwei Bauern in der Mitte.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4
pfeile: [%csl Yd4,Ye4]
text: Zwei Bauern auf d4 und e4: Genau dafür war der Zug mit dem c-Bauern da.
```

## 3. Sofort oder in Ruhe?
Steht sein Springer auf f6, kannst du d4 sofort spielen. Ruhiger deckt d3 erst e4 und hält die Mitte fest.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d3
pfeile: [%cal Gd3e4,Rf6e4] [%csl Yd4]
text: d3 deckt e4. Der Vorstoß nach d4 kommt später.
```

## 4. Der Springer wandert
Im ruhigen Aufbau geht der Damenspringer über d2 und f1 nach g3. Der Turm auf e1 macht f1 frei.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d3 d6 6.O-O O-O 7.Re1 a6 8.a4 Ba7 9.h3 h6 10.Nbd2 Re8 11.Nf1 Be6 12.Bxe6 Rxe6 13.Ng3
pfeile: [%cal Gg3f5,Gd3d4]
text: Angekommen: Der Springer zielt auf f5, danach kommt d4.
```

## Was wäre, wenn du d4 zu früh ziehst?
Ohne den Bauern d3 schlägt Schwarz auf e4 und holt die Figur mit ...d5 zurück.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d3 d6 6.O-O O-O 7.Re1 a6 8.a4 Ba7 9.h3 h6 10.d4 Nxe4 11.Rxe4 d5
pfeile: [%cal Rd5e4,Rd5c4]
text: ...d5 gabelt Turm und Läufer.
```

## Was wäre, wenn du auf f7 opferst?
Ohne Vorbereitung ist es zu früh. Du bekommst für den Läufer zu wenig.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.Bxf7+ Kxf7 5.Nxe5+ Nxe5
pfeile: [%csl Yf7]
text: Zwei Figuren sind weg, dafür hast du nur zwei Bauern. Der König auf f7 ist nicht in Gefahr.
```

## 5. Wenn Schwarz e4 angreift: 4.Sg5
Steht sein Springer auf f6, greifst du f7 doppelt an. ...d5 ist die normale Antwort.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5
pfeile: [%cal Gg5f7,Gc4f7,Rd7d5]
text: Zwei Angreifer, ein Verteidiger.
```

## 6. Schneller mit dem Bauernopfer: 4.b4
b4 lenkt den Läufer ab. Dann kommen c3 und d4 mit Tempo.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4
pfeile: [%cal Gd4e5,Gc4f7]
text: Ein Bauer weniger, dafür Zeit und Mitte.
```

## Welcher Plan wann?
Wie viel Zeit Schwarz sich nimmt, sagt dir, wie schnell du sein musst.
### Er verliert Zeit
Zieht er am Rand, nimmst du sofort die Mitte.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 h6 4.d4
pfeile: [%cal Gd4e5]
text: d4 greift e5 an. Schwarz hat noch nichts entwickelt, was dagegen hilft.
```

### Er entwickelt sich ruhig
Dann baust du erst auf und spielst d4 später.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d3 a6 6.O-O d6 7.a4 Ba7 8.Re1 O-O 9.h3 Ne7 10.d4
pfeile: [%cal Gd4e5]
text: Du hast rochiert und alles steht bereit. Jetzt trifft d4 den Bauern e5.
```

### Er stößt mit f5 vor
Dann öffnest du die Mitte, solange sein König dort steht.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 f5 4.d4
pfeile: [%cal Gd4e5,Rf5e4]
text: Nicht auf f5 schlagen: d4 ist stärker, auch wenn e4 angegriffen ist.
```

### Seine Dame steht vor dem König
Dann kommt dein Turm auf die e-Linie.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 f5 4.d4 exd4 5.e5 Qe7 6.O-O Nxe5 7.Nxe5 Qxe5 8.Re1
pfeile: [%cal Ge1e5]
text: Der Turm fesselt die Dame auf e5 an den König.
```

## Struktur und Hebel
Nach d4 schlägt Schwarz dort, und du nimmst mit dem c-Bauern zurück. Schwarz kontert mit ...d5, dann bleibt oft ein einzelner Bauer auf d4.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+ 7.Bd2 Bxd2+ 8.Nbxd2 d5
pfeile: [%cal Rd5c4,Rd5e4,Ge4d5]
text: d5 greift den Läufer c4 und den Bauern e4 an. Du tauschst auf d5.
```

## Was der Gegner will
Schwarz will ...d5, um deinen Läufer zu vertreiben und die Mitte zu bekommen. Außerdem stört sein Läufer auf g4 den Verteidiger von d4.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d3 d6 6.O-O O-O 7.Re1
pfeile: [%cal Rd6d5,Rc8g4,Gh2h3]
text: Schwarz will nach d5 oder mit dem Läufer nach g4. Dagegen hilft h3.
```


## Stärken
Der Punkt f7 bringt dir ständig kleine Taktiken.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 h6 4.d4 exd4 5.Nxd4 Bc5 6.Bxf7+ Kxf7 7.Qh5+
pfeile: [%cal Gh5f7,Gh5c5]
text: Ein Damenzug, zwei Ziele: Schach gegen f7 und der Läufer auf c5.
```

## Schwächen
Dein Läufer auf c4 lässt sich gut abfangen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d3 d6 6.O-O O-O 7.Re1 a6 8.a4 Ba7 9.h3 h6 10.Nbd2 Re8 11.Nf1 Be6
pfeile: [%cal Re6c4]
text: Schwarz stellt seinen Läufer gegenüber. Der Druck auf c4 beendet deinen Angriff gegen f7.
```

## Langfristige Chancen
In Ruhe aufgebaut kommt der Angriff mit zwei Springern.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d3 d6 6.O-O O-O 7.Re1 a6 8.a4 Ba7 9.h3 h6 10.Nbd2 Re8 11.Nf1 Be6 12.Bxe6 Rxe6 13.Ng3
pfeile: [%cal Gg3f5,Gf3h4]
text: Der eine Springer geht nach f5, der andere nach h4.
```

## Risiken
Rochierst du, bevor h3 steht, wird die Fesselung lästig.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d3 d6 6.O-O Bg4
pfeile: [%cal Rg4f3,Gh2h3]
text: Der Läufer fesselt den Springer an die Dame. Frag ihn sofort mit h3.
```

## Praxis statt Engine
Die Engine sieht fast Gleichstand. Praktisch ist Italienisch stark, weil du natürlich entwickelst und Fehler auf f7 ständig vorkommen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5
pfeile: [%cal Gc4f7,Gg5f7]
text: Läufer und Springer greifen f7 an, nur der König deckt. Hier passieren die meisten Fehler.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 f6 4.d4 d6 5.c3 Lg4 6.Db3: **6...Sh6?** Antwort: **7.Lxh6** (+3,8 für dich, Häufigkeit etwa 35 %). Der schwarze Königsflügel ist danach zerstört.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 La5 6.d4 d6 7.Db3: **7...Le6?** Antwort: **8.d5 Sd4 9.Sxd4** (+5,2 für dich, Häufigkeit etwa 19 %). Die Bauerngabel trifft Läufer und Springer.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sd4 4.Sxd4 exd4 5.0-0: **5...Lc5?** Antwort: **6.Lxf7+ Kxf7 7.Dh5+ g6 8.Dxc5** (+4,5 für dich, Häufigkeit etwa 20 %). Das Damenschach greift auch den Läufer c5 an.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 f5 4.d4 exd4 5.e5 De7 6.0-0: **6...d6?** Antwort: **7.Lg5 Sf6 8.exf6** (+7,1 für dich, Häufigkeit etwa 18 %). Der gefesselte Springer fällt.
