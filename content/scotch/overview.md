> Du öffnest die Mitte sofort mit d4. Dein Springer auf d4 wird zum Ziel: Stütz ihn, zieh ihn weg oder tausch ihn mit Gewinn.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Bc5
pfeile: [%cal Rc5d4,Gc1e3,Gd4b3,Gd4c6]
text: Der Läufer greift deinen Springer an. Stütz ihn von e3, geh nach b3 oder tausch auf c6.
```

## 1. Die Mitte sofort öffnen
Du bekommst Raum, offene Linien und einen Springer in der Mitte.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4
pfeile: [%cal Gd4c6,Gd4f5]
text: Der Springer auf d4 greift c6 an und schaut nach f5. Zugleich ist er selbst das Ziel.
```

## 2. ...Lc5 und ...Df6: stützen
Schwarz greift d4 doppelt an. Du deckst mit dem Läufer auf e3 und dem Bauern auf c3.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Bc5 5.Be3 Qf6 6.c3
pfeile: [%cal Gc3d4,Ge3d4,Rf6d4]
text: Zwei Verteidiger halten den Springer.
```

## 3. Oder: wegziehen und tauschen
Von b3 aus greifst du den Läufer c5 an. Tauschst du auf c6, verschwindet das Ziel ganz.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Bc5 5.Nb3
pfeile: [%cal Gb3c5]
text: Der Springer weicht mit Gegenangriff aus.
```

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Bc5 5.Nxc6 Qf6 6.Qd2
pfeile: [%cal Gd2f2,Rf6f2]
text: Nach dem Tausch zuerst das Matt auf f2 verhindern.
```

## 4. ...Sf6: tauschen, dann e5
Der Springer c6 deckt e5. Ist er weg, vertreibt e5 den Springer f6 mit Tempo.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nxc6 bxc6 6.e5
pfeile: [%cal Ge5f6]
text: Mieses: Raum für dich, Doppelbauern für Schwarz.
```

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nc3 Bb4 6.Nxc6 bxc6 7.Bd3
pfeile: [%cal Gd3e4]
text: Die ruhige Version: Der Läufer deckt e4, danach rochierst du.
```

## 5. Was wäre, wenn du e5 zu früh spielst?
Solange der Springer c6 lebt, ist der Bauer e5 ungedeckt.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.e5 Nxe5
pfeile: [%csl Ye5]
text: Der Bauer auf e5 ist einfach weg.
```

## 6. Was wäre, wenn du d4 die Deckung verstellst?
Steht dein Springer auf c3, tausch erst auf c6 und zieh dann den Läufer nach d3.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nc3 Bb4 6.Bd3 Nxd4
pfeile: [%csl Rd4,Yd3]
text: Der Läufer d3 steht der Dame im Weg, der Springer ist verloren.
```

## 7. Gambits: Bauer gegen Tempo
Der Läufer auf c4 zielt auf f7. Der Zug c3 gibt einen Bauern für offene Linien.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4
pfeile: [%cal Gc4f7] [%csl Yd4]
text: Schottisches Gambit: zuerst f7, der Bauer d4 kann warten.
```

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.c3 dxc3 5.Nxc3 d6 6.Bc4 Bg4 7.Qb3
pfeile: [%cal Gb3b7,Gc4f7]
text: Göring-Gambit: Die Dame greift b7 an, der Läufer f7.
```

## 8. Welcher Plan wann?
Entscheidend ist, wie Schwarz deinen Springer auf d4 angreift.
### Er tauscht ihn
Dann steht deine Dame zentral, und du rochierst lang.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nxd4 5.Qxd4 d6 6.Nc3 Nf6 7.Bg5 Be7 8.O-O-O
pfeile: [%cal Ge4e5] [%csl Yf6]
text: Als Nächstes kommt e5 gegen den Springer f6.
```

### Er greift stattdessen e4 an
Dann tauschst du auf c6 und nimmst dir Raum.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nxc6 bxc6 6.e5 Qe7 7.Qe2 Nd5 8.c4 Ba6 9.b3 g6 10.f4
pfeile: [%cal Gf4e5]
text: f4 stützt den Bauern e5. Schwarz findet kaum gute Felder.
```

### Er stellt den Läufer nach c5
Dann weichst du aus und fesselst in Ruhe.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Bc5 5.Nb3 Bb6 6.Nc3 Nf6 7.Qe2 O-O 8.Bg5 h6 9.Bh4
pfeile: [%cal Gh4f6]
text: Der Läufer fesselt den Springer f6 an die Dame.
```

## 9. Struktur und Hebel
Nach dem Tausch auf c6 hat Schwarz Doppelbauern, dafür aber eine offene b-Linie.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nc3 Bb4 6.Nxc6 bxc6
pfeile: [%cal Rd7d5] [%csl Yc6,Yc7]
text: c6 und c7 stehen hintereinander. Schwarz befreit sich mit d5.
```

## 10. Was Schwarz will
Er greift deinen Sd4 oder deinen Bauern e4 an und spielt ...d5.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Bc5 5.Be3 Qf6
pfeile: [%cal Rc5d4,Rf6d4,Gc2c3]
text: Zwei Angreifer auf d4. Jetzt brauchst du c3.
```

## Stärken
Deine Figuren finden schnell gute Plätze.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nc3 Bb4 6.Nxc6 bxc6 7.Bd3 d5 8.exd5 cxd5 9.O-O O-O 10.Bg5 c6 11.Qf3 Bd6 12.Rae1
pfeile: [%cal Gf3f6,Gg5f6]
text: Dame und Läufer drücken gemeinsam auf f6.
```

## Schwächen
Dein Zentrum besteht nur noch aus dem Bauern e4.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Bc5 5.Be3 Qf6 6.c3 Nge7 7.Bc4 Ne5 8.Be2 Qg6 9.O-O d6 10.f3 O-O 11.Nd2 d5
pfeile: [%cal Rd5e4]
text: Bekommt Schwarz d5 durch, greift er e4 an und steht frei.
```

## Langfristige Chancen
Schlägt Schwarz mit dem d-Bauern zurück, arbeitet das Endspiel für dich.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Bc5 5.Nxc6 Qf6 6.Qd2 dxc6
pfeile: [%csl Ye4,Yf2,Yg2,Yh2]
text: Rechts hast du vier Bauern (e4, f2, g2, h2) gegen drei.
```

## Risiken
Vergiss e4 nicht, wenn dein Springer gefesselt wird.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nc3 Bb4
pfeile: [%cal Rb4c3,Rf6e4]
text: Der Läufer fesselt den Springer c3. Damit ist e4 nicht mehr gedeckt.
```

## Praxis statt Engine
Die Engine sieht fast Gleichstand. Praktisch bekommst du offene Linien, und Schwarz muss früh genaue Züge finden.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nxc6 bxc6 6.e5
pfeile: [%cal Ge5f6,Rd8e7]
text: e5 greift den Springer an. Am besten ist jetzt die Dame nach e7, und das sieht nicht jeder.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Sxd4 Lc5 5.Le3: **5...Sf6?** Antwort: **6.Sxc6 dxc6 7.Dxd8+ Kxd8 8.Lxc5** (+6,8 für dich, Häufigkeit etwa 16 %). Dein Springer macht dem Läufer e3 den Weg nach c5 frei.
- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.c3 dxc3 5.Sxc3 d6 6.Lc4 Lg4 7.Db3: **7...Lxf3?** Antwort: **8.Lxf7+ Ke7 9.De6#** (Matt, Häufigkeit etwa 17 %). Der Läufer hat die Deckung von e6 aufgegeben.
- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Sf6 5.e5: **5...De7?** Antwort: **6.0-0 Sxe5 7.Sxe5 Dxe5 8.Te1** (+2,3 für dich, Häufigkeit etwa 19 %). Nimmt Schwarz den Bauern, fesselt dein Turm die Dame an den König.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.d4 exd4 5.Sxd4 Lb4 6.Sxc6 bxc6 7.Ld3 d5 8.exd5 cxd5 9.0-0 0-0 10.Lg5 c6 11.Df3: **11...Lg4?** Antwort: **12.Lxf6 Lxf3 13.Lxd8** (+5,8 für dich, Häufigkeit etwa 16 %). Beide Damen fallen, dir bleibt eine Figur mehr.
