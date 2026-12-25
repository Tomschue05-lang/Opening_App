> Mit c3 bereitest du d4 vor. Das kostet Zeit, darum schlägt Schwarz sofort in der Mitte zu. Deine Antwort zielt immer auf den Springer c6: Ohne ihn verliert e5 seinen Schutz.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3
pfeile: [%cal Gd2d4] [%csl Yc3]
text: Als Nächstes kommt d4. Schlägt Schwarz dort, nimmst du mit dem Bauern von c3 zurück.
```

## 1. Eine breite Mitte
Zwei Bauern nebeneinander in der Mitte nehmen Schwarz die Felder für seine Figuren. Dafür steht der Bauer auf c3.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 Nf6 4.d4 exd4 5.e5 Nd5 6.cxd4
pfeile: [%cal Rd5b6] [%csl Yd4,Ye5]
text: Deine Bauern stehen auf d4 und e5. Der schwarze Springer findet auf d5 keinen festen Halt und muss oft nach b6.
```

### Warum nicht sofort d4?
Das ist Schottisch und auch gut. Aber dann nimmst du mit einer Figur zurück und behältst nur einen Bauern in der Mitte.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4
pfeile: [%cal Gf3d4] [%csl Ye4]
text: Ohne c3 muss der Springer auf d4 nehmen. In der Mitte bleibt nur der Bauer e4.
```

## 2. Der Preis: e4 ist schwach
c3 entwickelt nichts und versperrt deinem Springer sein bestes Feld. Genau das nutzt Schwarz.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 Nf6
pfeile: [%cal Rf6e4] [%csl Yc3]
text: Der Springer greift e4 an. Auf c3 steht dein Bauer, also kann dein Springer b1 von dort nicht decken.
```

## 3. Gegen ...Sf6: den Springer c6 vertreiben
Du deckst e4 nicht, sondern spielst d4. Nimmt Schwarz auf e4, rückst du weiter vor.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 Nf6 4.d4 Nxe4 5.d5
pfeile: [%cal Gd5c6,Gf3e5]
text: d5 greift den Springer c6 an. Zieht er weg, schlägt dein Springer auf e5 und du hast den Bauern zurück.
```

### Was wäre, wenn du stattdessen auf e5 nimmst?
Dann bleibt der Springer c6 stehen, und Schwarz greift f2 an.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 Nf6 4.d4 Nxe4 5.dxe5 Bc5
pfeile: [%cal Re4f2,Rc5f2]
text: Springer und Läufer greifen f2 an. Dort deckt nur dein König.
```

### Was wäre, wenn Schwarz auf d4 nimmt und du gleich zurücknimmst?
Dann verlierst du e4 ohne Ersatz. Spiele zuerst e5 und nimm danach auf d4.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 Nf6 4.d4 exd4 5.cxd4
pfeile: [%cal Rf6e4]
text: Der Springer schlägt auf e4. Mit dem Bauern auf e5 hättest du ihn vorher vertrieben.
```

## 4. Gegen ...d5: den Springer c6 fesseln
Mit ...d5 hat Schwarz die Diagonale zu seinem König geöffnet. Deine Dame nutzt sie sofort.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 d5 4.Qa4
pfeile: [%cal Ga4c6,Gf3e5]
text: Die Dame fesselt den Springer c6 an den König. Er deckt e5 nicht mehr, und du drohst dort zu schlagen.
```

### Was wäre, wenn du sofort auf e5 nimmst?
Dann fehlt die Fesselung.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 d5 4.Nxe5
pfeile: [%cal Rc6e5]
text: Der Springer c6 schlägt auf e5, und du hast eine Figur für einen Bauern gegeben.
```

## Welcher Plan wann?
Schau, wie Schwarz e5 behandelt: Deckt er ihn, opfert er etwas, oder greift er selbst an?
### Er deckt e5 mit ...f6
Dann verstärkst du den Druck auf c6 mit dem Läufer.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 d5 4.Qa4 f6 5.Bb5
pfeile: [%cal Gb5c6] [%csl Yf6]
text: Läufer und Dame zielen auf den Springer c6. Der Bauer f6 nimmt dem anderen Springer sein bestes Feld.
```

### Er deckt e5 mit ...d6
Dann bekommst du d4 in Ruhe und fesselst danach den Springer c6.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 d6 4.d4 Be7 5.Bb5
pfeile: [%cal Gb5c6,Gd4e5]
text: Der Läufer fesselt den Springer c6 an den König. Damit wackelt auch die Deckung von e5.
```

### Er stellt den Läufer nach d7
Dann bricht er die Fesselung und opfert den Bauern d5. Nimm ihn, aber bring danach die Dame in Sicherheit.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 d5 4.Qa4 Bd7 5.exd5 Nd4
pfeile: [%cal Rd7a4,Ga4d1]
text: Der Springer hat c6 geräumt, und der Läufer d7 greift deine Dame an. Geh zurück nach d1.
```

### Er stößt mit ...f5 vor
Dann spielst du sofort d4 und nimmst auf e5 zurück. Mit ...f5 hat er seinen König geöffnet.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 f5 4.d4 fxe4 5.Nxe5
pfeile: [%cal Gd1h5,Ge5c6]
text: Dein Springer greift c6 an. Außerdem droht die Dame von h5 aus ein Schach, weil der f-Bauer fehlt.
```

## Bauernstruktur und Hebel
Tauscht Schwarz auf d4, löst sich dein größtes Problem: Der Bauer verlässt c3.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 d6 4.d4 Be7 5.Bb5 Bd7 6.O-O Nf6 7.Re1 exd4 8.cxd4
pfeile: [%cal Gb1c3] [%csl Yd4,Ye4]
text: Jetzt ist c3 frei für den Springer b1. Vor ihm stehen deine Bauern auf d4 und e4.
```

## Was Schwarz will
Er will ...d5 spielen, bevor du fertig bist, und die Dame in die Mitte stellen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 d5 4.exd5 Qxd5
pfeile: [%csl Yd5,Yc3]
text: Auf d5 steht die Dame gut. Sonst vertreibt sie ein Springer von c3 aus, hier steht dort dein Bauer.
```

## Stärken
Viele Gegner spielen gewohnte Züge und merken nicht, dass der Springer auf c6 fehlt.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 Nf6 4.d4 Nxe4 5.d5 Ne7 6.Nxe5 d6 7.Bb5+
pfeile: [%cal Gb5e8] [%csl Yc6]
text: Schwarz zog den d-Bauern und öffnete die Diagonale zum König e8. Stellt er einen Bauern nach c6, schlägst du ihn mit dem Bauern d5.
```

## Schwächen
Dein Damenflügel kommt spät ins Spiel. Schwarz bekommt für einen Bauern oft die schnellere Entwicklung.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 d5 4.Qa4 Bd7 5.exd5 Nd4 6.Qd1 Nxf3+ 7.Qxf3 Nf6 8.Bc4 e4 9.Qe2 Bd6
pfeile: [%csl Ya1,Yb1,Yc1]
text: Turm, Springer und Läufer stehen noch auf a1, b1 und c1. Du hast einen Bauern mehr, brauchst aber Zeit.
```

## Langfristige Chancen
Nach dem Vorstoß d5 bleibt dir auch ohne Damen mehr Raum.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 Nf6 4.d4 Nxe4 5.d5 Ne7 6.Nxe5 Ng6 7.Qd4 Qf6 8.Qxe4 Qxe5 9.Qxe5+ Nxe5 10.Bf4 d6 11.Na3 a6
pfeile: [%csl Yd5,Yc6,Ye6]
text: Dein Bauer d5 nimmt den schwarzen Figuren die Felder c6 und e6.
```

## Risiken
Nach d5 kann Schwarz den Springer c6 einfach stehen lassen und f2 angreifen. Das musst du kennen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 Nf6 4.d4 Nxe4 5.d5 Bc5 6.dxc6 Bxf2+
pfeile: [%cal Rf2e1,Ge1e2]
text: Der Läufer gibt dem König e1 Schach und ist vom Springer gedeckt. Geh nach e2: Du hast eine Figur mehr, musst aber genau spielen.
```

## Praxis statt Engine
Stockfish sieht keinen Vorteil für dich (etwa −0,1). Dafür kennen wenige Gegner die Eröffnung. Magst du es ruhig, deckst du e4 gegen ...Sf6 einfach mit d3.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 Nf6 4.d3 d5 5.Nbd2 Be7 6.Be2 O-O 7.O-O
pfeile: [%csl Yd3,Yd2,Yg1]
text: d3 deckt e4, und der Springer kommt über d2 ins Spiel. Dein König steht auf g1 sicher.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d4 Sxe4 5.d5 Se7 6.Sxe5: **6...d6?** Antwort: **7.Lb5+ c6 8.dxc6 bxc6 9.Sxc6** (+6,4 für dich, Häufigkeit etwa 57 %). ...d6 hat die Diagonale von b5 nach e8 geöffnet.
- Nach 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d4 Sxe4 5.d5 Se7 6.Sxe5 Sg6 7.Dd4 Df6 8.Dxe4: **8...Sxe5?** Antwort: **9.f4** (+6,1 für dich, Häufigkeit etwa 81 %). Der Springer ist auf der e-Linie gefesselt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d4 Sxe4 5.d5: **5...Sa5?** Antwort: **6.b4** (+3,5 für dich, Häufigkeit etwa 23 %). Der Springer am Rand hat kein gutes Feld.
