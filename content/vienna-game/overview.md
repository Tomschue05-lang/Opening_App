> Sc3 deckt e4, Lc4 zielt auf f7, und dein f-Bauer bleibt frei. Greift Schwarz ungeschützt zu, kommt die Dame.

## 1. Sc3 hält den f-Bauern frei
Anders als 2.Sf3 lässt 2.Sc3 den Weg für f4 offen. Dieser Stoß greift e5 an und öffnet die f-Linie gegen f7.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.Bc4
pfeile: [%cal Gc4f7,Gf2f4] [%csl Ye4]
text: Der Läufer zielt auf f7. f4 kommt, sobald e4 sicher ist.
```

## 2. Erst e4 sichern, dann f4
Sofort 4.f4 gegen ...Sc6 verliert den e-Bauern. Mit 4.d3 ist er gedeckt, und der Hebel kommt danach.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.Bc4 Nc6 4.d3 Bc5 5.f4
pfeile: [%cal Gf4e5,Rc5f2]
text: Jetzt greift f4 den Bauern e5 an. Der Lc5 zielt auf f2 und stört die Rochade.
```

## 3. Den Lc5 ausschalten
Der Läufer auf c5 verhindert nach f4 die kurze Rochade. Sa4 tauscht ihn, dann gehört die f-Linie deinem Turm.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.Bc4 Nc6 4.d3 Bc5 5.f4 d6 6.Nf3 Bg4 7.Na4
pfeile: [%cal Ga4c5,Ge1g1] [%csl Yb6]
text: Erst tauschst du den Läufer auf c5 oder b6, dann darf dein König nach g1.
```

## Was wäre, wenn Schwarz auf e4 nimmt?
3...Sxe4 sieht stark aus, weil nach 4.Sxe4 der Zug ...d5 alles zurückholt. Du nimmst deshalb nicht zurück, sondern drohst Matt mit 4.Dh5.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.Bc4 Nxe4 4.Qh5
pfeile: [%cal Gh5f7,Gc4f7,Gh5e5]
text: Matt auf f7 und Angriff auf e5 zugleich. Nur 4...Sd6 hält das Gleichgewicht.
```

## Was wäre, wenn die Dame nach f6 geht?
Nach 4...Sd6 5.Lb3 Df6 springt 6.Sd5. Der Springer greift die Dame an und droht auf c7.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.Bc4 Nxe4 4.Qh5 Nd6 5.Bb3 Qf6 6.Nd5
pfeile: [%cal Gd5f6,Gd5c7]
text: Die Gabel auf c7 gewinnt den Turm.
```

## Was wäre, wenn Schwarz 2...Sc6 und 3...Lc5 spielt?
Der Läufer verlässt f8, also deckt niemand g7. 4.Dg4 greift sofort an.

```brett
züge: 1.e4 e5 2.Nc3 Nc6 3.Bc4 Bc5 4.Qg4
pfeile: [%cal Gg4g7,Gg4f3] [%csl Yf7]
text: g7 ist ungedeckt. Schließt Schwarz mit dem g-Bauern, geht die Dame nach f3 und droht auf f7.
```

## Welcher Plan wann?
Der f-Bauer ist dein wichtigster Zug. Wann er kommt, sagt dir der schwarze Läufer.
### Er tauscht den Läufer auf c3
Dann hast du das Läuferpaar und öffnest die Mitte.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.Bc4 Bb4 4.Nf3 O-O 5.O-O Nc6 6.d3 Bxc3 7.bxc3 d5 8.exd5 Nxd5 9.Bd2
pfeile: [%csl Yc4,Yd2]
text: Deine Läufer auf c4 und d2 werden stärker, je offener die Stellung ist.
```

### Er bleibt mit d6 hinten
Dann baust du den Angriff auf der f-Linie auf.

```brett
züge: 1.e4 e5 2.Nc3 d6 3.Bc4 Nf6 4.d3 Be7 5.f4 O-O 6.Nf3 Nc6 7.O-O Bg4 8.h3 Bxf3 9.Qxf3
pfeile: [%cal Gf4f5,Gf4e5]
text: Dame und Turm stehen hinter dem f-Bauern. Er geht nach f5 oder schlägt auf e5.
```

## Bauernstruktur und Hebel
f4 greift e5 an und öffnet deinem Turm die Linie gegen f7.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.Bc4 Nc6 4.d3 Bb4 5.Ne2 d5 6.exd5 Nxd5 7.O-O Be6 8.Bxd5 Bxd5 9.f4
pfeile: [%cal Gf4e5] [%csl Yf1]
text: Der Turm steht schon auf f1. Schlägt Schwarz auf f4, wirkt er sofort.
```

## Was der Gegner will
Schwarz will ...d5 durchsetzen, deinen Lc4 mit ...Sa5 tauschen oder mit ...Lc5 deine Rochade stören.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.Bc4 c6 4.Nf3 d5
pfeile: [%cal Rd5c4,Rd5e4]
text: Der Bauer d5 greift den Läufer c4 und den Bauern e4 an.
```

## Stärken
Viele Fallen enden mit derselben Gabel.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.Bc4 Nxe4 4.Qh5 Nd6 5.Bb3 Qf6 6.Nd5 Qg6 7.Qxg6 hxg6 8.Nxc7+
pfeile: [%cal Gc7e8,Gc7a8]
text: Der Springer auf c7 greift den König und den Turm a8 zugleich an.
```

## Schwächen
Schlägt Schwarz auf e4, darfst du nicht einfach zurückschlagen.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.Bc4 Nxe4 4.Nxe4 d5
pfeile: [%cal Rd5c4,Rd5e4]
text: Der Bauer d5 greift den Läufer c4 und den Springer e4 an. Dein Vorteil ist weg.
```

## Langfristige Chancen
Hast du den Läufer von c5 getauscht, bleibt Schwarz etwas zurück.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.Bc4 Bc5 4.d3 O-O 5.f4 d6 6.Nf3 Nc6 7.Na4 Bb6 8.Nxb6 axb6 9.O-O
pfeile: [%csl Yb6,Yb7]
text: Er hat Doppelbauern auf b6 und b7, und niemand stört mehr deinen König.
```

## Risiken
Steht der Läufer noch auf c5, ist f2 dein wunder Punkt.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.Bc4 Bc5 4.d3 d6 5.f4 Ng4
pfeile: [%cal Rg4f2,Rc5f2]
text: Springer und Läufer zielen beide auf f2.
```

## Praxis statt Engine
Die Engine sieht Gleichstand. Bis 1800 Elo findet Schwarz nach der Dame auf h5 den einzigen guten Zug aber selten.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sc3 Sf6 3.Lc4 Sxe4 4.Dh5: **4...Df6?** Antwort: **5.Sxe4** (+4,3 für dich, Häufigkeit etwa 31 %). Du hast eine Figur mehr und greifst die Dame an.
- Nach 1.e4 e5 2.Sc3 Sf6 3.Lc4 Sxe4 4.Dh5: **4...g6?** Antwort: **5.Dxe5+** (+6,0 für dich, Häufigkeit etwa 18 %). Das Schach trifft auch den Springer auf e4 und den Turm auf h8.
- Nach 1.e4 e5 2.Sc3 Sf6 3.Lc4 Sxe4 4.Dh5 Sd6 5.Lb3: **5...Df6?** Antwort: **6.Sd5** (+3,8 für dich, Häufigkeit etwa 37 %). Der Springer greift die Dame und c7 an.
- Nach 1.e4 e5 2.Sc3 Sf6 3.Lc4 Sxe4 4.Dh5 Sg5 5.d4: **5...g6?** Antwort: **6.Dxg5** (+6,0 für dich, Häufigkeit etwa 40 %). Der Läufer c1 deckt die Dame, du hast eine Figur mehr.
- Nach 1.e4 e5 2.Sc3 Sc6 3.Lc4 Lc5 4.Dg4: **4...Df6?** Antwort: **5.Sd5** (+0,7 für dich, Häufigkeit etwa 48 %). Du lässt f2 fallen und jagst danach die schwarze Dame.
- Nach 1.e4 e5 2.Sc3 Sc6 3.Lc4 Lc5 4.Dg4 g6 5.Df3 Sf6 6.Sge2 0-0 7.d3: **7...d6?** Antwort: **8.Lg5** (+5,3 für dich, Häufigkeit etwa 58 %). Dame und Läufer greifen den Sf6 an, nur die schwarze Dame deckt ihn.
- Nach 1.e4 e5 2.Sc3 Sf6 3.Lc4 Lc5 4.d3 d6 5.f4 exf4 6.Lxf4: **6...Sg4?** Antwort: **7.d4** (+1,6 für dich, Häufigkeit etwa 43 %). Du greifst den Lc5 an und nimmst die ganze Mitte.
- Nach 1.e4 e5 2.Sc3 Lb4 3.Lc4 Lxc3 4.bxc3 Sf6 5.d3 d5 6.exd5 Sxd5 7.Sf3 Sc6 8.0-0: **8...Sxc3?** Antwort: **9.De1** (+1,7 für dich, Häufigkeit etwa 59 %). Die Dame greift den Springer an, danach fällt e5.
