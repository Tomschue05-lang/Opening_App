> Löse e4 sofort auf, bring den Lc8 vor deine Bauern und drücke dann auf d4.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.d4 Nf6 5.Nf3 c6
pfeile: [%cal Gc8f5] [%csl Yd4]
text: Der Läufer geht nach f5, bevor e6 ihn einsperrt. Danach ist d4 dein Ziel.
```

## 1. e4 sofort auflösen
Nach 1...d5 bekommt Weiß nie in Ruhe e4 und d4. Der Preis: Der Springer auf c3 jagt deine Dame.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3
pfeile: [%cal Rc3d5]
text: Ein Tempo für Weiß, dafür ist dein Spiel frei.
seite: schwarz
```

## 2. Wohin mit der Dame?
Auf a5 bleibt sie aktiv. Auf d6 schaut sie auf d4, kann aber wieder gejagt werden. Auf d8 ist sie sicher, wirkt aber kaum.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.d4
pfeile: [%cal Ga5c3]
text: Rückt der d-Bauer vor, fesselt deine Dame den Springer c3 an den König.
```

## 3. Erst der Läufer, dann ...e6
Der Lc8 geht nach f5 oder g4, bevor ...e6 die Tür schließt.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.d4 Nf6 5.Nf3 c6 6.Bc4 Bf5
pfeile: [%cal Ge7e6]
text: Der Läufer steht draußen, jetzt folgt e6.
```

## 4. Die feste Struktur
...c6 und ...e6 sichern d5 und geben der Dame c7. Dein Ziel ist der Bauer d4.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.d4 Nf6 5.Nf3 c6 6.Bc4 Bf5 7.Bd2 e6
pfeile: [%cal Ga5c7] [%csl Yd4]
text: Die Dame hat das Rückzugsfeld c7. Dein Ziel ist der Bauer d4.
```

## Was wäre, wenn du ...e6 zu früh spielst?
Dann bleibt der Lc8 hinter den eigenen Bauern stecken.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.d4 Nf6 5.Nf3 c6 6.Bc4 e6
pfeile: [%csl Yc8,Ye6]
text: Der Läufer c8 steckt hinter e6 fest.
```

## Was wäre, wenn die Dame nach c6 geht?
Dann fesselt Weiß sie an den König.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qc6 4.Bb5
pfeile: [%cal Rb5c6]
text: Die Dame ist verloren, du bekommst nur den Läufer.
seite: schwarz
```

## Die Dame zu Hause: 2...Sf6
Du holst d5 mit dem Springer, so findet der Springer auf c3 keine Dame. Der Läufer geht wieder früh raus.

```brett
züge: 1.e4 d5 2.exd5 Nf6 3.d4 Nxd5 4.Nf3 Bg4
pfeile: [%cal Gg4f3,Rc2c4] [%csl Yd4]
text: Der Läufer fesselt den Springer, der d4 deckt. Vertreibt c4 deinen Springer, wird d4 dein Ziel.
```

## Wenn Weiß nicht nimmt
Schiebt Weiß nach e5, bleibt die Idee: Läufer raus, dann ...e6 und ...c5. Zieht Weiß den Springer nach c3, nimmst du mit ...d4 Raum.

```brett
züge: 1.e4 d5 2.e5 Bf5 3.d4 e6
pfeile: [%cal Gc7c5] [%csl Yd4]
text: c5 greift d4 an, den Fuß der Kette.
```

## Welcher Plan wann?
Fast immer dreht sich alles um d4.
### Weiß stellt den Bauern nach d4
Dann richtest du jede Figur dagegen.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.d4 Nc6 4.Nf3 Bg4 5.Be2 O-O-O
pfeile: [%cal Gd5d4,Gc6d4,Gg4f3]
text: Dame und Springer greifen d4 an. Der Läufer greift den Verteidiger auf f3 an.
```

### Weiß fragt deinen Läufer mit h3
Dann tauschst du, wenn d4 dadurch einen Verteidiger verliert.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.d4 Nf6 5.Nf3 Bg4 6.h3 Bxf3
pfeile: [%csl Yd4]
text: Der Springer ist weg, d4 wird nur noch von der Dame gedeckt.
```

### Weiß spielt c4
Dann kann kein Bauer von c3 aus mehr d4 stützen.

```brett
züge: 1.e4 d5 2.exd5 Nf6 3.d4 Nxd5 4.c4 Nf6 5.Nc3 e5
pfeile: [%cal Ge5d4]
text: e5 trifft d4 sofort.
```

### Weiß hält den Bauern auf d5 fest
Dann opferst du ihn und entwickelst schneller.

```brett
züge: 1.e4 d5 2.exd5 Nf6 3.c4 c6
pfeile: [%cal Gc6d5]
text: c6 greift d5 an. Nimmt Weiß auf c6, steht dein Springer dort sehr gut.
```

## Was der Gegner will
Raum mit d4, Tempo gegen deine Dame und Druck auf f7. Sein Vorstoß d5 oder ein Abzug mit dem Springer nach e4 sind die typischen Drohungen.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.d4 Nf6 5.Bd2
pfeile: [%cal Rc3e4] [%csl Yd2,Ya5]
text: Geht der Springer nach e4, greift der Läufer von d2 aus deine Dame auf a5 an.
```

## Stärken
Du bekommst schon nach zwei Zügen deine eigene Struktur.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qd8 4.d4 Nf6 5.Nf3 Bg4 6.h3 Bxf3 7.Qxf3 c6 8.Be3 e6 9.Bd3 Nbd7 10.O-O Bd6 11.Rad1 O-O
pfeile: [%csl Yc6,Ye6]
text: Die Bauern c6 und e6 stehen fest, der König ist sicher, der Damenläufer nie eingesperrt.
```

## Schwächen
Deine Dame zieht früh und wird gejagt.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qd6 4.d4 Nf6 5.Nf3 c6 6.Ne5 Nbd7 7.Nc4
pfeile: [%cal Rc4d6]
text: Auf d6 trifft es sie noch einmal: Der Springer greift sie an.
```

## Langfristige Chancen
Spielt Weiß c4, bleibt ein Loch in seiner Mitte.

```brett
züge: 1.e4 d5 2.exd5 Nf6 3.Bb5+ Bd7 4.Bxd7+ Qxd7 5.c4 e6 6.dxe6 Qxe6+ 7.Qe2 Qxe2+ 8.Nxe2 Nc6 9.O-O O-O-O 10.Nbc3 Ne5 11.b3 Nd3
pfeile: [%csl Yd3]
text: Der Springer sitzt auf d3 fest, denn kein weißer Bauer kann ihn vertreiben.
```

## Risiken
Steht dein Läufer auf g4, achte auf das Opfer auf f7. e6 nimmt dem Läufer c4 die Sicht.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.d4 Nf6 5.Nf3 Bg4 6.Bc4 c6 7.Bxf7+ Kxf7 8.Ne5+
pfeile: [%cal Re5f7,Re5g4]
text: Der Springer gibt Schach gegen f7 und greift den Läufer g4 an.
```

## Praxis statt Engine
Weiß steht etwas besser, darum spielen es Meister selten. Unter 1800 Elo ist es praktisch: Du bestimmst die Struktur und musst wenig lernen.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.d4 Nf6 5.Nf3 c6 6.Bc4 Bf5 7.Bd2 e6
pfeile: [%csl Yc6,Ye6,Yf5]
text: Dieses Bild bekommst du oft: Bauern auf c6 und e6, der Läufer davor auf f5.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 d5 2.exd5 Sf6 3.d4 Sxd5 4.Sf3 g6 5.c4 Sb6 6.Sc3 Lg7 7.h3 0-0 8.Le3 Sc6 9.Dd2 e5: **10.Lh6?** Antwort: **10...exd4** (+5,1 für dich, Häufigkeit etwa 16 %). Der Springer c3 ist angegriffen, und c4 wird schwach.
- Nach 1.e4 d5 2.exd5 Dxd5 3.Sc3 Da5 4.d4 Sf6 5.Sf3 Lg4 6.h3 Lxf3 7.Dxf3 c6 8.Ld2 e6 9.0-0-0 Sbd7 10.Kb1 Le7: **11.Sd5?** Antwort: **11...Dxd5** (+6,5 für dich, Häufigkeit etwa 17 %). Der Abzug auf a5 scheitert, weil die Dame selbst auf d5 schlägt.
- Nach 1.e4 d5 2.exd5 Sf6 3.c4 c6 4.dxc6 Sxc6 5.Sf3 e5: **6.Sc3?** Antwort: **6...e4** (+2,0 für dich, Häufigkeit etwa 28 %). Der Springer muss zurück.
- Nach 1.e4 d5 2.exd5 Sf6 3.c4 c6 4.dxc6 Sxc6 5.Sf3 e5 6.d3 e4 7.dxe4 Dxd1+ 8.Kxd1 Sxe4: **9.Ld3?** Antwort: **9...Sxf2+ 10.Ke2 Sxh1** (+5,2 für dich, Häufigkeit etwa 13 %). Der Springer gabelt König und Turm.
