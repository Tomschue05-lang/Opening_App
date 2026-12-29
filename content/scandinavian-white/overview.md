> Schwarz löst e4 auf, aber seine Figur landet früh auf d5. Dort greifst du sie an: die Dame mit dem Springer c3, den Springer mit c4. Mit der gewonnenen Zeit nimmst du die Mitte.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3
pfeile: [%cal Gc3d5]
text: Dein Springer entwickelt sich und greift die Dame an. Sie muss ziehen, und du bist wieder am Zug.
```

## 1. Schlagen und auf d5 warten
Nimm auf d5. Schwarz muss zurückschlagen, mit der Dame sofort oder später mit dem Springer.

```brett
züge: 1.e4 d5 2.exd5
pfeile: [%cal Rd8d5,Rg8f6]
text: Entweder nimmt die Dame auf d5, oder der Springer kommt nach f6 und nimmt danach. Beide kannst du dort angreifen.
```

### Warum nicht e5?
Das ist spielbar, aber du schenkst Schwarz einen bequemen Aufbau.

```brett
züge: 1.e4 d5 2.e5 Bf5 3.d4 e6
pfeile: [%cal Rc7c5] [%csl Yf5]
text: Sein Läufer steht schon auf f5 vor den Bauern. Danach greift er mit c5 deine Mitte an.
```

## 2. Die Dame kostet Schwarz Zeit
Geht sie nach a5, spielst du d4 und entwickelst weiter. Dein Läufer auf d2 macht das Feld a5 unsicher.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.d4 Nf6 5.Nf3 c6 6.Bc4 Bf5 7.Bd2
pfeile: [%cal Gd2a5,Gc3d5]
text: Springt der Springer von c3 weg, etwa nach d5, greift der Läufer d2 die Dame a5 an.
```

### Was wäre, wenn du d4 vor dem Springerzug spielst?
Dann bleibt die Dame stehen und greift selbst an.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.d4 Nc6
pfeile: [%cal Rd5d4,Rc6d4]
text: Dame und Springer greifen d4 an. Spiel zuerst Springer c3, dann muss sie weichen.
```

### Was wäre, wenn sie nach c6 geht?
Dann gewinnst du sie sofort.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qc6 4.Bb5
pfeile: [%cal Gb5c6]
text: Der Läufer fesselt die Dame c6 an den König. Sie kann nur noch den Läufer nehmen und geht verloren.
```

## 3. Dranbleiben, aber mit Entwicklung
Auf d6 steht die Dame noch einmal im Weg. Greif sie nur mit Zügen an, die deine Figuren verbessern.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qd6 4.d4 Nf6 5.Nf3 c6 6.Ne5 Nbd7 7.Nc4
pfeile: [%cal Gc4d6,Gc1f4]
text: Der Springer kam über e5 nach c4 und greift die Dame d6 an. Danach nimmt der Läufer von f4 aus dieselbe Diagonale.
```

## 4. Den Springer vertreibt der Bauer
Nimmt Schwarz mit dem Springer auf d5, brauchst du keine Figur gegen ihn. Spiel erst d4, dann c4.

```brett
züge: 1.e4 d5 2.exd5 Nf6 3.d4 Nxd5 4.Nf3 g6 5.c4
pfeile: [%cal Gc4d5] [%csl Yd4]
text: c4 greift den Springer d5 an. Zusammen mit d4 hast du die ganze Mitte.
```

### Was wäre, wenn du den Bauern d5 mit c4 festhältst?
Dann opfert Schwarz ihn und entwickelt sich schneller als du.

```brett
züge: 1.e4 d5 2.exd5 Nf6 3.c4 c6 4.dxc6 Nxc6
pfeile: [%cal Rc6d4] [%csl Yd3]
text: Du hast einen Bauern mehr, aber auf d4 und d3 Löcher. Kein c-Bauer kann d4 noch decken.
```

## Welcher Plan wann?
Schau, wo die schwarze Figur nach dem Angriff landet und wohin sein Läufer c8 geht.
### Der Läufer kommt nach g4
Steht die Dame auf a5, jagst du ihn mit h3 und g4. Dann folgt dein Springer.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.d4 Nf6 5.Nf3 Bg4 6.h3 Bh5 7.g4 Bg6 8.Ne5
pfeile: [%cal Ge5g6] [%csl Yg4]
text: Der Bauer g4 hat den Läufer nach g6 gedrängt. Dein Springer e5 greift ihn an, bald folgt h4.
```

### Die Dame geht zurück nach d8
Dann hat Schwarz zwei Züge verloren. Fesselt er dich trotzdem, frag den Läufer mit h3.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qd8 4.d4 Nf6 5.Nf3 Bg4 6.h3 Bxf3 7.Qxf3
pfeile: [%cal Gf3b7] [%csl Yf6]
text: Nach dem Tausch steht deine Dame stark auf f3. Sie greift b7 an und schaut auf f6.
```

### Er stellt den Läufer nach g7
Dann drückt er auf d4. Greift er mit ...e5 an, rückst du vor.

```brett
züge: 1.e4 d5 2.exd5 Nf6 3.d4 Nxd5 4.Nf3 g6 5.c4 Nb6 6.Nc3 Bg7 7.h3 O-O 8.Be3 Nc6 9.Qd2 e5 10.d5
pfeile: [%cal Gd5c6,Rg7e5]
text: d5 vertreibt den Springer c6. Der Läufer g7 schaut jetzt auf seinen eigenen Bauern e5.
```

### Er nimmt nicht zurück und spielt ...Lg4
Das ist das Portugiesische Gambit. Vertreib den Läufer mit f3 und decke d5 bald mit c4.

```brett
züge: 1.e4 d5 2.exd5 Nf6 3.d4 Bg4 4.f3
pfeile: [%cal Gf3g4,Rf6d5]
text: f3 greift den Läufer g4 an. Nimmt der Springer d5, verliert Schwarz den Läufer.
```

## Bauernstruktur und Hebel
Vertreibt c4 den Springer, stehen deine Bauern nebeneinander. Der Hebel ist dann d5.

```brett
züge: 1.e4 d5 2.exd5 Nf6 3.d4 Nxd5 4.Nf3 Bg4 5.Be2 e6 6.O-O Be7 7.c4 Nb6 8.Nc3 O-O 9.Be3 Nc6 10.b3
pfeile: [%cal Gd4d5] [%csl Yc4]
text: d5 greift später den Springer c6 an, c4 stützt den Vorstoß. Bereite ihn in Ruhe vor.
```

## Was Schwarz will
Er will den Springer c3 fesseln und abtauschen, damit seine Dame Ruhe hat.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.d4 Nf6 5.Nf3 c6 6.Bc4 Bf5 7.Bd2 e6 8.Qe2 Bb4
pfeile: [%cal Rb4c3,Ge1c1]
text: Der Läufer b4 drückt auf c3. Dein Läufer d2 deckt dort, also rochierst du lang nach c1.
```

## Stärken
Du hast schnell fast alle Figuren im Spiel, und sie zielen auf die Mitte.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.d4 Nf6 5.Nf3 c6 6.Bc4 Bf5 7.Bd2 e6 8.Qe2 Bb4 9.O-O-O
pfeile: [%cal Gc4e6,Ge2e6] [%csl Yd1]
text: Läufer und Dame zielen auf e6, der Turm steht schon auf d1 hinter dem Bauern d4.
```

## Schwächen
Schwarz hat keine schwachen Bauern. Greifst du nicht an, steht er einfach fest.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qd8 4.d4 Nf6 5.Nf3 Bg4 6.h3 Bxf3 7.Qxf3 c6 8.Be3 e6 9.Bd3 Nbd7
pfeile: [%csl Yc6,Ye6]
text: Die Bauern c6 und e6 halten d5 fest unter Kontrolle. Dein Bauer d4 kommt dort nicht leicht durch.
```

## Langfristige Chancen
Schwarz gibt oft seinen Läufer für deinen Springer f3. Dann hast du beide Läufer.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qd8 4.d4 Nf6 5.Nf3 Bg4 6.h3 Bxf3 7.Qxf3 c6 8.Be3 e6 9.Bd3 Nbd7 10.O-O Bd6 11.Rad1
pfeile: [%csl Yd3,Ye3]
text: Deine Läufer auf d3 und e3 wirken zusammen auf beide Flügel. Öffne die Stellung später, dann werden sie stärker.
```

## Risiken
Dein Bauer d4 hängt am Springer f3. Unterschätze die Fesselung nicht.

```brett
züge: 1.e4 d5 2.exd5 Nf6 3.d4 Nxd5 4.Nf3 Bg4
pfeile: [%cal Rg4f3,Gf1e2]
text: Der Läufer fesselt den Springer f3 an die Dame. Löse das mit dem Läufer auf e2.
```

## Praxis statt Engine
Stockfish gibt dir etwa +0,6. Der Vorteil ist Zeit, nicht Material: Er zählt nur, wenn du sie nutzt.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.d4 Nf6 5.Nf3 Bg4 6.h3 Bh5 7.g4 Bg6 8.Ne5 e6 9.Bg2 c6 10.h4 Nbd7 11.Nxd7 Nxd7 12.h5
pfeile: [%cal Gh5g6] [%csl Yf5,Ye4]
text: h5 greift den Läufer g6 an. Auch auf f5 und e4 wird er geschlagen, also geht er verloren.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 d5 2.exd5 Dxd5 3.Sc3 Dd6 4.d4 Sf6 5.Sf3 c6 6.Se5 Sbd7 7.Sc4: **7...Db4?** Antwort: **8.a3** (+6,3 für dich, Häufigkeit etwa 19 %). Die Dame hat kein sicheres Feld.
- Nach 1.e4 d5 2.exd5 Dxd5 3.Sc3 Dd6 4.d4 Sf6 5.Sf3 c6 6.Se5 Sbd7 7.Sc4 Dc7 8.Df3: **8...e5?** Antwort: **9.dxe5** (+3,6 für dich, Häufigkeit etwa 36 %). Der Bauer greift den Sf6 an und ist vom Sc4 gedeckt.
- Nach 1.e4 d5 2.exd5 Dxd5 3.Sc3 Dd8 4.d4 Sf6 5.Sf3 Lg4 6.h3 Lxf3 7.Dxf3: **7...Dxd4?** Antwort: **8.Dxb7 Dd8 9.Dxa8** (+6,6 für dich, Häufigkeit etwa 18 %). b7 hängt mit Angriff auf den Turm.
- Nach 1.e4 d5 2.exd5 Dxd5 3.Sc3 Da5 4.d4 Sf6 5.Sf3 Lg4 6.h3 Lh5 7.g4 Lg6 8.Se5 e6 9.Lg2 c6 10.h4: **10...h6?** Antwort: **11.Sxg6 fxg6** (+4,0 für dich, Häufigkeit etwa 41 %). Danach sind e6 und g6 schwach.
