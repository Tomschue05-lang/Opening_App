> Greif e4 an, halte e5 und spiel ...d5 erst, wenn er vorbereitet ist.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.d3 Nf6 5.O-O d6
pfeile: [%cal Gf6e4,Gd6e5]
text: Der Springer greift e4 an, der Bauer d6 hält e5.
```

## Die Idee
Weiß zielt mit dem Läufer c4 auf f7 und will mit c3 und d4 die Mitte bauen. Bei jedem weißen Zug fragst du: Droht der Springer nach g5 oder der Bauer nach d4?

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5
pfeile: [%cal Rc4f7,Gc5f2]
text: Weiß zielt auf f7, dein Läufer antwortet gegen f2.
```

## 1. e4 unter Druck setzen
Der Springer greift von f6 aus e4 an. Kommt der weiße Springer nach g5, deckt die Rochade f7.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.d3 Nf6
pfeile: [%cal Gf6e4]
seite: schwarz
text: Weiß muss e4 decken.
```

## 2. e5 festhalten
...d6 und ...h6 sichern e5 und sperren g5. Erst danach wird die Mitte geöffnet.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.d3 Nf6 5.O-O d6 6.h3 h6 7.c3 O-O
pfeile: [%cal Gd6e5] [%csl Yg5]
text: d6 deckt e5. Der h-Bauer nimmt Weiß das Feld g5.
```

## 3. Dem Läufer ein Versteck geben
Mit ...a6 bekommt dein Läufer c5 das Feld a7. Dort bleibt er auf der Diagonale nach f2.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.O-O Nf6 5.d3 d6 6.h3 h6 7.c3 O-O 8.Re1 a6
pfeile: [%cal Gc5a7,Rd3d4]
text: Kommt Weiß nach d4, weicht der Läufer nach a7 aus.
```

## Was wäre, wenn du zu früh ...d5 spielst?
Nach dem Tausch auf d5 schlägt sein Springer auf e5. Du verlierst einen Bauern.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.O-O Nf6 5.d3 d6 6.h3 h6 7.c3 O-O 8.Re1 d5 9.exd5 Nxd5
pfeile: [%cal Rf3e5,Re1e5]
seite: schwarz
text: Turm und Springer zielen auf e5.
```

## Weiß stürmt mit d4
Nimm auf d4 und gib Schach auf b4. So rettest du den Läufer mit Tempo.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+
pfeile: [%cal Gb4e1]
text: Schach gegen den König statt Rückzug.
```

## Was wäre, wenn du den Läufer nur zurückziehst?
Weiß schlägt auf e5 und stellt die Dame nach d5. Matt auf f7 droht und der Springer hängt.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 Bb6 6.dxe5 Nxe4 7.Qd5
pfeile: [%cal Rd5f7,Rd5e4]
seite: schwarz
text: Darum erst schlagen, dann den Läufer retten.
```

## Der Befreiungsschlag ...d5
Sobald er Tempo bringt, spielst du ...d5. Er jagt den Lc4 und öffnet deine Figuren.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+ 7.Nc3 Nxe4 8.O-O Bxc3 9.bxc3 d5
pfeile: [%cal Gd5c4]
text: d5 greift den Läufer c4 an, und du hast einen Bauern mehr.
```

## Welcher Plan wann?
Wie schnell Weiß die Mitte öffnet, bestimmt dein Tempo.
### Er spielt ruhig
Dann bietest du seinem besten Läufer den Tausch an.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.O-O Nf6 5.d3 d6 6.h3 h6 7.c3 O-O 8.Re1 a6
pfeile: [%cal Gc8e6] [%csl Yc4]
text: Der Läufer geht nach e6 und stellt sich dem Läufer auf c4 entgegen.
```

### Er stellt den Springer nach c3
Dann gehört dir das Feld d4, denn kein Bauer bewacht es.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.Nc3 Nf6 5.O-O d6 6.d3 Bg4
pfeile: [%cal Gg4f3,Gc6d4]
text: Der Läufer fesselt den Springer f3. Der andere Springer kommt über d4 dazu.
```

### Er opfert auf f7
Dann nimmst du alles und tauschst Figuren.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.Bxf7+ Kxf7 5.Nxe5+ Nxe5 6.Qh5+ Ng6 7.Qxc5 d6
pfeile: [%cal Gd6c5]
text: d6 greift die Dame auf c5 an. Du hast eine Figur mehr.
```

## Was der Gegner will
Weiß will d4 mit Raum oder mit Läufer auf g5 und Springer auf d5 deinen Springer f6 treffen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.Nc3 Nf6 5.O-O d6 6.d3 Bg4 7.h3 Bh5 8.Bg5
pfeile: [%cal Rc3d5,Rg5f6,Gh7h6]
seite: schwarz
text: Frag den Läufer mit ...h6, bevor du rochierst.
```

## Stärken
Kommt dein d5 durch, hast du nichts mehr zu fürchten.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+ 7.Bd2 Bxd2+ 8.Nbxd2 d5 9.exd5 Nxd5 10.O-O O-O
pfeile: [%csl Yd4,Yd5]
text: Weiß hat einen einzelnen Bauern auf d4, und dein Springer steht fest davor auf d5.
```

## Schwächen
f7 deckt am Anfang nur der König.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.d3 Nf6 5.Ng5
pfeile: [%cal Rg5f7,Rc4f7,Ge8g8]
text: Zwei Figuren greifen f7 an. Geh mit dem König nach g8, dann deckt der Turm mit.
```

## Langfristige Chancen
Tauscht Weiß auf e6, öffnet er deinem Turm die f-Linie.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.O-O Nf6 5.d3 d6 6.h3 h6 7.c3 O-O 8.Re1 a6 9.Nbd2 Be6 10.Bxe6 fxe6
pfeile: [%cal Ge6d5] [%csl Yf8]
text: Der Turm f8 hat freie Sicht nach vorn, und e6 bewacht d5.
```

## Risiken
Rochierst du zu früh, wird die Fesselung auf f6 unangenehm.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.d3 Nf6 5.Nc3 O-O 6.Bg5 d6 7.Nd5
pfeile: [%cal Rd5f6,Rg5f6]
text: Springer und Läufer greifen f6 an. Spiel deshalb vorher h6.
```

## Praxis statt Engine
Weiß steht kaum besser. Unter 1800 Elo entscheidet, ob du den Angriff auf f7 rechtzeitig siehst.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.d3 Nf6 5.Ng5
pfeile: [%cal Rg5f7,Rc4f7,Ge8g8]
text: So sieht der Angriff auf f7 aus. Rochiere sofort, dann deckt der Turm mit.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.0-0 Sf6 5.c3 Sxe4: **6.Te1?** Antwort: **6...Lxf2+ 7.Kh1 Lxe1** (+7,5 für dich, Häufigkeit etwa 13 %). Der Läufer gabelt König und Turm.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.Lxf7+ Kxf7: **5.Sg5+?** Antwort: **5...Dxg5** (+8,3 für dich, Häufigkeit etwa 11 %). Weiß hat zwei Figuren für einen Bauern gegeben.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.c3 Sf6 5.d4 exd4 6.e5 d5 7.Lb5 Se4 8.cxd4 Lb4+: **9.Sc3?** Antwort: **9...Sxc3 10.bxc3 Lxc3+** (+2,3 für dich, Häufigkeit etwa 13 %). Dein Läufer gibt Schach und greift den Turm a1 an.
