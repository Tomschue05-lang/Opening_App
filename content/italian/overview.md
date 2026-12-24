> Dein Läufer zielt auf f7, deine Bauern wollen nach d4. Trödelt Schwarz, spielst du d4 sofort. Sonst bereitest du es vor.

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
pfeile: [%cal Gc4f7] [%csl Yd4,Ye4]
text: Das Zentrum, für das c3 da war.
```

## 3. Sofort oder in Ruhe?
Nach ...Sf6 kannst du d4 sofort spielen. Ruhiger deckt d3 erst e4 und hält die Mitte fest.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d3
pfeile: [%cal Gd3e4,Rf6e4]
text: d3 deckt e4, d4 kommt später.
```

## 4. Der Springer wandert
Im ruhigen Aufbau geht der Damenspringer über d2 und f1 nach g3. Der Turm auf e1 macht f1 frei.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d3 d6 6.O-O O-O 7.Re1 a6 8.a4 Ba7 9.h3 h6 10.Nbd2 Re8 11.Nf1 Be6 12.Bxe6 Rxe6 13.Ng3
pfeile: [%cal Gg3f5,Gg3e4,Gd3d4]
text: Angekommen: e4 ist gedeckt, f5 und d4 warten.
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
pfeile: [%cal Re5f3]
text: 4.Lxf7+ verliert Material und Angriffskraft.
```

## 5. Wenn Schwarz e4 angreift: 4.Sg5
Gegen 3...Sf6 greifst du f7 doppelt an. ...d5 ist die normale Antwort.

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
- **Schwarz trödelt** (...h6, ...f6, ...Sh6): sofort d4.
- **Er greift e4 an** (...Sf6 nach 3...Lc5): d4 sofort oder ruhig d3.
- **Er greift e4 mit 3...Sf6 an:** 4.Sg5 oder ruhig 4.d3.
- **Er greift mit ...f5 an:** nicht schlagen, d4.
- **Dame oder König stehen auf der e-Linie:** Turm nach e1.

## Struktur und Hebel
Nach d4 und ...exd4 nimmst du mit dem c-Bauern zurück. Schwarz kontert mit ...d5, dann bleibt oft ein einzelner Bauer auf d4.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+ 7.Bd2 Bxd2+ 8.Nbxd2 d5
pfeile: [%cal Rd5c4,Rd5e4,Ge4d5]
text: ...d5 ist der Gegenschlag, du tauschst auf d5.
```

## Was der Gegner will
Schwarz will ...d5, um deinen Läufer zu vertreiben und die Mitte zu bekommen. Außerdem stört ...Lg4 den Verteidiger von d4.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d3 d6 6.O-O O-O 7.Re1
pfeile: [%cal Rd6d5,Rc8g4]
text: Gegen ...Lg4 spielst du bald h3.
```


## Stärken
- Jede Figur steht auf einem logischen Feld.
- Scharfes Gambit oder ruhiges Manövrieren: Du wählst.

## Schwächen
- Der Lc4 kann mit ...Sa5 oder ...d5 vertrieben werden.
- Ziehst du d4 zu früh, kann sich Schwarz mit ...d5 befreien.
- Mit d3 ist der Vorteil klein.

## Risiken
- Nach 4.Sg5 solltest du 4...d5 kennen. 4...Lc5 (Traxler) greift f2 an.
- Im Evans-Gambit fehlt dir ein Bauer: Ohne Initiative stehst du schlechter.
- Fesselungen mit ...Lg4 gegen den Sf3 können lästig werden.

## Praxis statt Engine
Stockfish sieht nur +0,1, also fast Gleichstand. Praktisch ist Italienisch trotzdem stark: Du entwickelst natürlich, und Fehler auf f7 kommen unter 1500 Elo ständig vor.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 f6 4.d4 d6 5.c3 Lg4 6.Db3: **6...Sh6?** Antwort: **7.Lxh6** (+3,8 für dich, Häufigkeit etwa 35 %). Der schwarze Königsflügel ist danach zerstört.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 La5 6.d4 d6 7.Db3: **7...Le6?** Antwort: **8.d5 Sd4 9.Sxd4** (+5,2 für dich, Häufigkeit etwa 19 %). Die Bauerngabel trifft Läufer und Springer.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sd4 4.Sxd4 exd4 5.0-0: **5...Lc5?** Antwort: **6.Lxf7+** (+4,5 für dich, Häufigkeit etwa 20 %). Auf 6...Kxf7 gewinnt 7.Dh5+ den Läufer c5 zurück.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 f5 4.d4 exd4 5.e5 De7 6.0-0: **6...d6?** Antwort: **7.Lg5 Sf6 8.exf6** (+7,1 für dich, Häufigkeit etwa 18 %). Der gefesselte Springer fällt.
