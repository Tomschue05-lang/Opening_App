> Läufer nach g5, dann erst e3. Stütze d4 mit c3 und spiel auf e4 oder Se5.

## Die Idee
In vielen Damenbauern-Spielen sperrt **e3** den Läufer c1 ein. Hier kommt er vorher nach **g5** und stört den Springer f6, der das Feld e4 bewacht. Danach baust du dich fast immer gleich auf: **e3, Sbd2, Ld3, c3, 0-0**.

```brett
züge: 1.d4 Nf6 2.Nf3 e6 3.Bg5 Be7 4.Nbd2 d5 5.e3 O-O 6.Bd3 Nbd7 7.O-O c5 8.c3
pfeile: [%cal Gf3e5,Gd3h7,Ge3e4]
text: Die Zielstellung: fester Aufbau, der Läufer schaut auf h7, danach kommen Se5 oder e4.
```

## Welche Antwort, welcher Plan
- **2...e6 3.Lg5 h6:** **Lxf6** und **e4**. Du hast die volle Mitte.
- **2...e6 3.Lg5 Le7:** **Sbd2**. Lässt Schwarz e4 zu, spiel es.
- **2...e6 3.Lg5 c5:** **e3**. Auf ...Db6 kommt Sbd2, b2 darf hängen.
- **2...e6 3.Lg5 d5:** der feste Aufbau mit Ld3 und c3.
- **2...g6 3.Lg5 Lg7:** **Sbd2**, dann e4 und **c3** als Mauer gegen den Läufer g7.
- **1...d5 3.Lg5 Se4:** **Lf4**. Auf ...e6 sofort **Sbd2**, nicht e3.
- **1...d5 3.Lg5 c5:** **e3**. Auf ...Db6 deckst du b2 nicht, sondern greifst mit Sc3 an.
- **2...c5:** **d5** mit Raumvorteil, statt Lg5.
- **2...d6 oder 2...b6:** Lg5, Sbd2 und e4.

## Bauernhebel
- **e4** ist dein wichtigster Hebel. Alles andere bereitet ihn vor.
- **dxc5** kommt, wenn der Läufer f8 schon einmal gezogen hat.
- **c4** greift d5 an, wenn der Läufer c8 schon draußen ist.
- **h4** stützt den Läufer g5 und öffnet die h-Linie.

```brett
züge: 1.d4 Nf6 2.Nf3 e6 3.Bg5 h6 4.Bxf6 Qxf6 5.e4 d6 6.Nc3 Nd7 7.Qd2 a6 8.Bd3
pfeile: [%cal Ge4e5,Ge1c1,Gc3d5]
text: Du gibst das Läuferpaar und bekommst dafür die Mitte und schnelle Figuren.
```

## Wohin die Figuren gehören
- **Damenläufer** nach **g5**, auf ...h6 meist nach **h4**.
- **Königsläufer** nach **d3**, auf offene Stellungen auch nach **c4**.
- **Damenspringer** nach **d2**, damit c3 frei bleibt.
- **Königsspringer** nach **f3**, später nach **e5**.
- **Dame** nach **e2**, sie stützt e4.

```brett
züge: 1.d4 Nf6 2.Nf3 g6 3.Bg5 Bg7 4.Nbd2 O-O 5.e4 d6 6.c3 Nbd7 7.Be2 e5 8.O-O
pfeile: [%cal Gc3d4,Gf1e1,Gd2c4]
text: Gegen ...g6: Die Bauern c3 und d4 sind eine Mauer gegen den Läufer g7.
```

## Wichtige Felder
- **e4**: Hier willst du durchbrechen.
- **e5**: bester Platz für deinen Springer.
- **b2**: oft ungedeckt. Meist kostet ...Dxb2 Schwarz viel Zeit.
- **g5**: Hängt der Läufer nach ...Se4 oder ...Da5+?

## Stärken
- Ein Aufbau passt gegen fast alles.
- Dein Läufer steht nie hinter der eigenen Bauernkette.
- Viele Gegner kennen die Pläne nicht.

## Schwächen
- Ohne c4 machst du anfangs wenig Druck auf d5.
- Nach Lxf6 hat Schwarz das Läuferpaar.
- Der Läufer fehlt am Damenflügel, vor allem auf **b2**.

## Langfristige Chancen
- Nach Lxf6 gxf6 bleibt der schwarze König lange unsicher.
- Mit Mehrraum kannst du in Ruhe am Königsflügel angreifen.
- Zugfolgen führen oft ins **London-System** oder in den **Trompowsky**: Die Pläne ähneln sich.

## Risiken
- Nach **3...Se4 4.Lf4 e6** verliert **5.e3?** nach ...g5 und ...h5 fast den Läufer.
- Spiel **b3** nicht gegen ...Db6: ...Se4 trifft dann g5 und c3.
- Vergiss e4 nicht. Ohne diesen Zug bleibt der Aufbau harmlos.

```brett
züge: 1.d4 d5 2.Nf3 Nf6 3.Bg5 Ne4 4.Bf4 e6
pfeile: [%cal Rg7g5,Rh7h5,Gb1d2]
text: Der Plan des Gegners: ...g5 und ...h5 jagen den Läufer. Mit Sbd2 tauschst du vorher den Springer e4.
```

## Praxis statt Engine
- Lern zuerst **2...e6** mit 3...h6 und 3...Le7, dann **3...d5** und **2...g6**.
- Kannst du das London-System, kennst du schon die Hälfte der Pläne.
- Stockfish sieht meist Ausgleich mit kleinem Plus für dich. Dafür spielst du Stellungen, die du kennst.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 d5 2.Sf3 Sf6 3.Lg5 c5 4.e3 Se4 5.Lf4 Db6 6.Sc3: **6...Dxb2?** Antwort: **7.Sxd5** (+4,1 für dich, Häufigkeit etwa 73 %). Du drohst eine Gabel auf c7.
- Nach 1.d4 Sf6 2.Sf3 c5 3.d5 b5 4.Lg5 g6 5.d6 exd6 6.Sc3: **6...Lg7?** Antwort: **7.Dxd6** (+3,0 für dich, Häufigkeit etwa 40 %). Der schwarze König kann nicht mehr rochieren.
- Nach 1.d4 Sf6 2.Sf3 e6 3.Lg5 h6 4.Lxf6 Dxf6 5.e4 d6 6.Sc3 Sd7 7.Dd2: **7...e5?** Antwort: **8.Sd5** (+1,5 für dich, Häufigkeit etwa 39 %). Du greifst Dame und c7 zugleich an.
- Nach 1.d4 Sf6 2.Sf3 e6 3.Lg5 Le7 4.Sbd2 Sd5 5.h4: **5...Lxg5?** Antwort: **6.hxg5** (+1,9 für dich, Häufigkeit etwa 37 %). Dein Turm h1 schaut jetzt auf h7.
- Nach 1.d4 Sf6 2.Sf3 e6 3.Lg5 Le7 4.Sbd2 Sd5 5.h4 h6 6.Lxe7 Dxe7 7.e4: **7...Sf4?** Antwort: **8.h5** (+1,5 für dich, Häufigkeit etwa 36 %). Der Springer verliert den Rückweg über g6.
- Nach 1.d4 Sf6 2.Sf3 c5 3.d5 b5 4.Lg5 g6 5.d6 exd6 6.Sc3: **6...b4?** Antwort: **7.Se4** (+5,0 für dich, Häufigkeit etwa 29 %). Der gefesselte Springer f6 ist zweimal angegriffen.
- Nach 1.d4 d5 2.Sf3 Sf6 3.Lg5 h6 4.Lxf6 gxf6 5.e3 c5 6.c4: **6...e6?** Antwort: **7.cxd5** (+1,5 für dich, Häufigkeit etwa 23 %). Nach exd5 stört Lb5+ und c5 wird schwach.
- Nach 1.d4 d5 2.Sf3 Sf6 3.Lg5 c6 4.e3 Db6 5.Sbd2 Lf5 6.Ld3: **6...Dxb2?** Antwort: **7.Lxf5** (+6,4 für dich, Häufigkeit etwa 22 %). Schwarz verliert eine ganze Figur.
- Nach 1.d4 Sf6 2.Sf3 c5 3.d5 e5 4.Sxe5: **4...Ld6?** Antwort: **5.Sc4** (+3,8 für dich, Häufigkeit etwa 20 %). Du greifst den Läufer an und behältst den Mehrbauern.
- Nach 1.d4 Sf6 2.Sf3 d6 3.Lg5 Se4 4.Lh4 c5 5.Sbd2 Sxd2 6.Dxd2: **6...Sc6?** Antwort: **7.d5** (+1,1 für dich, Häufigkeit etwa 18 %). Der Springer muss zurück, du hast Raum.
- Nach 1.d4 d5 2.Sf3 Sf6 3.Lg5 h6 4.Lxf6 gxf6 5.e3 c5 6.c4: **6...Lg4?** Antwort: **7.cxd5** (+2,3 für dich, Häufigkeit etwa 13 %). Auf ...Dxd5 jagt Sc3 die Dame.
- Nach 1.d4 Sf6 2.Sf3 e6 3.Lg5 Le7 4.Sbd2 0-0 5.e4 d6 6.Ld3 Sc6 7.c3: **7...d5?** Antwort: **8.e5** (+1,4 für dich, Häufigkeit etwa 14 %). Du jagst den Springer und greifst mit h4 an.
- Nach 1.d4 Sf6 2.Sf3 e6 3.Lg5 h6 4.Lxf6 Dxf6 5.e4 Lb4+ 6.c3: **6...Ld6?** Antwort: **7.e5** (+5,7 für dich, Häufigkeit etwa 12 %). Du gabelst Dame und Läufer.
- Nach 1.d4 d5 2.Sf3 Sf6 3.Lg5 Sc6 4.e3 Lf5 5.Ld3 Se4 6.Sc3 Sxg5 7.Sxg5: **7...Lg6?** Antwort: **8.Df3** (+3,8 für dich, Häufigkeit etwa 8 %). Du greifst f7 und d5 zugleich an.
