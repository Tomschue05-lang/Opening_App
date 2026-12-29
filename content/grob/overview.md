> Du gibst den g-Bauern und holst dir dafür die lange Diagonale bis b7 und a8.

## Die Idee
**1.g4** sieht falsch aus, und objektiv ist es auch einer der schwächsten ersten Züge. Trotzdem steckt eine klare Idee dahinter: Schlägt der Läufer c8 auf g4, fehlt er auf **b7**. Mit **Lg2** und **c4** greifst du genau dort an. Der Zug ist nach dem Schweizer Meister Henri Grob benannt, der ihn jahrzehntelang spielte.

```brett
züge: 1.g4 d5 2.Bg2 Bxg4 3.c4
pfeile: [%cal Gc4d5,Gg2b7,Gd1b3]
text: Das Grundmuster: c4 öffnet die Diagonale, Db3 greift b7 noch einmal an.
```

## Welche Antwort, welcher Plan
- **1...d5 2.Lg2 Lxg4:** **3.c4**. Auf 3...c6 kommt **Db3**, auf 3...e6 kommt **Da4+**, auf 3...dxc4 kommt **Lxb7**.
- **1...d5 2.Lg2 e5:** **3.d4** greift die Mitte an.
- **1...d5 2.Lg2 c6 oder e6:** **h3** deckt g4, danach ein ruhiger Aufbau.
- **1...e5:** **2.Lg2**. Gegen ...Sc6 und ...Lc5 hilft **c4**, gegen ...d6, ...Sf6 und ...c6 hilft **d4**.
- **...Sf6:** **g5** jagt den Springer sofort.
- **1...h5:** **gxh5** und **e4** greift den Turm an.

## Bauernhebel
- **c4** greift d5 an und öffnet die Diagonale.
- **g5** jagt den Springer von f6.
- **d4** sprengt die schwarze Mitte.
- **h3** deckt g4, wenn der Läufer noch auf c8 steht.

```brett
züge: 1.g4 d5 2.Bg2 Nf6 3.g5 Ng4 4.d4 Bf5 5.h3
pfeile: [%cal Gh3g4,Gd4e5,Gg5f6]
text: Deine Bauern nehmen dem Springer g4 alle Rückzugsfelder.
```

## Wohin die Figuren gehören
- **Königsläufer** nach **g2**, er ist deine wichtigste Figur.
- **Dame** nach **b3** oder **a4**, sie arbeitet mit dem Läufer zusammen.
- **Damenspringer** nach **c3**, er drückt auf d5.
- **König** kurz, wenn g4 gedeckt ist, sonst lang.

```brett
züge: 1.g4 d5 2.Bg2 Bxg4 3.c4 c6 4.Qb3 Qc7 5.cxd5 cxd5 6.Nc3 Nc6 7.Nxd5 Qd7 8.Ne3
pfeile: [%cal Ge3g4,Gg2b7,Gb3b7]
text: Zielstellung: Der Bauer ist zurück, und Läufer und Dame drücken auf b7.
```

## Wichtige Felder
- **b7**: das Ziel deiner Diagonale.
- **g4**: Greift Schwarz dort an, brauchst du eine Antwort.
- **d5**: Hält Schwarz dieses Feld fest, wirkt dein Läufer nicht.
- **f2**: Dein schwächstes Feld. Achte auf ...Lc5 mit ...Dh4.

## Stärken
- Fast jeder Gegner ist überrascht.
- Die Muster gegen b7 kehren immer wieder.
- Schwarz verliert oft früh eine Figur.

## Schwächen
- Der Königsflügel ist von Anfang an gelockert.
- Kennt Schwarz die richtigen Züge, steht er klar besser.

## Langfristige Chancen
- Der Läufer g2 bleibt stark, wenn die Mitte offen ist.
- Nach g5 hast du Raum am Königsflügel.

## Risiken
- **...Dh4** droht in Verbindung mit ...Lc5 Matt auf f2. **e3** und **h3** sind deine Antwort.
- Rochiere nicht hinter einen Bauern, der gerade angegriffen wird.
- Schlag nicht jeden Bauern: Die Dame auf b7 oder c6 kann in Not geraten.

```brett
züge: 1.g4 e5 2.Bg2 Bc5 3.c4 Qh4 4.e3
pfeile: [%cal Rh4f2,Rc5f2,Rh4g4,Ge3d4]
text: Der Plan des Gegners: Matt auf f2 und Angriff auf g4. e3 stoppt das Matt.
```

## Praxis statt Engine
- Lern zuerst das Muster nach **2...Lxg4 3.c4**, damit gewinnst du die meisten Partien.
- Stockfish gibt Schwarz nach 1.g4 über einen Bauern Vorteil. Spiel es in Blitz und Spaßpartien, nicht als einziges Opening.
- Für ernste Partien lernst du mit einem klassischen Opening mehr.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.g4 f5 2.gxf5 d5 3.e4: **3...dxe4?** Antwort: **4.Dh5+** (+1,7 für dich, Häufigkeit etwa 88 %). Der König muss nach d7, denn ...g6 verliert den Turm h8.
- Nach 1.g4 e5 2.Lg2 Dh4 3.h3 Lc5 4.e3 Sc6 5.Sc3 Sge7 6.Sf3: **6...Df6?** Antwort: **7.Se4** (+2,7 für dich, Häufigkeit etwa 85 %). Der Springer greift Dame und Läufer an.
- Nach 1.g4 d5 2.Lg2 Lxg4 3.c4 e6 4.Da4+ c6 5.cxd5: **5...exd5?** Antwort: **6.Dxg4** (+4,3 für dich, Häufigkeit etwa 68 %). Die Dame schaut über die vierte Reihe.
- Nach 1.g4 d5 2.Lg2 Lxg4 3.c4 c6 4.Db3 Dc7 5.cxd5 cxd5 6.Sc3: **6...e6?** Antwort: **7.Da4+** (+3,5 für dich, Häufigkeit etwa 55 %). Das Schach greift auch den Läufer g4 an.
- Nach 1.g4 e5 2.Lg2 Sc6 3.c4 Lc5 4.Sc3 d6 5.e3 Sf6 6.g5: **6...Sg4?** Antwort: **7.h3** (+2,0 für dich, Häufigkeit etwa 49 %). Der Springer findet kein gutes Feld mehr.
- Nach 1.g4 f5 2.gxf5 d5 3.e4 dxe4 4.Dh5+: **4...g6?** Antwort: **5.fxg6** (+4,2 für dich, Häufigkeit etwa 44 %). Auf ...Sf6 kommt g7+ mit Abzugsschach, dann fällt der Turm h8.
- Nach 1.g4 d5 2.Lg2 Lxg4 3.c4 e5 4.cxd5 Sf6 5.Sc3: **5...Lb4?** Antwort: **6.Da4+** (+5,6 für dich, Häufigkeit etwa 41 %). Das Schach greift beide Läufer an.
- Nach 1.g4 d5 2.Lg2 Lxg4 3.c4 Sc6 4.cxd5: **4...Sd4?** Antwort: **5.Da4+** (+5,2 für dich, Häufigkeit etwa 39 %). Der Springer d4 ist ungedeckt.
- Nach 1.g4 d5 2.Lg2 Lxg4 3.c4 c6 4.Db3 Dd7 5.cxd5 cxd5 6.Lxd5: **6...e6?** Antwort: **7.Lxb7** (+5,6 für dich, Häufigkeit etwa 31 %). Die Dame darf nicht nehmen, sonst fällt sie selbst.
- Nach 1.g4 d5 2.Lg2 Sf6 3.g5 Se4 4.d3: **4...Sxg5?** Antwort: **5.Lxg5** (+4,1 für dich, Häufigkeit etwa 29 %). Der Läufer c1 deckt g5.
- Nach 1.g4 e5 2.Lg2 Lc5 3.c4 Dh4 4.e3: **4...Sf6?** Antwort: **5.h3** (+1,5 für dich, Häufigkeit etwa 22 %). Der Dame geht der Platz aus, Sf3 droht.
