> Läufer und Springer greifen f7 an, bevor Schwarz rochiert. Er kann nur mit ...d5 sperren. Nimmt er danach mit dem Springer auf d5, holst du seinen König mit einem Opfer in die Mitte.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7 Kxf7 7.Qf3+ Ke6 8.Nc3
pfeile: [%cal Gf3d5,Gc4d5,Gc3d5]
text: Dame, Läufer und Springer greifen d5 an. Der Springer dort ist gefesselt, denn dahinter steht der König e6.
```

## 1. Zwei Angreifer auf f7
Der Springer f6 versperrt der schwarzen Dame den Blick auf g5. Darum darf dein Springer dorthin.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5
pfeile: [%cal Gg5f7,Gc4f7]
text: Springer und Läufer greifen f7 an. Dort deckt nur der König.
```

### Was wäre, wenn Schwarz dich mit ...h6 vertreibt?
Du gehst nicht zurück, sondern schlägst zu.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 h6 5.Nxf7
pfeile: [%cal Gf7d8,Gf7h8]
text: Der Springer greift Dame und Turm an. Der König darf ihn nicht nehmen, weil der Läufer c4 ihn deckt.
```

## 2. Schwarz sperrt mit ...d5
f7 lässt sich nicht gut decken. Also stellt Schwarz einen Bauern in die Diagonale und greift zugleich deinen Läufer an.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5
pfeile: [%cal Rd5c4,Ge4d5]
text: d5 greift den Läufer c4 an. Nimm mit dem Bauern, denn der Läufer soll auf seiner Diagonale bleiben.
```

### Was wäre, wenn du mit dem Läufer auf d5 nimmst?
Dann tauscht Schwarz, und seine Dame sieht plötzlich g5.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.Bxd5 Nxd5 6.exd5
pfeile: [%cal Rd8g5]
text: Mit dem Tausch ist f6 frei geworden. Die Dame schlägt deinen ungedeckten Springer g5.
```

## 3. Den König herausholen
Nimmt Schwarz mit dem Springer auf d5, ist f6 leer und dein Springer g5 hängt. Darum opferst du ihn auf f7, und die Dame folgt mit Schach.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7 Kxf7 7.Qf3+
pfeile: [%cal Gf3f7,Gf3d5]
text: Die Dame gibt Schach auf f7 und greift den Springer d5 an. Halten kann ihn nur noch der König von e6 aus.
```

### Was wäre, wenn du jetzt a3 spielst?
Schwarz deckt d5 oft mit dem Springer von b4 aus. Ihn mit a3 zu vertreiben, geht nach hinten los.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7 Kxf7 7.Qf3+ Ke6 8.Nc3 Nb4 9.a3
pfeile: [%cal Rb4c2] [%csl Ya1]
text: Der Springer schlägt c2 mit Schach und greift danach den Turm a1 an. Rochiere zuerst, dann fehlt das Schach.
```

## 4. Die Mitte öffnen
Der schwarze König steht vor seinen Figuren. Du rochierst und spielst d4, damit deine Figuren an ihn herankommen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7 Kxf7 7.Qf3+ Ke6 8.Nc3 Nb4 9.O-O c6 10.d4
pfeile: [%cal Gd4e5] [%csl Yc1]
text: d4 greift e5 an. Zugleich bekommt der Läufer auf c1 freie Bahn.
```

### Was wäre, wenn du die Damen tauschst?
Du hast eine Figur geopfert. Ohne Damen ist der schwarze König in der Mitte nicht mehr in Gefahr.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7 Kxf7 7.Qf3+ Ke6 8.Nc3 Nb4 9.O-O c6 10.d4 Qf6 11.Qxf6+
pfeile: [%cal Rg7f6,Re6f6]
text: Schwarz nimmt auf f6 zurück und behält die Mehrfigur. Zieh die Dame lieber nach e2 oder d1.
```

## Welcher Plan wann?
Schau, was Schwarz nach deinem Angriff auf f7 tut: Nimmt er auf d5, jagt er deinen Läufer, oder greift er selbst an?
### Sein König läuft zurück
Nach dem Damenschach gibt er den Springer d5 her. Du nimmst ihn mit dem Läufer.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7 Kxf7 7.Qf3+ Ke8 8.Bxd5
pfeile: [%cal Gd5f7,Gf3f7]
text: Du hast die Figur zurück und einen Bauern mehr. Zugleich droht die Dame Matt auf f7.
```

### Sein Springer geht nach a5
Das ist die beste Antwort. Du gibst Schach auf b5 und nimmst einen Bauern mit.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Na5 6.Bb5+ c6
pfeile: [%cal Rc6b5,Gd5c6]
text: c6 greift den Läufer b5 an. Du schlägst zuerst auf c6 und ziehst den Läufer danach zurück.
```

### Er stößt mit ...b5 vor
Der Läufer geht ganz zurück. Das sieht seltsam aus, ist aber stärker als sofort auf b5 zu nehmen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 b5 6.Bf1
pfeile: [%cal Gf1g2,Gf1b5]
text: Von f1 aus deckt der Läufer g2 gegen die schwarze Dame und greift weiter b5 an.
```

### Er greift mit ...Lc5 selbst f2 an
Nimm f7 mit dem Läufer, denn das kommt mit Schach. Zieh ihn dann zurück und rochiere.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 Bc5 5.Bxf7+ Ke7 6.Bc4 Rf8 7.O-O
pfeile: [%cal Rc5f2,Gf1f2]
text: Der Läufer c5 zielt auf f2, dein Turm deckt mit. Du hast einen Bauern mehr und sein König steht auf e7.
```

## Bauernstruktur und Hebel
Der Bauer e5 schützt den König in der Mitte. Nach d4 ist f4 dein zweiter Hebel gegen ihn.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7 Kxf7 7.Qf3+ Ke6 8.Nc3 Nb4 9.O-O c6 10.d4 Qf6 11.Qe2 Bd6 12.a3 Na6 13.f4
pfeile: [%cal Gd4e5,Gf4e5]
text: Zwei Bauern greifen e5 an. Fällt er, haben deine Figuren freie Linien zum König.
```

## Was Schwarz will
Er gibt einen Bauern, damit jeder seiner Züge eine deiner Figuren angreift.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Na5 6.Bb5+ c6 7.dxc6 bxc6 8.Be2 h6
pfeile: [%cal Rh6g5,Re5e4]
text: h6 vertreibt den Springer g5. Geht er nach f3, folgt e4 mit dem nächsten Angriff.
```

## Stärken
Weil der schwarze König früh herauskommt, stehen oft König und Dame in einer Linie.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 Nxe4 5.Bxf7+ Ke7 6.d4 Nxg5 7.Bxg5+
pfeile: [%cal Gg5e7,Gg5d8]
text: Der Läufer gibt dem König e7 Schach. Zieht er weg, fällt dahinter die Dame d8.
```

## Schwächen
Nach dem Springerzug an den Rand hast du zwar einen Bauern mehr, aber kaum etwas entwickelt.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Na5 6.Bb5+ c6 7.dxc6 bxc6 8.Be2 h6 9.Nf3 e4
pfeile: [%cal Re4f3] [%csl Yb1,Yc1]
text: e4 greift den Springer f3 an, er muss zum vierten Mal ziehen. Auf b1 und c1 hat sich noch nichts bewegt.
```

## Langfristige Chancen
Überstehst du den Druck, zählen dein Mehrbauer und die schwache schwarze Struktur.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Na5 6.Bb5+ c6 7.dxc6 bxc6 8.Be2 h6 9.Nf3 e4 10.Ne5 Bd6 11.d4 exd3 12.Nxd3
pfeile: [%csl Ya7,Yc6]
text: Die Bauern a7 und c6 haben keinen Nachbarn, der sie decken kann. Im Endspiel sind sie deine Ziele.
```

## Risiken
Setzt Schwarz den Springer nach d4, taucht seine Dame auf g5 auf. Dein Läufer hat f1 verlassen, und g2 ist offen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nd4 6.c3 b5 7.Bf1 Nxd5 8.cxd4 Qxg5 9.Bxb5+ Kd8 10.d3
pfeile: [%cal Rg5g2] [%csl Yh1]
text: Mit d3 greifst du die Dame g5 an, aber sie schlägt g2 und greift den Turm h1 an. Rochiere vorher.
```

## Praxis statt Engine
Stockfish sieht nach dem Springerzug nach a5 Ausgleich. Rund zwei Drittel der Spieler bis 1500 Elo nehmen aber auf d5, und dann stehst du etwa einen Bauern besser.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7 Kxf7 7.Qf3+ Ke6 8.Nc3 Nd4 9.Bxd5+ Ke7 10.Qf7+ Kd6 11.Ne4#
pfeile: [%cal Ge4d6] [%csl Yd5]
text: So schnell kann es gehen: Der Springer setzt den König d6 matt, der Läufer d5 und die Dame nehmen ihm die Fluchtfelder.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5: **5...Sxd5?** Antwort: **6.Sxf7** (+1,1 für dich, Häufigkeit etwa 67 %). Der König muss nehmen und kommt nach 7.Df3+ nicht mehr in Sicherheit.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sxd5 6.Sxf7 Kxf7 7.Df3+: **7...Ke8?** Antwort: **8.Lxd5** (+2,5 für dich, Häufigkeit etwa 44 %). Die Figur ist zurück, und es droht Matt auf f7.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sxd5 6.Sxf7 Kxf7 7.Df3+ Ke8 8.Lxd5: **8...Sd4?** Antwort: **9.Df7#** (gewonnen für dich, Häufigkeit etwa 29 %). Schwarz greift die Dame an und wird matt gesetzt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sxd5 6.Sxf7 Kxf7 7.Df3+ Ke6 8.Sc3 Sd4 9.Lxd5+: **9...Ke7?** Antwort: **10.Df7+** (gewonnen für dich, Häufigkeit etwa 28 %). Nach 10...Kd6 folgt 11.Se4 matt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sxd5 6.Sxf7 Kxf7 7.Df3+ Ke6 8.Sc3 Sb4 9.0-0 c6 10.d4: **10...Sxc2?** Antwort: **11.dxe5** (+2,6 für dich, Häufigkeit etwa 34 %). Der Sd5 verliert einen Verteidiger, der Turm auf a1 ist dir egal.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 b5 6.Lf1 Sxd5 7.Lxb5: **7...Dxg5?** Antwort: **8.Lxc6+** (+5,5 für dich, Häufigkeit etwa 53 %). Nach 8...Ld7 9.Lxd5 sind beide Springer weg.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 Lc5 5.Lxf7+ Ke7 6.Lc4 Tf8 7.0-0 d6 8.Sc3: **8...Lg4?** Antwort: **9.Sd5+** (+5,6 für dich, Häufigkeit etwa 31 %). Nach 9...Sxd5 10.Dxg4 hängt auch noch der Sd5.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 Sxe4 5.Lxf7+ Ke7 6.d4: **6...Sxg5?** Antwort: **7.Lxg5+** (+6,8 für dich, Häufigkeit etwa 45 %). Hinter dem König steht die Dame, sie geht verloren.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sa5 6.Lb5+ Ld7 7.De2: **7...Sxd5?** Antwort: **8.Dxe5+** (+2,1 für dich, Häufigkeit etwa 16 %). Nach dem Damentausch fällt auch f7.
