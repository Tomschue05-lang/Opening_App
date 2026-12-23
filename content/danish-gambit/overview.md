> Zwei Bauern für zwei Läufer: Auf c4 und b2 zielen sie auf f7 und g7, bevor Schwarz rochiert hat.

## Die Idee
Im Danish Gambit opferst du nach 3.c3 bis zu zwei Bauern. Dafür sind beide Läufer sofort aktiv, du bist in der Entwicklung weit voraus, und die Linien gegen den schwarzen König öffnen sich. Schwarz muss genau verteidigen oder Material mit ...d5 zurückgeben.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4 cxb2 5.Bxb2
pfeile: [%cal Gb2g7,Gc4f7] [%csl Yf7,Yg7]
text: Nach dem doppelten Bauernopfer: die beiden Läufer auf c4 und b2.
```

## Bauernhebel
- **c2-c3**: das Opfer, das die Linien für Lc1 und Lf1 öffnet.
- **e4-e5**: vertreibt den Springer f6, dann ist g7 ungedeckt.
- **f2-f4-f5** im Angriff, wenn Schwarz kurz rochiert hat.
- Schwarz befreit sich mit **...d5**: Er gibt einen Bauern zurück und tauscht die gefährlichen Läufer.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 d5
pfeile: [%cal Rd5e4,Ge4d5] [%csl Yd5]
text: Abgelehnt mit 3...d5: Schwarz kontert im Zentrum. Ruhig zurückschlagen, dann Damentausch.
```

## Wichtige Felder
- **f7**: Lc4, Db3 und Sg5 greifen es an.
- **g7**: Die lange Diagonale von Lb2 zeigt darauf. Ohne Springer auf f6 droht Dxg7.
- **d5**: Wenn Schwarz hier gegenschlägt, wird es ruhiger.
- **c- und d-Linie**: Deine Türme haben offene Linien.

## Stärken
- Riesiger Entwicklungsvorsprung und klare Angriffsziele.
- Viele Fallen (Matt auf g7, Damengewinn mit Sg5+).
- Schwarz muss die richtige Verteidigung kennen.

## Schwächen
- Zwei Bauern weniger: Wenn der Angriff verpufft, ist das Endspiel verloren.
- Die Schlechter-Verteidigung (5...d5) gibt Material zurück und führt in ein ruhiges Endspiel.
- Dein Läufer auf c4 kann mit ...Le6 oder ...d5 abgetauscht werden.

## Langfristige Chancen
- Angriff gegen den kurz rochierten König mit Dame und zwei Läufern.
- Türme auf c1 und d1: Druck gegen den rückständigen Bauern d7/d6.
- Auch im Endspiel ist das Läuferpaar stark.

## Risiken
- Spiel nie auf Material: Der Angriff ist die Kompensation, nicht der Rückgewinn.
- Rochiere rechtzeitig, sonst kontert Schwarz mit Schachs auf der e-Linie.
- Gegen 3...d5 ist ein ruhiges Spiel besser als ein erzwungener Angriff.

## Praxis statt Engine
Die Engine sieht Schwarz vorne. Auf 500–1800 Elo ist der Angriff sehr gefährlich, wenn man die Pläne kennt.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.d4 exd4 3.c3 Sc6 4.cxd4 Lb4+ 5.Sc3 d6 6.d5: **6...Se5?** Antwort: **7.Da4+ Ld7 8.Dxb4** (+7,0 für dich, Häufigkeit etwa 76 %). Doppelangriff auf König und Läufer.
- Nach 1.e4 e5 2.d4 exd4 3.c3 d5 4.exd5 Dxd5 5.cxd4 Sc6 6.Sf3 Lg4 7.Le2 Lb4+ 8.Sc3 Lxf3 9.Lxf3: **9...Dxd4?** Antwort: **10.Lxc6+ bxc6 11.Dxd4** (+9,2 für dich, Häufigkeit etwa 47 %). Das Schach öffnet die d-Linie zur schwarzen Dame.
- Nach 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Lc4 cxb2 5.Lxb2 d5 6.Lxd5: **6...c6?** Antwort: **7.Lxf7+ Kxf7 8.Dxd8** (+8,0 für dich, Häufigkeit etwa 23 %). Das Opfer lenkt den König von der Dame ab.
- Nach 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Lc4 cxb2 5.Lxb2 d5 6.Lxd5 Sf6 7.Lxf7+: **7...Ke7?** Antwort: **8.Db3** (+3,6 für dich, Häufigkeit etwa 49 %). Richtig war 7...Kxf7 8.Dxd8 Lb4+ mit Rückgewinn der Dame.
