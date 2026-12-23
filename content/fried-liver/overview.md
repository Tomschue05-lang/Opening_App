> Mit 4.Sg5 greifst du f7 sofort zweimal an. Zwei von drei Gegnern antworten falsch mit 5...Sxd5, und das Opfer auf f7 zieht ihren König mitten aufs Brett.

## Die Idee
Läufer und Springer zielen auf f7, den nur der König deckt. Schwarz muss 4...d5 spielen. Nimmt er danach mit dem Springer zurück, opferst du auf f7, gibst mit der Dame Schach und greifst den gefesselten Sd5 mit allem an.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5
pfeile: [%cal Gg5f7,Gc4f7]
text: Zwei Angreifer auf f7, nur der König verteidigt.
```

## Welche Antwort, welcher Plan
- **4...d5 5.exd5 Sxd5:** 6.Sxf7 Kxf7 7.Df3+. Nach 7...Ke6 folgen Sc3, Rochade und d4.
- **5...Sa5:** 6.Lb5+ c6 7.dxc6 bxc6 8.Le2. Du behältst einen Bauern und entwickelst ruhig.
- **5...Sd4:** 6.c3, und nach 6...b5 geht der Läufer nach f1.
- **5...b5:** 6.Lf1. Auch hier ist der Rückzug der beste Zug.
- **4...Lc5:** 5.Lxf7+ und der Läufer zurück. Ein Bauer mehr, Schwarz darf nicht rochieren.
- **4...Sxe4:** 5.Lxf7+ Ke7 6.d4.
- **4...h6, 4...d6 oder 4...Le7:** 5.Sxf7 gabelt Dame und Turm.

## Bauernhebel
- **d4** öffnet die Mitte gegen den König auf e6. Der wichtigste Hebel im Fried Liver.
- **f4** greift e5 an, wenn Schwarz ihn mit Figuren deckt.
- **c3** vertreibt einen Springer von d4.
- Schwarz kontert mit **...c6** und **...e4**. Der Bauer e4 jagt deinen Sf3 nach e5.

## Wohin die Figuren gehören
- **Königsläufer** auf **c4**, nach 5...Sa5 auf **b5** und dann **e2**, nach ...b5 auf **f1**.
- **Dame** nach **f3** mit Schach, später nach **e2** oder **e4**. Meide den Damentausch, solange du geopfert hast.
- **Damenspringer** nach **c3** gegen d5.
- **Türme** nach **e1** und **d1**, sobald die Mitte offen ist.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7 Kxf7 7.Qf3+ Ke6 8.Nc3
pfeile: [%cal Gc3d5,Gc4d5,Gf3d5]
text: Das Muster zum Merken: Drei Figuren greifen den gefesselten Springer an.
```

## Wichtige Felder
- **f7**: Hier beginnt jeder Angriff.
- **d5**: Der Springer dort hält die schwarze Stellung zusammen.
- **e5**: Dein Springer steht dort nach 5...Sa5 stark, ein schwarzer Springer wird gefesselt.
- **g2**: Dein wunder Punkt, wenn die schwarze Dame nach g5 kommt.

## Stärken
- Fast jede falsche Antwort verliert sofort Material oder den König.
- Die Züge kommen in fester Reihenfolge und lassen sich gut merken.
- Auch gegen die beste Antwort behältst du einen Bauern.

## Schwächen
- Nach 5...Sa5 hat Schwarz für den Bauern die Initiative, du musst dich zuerst verteidigen.
- Du ziehst den Springer früh zweimal und entwickelst langsamer.
- Im Fried Liver hast du eine Figur weniger. Ohne Damen bleibt davon nichts.

## Langfristige Chancen
- Der Mehrbauer am Damenflügel zählt im Endspiel, wenn die Initiative vorbei ist.
- Nach ...bxc6 bleiben a7 und c6 schwach.

## Risiken
- Tausche nach dem Opfer nicht auf f6 die Damen.
- Ziehe nach 7...Ke6 8.Sc3 Sb4 nicht 9.a3: ...Sxc2+ kommt mit Schach.
- Rochiere in der Fritz-Variante, bevor du d3 spielst. Sonst fällt g2.

## Praxis statt Engine
Die Engine sieht nach 5...Sa5 Ausgleich. Bis 1800 Elo spielt das aber nur etwa jeder Fünfte. Rund zwei Drittel nehmen auf d5, und dann stehst du besser und hast den leichteren Angriff.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5: **5...Sxd5?** Antwort: **6.Sxf7** (+1,1 für dich, Häufigkeit etwa 67 %). Der König muss nehmen und kommt nach 7.Df3+ nicht mehr in Sicherheit.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sxd5 6.Sxf7 Kxf7 7.Df3+: **7...Ke8?** Antwort: **8.Lxd5** (+2,5 für dich, Häufigkeit etwa 44 %). Die Figur ist zurück, und es droht Matt auf f7.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sxd5 6.Sxf7 Kxf7 7.Df3+ Ke8 8.Lxd5: **8...Sd4?** Antwort: **9.Df7#** (gewonnen für dich, Häufigkeit etwa 29 %). Schwarz greift die Dame an und wird matt gesetzt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sxd5 6.Sxf7 Kxf7 7.Df3+ Ke6 8.Sc3 Sd4 9.Lxd5+: **9...Ke7?** Antwort: **10.Df7+** (gewonnen für dich, Häufigkeit etwa 28 %). Nach 10...Kd6 folgt 11.Se4 matt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sxd5 6.Sxf7 Kxf7 7.Df3+ Ke6 8.Sc3 Sb4 9.0-0 c6 10.d4: **10...Sxc2?** Antwort: **11.dxe5** (+2,6 für dich, Häufigkeit etwa 34 %). Der Sd5 verliert einen Verteidiger, der Turm auf a1 ist dir egal.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 b5 6.Lf1 Sxd5 7.Lxb5: **7...Dxg5?** Antwort: **8.Lxc6+** (+5,5 für dich, Häufigkeit etwa 53 %). Nach 8...Ld7 9.Lxd5 sind beide Springer weg.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 Lc5 5.Lxf7+ Ke7 6.Lc4 Tf8 7.0-0 d6 8.Sc3: **8...Lg4?** Antwort: **9.Sd5+** (+5,6 für dich, Häufigkeit etwa 31 %). Nach 9...Sxd5 10.Dxg4 hängt auch noch der Sd5.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 Sxe4 5.Lxf7+ Ke7 6.d4: **6...Sxg5?** Antwort: **7.Lxg5+** (+6,8 für dich, Häufigkeit etwa 45 %). Hinter dem König steht die Dame, sie geht verloren.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sa5 6.Lb5+ Ld7 7.De2: **7...Sxd5?** Antwort: **8.Dxe5+** (+2,1 für dich, Häufigkeit etwa 16 %). Nach dem Damentausch fällt auch f7.
