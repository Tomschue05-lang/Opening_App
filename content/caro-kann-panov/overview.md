> Greif d5 sofort mit c4 an. Du bekommst offene Linien und Platz, dafür musst du auf d4 aufpassen.

## Die Idee
Caro-Kann-Spieler lieben ruhige, feste Stellungen. Mit **3.exd5 cxd5 4.c4** nimmst du ihnen genau das. Du greifst **d5** an, bevor Schwarz fertig entwickelt ist. Oft bleibt dir ein einzelner Bauer auf **d4**, der **Isolani**: Er gibt dir Raum und das Feld e5.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3
pfeile: [%cal Gc4d5,Gc3d5,Gg1f3]
text: Zwei Angreifer zielen auf d5. Schwarz muss sich früh entscheiden.
```

## Welche Antwort, welcher Plan
- **5...Sc6 6.Sf3 Lg4:** **7.cxd5 Sxd5 8.Db3** greift d5 und b7 zugleich an.
- **5...e6:** **Sf3, cxd5, Ld3** und kurze Rochade. Du spielst mit dem Isolani.
- **5...g6:** **6.Db3** gewinnt d5. Halte den Bauern mit Le2 und Lf3.
- **4...dxc4 oder 5...dxc4:** **Lxc4**, dein Läufer zielt auf f7.
- **Läufer verlässt c8 zu früh:** **Db3** greift b7 an.
- **...Sc6 und ...dxc4:** **d5** jagt den Springer.

## Bauernhebel
- **d5** ist dein Durchbruch, wenn Schwarz das Feld nicht fest blockiert.
- **cxd5** öffnet die Stellung, bevor Schwarz auf c4 nimmt.
- **c5** nimmt Raum, wenn der Läufer f5 oder der Bauer a6 schon gezogen hat.
- **h4 und h5** öffnen Linien gegen ...g6.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 dxc4 5.Bxc4 e6 6.Nf3 Nf6 7.O-O Be7 8.Nc3 O-O 9.Qe2 Nbd7 10.Bb3
pfeile: [%cal Gd4d5,Gf1d1,Gb3e6]
text: Der Hebel d5: Turm nach d1, dann öffnet der Vorstoß die Stellung für deine Läufer.
```

## Wohin die Figuren gehören
- **Königsläufer** nach **d3** gegen h7, nach **c4** gegen e6 und f7.
- **Königsspringer** nach **f3** und dann nach **e5**.
- **Damenläufer** nach **g5**, er drückt auf f6.
- **Dame** nach **e2** oder **b3**, später nach e4 oder d3.
- **Türme** nach **e1** und **d1**.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 e6 6.Nf3 Be7 7.cxd5 Nxd5 8.Bd3 Nc6 9.O-O O-O 10.Re1 Nf6 11.a3 b6 12.Bg5
pfeile: [%cal Gd3h7,Gg5f6,Gf3e5]
text: Zielstellung mit Isolani: Alle Figuren schauen zum Königsflügel.
```

## Wichtige Felder
- **e5**: Vorposten für deinen Springer, gestützt von d4.
- **d5**: Hier will Schwarz blockieren. Schaffst du d5, bist du besser.
- **b7**: schwach, sobald der Läufer c8 weg ist.
- **d4**: deine Schwäche. Zähl vor jedem Zug Angreifer und Verteidiger.

## Stärken
- Klare Pläne: entwickeln, rochieren, am Königsflügel angreifen.
- Schwarz bekommt nicht seine gewohnte feste Stellung.
- Viele natürliche Züge von Schwarz verlieren sofort Material.

## Schwächen
- Der Bauer d4 lässt sich nicht mehr von Bauern decken.
- Tauscht Schwarz alle Leichtfiguren, wird das Endspiel mühsam.

## Langfristige Chancen
- Aus dem Isolani wird oft eine feste Mitte mit c3 und d4, wenn Schwarz auf c3 tauscht.
- Der Raumvorteil hält bis tief ins Mittelspiel.

## Risiken
- Spiel nicht auf Endspiel, solange d4 allein steht.
- Vergiss nach ...Lg4 den Druck auf d4 nicht: Tausch rechtzeitig auf d5.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 Nc6 6.Nf3 Bg4
pfeile: [%cal Rg4f3,Rc6d4,Gc4d5]
text: Der Plan des Gegners: ...Lxf3, danach fällt d4. Darum kommt jetzt cxd5.
```

## Praxis statt Engine
- Lern zuerst **5...Sc6 6.Sf3 Lg4** und den Isolani-Aufbau gegen **5...e6**.
- Nach 5...Sc6 6.Sf3 Lg4 führt die lange Hauptvariante in ein etwa gleiches Endspiel. Die meisten Gegner kennen sie nicht.
- Im Zweifel hilft die Frage: Kann ich **d5** spielen?

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Sf6 5.Sc3 g6 6.Db3 Sc6 7.cxd5: **7...Sxd4?** Antwort: **8.Da4+** (+5,1 für dich, Häufigkeit etwa 73 %). Du greifst König und Springer zugleich an.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 dxc4 5.Lxc4 Sc6 6.Sf3 Lg4 7.d5: **7...Se5?** Antwort: **8.Sxe5** (+7,4 für dich, Häufigkeit etwa 64 %). Nimmt Schwarz die Dame, holt Lb5+ sie zurück, und du behältst eine Figur mehr.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Sf6 5.Sc3 e6 6.Sf3 Le7 7.cxd5 Sxd5 8.Ld3 Sc6 9.0-0 0-0 10.Te1 Sf6 11.a3: **11...Sxd4?** Antwort: **12.Sxd4** (+5,4 für dich, Häufigkeit etwa 54 %). Nach ...Dxd4 gewinnt Lxh7+ die Dame.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Sf6 5.Sc3 Sc6 6.Sf3 dxc4 7.d5: **7...Sb4?** Antwort: **8.Da4+** (+4,5 für dich, Häufigkeit etwa 52 %). Der Springer b4 geht verloren.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Sf6 5.Sc3 dxc4 6.Lxc4 Sc6 7.Sf3: **7...Lg4?** Antwort: **8.d5** (+2,6 für dich, Häufigkeit etwa 50 %). Der Springer c6 muss fliehen, danach ist sein König schwach.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 dxc4 5.Lxc4 Sf6 6.Sf3: **6...Lg4?** Antwort: **7.Lxf7+** (+2,5 für dich, Häufigkeit etwa 27 %). Nach ...Kxf7 holt Se5+ den Läufer g4 zurück.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Sf6 5.Sc3 Sc6 6.Sf3 Lg4 7.cxd5 Sxd5 8.Db3 Lxf3 9.gxf3: **9...Sxd4?** Antwort: **10.Lb5+** (+5,1 für dich, Häufigkeit etwa 26 %). Nimmt Schwarz auf b5, nimmt deine Dame mit Schach zurück, und d5 fällt.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Lf5 5.cxd5 Dxd5 6.Sc3 Da5 7.Db3: **7...b6?** Antwort: **8.Lb5+** (+6,4 für dich, Häufigkeit etwa 29 %). Auf ...Ld7 greift Dd5 den Turm a8 an.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Da5+ 5.Ld2 Db6 6.cxd5 e6 7.Sc3: **7...Dxb2?** Antwort: **8.Tb1** (+6,2 für dich, Häufigkeit etwa 32 %). Die Dame gerät in eine Jagd.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Sf6 5.Sc3 g6 6.Db3 Sc6 7.cxd5: **7...Sxd5?** Antwort: **8.Dxd5** (+5,2 für dich, Häufigkeit etwa 18 %). Nach ...Dxd5 nimmt dein Springer zurück, und du hast eine Figur mehr.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Sf6 5.Sc3 Lf5 6.Db3 Db6 7.cxd5: **7...Dxd4?** Antwort: **8.Le3** (+6,8 für dich, Häufigkeit etwa 10 %). Du jagst die Dame, und b7 hängt.
- Nach 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Sf6 5.Sc3 Da5 6.cxd5 Sxd5 7.Ld2: **7...Db6?** Antwort: **8.Sxd5** (+7,0 für dich, Häufigkeit etwa 11 %). Du nimmst den Springer und greifst die Dame an.
