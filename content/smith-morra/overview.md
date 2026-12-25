> Du gibst einen Bauern und bekommst dafür Zeit. Läufer c4, Dame e2 und Turm d1 stehen schnell bereit, dann öffnest du mit e5 die Mitte.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Nxc3 Nc6 5.Nf3 Nf6 6.Bc4 e6 7.O-O Be7 8.Qe2 O-O 9.Rd1
pfeile: [%cal Ge4e5] [%csl Yc4,Ye2,Yd1]
text: Läufer, Dame und Turm stehen auf c4, e2 und d1. Als Nächstes vertreibt e5 den Springer f6.
```

## 1. Ein Bauer für Zeit
Schwarz hat dreimal mit dem c-Bauern gezogen, um deinen Bauern zu gewinnen. In dieser Zeit ist dein Springer schon im Spiel.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Nxc3
pfeile: [%cal Gf1c4] [%csl Yc3]
text: Der Springer steht auf c3, und der Läufer kann sofort nach c4. Von Schwarz steht noch keine Figur draußen.
```

### Warum nicht einfach mit der Dame zurücknehmen?
Dann hast du den Bauern wieder, aber die Zeit gewinnt Schwarz.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.Qxd4 Nc6
pfeile: [%cal Rc6d4]
text: Der Springer entwickelt sich und greift dabei die Dame an. Mit c3 drehst du das um.
```

## 2. Der Läufer zielt auf f7
Den Vorsprung nutzt du zuerst gegen den schwächsten Punkt. Schwarz macht darum fast immer mit ...e6 zu.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Nxc3 Nc6 5.Nf3 d6 6.Bc4
pfeile: [%cal Gc4f7]
text: f7 deckt nur der König. Nach e6 prallt dein Läufer ab, aber der Läufer c8 kommt dafür schwerer heraus.
```

### Was wäre, wenn Schwarz den Läufer mit ...b5 jagt?
Solange auf c6 kein Springer steht, greift deine Dame zwei Ziele an.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Nxc3 a6 5.Bc4 b5 6.Qd5
pfeile: [%cal Gd5f7,Gd5a8]
text: Auf f7 droht Matt, auf a8 hängt der Turm. Schwarz muss den Läufer c4 nehmen, dann schlägst du den Turm.
```

## 3. Der Turm stellt sich der Dame gegenüber
Hinter ...e6 bleibt der Bauer d6 im Visier. Deine Dame geht nach e2 und macht dem Turm Platz.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Nxc3 Nc6 5.Nf3 d6 6.Bc4 e6 7.O-O Nf6 8.Qe2
pfeile: [%cal Gf1d1] [%csl Yd6,Yd8]
text: Der Turm kommt nach d1. Zwischen ihm und der Dame auf d8 steht dann nur noch der Bauer d6.
```

### Was wäre, wenn e5 schon jetzt kommt?
Stehen Dame und Turm noch nicht bereit, schlägt Schwarz einfach und hat zwei Bauern mehr.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Nxc3 Nc6 5.Nf3 d6 6.Bc4 e6 7.O-O Nf6 8.e5 Nxe5 9.Nxe5 dxe5
pfeile: [%cal Rd8d1] [%csl Ye5]
text: Der zweite Bauer auf e5 ist weg. Zugleich kann Schwarz auf d1 die Damen tauschen, und dein Angriff ist vorbei.
```

## 4. e5 öffnet die Mitte
Steht der Turm auf d1, trifft e5 mit voller Kraft.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Nxc3 Nc6 5.Nf3 d6 6.Bc4 a6 7.O-O Nf6 8.Qe2 e6 9.Rd1 Be7 10.e5
pfeile: [%cal Ge5f6,Ge5d6] [%csl Yd8]
text: Der Bauer greift f6 und d6 an. Schlägt Schwarz auf e5, nimmt dein Turm die Dame auf d8.
```

### Wenn e5 nicht geht
Dann kann der Springer nach d5 springen. Schlägt Schwarz ihn, öffnest du die e-Linie und holst die Figur zurück.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Nxc3 Nc6 5.Nf3 e6 6.Bc4 a6 7.O-O Nge7 8.Qe2 Ng6 9.Rd1 Be7 10.Nd5 exd5 11.exd5
pfeile: [%cal Gd5c6,Ge2e7]
text: Der Bauer d5 greift den Springer c6 an. Zugleich zielt die Dame e2 jetzt auf e7.
```

## Welcher Plan wann?
Schlägt Schwarz auf c3, gilt der Plan oben. Lehnt er ab, hast du den Bauern wieder und oft die bessere Mitte.
### Er greift e4 mit ...Sf6 an
Dann schiebst du e5 und spielst wie in der Alapin-Variante.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.c3 Nf6 4.e5 Nd5 5.cxd4 d6 6.Nf3 Nc6 7.Bc4
pfeile: [%cal Gc4d5] [%csl Ye5]
text: e5 hat den Springer nach d5 getrieben. Dort greift ihn der Läufer an, und er muss wieder ziehen.
```

### Er spielt ...d5
Dann bekommst du einen Einzelbauern auf d4 und spielst auf Angriff.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.c3 d5 4.exd5 Qxd5 5.cxd4 e6 6.Nf3 Nf6 7.Bd3 Nc6 8.O-O Be7 9.Nc3
pfeile: [%cal Gc3d5,Gd3h7] [%csl Yd4]
text: Der Springer nimmt der Dame das Feld d5. Der Läufer zielt auf h7, während d4 die Mitte hält.
```

### Er schiebt nach d3
Dann hast du keinen Bauern verloren und nimmst dir mit c4 und e5 den Raum.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.c3 d3 4.Bxd3 Nc6 5.Nf3 e6 6.O-O Nf6 7.Qe2 Be7 8.e5 Nd5 9.c4
pfeile: [%cal Gc4d5] [%csl Ye5]
text: c4 vertreibt den Springer von d5. Wegen e5 kann er nicht nach f6 zurück.
```

### Er spielt ...g6
Dann schlägst du auf d4 und hast die volle Mitte.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.c3 g6 4.cxd4
pfeile: [%csl Yd4,Ye4]
text: Beide Mittelbauern stehen nebeneinander auf d4 und e4. So viel Raum bekommst du im Sizilianischen selten.
```

## Bauernstruktur und Hebel
Stoppt Schwarz deinen Hebel mit ...e5, gibt er das Feld d5 her.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Nxc3 Nc6 5.Nf3 d6 6.Bc4 e6 7.O-O Nf6 8.Qe2 Be7 9.Rd1 e5 10.Bg5 O-O
pfeile: [%cal Gg5f6,Gc3d5]
text: Der Läufer tauscht auf f6 den Bewacher von d5. Danach springt der Springer dorthin, und kein Bauer vertreibt ihn.
```

## Was Schwarz will
Er will e5 verhindern, rochieren und danach mit dem Mehrbauern gewinnen.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Nxc3 Nc6 5.Nf3 e6 6.Bc4 a6 7.O-O Nge7 8.Qe2 Ng6
pfeile: [%cal Rg6e5,Rc6e5]
text: Beide Springer bewachen e5. Darum bereitest du hier den Sprung nach d5 vor.
```

## Stärken
Gelingt e5, stehen die schwarzen Figuren eng beieinander.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Nxc3 Nc6 5.Nf3 Nf6 6.Bc4 e6 7.O-O Be7 8.Qe2 O-O 9.Rd1 Qc7 10.e5 Ne8 11.Bf4
pfeile: [%cal Gc3b5] [%csl Ye5,Ye8]
text: Vor e5 musste der Springer nach e8 zurück. Als Nächstes kann dein Springer auf b5 die Dame angreifen.
```

## Schwächen
Dein Bauer kommt nicht von selbst zurück. In der Mitte ist Schwarz sogar in der Überzahl.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Nxc3 Nc6 5.Nf3 d6 6.Bc4 e6
pfeile: [%csl Yd6,Ye6,Ye4]
text: Schwarz hat zwei Mittelbauern auf d6 und e6, du nur den auf e4. Im Endspiel zählt das.
```

## Langfristige Chancen
Auf der c- und d-Linie steht dir kein eigener Bauer im Weg. Beide Türme finden dort sofort Arbeit.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Nxc3 d6 5.Bc4 Nf6 6.Nf3 e6 7.O-O Be7 8.Qe2 O-O 9.Rd1
pfeile: [%cal Gc1f4] [%csl Yc1,Yd1]
text: Der Läufer geht nach f4 und räumt c1. Dann stehen deine Türme auf c1 und d1.
```

## Risiken
Ohne Damen ist dein Angriff vorbei. Tausche sie nicht, solange du einen Bauern weniger hast.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.c3 Nf6 4.e5 Nd5 5.cxd4 d6 6.Nf3 Nc6 7.Bc4 Nb6 8.Bb3 dxe5 9.Nxe5 Nxe5 10.dxe5 Qxd1+ 11.Kxd1
pfeile: [%csl Yd1]
text: Hier ist der Bauer schon zurück, darum ist der Tausch in Ordnung. Dein König auf d1 darf aber nicht mehr rochieren.
```

## Praxis statt Engine
Stockfish sieht dich etwa 0,2 Bauern hinten, und in Meisterpartien gewinnt Schwarz öfter (36 % gegen 25 %). Unter 1800 Elo ist das Gambit gefährlicher, weil ein natürlicher Zug schon verlieren kann.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Nxc3 d6 5.Bc4 Nf6 6.Nf3 g6 7.e5 dxe5 8.Bxf7+
pfeile: [%cal Gf7e8,Gd1d8]
text: Das Schach lockt den König weg. Dann deckt niemand mehr die Dame auf d8, und du schlägst sie.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.d4 cxd4 3.c3 d5 4.exd5 Dxd5 5.cxd4 e6 6.Sf3 Sf6 7.Ld3 Sc6 8.0-0: **8...Sxd4?** Antwort: **9.Sxd4** (+6,5 für dich, Häufigkeit etwa 53 %). Nimmt die Dame den Springer, gibt dein Läufer auf b5 Schach, und du schlägst sie auf d4.
- Nach 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Sxc3 a6 5.Lc4 b5 6.Dd5: **6...Sc6?** Antwort: **7.Dxf7#** (Matt, Häufigkeit etwa 40 %). Der Läufer c4 deckt die Dame.
- Nach 1.e4 c5 2.d4 cxd4 3.c3 Sf6 4.e5: **4...Se4?** Antwort: **5.Dxd4** (+4,3 für dich, Häufigkeit etwa 19 %). Deckt Schwarz den Springer mit ...d5, fängst du ihn mit f3.
- Nach 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Sxc3 d6 5.Lc4 Sf6 6.Sf3: **6...g6?** Antwort: **7.e5** (+2,7 für dich, Häufigkeit etwa 31 %). Nimmt der Bauer auf e5, lockt dein Läufer mit Schach auf f7 den König weg, und du gewinnst die Dame.
