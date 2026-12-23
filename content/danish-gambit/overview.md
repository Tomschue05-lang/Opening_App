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
Züge, die naheliegen und verlieren (mit Stockfish geprüft):

- Nach 1.e4 e5 2.d4: **2...Sa6?** Antwort: **3.dxe5 d6 4.Lxa6 bxa6 5.Sf3** (+2,8 für dich).
- Nach 1.e4 e5 2.d4 exd4 3.c3 d5 4.exd5: **4...Lb4?** Antwort: **5.Da4+ Sd7 6.Dxb4 Sgf6 7.cxd4** (+6,9 für dich).
- Nach 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Lc4: **4...f5?** Antwort: **5.Sxc3 Lb4 6.Lxg8 Txg8 7.Sh3** (+2,4 für dich).
