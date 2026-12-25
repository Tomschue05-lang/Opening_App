> c4 kämpft von der Seite um d5, der Lg2 verstärkt den Druck. Dein Zentrum legst du erst fest, wenn du siehst, wie Schwarz steht.

```brett
züge: 1.c4 e5 2.Nc3 Nf6 3.g3
pfeile: [%cal Gc4d5,Gc3d5,Gf1g2]
text: Bauer und Springer bewachen d5. Der Läufer kommt über g2 dazu.
```

## 1. Der Griff nach d5
Bauer c4 und Springer c3 zielen beide auf d5.

```brett
züge: 1.c4 Nf6 2.Nc3
pfeile: [%cal Gc4d5,Gc3d5]
text: Zwei Angreifer auf d5, und dein Zentrum ist noch frei.
```

## 2. Der Läufer kommt dazu
Von g2 wirkt der Läufer auf der langen Diagonale mit.

```brett
züge: 1.c4 Nf6 2.Nc3 d5 3.cxd5 Nxd5 4.g3 g6 5.Bg2
pfeile: [%cal Gg2d5,Gc3d5]
text: Schwarz hat ...d5 gespielt, jetzt steht der Springer unter Beschuss.
```

## 3. Gegen ...e5: Sizilianisch mit Tempo mehr
Du spielst eine bekannte Struktur mit einem Zug Vorsprung. Am Damenflügel hilft a3 und b4.

```brett
züge: 1.c4 e5 2.Nc3 Nf6 3.Nf3 Nc6 4.g3 d5 5.cxd5 Nxd5 6.Bg2 Nb6 7.O-O Be7 8.a3 O-O 9.b4
pfeile: [%cal Gb4b5,Gc1b2]
text: b4 gewinnt Raum und droht b5 gegen den Springer. Der Läufer kommt nach b2.
```

## 4. Gegen ...c5: die Symmetrie brechen
d4 kommt, sobald dein König sicher ist.

```brett
züge: 1.c4 c5 2.Nf3 Nc6 3.Nc3 g6 4.g3 Bg7 5.Bg2 Nf6 6.O-O O-O 7.d4
pfeile: [%cal Gd4c5]
text: Wer zuerst d4 spielt, bekommt die Initiative.
```

### Was wäre, wenn du b4 ohne Deckung spielst?
Dann fehlt dem Springer c3 sein Bauer.

```brett
züge: 1.c4 c5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.Nf3 e6 6.O-O Nge7 7.d3 O-O 8.Rb1 a5 9.a3 d6 10.b4
pfeile: [%cal Rg7c3,Gc1d2]
text: Der Läufer schlägt auf c3 und gewinnt eine Figur. Deck den Springer zuerst von d2 aus.
```

## 5. Gegen ...g6: das große Zentrum
Lässt Schwarz dir die Mitte, nimmst du sie mit d4 und e4.

```brett
züge: 1.c4 g6 2.Nc3 Bg7 3.d4 d6 4.e4 Nf6 5.Nf3 O-O 6.Be2 e5 7.O-O Nc6 8.d5
pfeile: [%cal Gd5c6]
text: d5 vertreibt den Springer c6 und gewinnt ein Tempo.
```

## 6. Gegen ...e6: Übergang ins Damengambit
Du tauschst auf d5, spielst d4 und fesselst den Verteidiger.

```brett
züge: 1.c4 e6 2.Nc3 d5 3.cxd5 exd5 4.d4 Nf6 5.Bg5
pfeile: [%cal Gg5f6,Gc3d5]
text: Der Springer f6 deckt d5 und ist an die Dame gefesselt.
```

### Was wäre, wenn du d5 nicht zuerst tauschst?
Gegen d5 musst du sofort tauschen, sonst läuft der Bauer vor.

```brett
züge: 1.c4 d5 2.Nc3 d4
pfeile: [%cal Rd4c3]
text: Der Springer wird vertrieben, der schwarze Bauer nimmt Raum.
```

## Welcher Plan wann?
Du legst dich erst fest, wenn Schwarz seinen Aufbau zeigt.
### Er spielt e5
Dann gehst du am Damenflügel vor.

```brett
züge: 1.c4 e5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.e3 d6 6.Nge2 Nge7 7.O-O O-O 8.d3 Be6 9.Rb1
pfeile: [%cal Gb2b4]
text: Der Turm steht schon hinter dem b-Bauern. b4 bringt Raum.
```

### Er spielt sofort d5
Dann tauschst du und bekommst die ganze Mitte.

```brett
züge: 1.c4 d5 2.cxd5 Qxd5 3.Nc3 Qd8 4.Nf3 Nf6 5.d4 e6 6.e4
pfeile: [%csl Yd4,Ye4]
text: Seine Dame hat Zeit verloren. Du hast Bauern auf d4 und e4.
```

### Er baut sich hinter d6 auf
Dann öffnest du mit d4 die Mitte.

```brett
züge: 1.c4 d6 2.Nc3 Nf6 3.g3 g6 4.Bg2 Bg7 5.e3 O-O 6.Nge2 e5 7.O-O
pfeile: [%cal Gd2d4] [%csl Ye5]
text: Dein König steht sicher. d4 greift jetzt e5 an.
```

## Was Schwarz will
Er befreit sich mit ...d5 oder ...c5 oder baut den Igel.

```brett
züge: 1.c4 c5 2.Nf3 Nf6 3.Nc3 e6 4.g3 b6 5.Bg2 Bb7 6.O-O Be7 7.d4 cxd4 8.Qxd4 d6
pfeile: [%cal Rd6d5,Rb6b5,Gd4d6]
text: Schwarz wartet auf d5 oder b5. Drück auf d6, bevor es so weit ist.
```

## Das Feld d4
Dorthin will oft ein schwarzer Springer.

```brett
züge: 1.c4 e5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.e3
pfeile: [%cal Ge3d4,Rc6d4]
text: e3 bewacht d4 und nimmt dem Springer sein bestes Feld.
```

## Stärken
Du bekommst oft Raum, ohne etwas zu riskieren.

```brett
züge: 1.c4 c5 2.Nf3 Nf6 3.Nc3 e6 4.g3 b6 5.Bg2 Bb7 6.O-O Be7 7.d4 cxd4 8.Qxd4 d6 9.Rd1
pfeile: [%cal Gd4d6]
text: Dame und Turm drücken auf den Bauern d6, Schwarz kann kaum etwas tun.
```

## Schwächen
Dafür darf Schwarz sich zuerst in die Mitte stellen.

```brett
züge: 1.c4 e5 2.Nc3 Nf6 3.Nf3 Nc6 4.g3 d5 5.cxd5 Nxd5 6.Bg2 Nb6
pfeile: [%csl Ye5]
text: Sein Bauer auf e5 nimmt dir Platz. Du greifst die Mitte erst später an.
```

## Langfristige Chancen
Tauscht Schwarz auf c3, gehört dir die lange Diagonale.

```brett
züge: 1.c4 Nf6 2.Nc3 e6 3.Nf3 Bb4 4.Qc2 O-O 5.a3 Bxc3 6.Qxc3 b6 7.b3 Bb7 8.e3 d6 9.Bb2 Nbd7 10.Be2
pfeile: [%cal Gc3f6] [%csl Yg7]
text: Dame und Läufer zielen auf f6 und dahinter auf g7.
```

## Risiken
Nimm nicht gierig auf e5, wenn sein Springer auf d4 steht.

```brett
züge: 1.c4 e5 2.Nc3 Nf6 3.Nf3 Nc6 4.g3 Nd4 5.Nxe5 Qe7 6.Nd3 Nf3#
pfeile: [%cal Rf3e1,Re7e2]
text: Der Bauer e2 ist gefesselt und darf nicht schlagen: Der Springer setzt den König matt.
```

## Praxis statt Engine
Dein Vorteil ist klein, und schnelle Siege sind selten. Dafür kennen viele Gegner die Pläne nicht, und du bestimmst die Struktur.

```brett
züge: 1.c4 e5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.e3 d6 6.Nge2 Nge7 7.O-O O-O 8.d3 Be6 9.Rb1
pfeile: [%cal Gb2b4] [%csl Yb5,Yc6]
text: Ein Plan, den viele nicht kennen: Der b-Bauer läuft bis b5 gegen den Springer c6.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.c4 Sf6 2.Sc3 e6 3.Sf3 Lb4 4.Dc2 0-0 5.a3: **5...La5?** Antwort: **6.b4 Lb6 7.c5** (+5,3 für dich, Häufigkeit etwa 11 %). Der Läufer wird von den Bauern gefangen.
- Nach 1.c4 c6 2.e4 d5 3.exd5 cxd5 4.cxd5 Dxd5 5.Sc3 Dd8 6.d4 Sf6 7.Sf3: **7...Sc6?** Antwort: **8.d5** (+1,9 für dich, Häufigkeit etwa 19 %). Der Springer muss zurück oder an den Rand.
- Nach 1.c4 Sf6 2.Sc3 g6 3.g3 Lg7 4.Lg2 0-0 5.e4 d6 6.Sge2 c5 7.0-0 Sc6 8.d3 a6 9.h3: **9...b5?** Antwort: **10.e5 dxe5 11.Lxc6** (+2,7 für dich, Häufigkeit etwa 13 %). Der Bauer öffnet deinen Lg2 gegen den Sc6.
- Nach 1.c4 e5 2.Sc3 Sf6 3.Sf3 Sc6 4.e3 Lb4 5.Dc2 Lxc3 6.Dxc3: **6...d5?** Antwort: **7.Sxe5 Sxe5 8.Dxe5+** (+1,9 für dich, Häufigkeit etwa 10 %). Die Dame schlägt mit Schach zurück, du hast einen Bauern mehr.
