> Du entwickelst beide Springer und lässt den d-Bauern warten. So bist du einen Zug schneller auf e5, und der gewohnte Läuferzug nach f5 wird für Schwarz zum Problem.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4 h6 7.Ne5
pfeile: [%cal Ge5g6,Gd1h5]
text: Der Springer greift schon den Läufer g6 an. Weicht er aus, kommt die Dame nach h5.
```

## 1. Springer vor Bauern
Schwarz greift e4 an, du greifst d5 an. Er muss sich jetzt entscheiden: tauschen, fesseln oder vorrücken.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3
pfeile: [%cal Ge4d5,Gc3d5]
text: Bauer und Springer greifen d5 an. Beide Springer stehen schon auf guten Feldern.
```

### Warum wartet der d-Bauer?
Mit frühem d4 kommt dein Königsspringer später heraus. Schwarz kann e5 dann rechtzeitig bewachen.

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4 h6 7.Nf3
pfeile: [%cal Rb8d7] [%csl Ye5]
text: Hier steht der Springer erst auf f3. Schwarz zieht nach d7 und bewacht e5.
```

## 2. Der Läufer auf f5 läuft in den Angriff
Tauscht Schwarz auf e4 und stellt wie gewohnt den Läufer nach f5, jagst du ihn mit dem Springer auf g3 und mit h4. Danach springst du mit Tempo nach e5.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4 h6 7.Ne5 Bh7 8.Qh5
pfeile: [%cal Gh5f7] [%csl Ye5]
text: Der Läufer ist nach h7 gewichen und deckt f7 nicht mehr. Du drohst dort matt, denn der Springer e5 schützt die Dame.
```

### Was wäre, wenn Schwarz danach deine Dame schlägt?
Nach ...g6 darf die Dame sogar stehen bleiben. Du entwickelst den Läufer nach c4.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4 h6 7.Ne5 Bh7 8.Qh5 g6 9.Bc4 gxh5
pfeile: [%cal Gc4f7] [%csl Ye5]
text: Der Läufer schlägt auf f7 und setzt matt. Der Springer auf e5 deckt ihn.
```

## 3. Den Läufer auf g4 fragst du sofort
Darum fesselt Schwarz besser deinen Springer. Mit h3 muss er sich entscheiden, und meist gibt er den Läufer her.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3 Bg4 4.h3
pfeile: [%cal Gh3g4] [%csl Yf3]
text: h3 greift den Läufer g4 an. Schlägt er auf f3, nimmt deine Dame zurück, und du hast das Läuferpaar.
```

## 4. Rückt er vor, greifst du den Bauern an
Nach ...d4 geht dein Springer nach e2. Der vorgerückte Bauer wird dann zum Ziel.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3 d4 4.Ne2 c5 5.c3
pfeile: [%cal Gc3d4]
text: c3 greift d4 an. Tauscht Schwarz, bekommst du die Mitte und schnelle Entwicklung.
```

### Was wäre, wenn der Springer nach b1 zurückgeht?
Dann hast du zwei Züge verschenkt, und Schwarz behält seinen Raum.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3 d4 4.Nb1
pfeile: [%csl Yb1,Yd4]
text: Der Springer steht wieder auf b1. Von e2 aus hätte er d4 angegriffen und könnte nach g3 weiterziehen.
```

## 5. Jetzt kommt d4
Hat Schwarz sich festgelegt, holst du den Vorstoß nach. Mit Raum und Läuferpaar spielst du in Ruhe weiter.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3 Bg4 4.h3 Bxf3 5.Qxf3 e6 6.d4 Nf6 7.Bd3 dxe4 8.Nxe4 Nxe4 9.Qxe4 Nd7 10.O-O
pfeile: [%csl Yd4,Yc1,Yd3]
text: Der Bauer d4 gibt dir Raum. Deine beiden Läufer auf c1 und d3 haben offene Diagonalen.
```

## Welcher Plan wann?
Schau auf den dritten und vierten Zug von Schwarz.
### Der Läufer weicht nach h5 aus
Tausche auf d5, gib auf b5 Schach und jag ihn mit g4 weiter.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3 Bg4 4.h3 Bh5 5.exd5 cxd5 6.Bb5+ Nc6 7.g4 Bg6 8.Ne5
pfeile: [%cal Ge5c6,Gb5c6]
text: Der Springer c6 ist an den König gefesselt. Läufer und Springer greifen ihn gemeinsam an.
```

### Er tauscht und stellt den Springer nach d7
Dann stellst du die Dame nach e2 und wartest auf einen natürlichen Fehler.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3 dxe4 4.Nxe4 Nd7 5.Qe2
pfeile: [%cal Ge4d6] [%csl Ye7]
text: Zieht nun der Springer g8 nach f6, ist der Sprung nach d6 matt. Der Bauer e7 ist dann gefesselt.
```

### Er greift e4 mit dem Springer an
Dann schiebst du vorbei und gewinnst Raum.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3 Nf6 4.e5
pfeile: [%cal Ge5f6]
text: e5 greift den Springer an. Er muss ziehen, während du die Mitte ausbaust.
```

## Bauernstruktur und Hebel
Tauscht Schwarz auf f6 und nimmt mit dem e-Bauern zurück, hast du am Damenflügel vier Bauern gegen drei. Mit c4 setzt du sie in Bewegung.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Nxf6+ exf6 6.d4 Bd6 7.Bd3 O-O 8.O-O Re8 9.h3 Nd7 10.c4
pfeile: [%cal Gd4d5] [%csl Yc4]
text: Der Bauer c4 stützt den späteren Vorstoß d5. Daraus kann ein Freibauer entstehen.
```

## Was Schwarz will
Er will seine Mitte festhalten und dann mit ...c5 deinen Bauern d4 angreifen.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3 Nf6 4.e5 Ng8 5.d4 Bg4 6.h3 Bxf3 7.Qxf3 e6 8.Bd3 c5
pfeile: [%cal Rc5d4] [%csl Yd5]
text: c5 greift d4 an. Der Bauer auf d5 steht fest, denn e6 stützt ihn.
```

## Stärken
Schwarz macht oft aus Gewohnheit einen Zug, der ihm dauerhaft schadet.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 e6 6.Nxf5 exf5 7.d4 Bd6 8.Bd3
pfeile: [%cal Gd3f5] [%csl Yf5,Yf7]
text: Schwarz ließ den Tausch auf f5 zu und hat nun Doppelbauern auf f5 und f7. Dein Läufer greift f5 an.
```

## Schwächen
Ohne d4 gehört dir die Mitte noch nicht. Schwarz kann dort Raum nehmen.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3 Bg4 4.h3 Bxf3 5.Qxf3 Nf6 6.d3 d4
pfeile: [%cal Rd4c3] [%csl Yd3]
text: Der Bauer d4 vertreibt deinen Springer c3. Dein eigener Bauer steht nur auf d3.
```

## Langfristige Chancen
Das Läuferpaar bleibt dir oft bis ins Endspiel. Je offener die Stellung, desto stärker wird es.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4 h5 7.Ne5 Qd6 8.Nxg6 Qxg6 9.d4
pfeile: [%cal Gf1d3] [%csl Yc1]
text: Du hast beide Läufer, auf c1 und f1, Schwarz nur noch einen. Von d3 aus greift deiner später die Dame g6 an.
```

## Risiken
Manchmal gibst du d4 für Entwicklung her. Dann musst du schnell spielen, sonst fehlt am Ende nur ein Bauer.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3 Bg4 4.h3 Bxf3 5.Qxf3 e6 6.d4 dxe4 7.Nxe4 Qxd4 8.Bd3 Nd7 9.Be3
pfeile: [%cal Ge3d4]
text: Schwarz hat auf d4 geschlagen. Dein Läufer greift die Dame an und kommt dabei ins Spiel.
```

## Praxis statt Engine
Stockfish gibt dir etwa +0,3. Gegen Spieler, die nur das Hauptsystem kennen, bekommst du oft viel mehr.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3 Nf6 4.e5 Ne4 5.Ne2 Bg4 6.Nfg1 e6 7.f3
pfeile: [%cal Gf3e4,Gf3g4]
text: Hier hat Schwarz ganz natürlich e6 gespielt. f3 gabelt Springer und Läufer.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c6 2.Sf3 d5 3.Sc3 Sf6 4.e5 Se4 5.Se2 Lg4 6.Sfg1: **6...e6?** Antwort: **7.f3** (+2,4 für dich, Häufigkeit etwa 54 %). Der Bauer gabelt Springer und Läufer.
- Nach 1.e4 c6 2.Sf3 d5 3.Sc3 d4 4.Se2 c5 5.c3: **5...d3?** Antwort: **6.Sf4** (+1,5 für dich, Häufigkeit etwa 41 %). Der Bauer d3 steht allein.
- Nach 1.e4 c6 2.Sf3 d5 3.Sc3 Lg4 4.h3 Lxf3 5.Dxf3 e6 6.d4 Sf6 7.Ld3: **7...Lb4?** Antwort: **8.e5** (+1,3 für dich, Häufigkeit etwa 37 %). Der Läufer fehlt am Königsflügel, g7 wird schwach.
- Nach 1.e4 c6 2.Sf3 d5 3.Sc3 Sf6 4.e5: **4...Sg4?** Antwort: **5.d4** (+1,7 für dich, Häufigkeit etwa 34 %). Der Springer steht falsch und wird mit h3 gejagt.
- Nach 1.e4 c6 2.Sf3 d5 3.Sc3 dxe4 4.Sxe4 Lf5 5.Sg3: **5...e6?** Antwort: **6.Sxf5** (+1,6 für dich, Häufigkeit etwa 20 %). Du bekommst das Läuferpaar, Schwarz Doppelbauern.
- Nach 1.e4 c6 2.Sf3 d5 3.Sc3 Lg4 4.h3 Lh5 5.exd5 cxd5 6.Lb5+ Sd7 7.g4 Lg6 8.Se5: **8...a6?** Antwort: **9.Lxd7+** (+7,2 für dich, Häufigkeit etwa 16 %). Schlägt die Dame zurück, nimmt dein Springer sie auf d7.
- Nach 1.e4 c6 2.Sf3 d5 3.Sc3 Lg4 4.h3 Lxf3 5.Dxf3 e6 6.d4 Sf6 7.Ld3: **7...Sbd7?** Antwort: **8.e5** (+1,4 für dich, Häufigkeit etwa 8 %). Der Springer f6 muss nach Hause.
- Nach 1.e4 c6 2.Sf3 d5 3.Sc3 d4 4.Se2: **4...d3?** Antwort: **5.Sc3** (+2,0 für dich, Häufigkeit etwa 8 %). Der Bauer d3 fällt.
- Nach 1.e4 c6 2.Sf3 d5 3.Sc3 Lg4 4.h3 Lh5 5.exd5 cxd5 6.Lb5+: **6...Sd7?** Antwort: **7.g4** (+3,9 für dich, Häufigkeit etwa 8 %). Danach greift Se5 den gefesselten Springer an.
- Nach 1.e4 c6 2.Sf3 d5 3.Sc3 d4 4.Se2 e5 5.Sxe5: **5...Da5?** Antwort: **6.Sc4** (+2,5 für dich, Häufigkeit etwa 7 %). Der Springer flieht mit Angriff auf die Dame.
