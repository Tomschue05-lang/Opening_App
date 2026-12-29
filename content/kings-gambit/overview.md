> Du gibst den f-Bauern, um den Bauern e5 wegzulocken. Dann gehört dir die Mitte mit d4, und alles zielt auf f7.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Nf3 Be7 4.Bc4 Nf6 5.e5 Ng4 6.O-O Nc6 7.d4
pfeile: [%cal Gc4f7,Gc1f4] [%csl Yd4]
text: Der Bauer d4 beherrscht die Mitte. Ein Läufer zielt auf f7, der andere greift f4 an.
```

## 1. e5 weglocken
Der Bauer e5 verhindert, dass du d4 ohne Tausch spielst. Nimmt er auf f4, ist er aus der Mitte verschwunden.

```brett
züge: 1.e4 e5 2.f4 exf4
pfeile: [%cal Gd2d4] [%csl Ye5]
text: e5 ist leer. Kein schwarzer Bauer kann jetzt auf d4 schlagen.
```

### Warum nicht sofort d4?
Weil f4 auch deinen eigenen König geöffnet hat.

```brett
züge: 1.e4 e5 2.f4 exf4 3.d4 Qh4+
pfeile: [%cal Rh4e1] [%csl Yg3]
text: Auf g3 schlägt der Bauer f4. Dein König muss ziehen und darf nicht mehr rochieren.
```

## 2. Zuerst h4 decken
Darum kommt vor allem anderen der Springer. Er schützt den König und bereitet d4 vor.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Nf3
pfeile: [%cal Gf3h4,Gf3d4]
text: Der Springer nimmt der Dame das Feld h4 und stützt den kommenden Bauern auf d4.
```

## 3. Ziel f7
Jetzt ist dein König sicher genug, und du sammelst Figuren gegen f7. Dein f-Bauer fehlt, also hilft der Turm mit.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Nf3 Be7 4.Bc4 Nf6 5.e5 Ng4 6.O-O
pfeile: [%cal Gc4f7] [%csl Yf1]
text: Der Läufer zielt auf f7. Der Turm f1 wartet auf der f-Linie, bis f3 und f4 frei werden.
```

### Was wäre, wenn du sofort auf f7 opferst?
Dann fehlen die Figuren, die nachsetzen.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Nf3 Be7 4.Bc4 Nf6 5.Bxf7+ Kxf7
pfeile: [%cal Rf6e4] [%csl Yf7]
text: Niemand greift den König auf f7 an, und der Springer bedroht noch e4. Dir fehlt eine Figur.
```

## 4. Er hält f4 mit ...g5
Solange f4 gedeckt ist, bleibt deine f-Linie zu. Also greifst du sofort die Stütze an.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Nf3 g5 4.h4
pfeile: [%cal Gh4g5] [%csl Yf4]
text: h4 greift g5 an, bevor ein zweiter Bauer ihn deckt. Nach ...g4 springt dein Springer nach e5.
```

### Was wäre, wenn du damit wartest?
Dann steht die Kette fest, und Schwarz behält den Mehrbauern.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Nf3 g5 4.Bc4 Bg7 5.O-O d6 6.d4 h6
pfeile: [%csl Yf4,Yg5,Yh6]
text: h6 deckt g5, und g5 deckt f4. Ein spätes h4 löst diese Kette kaum noch auf.
```

## 5. Er kontert mit ...d5
Schwarz will die Mitte öffnen, bevor du d4 spielst. Nimm mit dem e-Bauern, nicht mit dem f-Bauern.

```brett
züge: 1.e4 e5 2.f4 d5 3.exd5
pfeile: [%cal Rd8d5,Gb1c3]
text: Nimmt die Dame auf d5, gewinnt dein Springer auf c3 Zeit gegen sie.
```

### Was wäre, wenn du auf e5 nimmst?
Dann kommt wieder das Schach auf h4, diesmal mit Folgen.

```brett
züge: 1.e4 e5 2.f4 d5 3.fxe5 Qh4+ 4.g3 Qxe4+
pfeile: [%cal Re4e1,Re4h1]
text: Die Dame greift den König und den Turm h1 zugleich an. Der Turm ist verloren.
```

## Welcher Plan wann?
Frag dich, ob Schwarz den Bauern f4 nimmt und ob er ihn behalten will.
### Er nimmt, hält ihn aber nicht
Dann spielst du d4 und holst f4 mit dem Läufer zurück.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Nf3 d5 4.exd5 Nf6 5.Bb5+ c6 6.dxc6 Nxc6 7.d4
pfeile: [%cal Gc1f4,Gb5c6] [%csl Ye8]
text: d4 hat den Läufer c1 befreit, er greift f4 an. Der andere fesselt den Springer c6 an den König e8.
```

### Er lehnt mit ...Lc5 ab
Dieser Läufer verhindert deine kurze Rochade. Vertreib ihn mit c3 und d4.

```brett
züge: 1.e4 e5 2.f4 Bc5 3.Nf3 d6 4.c3 Nf6 5.d4
pfeile: [%cal Gd4c5,Gd4e5]
text: Der Bauer d4 greift den Läufer und e5 zugleich an. Danach stehen deine Bauern in der Mitte.
```

### Er lehnt mit ...d6 und ...Lg4 ab
Dann rochierst du und befragst den Läufer.

```brett
züge: 1.e4 e5 2.f4 Nc6 3.Nf3 d6 4.Bc4 Bg4 5.c3 Nf6 6.d3 Be7 7.O-O O-O 8.h3
pfeile: [%cal Gh3g4] [%csl Yf3]
text: Der Läufer muss sich entscheiden. Tauscht er, steht deine Dame auf f3 vor dem Turm der f-Linie.
```

## Bauernstruktur und Hebel
Du hast die Mitte, Schwarz einen vorgerückten Bauern. d4 baut auf, h4 bricht g5, und g3 greift nach der Rochade f4 an.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Nf3 Nf6 4.e5 Nh5 5.d4
pfeile: [%cal Rh5f4] [%csl Yd4,Ye5]
text: Deine Bauern d4 und e5 nehmen Raum. Nur der Springer am Rand deckt f4.
```

## Was Schwarz will
Er will deinen Springer f3 vertreiben, denn der hält h4 und die Mitte zusammen.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Nf3 g5 4.Bc4 g4
pfeile: [%cal Rg4f3] [%csl Yh4]
text: Der Bauer g4 greift den Springer an. Zieht er weg, ist h4 wieder frei für die Dame.
```

## Stärken
Die schwarze Dame kommt oft früh heraus. Dann verbindet sich der Angriff auf f7 mit einer Gabel.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Bc4 Qh4+ 4.Kf1 Bc5 5.d4 Bb6 6.Nf3 Qg4 7.Bxf7+ Kxf7 8.Ne5+
pfeile: [%cal Ge5f7,Ge5g4]
text: Der Läufer hat den König nach f7 gelockt. Der Springer greift König und Dame g4 an.
```

## Schwächen
Deine Opfer sind echt. Im Muzio-Gambit gibst du sogar eine Figur, und objektiv steht Schwarz besser.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Nf3 g5 4.Bc4 g4 5.O-O gxf3 6.Qxf3
pfeile: [%cal Gf3f4] [%csl Yf1]
text: Dame und Turm f1 drücken auf f4. Hält Schwarz diesen Angriff aus, fehlt dir der Springer.
```

## Langfristige Chancen
Tauscht Schwarz in der Mitte ab, bleibt dir eine Bauernwalze.

```brett
züge: 1.e4 e5 2.f4 Bc5 3.Nf3 d6 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+ 7.Bd2 Bxd2+ 8.Nbxd2 O-O 9.Bd3
pfeile: [%cal Ge4e5] [%csl Yd4,Yf4]
text: Zwischen d4 und f4 kann der e-Bauer vorrücken. Auf e5 vertreibt er den Springer f6.
```

## Risiken
Solange dein Springer nicht auf f3 steht, musst du mit dem Schach auf h4 rechnen. Direkt nach 2.f4 hilft g3, nach dem Schlagen auf f4 nur noch der König.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Bc4 Qh4+ 4.Kf1
pfeile: [%cal Gg1f3] [%csl Yf1]
text: Der König auf f1 kann nicht mehr rochieren. Immerhin gewinnt dein Springer auf f3 gleich Zeit gegen die Dame.
```

## Praxis statt Engine
Die Engine sieht dich rund einen halben Bauern hinten (−0,5). Bis 1800 Elo wählen aber viele natürliche Züge, die dir Zeit schenken.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Nf3 Nf6 4.e5
pfeile: [%cal Ge5f6]
text: Der Springerzug nach f6 sieht gesund aus. Weil kein Bauer mehr auf e5 steht, jagst du den Springer sofort.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.f4 exf4 3.Sf3 g5 4.h4 g4 5.Se5 Sf6 6.Lc4 d5 7.exd5 Ld6 8.d4 Sh5 9.0-0 Dxh4 10.De1: **10...g3?** Antwort: **11.Sg6+ Kd8 12.Sxh4** (+8,4 für dich, Häufigkeit etwa 69 %). Das Abzugsschach gewinnt die Dame.
- Nach 1.e4 e5 2.f4 exf4 3.Lc4 Dh4+ 4.Kf1 Lc5 5.d4 Lb6 6.Sf3: **6...Dg4?** Antwort: **7.Lxf7+** (+6,7 für dich, Häufigkeit etwa 32 %). Schlägt der König, greift dein Springer von e5 aus König und Dame zugleich an.
- Nach 1.e4 e5 2.f4 exf4 3.Sf3 d6 4.d4 g5 5.h4 g4 6.Sg1 Lh6 7.Sc3 c6 8.Sge2 Df6 9.e5 dxe5 10.Se4: **10...Df5?** Antwort: **11.Sd6+ Kf8 12.Sxf5** (+8,8 für dich, Häufigkeit etwa 42 %). Der Springer gabelt König und Dame.
