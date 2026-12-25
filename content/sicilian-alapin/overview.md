> Mit c3 bereitest du d4 vor: Tauscht Schwarz dort, nimmt ein Bauer zurück. Bis dahin fehlt deinem Springer das Feld c3, und genau das nutzt Schwarz aus.

```brett
züge: 1.e4 c5 2.c3 Nc6 3.d4 cxd4
pfeile: [%cal Gc3d4] [%csl Ye4]
text: Schwarz hat auf d4 getauscht. Dein Bauer c3 nimmt zurück und steht dann neben e4 in der Mitte.
```

## 1. Ein Bauer soll nach d4
Im offenen Sizilianisch schlägst du auf d4 mit dem Springer und behältst nur einen Mittelbauern. Mit c3 schlägt ein Bauer zurück.

```brett
züge: 1.e4 c5 2.c3 Nc6
pfeile: [%cal Gd2d4] [%csl Yc3]
text: Als Nächstes kommt d4. Der Bauer auf c3 steht bereit, um dort zurückzuschlagen.
```

### Was wäre, wenn du d4 sofort spielst?
Dann muss die Dame zurückschlagen, wenn du keinen Bauern opfern willst. Schwarz greift sie an und gewinnt einen Zug.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.Qxd4 Nc6
pfeile: [%cal Rc6d4]
text: Der Springer kommt ins Spiel und vertreibt dabei die Dame von d4.
```

## 2. Der Preis: c3 ist besetzt
Dein Springer kann von c3 aus weder e4 decken noch eine Dame verjagen. Darum greift Schwarz e4 am besten sofort an, mit ...d5 oder ...Sf6.

```brett
züge: 1.e4 c5 2.c3 d5 3.exd5 Qxd5
pfeile: [%csl Yc3,Yd5]
text: Auf c3 steht dein Bauer statt eines Springers. Deshalb steht die schwarze Dame auf d5 vorerst sicher.
```

## 3. c3 wird wieder frei
Warte also, bis Schwarz auf d4 tauscht. Dein c-Bauer schlägt zurück, und der Springer kommt mit Zeitgewinn ins Spiel.

```brett
züge: 1.e4 c5 2.c3 d5 3.exd5 Qxd5 4.d4 Nf6 5.Nf3 e6 6.Be3 cxd4 7.cxd4 Nc6 8.Nc3
pfeile: [%cal Gc3d5]
text: Der Bauer ist von c3 nach d4 gegangen. Jetzt greift der Springer c3 die Dame an, sie muss ziehen.
```

### Was wäre, wenn du auf d4 mit dem Springer nimmst?
Dann verlässt er f3, und die Dame hat freie Bahn nach g2.

```brett
züge: 1.e4 c5 2.c3 d5 3.exd5 Qxd5 4.d4 Nc6 5.Nf3 Bg4 6.Be2 cxd4 7.Nxd4
pfeile: [%cal Rd5g2] [%csl Yh1]
text: Die Dame schlägt auf g2 und greift danach auch den Turm h1 an. Mit dem Bauern zu nehmen hält f3 besetzt.
```

### Was wäre, wenn der Läufer zu früh nach e2 geht?
Auch dann hängt g2, denn der Läufer hat den Bauern von f1 aus gedeckt.

```brett
züge: 1.e4 c5 2.c3 d5 3.exd5 Qxd5 4.d4 Nf6 5.Be2
pfeile: [%cal Rd5g2]
text: Zuerst gehört der Springer nach f3. Er versperrt der Dame den Weg nach g2.
```

## 4. Gegen ...Sf6 ziehst du vorbei
Der Springer c3 fehlt auch zum Decken von e4. Also schiebst du den Bauern nach e5 und gewinnst selbst Zeit.

```brett
züge: 1.e4 c5 2.c3 Nf6 3.e5 Nd5 4.d4 cxd4 5.Nf3 Nc6 6.Bc4
pfeile: [%cal Gc4d5] [%csl Ye5]
text: e5 hat den Springer nach d5 getrieben. Dort greift ihn der Läufer gleich noch einmal an.
```

## Welcher Plan wann?
Schau, was neben deinem Bauern auf d4 steht.
### Er steht allein
Das ist der Einzelbauer nach ...d5. Du nutzt seinen Raum für einen Angriff, solange viele Figuren auf dem Brett sind.

```brett
züge: 1.e4 c5 2.c3 d5 3.exd5 Qxd5 4.d4 Nf6 5.Nf3 e6 6.Be3 cxd4 7.cxd4 Nc6 8.Nc3 Qd6 9.Bd3
pfeile: [%cal Gd3h7] [%csl Yd4]
text: Der Bauer d4 hält die Mitte. Dahinter zielt der Läufer auf h7, wohin Schwarz meist rochiert.
```

### Neben ihm steht e4
Hat Schwarz mit ...d6 gewartet, schiebst du d4 mit Angriff nach d5.

```brett
züge: 1.e4 c5 2.c3 d6 3.d4 Nf6 4.Bd3 Nc6 5.Nf3 cxd4 6.cxd4 Bg4 7.d5
pfeile: [%cal Gd5c6] [%csl Ye4]
text: Der Bauer greift den Springer c6 an. e4 deckt ihn, darum kann Schwarz ihn nicht einfach schlagen.
```

### Er stützt e5
Nach ...d5 schiebst du e5 und hast eine Bauernkette. Tausche den aktiven schwarzen Läufer und nutze den Raum.

```brett
züge: 1.e4 c5 2.c3 Nc6 3.d4 cxd4 4.cxd4 d5 5.e5 Bf5 6.Nf3 e6 7.Bd3 Bxd3 8.Qxd3
pfeile: [%csl Yd4,Ye5,Yf6]
text: d4 deckt e5, und e5 nimmt Schwarz das Feld f6. Sein aktiver Läufer ist schon getauscht.
```

### Schwarz schließt mit ...c4 ab
Dann greifst du die Spitze seiner Kette vom Damenflügel aus an.

```brett
züge: 1.e4 c5 2.c3 e6 3.d4 d5 4.e5 Nc6 5.Nf3 Qb6 6.a3 c4 7.Nbd2 Na5 8.Be2 Bd7 9.O-O
pfeile: [%cal Ga1b1,Gb2b4]
text: Der Turm geht zuerst nach b1. Danach öffnet b4 die b-Linie für ihn.
```

## Bauernstruktur und Hebel
Hält Schwarz mit ...e5 dagegen, schließt du mit d5 die Mitte. Dann ist c5 sein vorderster Bauer am Damenflügel und dein Ziel.

```brett
züge: 1.e4 c5 2.c3 e5 3.Nf3 Nc6 4.Bc4 Be7 5.d4 d6 6.d5 Nb8 7.Bd3
pfeile: [%cal Gb2b4] [%csl Yc5,Yc3]
text: Später greift b4 den Bauern c5 an. Der Bauer c3 steht bereit, um auf b4 zurückzuschlagen.
```

## Was Schwarz will
Er will d4 so lange angreifen, bis der Bauer fällt oder du ihn schlecht decken musst.

```brett
züge: 1.e4 c5 2.c3 d5 3.exd5 Qxd5 4.d4 Nc6 5.Nf3 Bg4
pfeile: [%cal Rg4f3,Rc6d4]
text: Der Läufer fesselt den Springer f3 an die Dame. So wird die Deckung von d4 schwächer, und der Springer c6 drückt mit.
```

## Stärken
Dein Bauer auf e5 macht den schwarzen Königsflügel eng.

```brett
züge: 1.e4 c5 2.c3 Nf6 3.e5 Nd5 4.d4 cxd4 5.Nf3 e6 6.cxd4 d6 7.Bc4 Nc6 8.O-O Be7 9.Qe2 O-O 10.Nc3
pfeile: [%cal Gc3d5] [%csl Ye5,Yf6]
text: Wegen e5 kann kein Springer nach f6, um den König zu schützen. Den Springer auf d5 greifst du bereits an.
```

## Schwächen
Kennt Schwarz sich aus, verschwinden die Mittelbauern früh, und die Stellung ist ausgeglichen.

```brett
züge: 1.e4 c5 2.c3 Nf6 3.e5 Nd5 4.d4 cxd4 5.Nf3 Nc6 6.Bc4 Nb6 7.Bb3 d5 8.exd6 Qxd6 9.O-O Be6 10.Bxe6 Qxe6 11.Nxd4 Nxd4 12.Qxd4
pfeile: [%csl Yc3,Ye7]
text: In der Mitte und auf der c-Linie sind nur c3 und e7 übrig. Dein Raumvorteil ist weg.
```

## Langfristige Chancen
Der Einzelbauer schenkt dir einen Vorposten mitten im Brett.

```brett
züge: 1.e4 c5 2.c3 d5 3.exd5 Qxd5 4.d4 Nf6 5.Nf3 e6 6.Be3 cxd4 7.cxd4 Nc6 8.Nc3 Qd6 9.Bd3 Be7 10.O-O O-O
pfeile: [%cal Gf3e5,Gd4e5]
text: Bereite den Sprung nach e5 vor. Dort stützt der Bauer d4 den Springer.
```

## Risiken
Setzt Schwarz eine Figur vor deinen Einzelbauern, kommt er nicht mehr voran. Mit jedem Tausch wird er dann schwächer.

```brett
züge: 1.e4 c5 2.c3 d5 3.exd5 Qxd5 4.d4 Nf6 5.Nf3 e6 6.Be3 cxd4 7.cxd4 Nc6 8.Nc3 Qd6 9.Bd3 Be7 10.O-O O-O 11.Rc1
pfeile: [%cal Rc6b4] [%csl Yd5]
text: Der Springer will über b4 nach d5. Dort steht er fest vor dem Bauern d4, denn kein Bauer kann ihn vertreiben.
```

## Praxis statt Engine
Stockfish gibt dir etwa +0,2, in Meisterpartien gewinnen beide Seiten etwa gleich oft. Dafür brauchst du wenig Theorie, und viele Gegner greifen bei d4 daneben.

```brett
züge: 1.e4 c5 2.c3 d6 3.d4 Nf6 4.Bd3 Nc6 5.Nf3 cxd4 6.cxd4 Bg4 7.d5 Ne5 8.Nxe5 Bxd1
pfeile: [%cal Gd3b5] [%csl Yd1]
text: Schwarz hat deine Dame auf d1 geschlagen. Das Schach auf b5 holt sie zurück, und am Ende hast du eine Figur mehr.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.c3 Sf6 3.e5 Sd5 4.d4 cxd4 5.Sf3: **5...dxc3?** Antwort: **6.Dxd5** (+5,9 für dich, Häufigkeit etwa 38 %). Der Springer d5 hing.
- Nach 1.e4 c5 2.c3 d6 3.d4 Sf6 4.Ld3 Sc6 5.Sf3 cxd4 6.cxd4 Lg4 7.d5: **7...Sd4?** Antwort: **8.Da4+ Sc6 9.dxc6** (+7,0 für dich, Häufigkeit etwa 38 %). Der Springer fällt nach dem Zwischenschach.
- Nach 1.e4 c5 2.c3 Sf6 3.e5: **3...Se4?** Antwort: **4.d3 Sxf2 5.Kxf2** (+4,8 für dich, Häufigkeit etwa 17 %). Der Springer hat kein sicheres Feld.
- Nach 1.e4 c5 2.c3 Sc6 3.d4 d5 4.exd5 Dxd5 5.Sf3 cxd4 6.cxd4 e5 7.Sc3: **7...Da5?** Antwort: **8.d5 Sb8 9.Sxe5** (+4,8 für dich, Häufigkeit etwa 23 %). Der Springer muss weichen, dann fällt e5.
