> Alles dreht sich um e4: Du fesselst den Sc3, gibst notfalls den Läufer für Doppelbauern und greifst dann c4 an.

## 1. Die Fesselung
3...Lb4 legt den Sc3 lahm. Er kann e4 nicht mehr verteidigen.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4
pfeile: [%cal Gb4c3,Gf6e4] [%csl Ye4]
seite: schwarz
text: Sf6 und Lb4 halten zusammen e4.
```

### Was wäre, wenn Weiß trotzdem 4.e4 zieht?
Dann schlägst du zu, denn der Sc3 darf nicht zurückschlagen.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.e4 Nxe4
pfeile: [%cal Gb4c3]
seite: schwarz
text: Der Sc3 ist gefesselt, e4 ist weg.
```

## 2. Läufer gegen Doppelbauern
Du gibst das Läuferpaar. Dafür bekommt Weiß zwei c-Bauern, die sich nicht decken können.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.a3 Bxc3+ 5.bxc3 c5
pfeile: [%cal Gc5d4] [%csl Gc3,Gc4]
seite: schwarz
text: c5 legt c4 fest.
```

## 3. Die Mitte schließen
Mit ...d6 und ...e5 hat sein Läuferpaar wenig Platz.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.Bg5 h6 5.Bh4 c5 6.d5 d6 7.e3 Bxc3+ 8.bxc3 e5
pfeile: [%cal Ge5d4]
seite: schwarz
text: Geschlossene Stellung, Doppelbauern fest.
```

## 4. Den Bauern c4 belagern
Der Läufer geht nach a6, der Springer nach a5. Beide zielen auf c4.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.a3 Bxc3+ 5.bxc3 c5 6.e3 Nc6 7.Bd3 O-O 8.Ne2 b6 9.e4 Ne8 10.O-O Ba6
pfeile: [%cal Ga6c4,Gc6a5]
seite: schwarz
text: Als Nächstes kommt ...Sa5.
```

## Welcher Plan wann? 4.Dc2 und 4.Se2
Vermeidet Weiß Doppelbauern, kostet ihn das Zeit oder Platz. Dann schlägst du schnell mit ...d5 oder ...c5 zu.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.Qc2 d5
pfeile: [%cal Gd5e4,Gc7c5]
seite: schwarz
text: Sofort in die Mitte.
```

### Was wäre, wenn du in der Klassischen statt 5...Lxc3+ zurückgehst?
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
pfeile: [%cal Gc3d5]
seite: schwarz
text: 12...Sxc3 statt sofort auf d8 zurückzuschlagen.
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
- Du hast klare Pläne und bekommst oft Figurenspiel.
- Weiß muss auf Doppelbauern oder Zeitverlust achten.
- Die Struktur ist flexibel: ...d5, ...c5 oder ...b6.

## Schwächen
- Du gibst oft das Läuferpaar ab.
- Weiß bekommt manchmal ein starkes Zentrum.

## Risiken
- Zähle die Tempi: Weiß will mit e4 ein Zentrum bekommen.
- Tausche nicht ohne Grund auf c3. Am besten wartest du, bis Weiß mit a3 einen Zug dafür ausgibt.

## Praxis statt Engine
Stockfish gibt Weiß nur rund +0,2. Praktisch hast du klare Ziele: Verpasse Weiß Doppelbauern, blockiere sie und greif dann den Bauern c4 mit ...b6, ...La6 und ...Sa5 an.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 Sf6 2.c4 e6 3.Sc3 Lb4 4.f3 d5 5.a3 Lxc3+ 6.bxc3 c5 7.cxd5 Sxd5: **8.e4?** Antwort: **8...Sxc3** (+1,9 für dich, Häufigkeit etwa 32 %). Der Springer nimmt den Bauern und greift die Dame an.
- Nach 1.d4 Sf6 2.c4 e6 3.Sc3 Lb4 4.Dc2 c5 5.dxc5 0-0 6.a3 Lxc5: **7.Lg5?** Antwort: **7...Lxf2+ 8.Kxf2 Sg4+ 9.Ke1 Dxg5** (+2,4 für dich, Häufigkeit etwa 16 %). Das Springerschach öffnet deiner Dame den Weg nach g5.
