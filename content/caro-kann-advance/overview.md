> Schieb e5, halte d4 und jage oder tausche den Lf5.

## Der Preis für den Raum
3.e5 nimmt Platz und dem Sg8 das Feld f6. Dafür wird d4 zur Basis, die Schwarz mit ...c5 angreift.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5
pfeile: [%cal Rc6c5] [%csl Gf6,Yd4]
text: Die Kette d4 und e5 zeigt zum Königsflügel.
```

## Erst der Läufer, dann ...e6
Schwarz bringt den Lc8 nach f5, bevor ...e6 ihn einsperrt. Mit 4.Sf3 und 5.Le2 wartest du ruhig.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2
pfeile: [%cal Ge1g1,Gf3d4]
text: Rochiere, bevor die Mitte aufgeht.
```

## d4 halten, dann zuschlagen
Kommt ...c5, stützt Le3 die Basis. Greift Schwarz mit ...Sc6 nur d4 an, nimmst du auf c5.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2 c5 6.Be3 Nc6 7.dxc5 Nge7 8.Nc3
pfeile: [%cal Gc3b5] [%csl Yd6]
text: Der Springer will über b5 ins Loch d6.
```

## Gegenschlag mit c4
Spielt Schwarz ...c5, bevor er entwickelt ist, greifst du d5 an.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2 Nd7 6.O-O c5 7.c4
pfeile: [%cal Gc4d5]
text: Offene Linien treffen den König, der noch in der Mitte steht.
```

## Was wäre, wenn die Dame b2 angreift?
Du schlägst auf d5 zurück, statt b2 zu decken. Nach ...Dxb2 schützt 8.Sbd2 den Turm a1.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2 c5 6.Be3 Qb6 7.c4 Qxb2 8.Nbd2
pfeile: [%cal Gd1a1,Gd2b3]
text: Die Dame b2 kostet Schwarz Zeit.
```

## Die Jagd mit h4 und g4
Schärfer ist 4.h4. Spielt Schwarz jetzt ...e6, ist sein Läufer nach g4, f3 und h5 gefangen.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.h4 e6 5.g4 Be4 6.f3 Bg6 7.h5
pfeile: [%cal Gh5g6] [%csl Rg6]
text: Der Läufer hat kein Feld mehr.
```

## Was wäre, wenn Schwarz ...h5 spielt?
Dann ist g4 verboten. Greif stattdessen mit 5.c4 die Basis d5 an, g5 gehört später deinen Figuren.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.h4 h5 5.c4 e6 6.Nc3 Be7 7.Nf3
pfeile: [%cal Gc1g5,Gf3g5]
text: Läufer oder Springer nutzen das Feld g5.
```

## Was wäre, wenn 3...c5 kommt?
Du nimmst auf c5 und hältst den Bauern mit Le3. Schlägt ein Springer zu früh auf e5, verliert Schwarz eine Figur.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 Nc6 5.Nf3 Bg4 6.c3 e6 7.Be3 Nxe5 8.Qa4+
pfeile: [%cal Ga4e8,Ga4g4]
text: Schach und Angriff auf den Läufer zugleich.
```

## Welcher Plan wann?
Lf5 draußen: ruhig mit Sf3 und Le2 oder scharf mit h4. ...e6 ohne ...Lf5: d4 mit c3 halten, Ld3 zielt auf h7.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 e6 4.Nf3 c5 5.c3 Nc6 6.Bd3
pfeile: [%cal Gd3h7,Gc3d4]
text: c3 hält die Basis, der Läufer schaut zum König.
```

## Was der Gegner will
Schwarz will d4 mit ...c5, ...Sc6 und ...Db6 oder ...Sf5 aushöhlen. Sein Lf5 und c5 sind sein Gegenspiel.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 e6 4.Nf3 c5 5.c3 Nc6 6.Bd3 Nge7 7.O-O
pfeile: [%cal Re7f5,Rc6d4,Rc5d4]
text: Drei Angreifer zielen auf d4.
```

## Stärken
- Mehr Raum und einfaches Entwickeln.
- Mehrere Fallen, wenn Schwarz gierig auf e5 schlägt.

## Schwächen
- Der schwarze Läufer kommt vor die Bauernkette und steht aktiv.
- In den ruhigen Linien ist dein Vorteil klein.

## Risiken
- Nach 4.h4 und g4 wird dein eigener König luftig.
- Nimmt die Dame b2, brauchst du schnelle Entwicklung für den Bauern.

## Praxis statt Engine
Stockfish gibt dir rund +0,3, ein kleiner Raumvorteil. Praktisch ist er mehr wert, denn Schwarz steht eng und muss c5 rechtzeitig finden.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 e6 5.Le3 Sd7 6.Lb5: **6...Lxc5?** Antwort: **7.Lxc5** (+7,3 für dich, Häufigkeit etwa 22 %). Der Sd7 ist gefesselt und kann nicht zurückschlagen.
- Nach 1.e4 c6 2.d4 d5 3.e5 Lf5 4.Sf3 e6 5.Le2 Sd7 6.0-0 c5 7.c4: **7...cxd4?** Antwort: **8.Sxd4** (+3,1 für dich, Häufigkeit etwa 43 %). Der Springer greift den Lf5 an, Schwarz hinkt in der Entwicklung nach.
- Nach 1.e4 c6 2.d4 d5 3.e5 Lf5 4.Sf3 e6 5.Le2 c5 6.Le3 Sc6 7.dxc5: **7...Da5+?** Antwort: **8.c3** (+2,5 für dich, Häufigkeit etwa 28 %). Auf 8...Lxc5 gabelt 9.b4 Dame und Läufer.
