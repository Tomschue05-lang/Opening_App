> Du holst d4 nicht sofort zurück, sondern entwickelst mit Lc4 gegen f7. Der Bauer läuft nicht weg: e5 oder c3 kommt, wenn es Schwarz trifft.

## Die Idee
Du gibst einen Bauern und gewinnst Zeit. Lc4 zielt auf f7, die Rochade ist fast frei.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4
pfeile: [%cal Gc4f7,Ge1g1] [%csl Yd4]
text: d4 bleibt dein Ziel, der Läufer zielt schon auf f7.
```

## Gegen ...Sf6: e5 und Lb5
e5 rettet e4 und jagt den Springer. Auf ...d5 fesselt Lb5 den Sc6, dann fällt d4.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Nf6 5.e5 d5 6.Bb5
pfeile: [%cal Gb5c6,Gf3d4]
text: Der Sc6 ist gefesselt, gleich holst du d4.
```

## Gegen ...Lc5: c3
c3 greift d4 an. Stützt Schwarz seinen Läufer mit ...d6, bekommst du die ganze Mitte.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Bc5 5.c3 d6 6.cxd4
pfeile: [%cal Gd4c5] [%csl Gd4,Ge4]
text: Zwei Bauern in der Mitte, der Lc5 muss weg.
```

## Was wäre, wenn Schwarz auf c3 nimmt?
Dann ist die d-Linie frei. Lxf7+ und Dd5+ holen den Läufer zurück.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Bc5 5.c3 dxc3 6.Bxf7+ Kxf7 7.Qd5+
pfeile: [%cal Gd5f7,Gd5c5]
text: Schach und Angriff auf c5, der König verliert die Rochade.
```

## Was wäre, wenn du Lxf7+ ohne c3 spielst?
Der Bauer d4 versperrt deiner Dame den Weg nach d5.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Bc5 5.Bxf7+ Kxf7
pfeile: [%cal Gd1d3] [%csl Yd4]
text: Kein Dd5+ möglich, der Läufer ist einfach weg.
```

## Was wäre, wenn Schwarz 4...Lb4+ spielt?
c3 blockt das Schach. Du rochierst und gibst Bauern für zwei starke Läufer.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Bb4+ 5.c3 dxc3 6.O-O cxb2 7.Bxb2
pfeile: [%cal Gb2g7,Gc4f7]
text: Beide Läufer zielen auf den Königsflügel.
```

## Welche Antwort, welcher Plan
- **4...Sf6:** 5.e5. Auf 5...d5 kommt 6.Lb5, auf 5...Sg4 oder 5...De7 die Rochade.
- **4...Lc5:** 5.c3. Nimmt Schwarz auf c3, folgt 6.Lxf7+ und Dd5+.
- **4...Lb4+:** 5.c3 und nach 5...dxc3 die Rochade.
- **4...Le7:** 5.c3 dxc3 6.Dd5 mit Mattdrohung.
- **4...d6 oder 4...h6:** Nichts zu treffen, 5.Sxd4 holt den Bauern.
- **3...d6 oder 3...Sxd4:** Damentausch oder Dame in die Mitte, hier braucht es kein Gambit.

## Bauernhebel
- **e5** greift den Sf6 an. Der wichtigste Zug der Eröffnung.
- **c3** greift d4 an und baut die Mitte e4 und d4 auf.
- **f4** gewinnt oft eine gefesselte Figur auf e5.
- Schwarz kontert mit **...d5**. Antworte dann mit Lb5, nicht mit exf6.

## Wohin die Figuren gehören
- **Königsläufer** auf **c4**, nach ...d5 auf **b5**.
- **Turm f1** nach **e1**, solange der schwarze König in der Mitte steht.
- **Dame** nach **d5** oder **h5** beim Angriff, nach **e2** gegen einen Springer auf e4.
- **Damenspringer** nach **c3**, sobald der Bauer dort weg ist.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Nf6 5.e5 Ng4 6.O-O Ngxe5 7.Nxe5 Nxe5 8.Re1 d6 9.f4
pfeile: [%cal Ge1e5,Gf4e5]
text: Das Muster zum Merken: Der Turm fesselt, der Bauer gewinnt die Figur.
```

## Wichtige Felder
- **f7**: Ziel von Läufer, Dame und Springer.
- **e5**: Dein Bauer dort vertreibt den Sf6, eine schwarze Figur dort wird gefesselt.
- **d5**: Von hier gibt die Dame Schach und greift c5 an.
- **g7**: schwach, wenn dein Damenläufer auf b2 steht.

## Was der Gegner will
Schwarz will mit ...d5 befreien und deinen Läufer mit Tempo treffen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Nf6 5.e5 d5
pfeile: [%cal Rd5c4]
text: Nimm nicht auf f6, sondern weiche mit Lb5 aus.
```

## Stärken
- Viele natürliche schwarze Züge verlieren sofort Material.
- Du entwickelst schneller und bestimmst das Spiel.
- Die Pläne sind klar: rochieren, e-Linie, f7.

## Schwächen
- Gegen genaues Spiel bekommst du nur Ausgleich.
- Verpufft der Angriff nach 4...Lb4+, fehlen dir Bauern.
- Nach ...d5 ist dein Läufer kurz angegriffen, ein falscher Zug kostet Material.

## Langfristige Chancen
- Schwarze Doppelbauern auf der c-Linie bleiben ein Ziel im Endspiel.
- Darf der schwarze König nicht mehr rochieren, hilft dir jede offene Linie.

## Risiken
- Spiel f3 nie vor der Rochade: ...Dh4+ trifft deinen König.
- Nimm d4 nicht zu früh zurück, wenn der Sg4 dahinter auf Lxh2+ wartet.

## Praxis statt Engine
Die Engine nennt die Eröffnung ausgeglichen. Bis 1800 Elo findet Schwarz aber selten 5...d5, und fast jede andere Antwort gibt dir Vorteil.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Sf6 5.e5 Sg4 6.0-0: **6...Sgxe5?** Antwort: **7.Sxe5** (+2,5 für dich, Häufigkeit etwa 51 %). Nach 7...Sxe5 8.Te1 ist der Springer gefesselt, und f4 gewinnt ihn.
- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Sf6 5.e5: **5...De7?** Antwort: **6.0-0** (+1,9 für dich, Häufigkeit etwa 19 %). Die Dame steht auf der e-Linie vor ihrem König, und der Sf6 hängt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Sf6 5.e5 De7 6.0-0 Sxe5 7.Sxe5 Dxe5 8.Te1 Se4 9.f4: **9...Dc5?** Antwort: **10.Txe4+** (+4,5 für dich, Häufigkeit etwa 52 %). Niemand deckt den Se4 mehr, du gewinnst ihn mit Schach.
- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Lc5 5.c3 d6 6.cxd4 Lb4+ 7.Sc3 Sf6 8.0-0: **8...Lg4?** Antwort: **9.Sd5** (+2,5 für dich, Häufigkeit etwa 35 %). Der Lb4 ist angegriffen, und nach 9...Sxd5 10.exd5 hängt auch der Sc6.
- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Lb4+ 5.c3 dxc3 6.0-0 cxb2 7.Lxb2 Sf6 8.Sg5 0-0 9.e5: **9...Se8?** Antwort: **10.Dh5** (+6,2 für dich, Häufigkeit etwa 36 %). Du drohst Matt auf h7 und greifst f7 mit drei Figuren an.
- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Lb4+ 5.c3 dxc3 6.0-0 cxb2 7.Lxb2: **7...d6?** Antwort: **8.Lxg7** (+6,0 für dich, Häufigkeit etwa 15 %). Der Turm auf h8 ist verloren.
- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Le7 5.c3 dxc3 6.Dd5: **6...d6?** Antwort: **7.Dxf7+** (gewonnen für dich, Häufigkeit etwa 14 %). Es folgt 7...Kd7 8.Le6 matt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 d6 4.dxe5 dxe5 5.Dxd8+: **5...Sxd8?** Antwort: **6.Sxe5** (+2,1 für dich, Häufigkeit etwa 45 %). Der Springer deckt e5 nicht mehr, der Bauer ist weg.
