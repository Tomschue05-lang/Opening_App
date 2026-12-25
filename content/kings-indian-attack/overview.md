> Ein Aufbau gegen fast alles: erst den König sichern, dann e4, dann e5. Danach wandern deine Figuren zum Königsflügel.

```brett
züge: 1.Nf3 d5 2.g3 Nf6 3.Bg2 e6 4.O-O Be7 5.d3 O-O 6.Nbd2 c5 7.e4 Nc6 8.Re1 Qc7
pfeile: [%cal Ge4e5,Gd2f1]
text: Als Nächstes kommt e5. Danach geht der Springer von d2 über f1 zum Königsflügel.
```

## 1. Der Aufbau
Springer f3, Läufer g2, kurze Rochade, d3 und Springer d2. Das spielst du immer, egal was Schwarz macht.

```brett
züge: 1.Nf3 d5 2.g3 Nf6 3.Bg2 e6 4.O-O Be7 5.d3 O-O 6.Nbd2
pfeile: [%cal Ge2e4,Gd2e4,Gd3e4]
text: Alles bereitet e4 vor: Der Springer d2 und der Bauer d3 decken das Feld.
```

## 2. e5 vertreibt den Verteidiger
Hat Schwarz e6 gespielt, schiebst du weiter. Dann fehlt seinem König der wichtigste Beschützer.

```brett
züge: 1.Nf3 d5 2.g3 Nf6 3.Bg2 e6 4.O-O Be7 5.d3 O-O 6.Nbd2 c5 7.e4 Nc6 8.Re1 Qc7
pfeile: [%cal Ge4e5] [%csl Yf6]
text: e5 greift den Springer auf f6 an. Er muss den Königsflügel verlassen.
```

### e5 braucht Deckung
Schwarz greift den Bauern sofort an. Zähl mit: So oft er angreift, so oft deckst du.

```brett
züge: 1.Nf3 d5 2.g3 Nf6 3.Bg2 e6 4.O-O Be7 5.d3 O-O 6.Nbd2 c5 7.e4 Nc6 8.Re1 Qc7 9.e5 Nd7 10.Qe2
pfeile: [%cal Rc7e5,Rc6e5,Rd7e5,Gf3e5,Ge2e5]
text: Drei gegen drei: Springer f3, Dame e2 und dahinter der Turm e1 halten e5.
```

### Was wäre, wenn du die Dame auf e2 vergisst?
Dann ist e5 einmal zu wenig gedeckt.

```brett
züge: 1.Nf3 d5 2.g3 Nf6 3.Bg2 e6 4.O-O Be7 5.d3 O-O 6.Nbd2 c5 7.e4 Nc6 8.Re1 Qc7 9.e5 Nd7 10.h4
pfeile: [%cal Rd7e5,Rc6e5,Rc7e5]
text: Dreimal angegriffen, zweimal gedeckt: Der Bauer e5 geht verloren.
```

## 3. Der Springer wandert
Ist e5 fest, geht der Springer vom Damenflügel zum König.

```brett
züge: 1.Nf3 d5 2.g3 Nf6 3.Bg2 e6 4.O-O Be7 5.d3 O-O 6.Nbd2 c5 7.e4 Nc6 8.Re1 Qc7 9.e5 Nd7 10.Qe2 b5 11.h4 a5 12.Nf1
pfeile: [%cal Gf1h2,Gc1f4] [%csl Yg4]
text: Der Weg führt über h2 nach g4. Der Läufer geht nach f4 und hält e5.
```

## 4. Der h-Bauer hilft
Er nimmt dem König die sicheren Felder.

```brett
züge: 1.e4 e6 2.d3 d5 3.Nd2 Nf6 4.Ngf3 c5 5.g3 Nc6 6.Bg2 Be7 7.O-O O-O 8.Re1 b5 9.e5 Nd7 10.Nf1 a5 11.h4 b4 12.Bf4 a4 13.a3
pfeile: [%cal Gh4h5] [%csl Yh6]
text: Von h5 geht es weiter nach h6. Dort bohrt er ein Loch in die Bauern vor dem König.
```

## Was wäre, wenn sein Läufer auf d6 steht?
Dann gewinnt e5 eine Figur.

```brett
züge: 1.e4 e6 2.d3 d5 3.Nd2 Nf6 4.Ngf3 c5 5.g3 Bd6 6.e5
pfeile: [%cal Ge5d6,Ge5f6]
text: Der Bauer greift den Läufer und den Springer zugleich an.
```

## Was wäre, wenn er auf e4 tauscht?
Dann gibt es kein e5 mehr. Dafür wartet das Feld c4 auf deinen Springer.

```brett
züge: 1.Nf3 d5 2.g3 Nf6 3.Bg2 Nc6 4.O-O e5 5.d3 Be7 6.Nbd2 O-O 7.e4 dxe4 8.dxe4 Be6 9.c3 a5 10.Qe2 a4 11.Nc4
pfeile: [%cal Gc4e5,Gf3e5]
text: Von c4 und f3 aus drücken beide Springer gemeinsam auf e5.
```

## Was wäre, wenn sein Läufer früh herauskommt?
Dann holst du ihn dir mit dem Springer.

```brett
züge: 1.Nf3 d5 2.g3 c6 3.Bg2 Nf6 4.O-O Bf5 5.d3 e6 6.Nbd2 Be7 7.Qe1 O-O 8.e4 Bg6 9.Nh4
pfeile: [%cal Gh4g6]
text: Der Springer tauscht den Läufer g6. Danach hast du das Läuferpaar.
```

## Welcher Plan wann?
Schau, wo der schwarze König steht und ob ein Bauer auf d5 steht.
### Er rochiert lang
Dann greifst du am Damenflügel an, nicht am Königsflügel.

```brett
züge: 1.e4 e6 2.d3 d5 3.Nd2 Nf6 4.Ngf3 c5 5.g3 Nc6 6.Bg2 Be7 7.O-O b6 8.Re1 Bb7 9.e5 Nd7 10.c4 d4 11.h4 Qc7 12.Qe2 O-O-O 13.a3
pfeile: [%cal Gb2b4] [%csl Yc5]
text: b4 greift c5 an und öffnet Linien gegen den König.
```

### Er lässt d5 weg
Dann nimmst du dir selbst die Mitte.

```brett
züge: 1.e4 c5 2.Nf3 e6 3.d3 a6 4.g3 b5 5.Bg2 Bb7 6.O-O Be7 7.Re1 d6 8.d4
pfeile: [%cal Gd4c5]
text: Ohne Bauern auf d5 geht d4 sofort und greift c5 an.
```

## Was der Gegner will
Schwarz spielt am Damenflügel und sprengt deine Mitte.
### Der Sturm am Damenflügel
Er läuft mit den Bauern nach vorn, während du am König arbeitest.

```brett
züge: 1.e4 e6 2.d3 d5 3.Nd2 Nf6 4.Ngf3 c5 5.g3 Nc6 6.Bg2 Be7 7.O-O O-O 8.Re1 b5 9.e5 Nd7 10.Nf1 a5 11.h4 b4 12.Bf4 a4
pfeile: [%cal Ra4a3]
text: Schwarz will nach a3 und deine Bauern aufreißen. Stell deinen Bauern vorher selbst dorthin.
```

### Der Hebel f6
Er greift deinen Vorposten an.

```brett
züge: 1.Nf3 d5 2.g3 Nf6 3.Bg2 e6 4.O-O Be7 5.d3 O-O 6.Nbd2 c5 7.e4 Nc6 8.Re1 Qc7 9.e5 Nd7 10.Qe2
pfeile: [%cal Rf7f6,Ge5f6] [%csl Ye5]
text: f6 will e5 beseitigen. Du kannst auf f6 schlagen, dann wird sein Bauer e6 schwach.
```

## Stärken
Dein König steht so sicher wie in kaum einem anderen Opening.

```brett
züge: 1.Nf3 d5 2.g3 Nf6 3.Bg2 e6 4.O-O Be7 5.d3 O-O 6.Nbd2 c5 7.e4 Nc6 8.Re1
pfeile: [%csl Yf2,Yg3,Yh2,Yg2]
text: Drei Bauern (f2, g3, h2) und der Läufer g2 schützen ihn.
```

## Schwächen
Du überlässt Schwarz den Damenflügel.

```brett
züge: 1.Nf3 d5 2.g3 Nf6 3.Bg2 e6 4.O-O Be7 5.d3 O-O 6.Nbd2 c5 7.e4 Nc6 8.Re1 Qc7 9.e5 Nd7 10.Qe2 b5
pfeile: [%cal Rb5b4,Rc5c4]
text: Mit b4 und c4 nimmt er sich dort den Raum.
```

## Langfristige Chancen
Gibt er seinen Läufer für deinen Springer, hast du zwei Läufer für die lange Partie.

```brett
züge: 1.Nf3 d5 2.g3 Bg4 3.Bg2 Bxf3 4.Bxf3 e6 5.O-O Nf6 6.d3 c5 7.Nd2 Nc6 8.e4 Be7 9.Bg2 O-O 10.f4
pfeile: [%cal Gf4f5,Ge4d5]
text: Öffne die Stellung mit f5 oder auf d5. Offene Linien helfen den Läufern.
```

## Risiken
Bist du am Königsflügel zu langsam, bricht Schwarz zuerst durch.

```brett
züge: 1.e4 e6 2.d3 d5 3.Nd2 Nf6 4.Ngf3 c5 5.g3 Nc6 6.Bg2 Be7 7.O-O O-O 8.Re1 b5 9.e5 Nd7 10.Nf1 a5 11.h4 b4
pfeile: [%cal Rb4b3,Ra5a4]
text: Seine Bauern laufen weiter nach a4 und b3. Jeder deiner Züge muss zum König zeigen.
```

## Praxis statt Engine
Die Engine sieht Gleichstand. Wichtiger ist, dass du nach zehn Zügen weißt, was zu tun ist, und dein Gegner oft nicht.

```brett
züge: 1.Nf3 d5 2.g3 Nf6 3.Bg2 e6 4.O-O Be7 5.d3 O-O 6.Nbd2 c5 7.e4 Nc6 8.Re1 Qc7 9.e5 Nd7 10.Qe2 b5
pfeile: [%cal Gh2h4,Gd2f1]
text: Nach zehn Zügen steht dein Plan fest: der h-Bauer nach vorn, der Springer nach f1.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e6 2.d3 d5 3.Sd2 Sf6 4.Sgf3 c5 5.g3 Sc6 6.Lg2 Ld6 7.0-0 0-0 8.Te1 Dc7 9.De2: **9...Te8?** Antwort: **10.e5** (+5,0 für dich, Häufigkeit etwa 34 %). Die Gabel trifft Läufer und Springer, und dein Bauer e5 ist dreimal gedeckt.
- Nach 1.e4 e6 2.d3 d5 3.Sd2 Sf6 4.Sgf3 c5 5.g3: **5...Ld6?** Antwort: **6.e5 Lxe5 7.Sxe5** (+4,7 für dich, Häufigkeit etwa 10 %). Die Gabel trifft Läufer und Springer, einer von beiden fällt.
- Nach 1.e4 e6 2.d3 d5 3.Sd2 dxe4 4.dxe4 Sf6 5.Sgf3 Lb4 6.e5 Sfd7 7.Ld3 Le7 8.De2 Sc6 9.0-0 0-0 10.Td1: **10...b6?** Antwort: **11.De4** (+6,5 für dich, Häufigkeit etwa 12 %). Die Dame droht Matt auf h7 und greift den Sc6 an.
- Nach 1.e4 c5 2.Sf3 e6 3.d3 a6 4.g3 b5 5.Lg2 Lb7 6.0-0 Le7 7.Te1 d6 8.d4 cxd4 9.Sxd4: **9...Sf6?** Antwort: **10.e5** (+2,5 für dich, Häufigkeit etwa 32 %). Der Bauer greift den Springer an, und dein Lg2 zielt auf b7.
- Nach 1.Sf3 d5 2.g3 c5 3.Lg2 Sc6 4.0-0 e5 5.d3 Sf6 6.e4 dxe4 7.dxe4: **7...Sxe4?** Antwort: **8.Dxd8+ Kxd8 9.Sxe5** (+2,1 für dich, Häufigkeit etwa 26 %). Du holst den Bauern zurück, und der schwarze König steht in der Mitte.
