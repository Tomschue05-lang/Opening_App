> Alles dreht sich um e4: Du fesselst den Sc3, gibst notfalls den Läufer für Doppelbauern und greifst dann c4 an.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4
pfeile: [%cal Gb4c3,Gf6e4]
text: Der Springer c3 ist gefesselt und deckt e4 nicht mehr. Dein Springer greift dorthin.
```

## 1. Die Fesselung
Der Läufer auf b4 legt den Springer c3 lahm. Er kann e4 nicht mehr verteidigen.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4
pfeile: [%cal Gb4c3,Gf6e4] [%csl Ye4]
seite: schwarz
text: Springer f6 und Läufer b4 halten zusammen e4.
```

### Was wäre, wenn Weiß trotzdem 4.e4 zieht?
Dann schlägst du zu, denn der Sc3 darf nicht zurückschlagen.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.e4 Nxe4
pfeile: [%cal Gb4c3] [%csl Ye4]
text: Der Springer c3 ist gefesselt, der Bauer auf e4 ist weg.
```

## 2. Läufer gegen Doppelbauern
Du gibst das Läuferpaar. Dafür bekommt Weiß zwei c-Bauern, die sich nicht decken können.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.a3 Bxc3+ 5.bxc3 c5
pfeile: [%cal Gc5d4] [%csl Yc3,Yc4]
text: c5 hält c4 fest. Die Bauern c3 und c4 können sich nicht decken. Nebenbei greifst du d4 an.
```

## 3. Die Mitte schließen
Mit ...d6 und ...e5 hat sein Läuferpaar wenig Platz.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.Bg5 h6 5.Bh4 c5 6.d5 d6 7.e3 Bxc3+ 8.bxc3 e5
pfeile: [%csl Yc3,Yc4]
text: Die Stellung ist zu. Seine Läufer haben kein Ziel, und c3 und c4 bleiben schwach.
```

## 4. Den Bauern c4 belagern
Der Läufer geht nach a6, der Springer nach a5. Beide zielen auf c4.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.a3 Bxc3+ 5.bxc3 c5 6.e3 Nc6 7.Bd3 O-O 8.Ne2 b6 9.e4 Ne8 10.O-O Ba6
pfeile: [%cal Ga6c4,Gc6a5]
seite: schwarz
text: Als Nächstes kommt der Springer nach a5 und greift c4 an.
```

## Welcher Plan wann?
Vermeidet Weiß Doppelbauern, kostet ihn das Zeit oder Platz. Dann schlägst du schnell mit ...d5 oder ...c5 zu.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.Qc2 d5
pfeile: [%cal Gd5e4,Gc7c5]
text: d5 bewacht e4. Danach folgt c5 gegen die Mitte.
```

### Was wäre, wenn du in der Klassischen nicht auf c3 tauschst, sondern zurückgehst?
Dann sperren die Bauern deinen Läufer ein.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.Qc2 O-O 5.a3 Ba5 6.b4 Bb6 7.c5
pfeile: [%cal Rc5b6]
seite: schwarz
text: Der Läufer ist gefangen.
```

## Der Zwischenzug
Schlägt Weiß deine Dame, nimmst du zuerst seine. Erst danach geht es weiter.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.Qc2 O-O 5.a3 Bxc3+ 6.Qxc3 b6 7.Bg5 Bb7 8.f3 h6 9.Bh4 d5 10.e3 Nbd7 11.cxd5 Nxd5 12.Bxd8 Nxc3
pfeile: [%cal Gf8d8] [%csl Yc3]
text: Du nimmst zuerst seine Dame auf c3. Danach holst du dir mit dem Turm d8 zurück.
```

## Struktur und Hebel
Die Hebel sind ...c5, ...d5 und ...e5. Du wählst sie nach dem weißen Aufbau.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.e3 O-O 5.Bd3 d5 6.Nf3 c5
pfeile: [%cal Gc5d4,Gd5c4]
seite: schwarz
text: Rubinstein: zwei Bauern gegen das Zentrum.
```

## Was der Gegner will
Weiß will mit e4 und f3 ein großes Zentrum und das Läuferpaar. Jeder Tempozug dafür gibt dir Zeit.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.f3
pfeile: [%cal Rf3e4,Re2e4]
seite: schwarz
text: f3 bereitet e4 vor.
```

## Stärken
Du kontrollierst e4, ohne selbst Bauern in die Mitte zu stellen.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.e3 O-O 5.Bd3 d5 6.Nf3 c5 7.O-O Nc6 8.a3 Bxc3 9.bxc3 Qc7 10.cxd5 exd5 11.a4 Re8
pfeile: [%cal Ge8e4,Gf6e4]
text: Turm und Springer halten e4 gemeinsam.
```

## Schwächen
Du gibst einen Läufer her. Öffnet sich die Stellung, merkst du das.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.Qc2 O-O 5.a3 Bxc3+ 6.Qxc3
pfeile: [%csl Yc1,Yf1]
text: Weiß behält beide Läufer auf c1 und f1. Halte die Mitte darum fest.
```

## Langfristige Chancen
Der Bauer c4 bleibt oft bis ins Endspiel schwach.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.e3 b6 5.Ne2 Ba6 6.a3 Bxc3+ 7.Nxc3 d5
pfeile: [%cal Ga6c4,Gd5c4]
text: Läufer und Bauer greifen c4 an.
```

## Risiken
Bekommt Weiß sein großes Zentrum, zielt er auf deinen König.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.a3 Bxc3+ 5.bxc3 c5 6.e3 Nc6 7.Bd3 O-O 8.Ne2 b6 9.e4
pfeile: [%cal Re4e5,Rc1g5,Gf6e8]
text: Es droht e5 oder die Fesselung von g5 aus. Darum geht dein Springer nach e8.
```

## Praxis statt Engine
Weiß steht nur wenig besser. Dein Vorteil sind klare Ziele: Doppelbauern schaffen, festhalten und dann angreifen.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.a3 Bxc3+ 5.bxc3 c5 6.e3 Nc6 7.Bd3 O-O 8.Ne2 b6
pfeile: [%cal Gc8a6,Gc6a5] [%csl Yc4]
text: Kein Bauer kann c4 decken. Läufer und Springer greifen ihn an.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 Sf6 2.c4 e6 3.Sc3 Lb4 4.f3 d5 5.a3 Lxc3+ 6.bxc3 c5 7.cxd5 Sxd5: **8.e4?** Antwort: **8...Sxc3** (+1,9 für dich, Häufigkeit etwa 32 %). Der Springer nimmt den Bauern und greift die Dame an.
- Nach 1.d4 Sf6 2.c4 e6 3.Sc3 Lb4 4.Dc2 c5 5.dxc5 0-0 6.a3 Lxc5: **7.Lg5?** Antwort: **7...Lxf2+ 8.Kxf2 Sg4+ 9.Ke1 Dxg5** (+2,4 für dich, Häufigkeit etwa 16 %). Das Springerschach öffnet deiner Dame den Weg nach g5.
