> Zwei freche Antworten auf 3.Lc4. Mit 3...Sd4 lockst du Weiß in eine Falle, mit 3...f5 greifst du sofort die Mitte an.

## Die Idee
Weiß steht nach 3.Lc4 auf f7 gerichtet und lässt e4 und g2 ohne starken Schutz. **Shilling** (3...Sd4) bietet e5 an: Nimmt der Springer, trifft ...Dg5 zwei Ziele. **Rousseau** (3...f5) greift e4 an und öffnet die f-Linie.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nd4 4.Nxe5 Qg5
pfeile: [%cal Gg5e5,Gg5g2,Gd4f3]
text: Die Shilling-Idee: Springer e5 und Bauer g2 hängen, auf f3 droht später Matt.
```

## Welche Antwort, welcher Plan
- **3...Sd4 4.Sxe5:** ...Dg5, danach nach g2 oder e5 greifen.
- **3...Sd4 4.Sxd4:** ...exd4, dann ...Sf6, ...d6, ...Le7.
- **3...Sd4 4.d3, 4.0-0, 4.c3:** ...Sxf3+ und ...Df6.
- **3...f5 4.d3:** ...Sf6, auf Sg5 kommt ...d5 und ...Sa5.
- **3...f5 4.d4:** ...fxe4 und ...d5.
- **3...f5 4.exf5:** ...e4 jagt den Springer.

## Bauernhebel
- **...d5** sperrt den Läufer c4 aus, dein wichtigster Zug.
- **...f5** greift e4 an und öffnet die f-Linie.
- **...e4** jagt den Springer f3.
- **...c6** verhindert Sd5, wenn du auf f3 getauscht hast.
- Weiß hofft auf **d4**.

## Wohin die Figuren gehören
- **Dame** nach **f6**: Sie deckt f7 und bietet Tausch an.
- **Königsläufer** nach **c5**, er zielt auf f2.
- **Damenläufer** nach **e6** oder **g4**.
- **Damenspringer** nach **a5**, wenn er den Läufer c4 jagen soll.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 f5 4.d3 Nf6 5.Ng5 d5 6.exd5 Na5
pfeile: [%cal Ga5c4,Gd8d5,Gc7c6]
text: Die Rousseau-Antwort auf Sg5: erst sperren, dann den Läufer jagen.
```

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nd4 4.d3 Nxf3+ 5.Qxf3 Qf6 6.Qg3 d6 7.Nc3 c6 8.O-O Be6
pfeile: [%cal Ge6c4,Gg8e7,Gc6d5]
text: Zielstellung gegen ruhige Züge: ...d6, ...c6, ...Le6 und dann ...Se7.
```

## Wichtige Felder
- **f7**: dein schwacher Punkt, bis der Läufer c4 weg ist.
- **g2**: fällt oft, solange Weiß nicht rochiert ist.
- **f3**: dort setzt der Springer matt.
- **e4**: gehört dir, wenn Weiß auf f5 nimmt.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 f5 4.exf5 e4 5.Ng1 Nf6 6.d3 d5
pfeile: [%cal Gd5c4,Gc8f5,Ge4d3]
text: Nach 4.exf5 e4 gehört dir die ganze Mitte, der weiße Springer steht wieder auf g1.
```

## Stärken
- Viele Gegner tappen sofort in die Falle auf e5.
- Du bestimmst das Spiel ab dem dritten Zug.
- Die Muster (Dg5, ...d5, ...Sa5) helfen in vielen Italienisch-Stellungen.

## Schwächen
- Gegen genaues Spiel steht Weiß etwas besser.
- Nach 3...f5 ist die Diagonale nach g8 offen.
- Nach 3...Sd4 4.Sxd4 fehlt dir Entwicklung.

## Langfristige Chancen
- Das Läuferpaar nach ...Sxc4 ist im Endspiel stark.
- Die offene f-Linie gibt deinem Turm ein Ziel.
- Hat Weiß Doppelbauern auf f3, greif sie später an.

## Risiken
- Rochiere im Rousseau erst, wenn der **Läufer c4** weg ist.
- Nimm nach 5.Sg5 d5 6.exd5 nicht auf **d5**, spiel **...Sa5**.
- Nimm im Rousseau nicht auf **e5** zurück, wenn Weiß 4.d4 fxe4 5.Sxe5 spielt.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 f5 4.d4
pfeile: [%cal Rd4e5,Rc4g8,Rd1h5]
text: Der Plan des Gegners: mit d4 öffnen und über h5 und f7 angreifen. Antworte mit ...fxe4 und ...d5.
```

## Praxis statt Engine
- Beide Gambits sind Überraschungswaffen für schnelle Partien, kein Aufbau fürs Leben.
- In langen Partien ist 3...Sf6 oder 3...Lc5 zuverlässiger.
- Lern zuerst Shilling mit **4.Sxe5** und **4.Sxd4**, dann Rousseau mit **4.d3**.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 f5 4.Sc3 fxe4: **5.Sxe4?** Antwort: **5...d5** (+4,1 für dich, Häufigkeit etwa 90 %). Der Bauer gabelt Läufer und Springer.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 f5 4.exf5 e4 5.De2 De7 6.Sg1 Sf6: **7.d3?** Antwort: **7...Sd4** (+4,2 für dich, Häufigkeit etwa 42 %). Dame und c2 sind angegriffen.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sd4: **4.Sxe5?** Antwort: **4...Dg5** (+0,7 für dich, Häufigkeit etwa 40 %). Springer e5 und g2 hängen zugleich.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 f5 4.d4 fxe4 5.Sxe5 d5: **6.Dh5+?** Antwort: **6...g6** (+1,8 für dich, Häufigkeit etwa 37 %). Nach 7.Sxg6 Sf6 läuft die Dame weg.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sd4 4.Sxe5 Dg5: **5.Sxf7?** Antwort: **5...Dxg2** (+6,4 für dich, Häufigkeit etwa 35 %). Die Gabel zählt nicht, denn Turm h1 und Matt drohen.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 f5 4.d3 Sf6 5.0-0 Lc5 6.Sg5 De7: **7.Sf7?** Antwort: **7...Tf8** (+1,4 für dich, Häufigkeit etwa 34 %). Der Springer muss zurück, du hast Zeit gewonnen.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 f5 4.d4 fxe4: **5.Sg5?** Antwort: **5...d5** (+3,7 für dich, Häufigkeit etwa 28 %). Die Diagonale nach f7 ist zu, dir gehört die Mitte.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 f5 4.0-0 fxe4: **5.Sxe5?** Antwort: **5...Sxe5** (+3,4 für dich, Häufigkeit etwa 19 %). Auf Dh5+ kommt ...Sg6.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sd4 4.Sxe5 Dg5: **5.Sg4?** Antwort: **5...d5** (+4,3 für dich, Häufigkeit etwa 12 %). Läufer und Springer hängen zugleich.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 f5: **4.Sc3?** Antwort: **4...fxe4** (+2,1 für dich, Häufigkeit etwa 12 %). Auf Sxe4 folgt die Gabel ...d5.
