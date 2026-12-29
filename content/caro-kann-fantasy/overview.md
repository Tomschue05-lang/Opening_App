> Du deckst e4 mit dem f-Bauern. Tauscht Schwarz dort, behältst du zwei Bauern in der Mitte und bekommst die f-Linie. Beides führt zum Angriff auf f7.

```brett
züge: 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4
pfeile: [%csl Yd4,Ye4,Yf7]
text: Deine Bauern stehen auf d4 und e4. Die f-Linie ist auf deiner Seite offen und zeigt auf f7.
```

## 1. Ein Bauer deckt e4
Schwarz spielt ...d5, um e4 zu tauschen. Mit f3 behältst du trotzdem einen Bauern auf diesem Feld.

```brett
züge: 1.e4 c6 2.d4 d5 3.f3
pfeile: [%cal Rd5e4] [%csl Yf3]
text: Schlägt Schwarz auf e4, nimmt dein Bauer von f3 zurück.
```

### Warum nicht mit dem Springer decken?
Das ist die ruhige Hauptvariante. Nach dem Tausch steht aber eine Figur statt eines Bauern auf e4.

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4
pfeile: [%cal Rc8f5] [%csl Yd4]
text: In der Mitte bleibt nur dein Bauer d4. Der Läufer greift den Springer von f5 aus an und gewinnt Zeit.
```

## 2. Auf ...e5 bleibst du ruhig
Schwarz muss deine Mitte sofort angreifen. Bring den Springer nach f3, statt den Bauern zu nehmen.

```brett
züge: 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Nf3
pfeile: [%cal Gf3e5] [%csl Yh4]
text: Der Springer greift e5 an und bewacht h4. Genau dort wollte die Dame Schach geben.
```

### Was wäre, wenn du sofort auf e5 nimmst?
f3 hat die Diagonale zu deinem König geöffnet. Das nutzt die Dame aus.

```brett
züge: 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.dxe5 Qh4+
pfeile: [%cal Rh4e1,Rh4e4]
text: Die Dame gibt Schach und greift zugleich e4 an. Du kommst in Schwierigkeiten.
```

## 3. Läufer nach c4, dann Rochade
Weil dein f-Bauer weg ist, bekommt der Turm nach der Rochade sofort eine Linie. Der Läufer zielt auf denselben Punkt.

```brett
züge: 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Nf3 Nd7 6.Bc4
pfeile: [%cal Ge1g1] [%csl Yc4,Yf7]
text: Der Läufer auf c4 zielt auf f7, das nur der König deckt. Nach der Rochade steht auch der Turm auf der f-Linie.
```

### Was wäre, wenn du nach dem Tausch auf d4 gleich zurücknimmst?
Der Springer verlässt f3, und das Schach auf h4 ist wieder da. Spiel zuerst den Läufer nach c4.

```brett
züge: 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Nf3 exd4 6.Nxd4 Qh4+
pfeile: [%cal Rh4e1,Rh4e4]
text: Die Dame gibt Schach und holt danach den Bauern e4. Auf f3 hätte der Springer das verhindert.
```

## 4. Der Schlag auf f7
Prüfe jetzt in jedem Zug: Kannst du auf f7 opfern und mit dem nächsten Schach eine Figur holen?

```brett
züge: 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Nf3 Bg4 6.Bc4 exd4 7.Bxf7+ Kxf7 8.Ne5+
pfeile: [%cal Ge5g4] [%csl Yf7]
text: Der Läufer hat den König nach f7 gelockt. Der Springer gibt Schach und greift zugleich den Läufer g4 an.
```

## Welcher Plan wann?
Schau, ob Schwarz auf e4 tauscht und was er dann mit dem e-Bauern macht.
### Er tauscht und greift e4 mit dem Springer an
Dann jagst du den Springer mit e5 und c4.

```brett
züge: 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 Nf6 5.e5 Nd5 6.c4
pfeile: [%cal Gc4d5] [%csl Ye5]
text: e5 hat den Springer nach d5 getrieben. Jetzt vertreibt ihn c4 noch einmal, und du gewinnst Raum.
```

### Er stützt mit ...e6
Dann bleibt e4 gedeckt, und du rochierst lang.

```brett
züge: 1.e4 c6 2.d4 d5 3.f3 e6 4.Nc3 Bb4 5.Bf4 Ne7 6.Qd3
pfeile: [%cal Ge1c1] [%csl Yd3]
text: Die Dame auf d3 deckt den Springer c3 und den Bauern e4. Damit ist der Weg zur langen Rochade frei.
```

### Er spielt ...g6
Dann greifst du wie gegen den Drachen an, mit h-Bauer und Läufer.

```brett
züge: 1.e4 c6 2.d4 d5 3.f3 g6 4.Nc3 Bg7 5.Be3 e6 6.Qd2 Ne7 7.O-O-O O-O 8.h4
pfeile: [%cal Gh4h5,Ge3h6]
text: h5 greift g6 an. Der Läufer geht nach h6 und tauscht den Verteidiger auf g7.
```

### Er zieht den Springer sofort nach f6
Dann schiebst du nach e5 und stützt mit f4.

```brett
züge: 1.e4 c6 2.d4 d5 3.f3 Nf6 4.e5 Nfd7 5.f4
pfeile: [%cal Gg1f3] [%csl Yf4,Ye5]
text: Der Bauer f4 deckt e5. Damit ist f3 wieder frei für deinen Springer.
```

## Bauernstruktur und Hebel
Mit d4 und e5 hast du eine Kette. Schwarz greift ihren Fuß an, also stützt du ihn mit c3.

```brett
züge: 1.e4 c6 2.d4 d5 3.f3 Nf6 4.e5 Nfd7 5.f4 e6 6.Nf3 c5 7.c3
pfeile: [%cal Rc5d4] [%csl Yc3,Ye5]
text: Schwarz drückt mit c5 auf d4. c3 deckt d4, und d4 hält e5.
```

## Was Schwarz will
Er will zeigen, dass f3 deine dunklen Felder schwächt. Oft kommt die Dame nach b6.

```brett
züge: 1.e4 c6 2.d4 d5 3.f3 Qb6
pfeile: [%cal Rb6b2] [%csl Yd4]
text: Die Dame greift b2 an und zielt auf d4. Verlässt dein Läufer c1, verliert b2 seine Deckung.
```

## Stärken
Nach der Rochade spielt dein Turm sofort mit. Oft reicht das für ein Opfer auf f7.

```brett
züge: 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Nf3 exd4 6.Bc4 Nf6 7.O-O Be7 8.Ng5 O-O 9.Nxf7 Rxf7 10.Bxf7+ Kxf7 11.e5
pfeile: [%cal Ge5f6] [%csl Yf1]
text: Der Turm f1 fesselt den Springer f6 an den König. e5 greift ihn an und gewinnt die Figur zurück.
```

## Schwächen
Mit f3 öffnest du die Diagonale nach g1. Außerdem fehlt dem Springer sein bestes Feld.

```brett
züge: 1.e4 c6 2.d4 d5 3.f3 e5 4.dxe5 Bc5
pfeile: [%cal Rc5g1] [%csl Yf3]
text: Der Läufer zielt über f2 auf g1 und verhindert deine Rochade. Auf f3 steht noch dein eigener Bauer.
```

## Langfristige Chancen
Aus deiner breiten Mitte kann ein Freibauer werden, etwa nach ...c5.

```brett
züge: 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 c5 5.d5 Nf6 6.Nc3 e6 7.Bf4 exd5 8.exd5
pfeile: [%cal Gf1b5] [%csl Yd5]
text: Kein schwarzer Bauer kann d5 mehr aufhalten. Der Läufer kann mit Schach nach b5 und hilft beim Vormarsch.
```

## Risiken
Solange du nicht rochiert hast, sind Schachs auf den offenen Diagonalen gefährlich.

```brett
züge: 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Nf3 exd4 6.Bc4 Bb4+
pfeile: [%cal Rb4e1,Gc2c3]
text: Der Läufer gibt Schach. Antworte mit c3, denn nimmt Schwarz dort, schlägst du auf f7 zu.
```

## Praxis statt Engine
Stockfish gibt dir etwa +0,3. Viele Caro-Kann-Spieler kennen f3 kaum und müssen früh selbst rechnen.

```brett
züge: 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Nf3 Bg4 6.Bc4 Bxf3 7.Qxf3
pfeile: [%cal Gf3f7] [%csl Yc4]
text: Nach dem Tausch auf f3 drohst du sofort matt auf f7. Der Läufer c4 deckt die Dame dort.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3 exd4 6.Lc4 Lb4+ 7.c3: **7...dxc3?** Antwort: **8.Lxf7+** (+2,5 für dich, Häufigkeit etwa 85 %). Nimmt der König, fällt die Dame d8.
- Nach 1.e4 c6 2.d4 d5 3.f3 g6 4.Sc3 Lg7 5.Le3 e6 6.Dd2 Se7 7.0-0-0: **7...0-0?** Antwort: **8.h4** (+2,0 für dich, Häufigkeit etwa 50 %). Schwarz rochiert in deinen Angriff.
- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3 exd4 6.Lc4 Lb4+ 7.c3 dxc3 8.Lxf7+: **8...Kxf7?** Antwort: **9.Dxd8** (+4,9 für dich, Häufigkeit etwa 40 %). Auch die neue Dame auf a1 rettet Schwarz nicht vor dem Matt.
- Nach 1.e4 c6 2.d4 d5 3.f3 g6 4.Sc3 Lg7 5.Le3 Sf6 6.e5 Sfd7 7.f4: **7...0-0?** Antwort: **8.h4** (+2,5 für dich, Häufigkeit etwa 39 %). Der Läufer g7 ist eingesperrt, die h-Linie geht auf.
- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3 exd4 6.Lc4 Sf6 7.0-0: **7...Sxe4?** Antwort: **8.Te1** (+4,1 für dich, Häufigkeit etwa 31 %). Der Springer ist gegen den König gefesselt.
- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3 Lg4 6.Lc4: **6...exd4?** Antwort: **7.Lxf7+** (+2,2 für dich, Häufigkeit etwa 29 %). Schlägt der König, gabelt dein Springer von e5 aus König und Läufer g4.
- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4: **4...Sf6?** Antwort: **5.e5** (+1,3 für dich, Häufigkeit etwa 29 %). Du jagst den Springer und nimmst Raum.
- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3 Lg4 6.Lc4: **6...Lxf3?** Antwort: **7.Dxf3** (+1,4 für dich, Häufigkeit etwa 27 %). Du drohst sofort Matt auf f7.
- Nach 1.e4 c6 2.d4 d5 3.f3 e5 4.dxe5 Lc5 5.Sc3 Lxg1 6.Txg1: **6...Dh4+?** Antwort: **7.g3** (+4,0 für dich, Häufigkeit etwa 25 %). Die Dame holt h2 und wird dann gejagt.
- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3 Sd7 6.Lc4: **6...Sgf6?** Antwort: **7.Sg5** (+1,6 für dich, Häufigkeit etwa 12 %). Zwei Angreifer auf f7, nur der König deckt.
- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3 Lg4 6.Lc4: **6...Sf6?** Antwort: **7.Lxf7+** (+3,0 für dich, Häufigkeit etwa 8 %). Schlägt der König, nimmt dein Springer auf e5 mit Schach und greift auch den Läufer g4 an.
- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3 Lg4 6.Lc4 Sd7 7.0-0: **7...Ld6?** Antwort: **8.Lxf7+** (+3,6 für dich, Häufigkeit etwa 7 %). Schlägt der König, gibt dein Springer auf g5 Schach und öffnet der Dame den Weg nach g4.
- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3 Lg4 6.Lc4 Lxf3 7.Dxf3: **7...Dxd4?** Antwort: **8.Dxf7+** (+7,1 für dich, Häufigkeit etwa 7 %). Nach Kd8 nimmst du den Läufer f8.
- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3: **5...Ld6?** Antwort: **6.dxe5** (+1,6 für dich, Häufigkeit etwa 4 %). Schlägt der Läufer zurück, tauschst du die Damen und nimmst ihn auf e5.
