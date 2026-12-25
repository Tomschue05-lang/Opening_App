> e5 nimmt Raum, doch sein Läufer kommt noch heraus. Dafür braucht Schwarz für ...c5 zwei Züge. Nutze die Zeit zur Rochade und öffne dann die Mitte.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2
pfeile: [%cal Ge1g1,Rc6c5]
text: Als Nächstes rochierst du. Schwarz muss den c-Bauern ein zweites Mal ziehen, um d4 anzugreifen.
```

## 1. Raum gegen Läufer
e5 engt Schwarz ein wie im Französischen. Nur steht hier noch kein Bauer auf e6.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5
pfeile: [%cal Ge5f6,Rc8f5]
text: e5 nimmt dem Springer g8 das Feld f6. Der Läufer c8 kommt aber nach f5, bevor ihn e6 einsperrt.
```

### Warum nicht gleich die Läufer tauschen?
Das ist spielbar, nimmt Schwarz aber eine Sorge ab.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Bd3
pfeile: [%cal Rf5d3] [%csl Ye6]
text: Schwarz tauscht auf d3 und stellt danach den Bauern nach e6. Er sperrt dann keinen Läufer mehr ein.
```

## 2. Sammle Vorsprung
Der Läufer steht draußen, aber die übrigen Figuren warten noch. Darum bringst du zuerst deinen König in Sicherheit.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2 Nd7 6.O-O
pfeile: [%cal Rc6c5] [%csl Yg1,Ye8]
text: Dein König steht sicher auf g1, seiner noch auf e8. Kommt jetzt c5, darf sich die Mitte öffnen.
```

### Was wäre, wenn du ...c5 sofort schlägst?
Dann hilfst du Schwarz bei der Entwicklung.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2 c5 6.dxc5 Bxc5
pfeile: [%cal Rc5f2] [%csl Ye5]
text: Der Läufer schlägt zurück und zielt auf f2. Deinem Bauern e5 fehlt nun die Stütze d4.
```

## 3. Erst decken, dann schlagen
Auf ein frühes ...c5 stellst du den Läufer nach e3. Er stützt d4 und macht das Schlagen auf c5 erst gut.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2 c5 6.Be3 Nc6 7.dxc5
pfeile: [%cal Ge3c5]
text: Jetzt deckt dein Läufer den Bauern c5. Schwarz muss Zeit aufwenden, um ihn zurückzuholen.
```

### Wohin will dein Springer?
Der schwarze c-Bauer ist weg, darum kann er b5 nicht mehr bewachen.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2 c5 6.Be3 Nc6 7.dxc5 Nge7 8.Nc3
pfeile: [%cal Gc3b5] [%csl Yd6]
text: Der Springer will über b5 nach d6. Dort stützen ihn die Bauern c5 und e5.
```

### Was wäre, wenn die Dame auf b2 nimmt?
Lass sie. Du greifst mit c4 die Mitte an, während sie allein unterwegs ist.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2 c5 6.Be3 Qb6 7.c4 Qxb2 8.Nbd2
pfeile: [%cal Ga1b1,Gc4d5]
text: Der Springer hat b1 geräumt, dein Turm kann dort die Dame angreifen. c4 drückt weiter auf d5.
```

## 4. Öffne die Mitte
Du bist rochiert, Schwarz nicht. Jetzt helfen dir offene Linien mehr als ihm.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2 Nd7 6.O-O c5 7.c4
pfeile: [%cal Gc4d5,Gd4c5] [%csl Ye8]
text: Du kannst auf d5 und auf c5 schlagen. Beides öffnet Linien, solange der König noch auf e8 steht.
```

### Was wäre, wenn Schwarz auf d4 tauscht?
Dann schlägt dein Springer zurück und trifft den Läufer f5.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2 c5 6.Be3 cxd4 7.Nxd4 Bg6 8.O-O
pfeile: [%cal Gc2c4] [%csl Yg6]
text: Der Läufer ist nach g6 ausgewichen. Diesen Zug nutzt du für c4 gegen den Bauern d5.
```

## 5. Oder du jagst den Läufer
Er steht vor der Bauernkette, also kann man ihn auch angreifen. Das ist der schärfere Weg.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.h4
pfeile: [%cal Gg2g4,Gh4h5]
text: g4 greift den Läufer an. Weicht er nach g6 aus, folgt h5.
```

### Was wäre, wenn Schwarz jetzt ...e6 spielt?
Damit sperrt er seinem Läufer den Rückweg.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.h4 e6 5.g4 Be4 6.f3 Bg6 7.h5
pfeile: [%cal Gh5g6] [%csl Ye6]
text: Der Bauer h5 greift den Läufer an. Er hat kein sicheres Feld mehr. Schon nach g4 versperrte e6 den Weg zurück.
```

### Was wäre, wenn Schwarz ...h5 spielt?
Dann ist die Jagd vorbei, aber g5 gehört dir.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.h4 h5 5.c4 e6 6.Nc3 Be7 7.Nf3
pfeile: [%cal Gc1g5] [%csl Yg5]
text: Kein h-Bauer kann g5 mehr mit h6 bewachen. Dort steht dein Läufer gut und will den Läufer e7 tauschen.
```

## Welcher Plan wann?
Schau, wann Schwarz ...c5 spielt und wo dabei sein Damenläufer steht.
### Der Läufer ist draußen, ...c5 fehlt
Dann entwickelst du ruhig weiter und machst ihm den Hebel schwer.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2 h6 6.O-O Nd7 7.Nbd2 Ne7 8.c3
pfeile: [%cal Gd2b3] [%csl Yc5]
text: c3 stützt d4. Der Springer schaut später von b3 aus auf c5, wo Schwarz seinen Hebel braucht.
```

### ...c5 kommt schon im dritten Zug
Dann schlägst du. Anders als im Französischen darfst du das, denn Schwarz hat für ...c5 zwei Züge gebraucht.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 e6 5.Be3
pfeile: [%cal Ge3c5] [%csl Yc8]
text: Dein Läufer hält den Mehrbauern c5. Der Läufer c8 ist nun hinter e6 eingesperrt.
```

### ...e6 kommt vor dem Läufer
Dann hast du ein Französisch mit einem Zug mehr. Halte d4 mit c3.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 e6 4.Nf3 c5 5.c3 Nc6 6.Bd3
pfeile: [%cal Gc3d4,Gd3h7]
text: c3 stützt d4. Der Läufer zielt frei auf h7, weil kein Gegner auf f5 steht.
```

## Bauernstruktur und Hebel
Beide Seiten greifen mit dem c-Bauern an. Wer zuerst fertig entwickelt ist, profitiert davon.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2 h6 6.O-O
pfeile: [%cal Gc2c4,Rc6c5]
text: Dein Hebel c4 trifft d5, sein Hebel c5 trifft d4. Du bist rochiert und deshalb schneller bereit.
```

## Was Schwarz will
Er greift d4 an und nutzt aus, dass dein Läufer c1 den Bauern b2 verlassen hat.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2 c5 6.Be3 Qb6
pfeile: [%cal Rb6b2,Rc5d4]
text: Die Dame greift b2 an, der Bauer c5 greift d4 an. Du antwortest mit c4 in der Mitte.
```

## Stärken
Dein Raum erlaubt sogar Opfer: Mit e6 gibst du einen Bauern und reißt die Felder um den König auf.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.h4 h6 5.g4 Bh7 6.e6 fxe6 7.Bd3 Bxd3 8.Qxd3
pfeile: [%cal Gd3g6] [%csl Ye6]
text: Der f-Bauer musste nach e6. Darum kann deine Dame auf g6 Schach geben.
```

## Schwächen
Schlägst du auf c5, verliert e5 seinen Bauern als Stütze.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2 c5 6.Be3 Nc6 7.dxc5 Nge7 8.Nc3 Bg4
pfeile: [%cal Rg4f3,Rc6e5]
text: Der Springer greift e5 an. Der Läufer will den Springer f3 tauschen, der e5 deckt.
```

## Langfristige Chancen
Hältst du den Bauern c5, wächst am Damenflügel ein Freibauer heran.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 e6 5.Be3 Nd7 6.Bb5 Qc7 7.b4 Qxe5 8.Nd2
pfeile: [%csl Ya2,Yb4,Yc2,Yc5]
text: Auf a2, b4, c2 und c5 hast du vier Bauern. Schwarz hat dort nur zwei.
```

## Risiken
Jeder Bauernzug am Königsflügel fehlt später deinem König. Prüfe g4 darum genau.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.h4 h5 5.g4 Bxg4
pfeile: [%cal Rh5g4]
text: Nach h5 ist g4 ein Fehler: Der Läufer nimmt den Bauern, und h5 deckt ihn.
```

## Praxis statt Engine
Dein Vorteil ist klein, aber Schwarz muss genau spielen. Greift er zu früh auf e5 zu, denk an das Schach auf a4.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 Nc6 5.Nf3 Bg4 6.c3 e6 7.Be3 Nxe5 8.Qa4+
pfeile: [%cal Ga4e8,Ga4g4]
text: Die Dame gibt Schach und greift über die vierte Reihe den Läufer g4 an. Eine Figur geht verloren.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 e6 5.Le3 Sd7 6.Lb5: **6...Lxc5?** Antwort: **7.Lxc5** (+7,3 für dich, Häufigkeit etwa 22 %). Der Sd7 ist gefesselt und kann nicht zurückschlagen.
- Nach 1.e4 c6 2.d4 d5 3.e5 Lf5 4.Sf3 e6 5.Le2 Sd7 6.0-0 c5 7.c4: **7...cxd4?** Antwort: **8.Sxd4** (+3,1 für dich, Häufigkeit etwa 43 %). Der Springer greift den Lf5 an, Schwarz hinkt in der Entwicklung nach.
- Nach 1.e4 c6 2.d4 d5 3.e5 Lf5 4.Sf3 e6 5.Le2 c5 6.Le3 Sc6 7.dxc5: **7...Da5+?** Antwort: **8.c3** (+2,5 für dich, Häufigkeit etwa 28 %). Schlägt der Läufer danach auf c5, greift dein b-Bauer Dame und Läufer zugleich an.
