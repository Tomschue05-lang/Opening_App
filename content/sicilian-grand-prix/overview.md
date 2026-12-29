> Du spielst f4 und tauschst den Läufer gegen den Springer c6. Dann geht die Dame über e1 nach h4, und f5 öffnet die Linien zum König.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.f4 g6 4.Nf3 Bg7 5.Bb5 d6 6.Bxc6+ bxc6 7.d3 Nf6 8.O-O O-O 9.Qe1
pfeile: [%cal Ge1h4,Gf4f5]
text: Zuerst geht die Dame nach h4. Danach macht f5 dem Läufer c1 und dem Turm f1 den Weg frei.
```

## 1. Erst f4, dann der Springer
Der Springer c3 deckt e4, also hast du Zeit für den Flügel. Der f-Bauer soll den Angriff führen und geht deshalb zuerst.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.f4
pfeile: [%cal Gg1f3] [%csl Yf4]
text: Der Bauer steht schon auf f4. Jetzt darf der Springer nach f3, ohne ihn zu blockieren.
```

### Was wäre, wenn der Springer zuerst nach f3 geht?
Das verliert nichts, aber dein Angriff kommt später.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.Nf3 g6
pfeile: [%csl Yf2,Yf3]
text: Der Springer auf f3 versperrt dem Bauern f2 den Weg. Für f4 müsstest du ihn noch einmal ziehen.
```

## 2. Der Läufer nimmt den Springer c6
Deinen Angriff stört vor allem ein Springer auf d4. Darum nimmst du ihn auf c6, bevor er dort ankommt.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.f4 g6 4.Nf3 Bg7 5.Bb5
pfeile: [%cal Gb5c6] [%csl Yd4]
text: Der Läufer greift den Springer c6 an. Nach dem Tausch kann er nicht mehr nach d4.
```

### Was bleibt nach dem Tausch?
Schwarz hat Doppelbauern und braucht Zeit, um sie zu ordnen.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.f4 g6 4.Nf3 Bg7 5.Bb5 d6 6.Bxc6+ bxc6
pfeile: [%csl Yc5,Yc6]
text: Die Bauern c5 und c6 stehen hintereinander. Du spielst jetzt d3 und rochierst.
```

### Was wäre, wenn Schwarz vorher nach d4 springt?
Das ist seine beste Antwort. Rochiere einfach, denn dein Läufer ist gedeckt.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.f4 g6 4.Nf3 Bg7 5.Bb5 Nd4 6.O-O
pfeile: [%cal Rd4b5,Gc3b5]
text: Nimmt der Springer auf b5, schlägt dein Springer c3 zurück. Du bist weiter entwickelt als Schwarz.
```

### Was wäre, wenn der Läufer gegen ...e6 nach c4 geht?
Dann hilfst du Schwarz, denn ...d5 kommt mit Angriff.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.f4 e6 4.Nf3 Nge7 5.Bc4 d5
pfeile: [%cal Rd5c4]
text: Der Bauer greift den Läufer an, und du verlierst Zeit. Besser steht er auf c4 nach ...d6 oder ...e5.
```

## 3. Die Dame geht nach h4
Jetzt fehlt Schwarz der Störer auf d4. Deine Dame wechselt über e1 an den Königsflügel.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.f4 g6 4.Nf3 Bg7 5.Bb5 d6 6.Bxc6+ bxc6 7.d3 Nf6 8.O-O O-O 9.Qe1 Ne8 10.Qh4
pfeile: [%cal Gh4h7,Gf3g5]
text: Die Dame zielt auf h7. Der Springer kommt später nach g5 und greift dasselbe Feld an.
```

## 4. f5 öffnet die Linien
Dieser Zug bringt die letzten Angreifer ins Spiel.

```brett
züge: 1.e4 c5 2.Nc3 d6 3.f4 g6 4.Nf3 Bg7 5.Bc4 Nc6 6.O-O Nf6 7.d3 O-O 8.Qe1 a6 9.f5
pfeile: [%cal Gc1h6,Gf5g6] [%csl Yf1]
text: f4 ist geräumt: Der Läufer c1 kann nach h6. Tauschst du auf g6, öffnet sich die Linie für den Turm f1.
```

## Welcher Plan wann?
Der zweite Zug von Schwarz sagt dir, wohin dein Läufer gehört. Gegen ...Sc6 geht er nach b5.
### Er spielt ...d6 und ...g6
Dann kommt ...d5 vorerst nicht, und der Läufer steht auf c4 besser.

```brett
züge: 1.e4 c5 2.Nc3 d6 3.f4 g6 4.Nf3 Bg7 5.Bc4 Nc6 6.O-O Nf6 7.d3 O-O 8.Qe1
pfeile: [%cal Gc4f7,Ge1h4]
text: Der Läufer drückt auf f7, direkt neben dem König. Die Dame geht wie immer nach h4.
```

### Er spielt ...e6 und schiebt nach d4
Dann ist die Mitte zu. Der Läufer geht nach g2, und deine Bauern laufen am Königsflügel.

```brett
züge: 1.e4 c5 2.Nc3 e6 3.f4 d5 4.Nf3 d4 5.Ne2 Nc6 6.d3 Nf6 7.g3 Be7 8.Bg2 O-O 9.O-O
pfeile: [%cal Gh2h3] [%csl Yg4,Yf5]
text: Mit h3 bereitest du g4 vor. Danach folgt f5, und Schwarz kann in der Mitte kaum kontern.
```

### Er spielt ...e5
Dann ist f4 nicht nötig. Springer und Läufer greifen direkt f7 an.

```brett
züge: 1.e4 c5 2.Nc3 e5 3.Nf3 Nc6 4.Bc4 d6 5.O-O Nf6 6.Ng5
pfeile: [%cal Gg5f7,Gc4f7]
text: Zwei Figuren greifen f7 an, nur der König deckt. Schwarz muss sofort reagieren.
```

### Er spielt ...Sf6
Dann schiebst du sofort e5, bevor der Springer Druck auf e4 macht.

```brett
züge: 1.e4 c5 2.Nc3 Nf6 3.e5
pfeile: [%cal Ge5f6]
text: Der Bauer greift den Springer an. Er muss weg, und du gewinnst Raum und Zeit.
```

## Bauernstruktur und Hebel
Neben f5 hast du e5. Dieser Hebel passt, wenn Schwarz ...d6, ...e6 und ...g6 gespielt hat.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.f4 g6 4.Nf3 Bg7 5.Bb5 d6 6.Bxc6+ bxc6 7.d3 e6 8.O-O Ne7 9.e5
pfeile: [%cal Ge5d6] [%csl Yf6]
text: e5 greift d6 an und sperrt den Läufer g7 ein. Das Feld f6 kann kein schwarzer Bauer mehr decken.
```

## Was Schwarz will
Er will mit ...d5 in der Mitte zuschlagen, bevor dein Angriff beginnt.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.f4 e6 4.Nf3 d5
pfeile: [%cal Rd5e4,Rd5d4,Gf1b5]
text: Der Bauer d5 kann e4 schlagen oder nach d4 weitergehen. Dein Läufer kommt darum nach b5, um den Springer c6 zu fesseln.
```

## Stärken
Du brauchst wenig Theorie, denn derselbe Angriff passt gegen viele Aufbauten.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.f4 d6 4.Nf3 g6 5.Bb5 Bd7 6.O-O Bg7 7.d3 Nf6 8.Bxc6 Bxc6 9.Qe1
pfeile: [%cal Ge1h4,Gf4f5]
text: Hier hat Schwarz mit dem Läufer auf c6 zurückgeschlagen. Trotzdem spielst du wieder Dame h4 und f5.
```

## Schwächen
f4 öffnet die Diagonale zu deinem König.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.f4 g6 4.Nf3 Bg7 5.Bb5 Nd4 6.O-O Nxf3+ 7.Qxf3 e6 8.f5 Bd4+
pfeile: [%cal Rd4g1,Gg1h1]
text: Der Läufer gibt von d4 aus Schach. Geh mit dem König in die Ecke, dort steht er sicher.
```

## Langfristige Chancen
Kommt kein Matt, bleiben dir die Doppelbauern auf der c-Linie als Ziel.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.f4 g6 4.Nf3 Bg7 5.Bb5 e6 6.Bxc6 bxc6 7.d3 Ne7 8.O-O O-O 9.Qe1 d5 10.Na4
pfeile: [%cal Ga4c5] [%csl Yc6]
text: Der Springer greift c5 an. Weil der zweite Bauer auf c6 steht, kann kein b-Bauer mehr helfen.
```

## Risiken
Steht dein Läufer auf c4, achte auf ...d5. Plane den Rückzug nach b3 ein.

```brett
züge: 1.e4 c5 2.Nc3 d6 3.f4 g6 4.Nf3 Bg7 5.Bc4 Nc6 6.O-O e6 7.d3 Nge7 8.Qe1 O-O 9.Qh4 d5
pfeile: [%cal Rd5c4,Gc4b3]
text: Der Bauer d5 greift den Läufer an. Auf b3 bleibt er auf derselben Diagonale.
```

## Praxis statt Engine
Stockfish sieht etwa Gleichstand. Der Angriff gewinnt trotzdem oft, weil Schwarz ohne Plan abwartet.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.f4 g6 4.Nf3 Bg7 5.Bb5 Nd4 6.O-O Nxf3+ 7.Qxf3 e6 8.f5
pfeile: [%cal Gf5e6] [%csl Yf1,Yf3]
text: Nach dem Tausch auf f3 stehen Dame und Turm schon auf der f-Linie. Schlägst du auf e6, ist sie offen.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.Sc3 Sc6 3.f4 g6 4.Sf3 Lg7 5.Lb5: **5...e6?** Antwort: **6.Lxc6** (+1,3 für dich, Häufigkeit etwa 34 %). Der Doppelbauer c5 wird zum Ziel.
- Nach 1.e4 c5 2.Sc3 e5 3.Sf3 Sc6 4.Lc4 d6 5.0-0: **5...Sf6?** Antwort: **6.Sg5** (+2,9 für dich, Häufigkeit etwa 30 %). Auf f7 stehen zwei Angreifer gegen einen Verteidiger.
- Nach 1.e4 c5 2.Sc3 Sc6 3.f4 g6 4.Sf3 Lg7 5.Lb5 Sd4 6.0-0 Sxf3+ 7.Dxf3: **7...e6?** Antwort: **8.f5** (+2,0 für dich, Häufigkeit etwa 26 %). Dame und Turm stehen fertig auf der f-Linie.
- Nach 1.e4 c5 2.Sc3 e6 3.f4 d5 4.Sf3 d4 5.Se2 Sc6 6.d3 Sf6 7.g3: **7...Ld6?** Antwort: **8.e5** (+3,8 für dich, Häufigkeit etwa 19 %). Der Bauer gabelt Läufer und Springer.
- Nach 1.e4 c5 2.Sc3 e5 3.Sf3 d6 4.Lc4: **4...Sf6?** Antwort: **5.Sg5** (+2,3 für dich, Häufigkeit etwa 18 %). Nach ...d5 gewinnst du mindestens einen Bauern.
- Nach 1.e4 c5 2.Sc3 Sc6 3.f4 e5 4.Sf3: **4...Sf6?** Antwort: **5.Sxe5** (+1,6 für dich, Häufigkeit etwa 13 %). Zwei Angreifer auf e5, nur ein Verteidiger.
- Nach 1.e4 c5 2.Sc3 Sc6 3.f4 g6 4.Sf3 Lg7 5.Lb5 d6 6.Lxc6+ bxc6 7.d3: **7...e6?** Antwort: **8.e5** (+1,5 für dich, Häufigkeit etwa 12 %). Die dunklen Felder brechen auf. Mit 8.0-0 bleibt die Idee erhalten.
- Nach 1.e4 c5 2.Sc3 d6 3.f4 e5 4.Sf3: **4...exf4?** Antwort: **5.d4** (+1,8 für dich, Häufigkeit etwa 9 %). Dir gehört die Mitte, und f4 fällt.
- Nach 1.e4 c5 2.Sc3 Sf6 3.e5: **3...Sg4?** Antwort: **4.Dxg4** (+5,5 für dich, Häufigkeit etwa 9 %). Der Springer steht ungedeckt.
