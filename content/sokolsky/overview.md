> Ein Bauer nach b4, ein Läufer nach b2: Die lange Diagonale nach g7 ist deine Waffe.

## Die Idee
Mit **1.b4** nimmst du Raum am Damenflügel und machst **b2** für den Läufer frei. Dort zielt er auf **e5**, **g7** und **h8**. Greift Schwarz b4 an, gibst du den Bauern oft gern für den Mittelbauern e5. Der Zug heißt auch **Orang-Utan** oder Sokolsky-Eröffnung.

```brett
züge: 1.b4 e5 2.Bb2
pfeile: [%cal Gb2e5,Gb4b5]
text: Du greifst e5 an, statt b4 zu decken. Nimmt Schwarz b4, nimmst du e5.
```

## Welche Antwort, welcher Plan
- **1...e5:** **2.Lb2**. Auf 2...Lxb4 kommt **3.Lxe5**, auf 2...Sc6 kommt **3.b5**.
- **1...d5:** **Lb2, e3, Sf3, Le2, 0-0** und dann **c4**.
- **1...Sf6 und ...g6:** **Lb2, e3, c4** und Raum am Damenflügel.
- **1...c5:** **bxc5**. Du tauschst einen Flügelbauern gegen einen Mittelbauern.
- **1...a5:** **b5**, der Bauer nimmt Schwarz das Feld c6.
- **1...c6 mit ...Db6:** **a3**, danach **c4** und **c5**.

## Bauernhebel
- **b5** jagt einen Springer von c6 und engt Schwarz ein.
- **c4** greift d5 von der Seite an, dein wichtigster Hebel.
- **a4** stützt b5.
- **d4** greift e5 an oder nimmt die Mitte.
- **d3** fragt einen Bauern auf e4.

```brett
züge: 1.b4 d5 2.Bb2 Nf6 3.e3 e6 4.b5 Be7 5.Nf3 O-O 6.Be2 c5 7.O-O a6 8.a4
pfeile: [%cal Gc2c4,Gf3e5,Ga4b5]
text: Zielstellung gegen ...d5: Alles steht fest, jetzt kommt c4.
```

## Wohin die Figuren gehören
- **Damenläufer** nach **b2**, dort bleibt er.
- **Königsspringer** nach **f3**, später nach e5 oder d4.
- **Königsläufer** nach **e2**, er deckt b5.
- **Damenspringer** nach **c3** oder d2.
- **König** kurz rochieren.

```brett
züge: 1.b4 e5 2.Bb2 d6 3.e3 Nf6 4.c4 Be7 5.Nf3 O-O 6.Nc3 e4 7.Ng5 Bf5 8.Qc2
pfeile: [%cal Gg5e4,Gc3e4,Gc2e4]
text: Zielstellung gegen ...e4: Drei Figuren greifen den vorgerückten Bauern an.
```

## Wichtige Felder
- **g7 und h8**: Verlässt der Läufer f8 sein Feld zu früh, fällt hier ein Turm.
- **e5**: das Feld, um das sich die ersten Züge drehen.
- **c6**: Dein Bauer b5 nimmt es dem schwarzen Springer.
- **b4**: Zähl nach jedem schwarzen Zug, ob der Bauer noch gedeckt ist.

## Stärken
- Kaum ein Gegner ist vorbereitet.
- Ein Aufbau passt gegen fast alles.
- Die lange Diagonale bringt viele schnelle Gewinne.

## Schwächen
- Der Bauer b4 kostet manchmal ein Tempo.
- Du überlässt Schwarz zuerst die Mitte.

## Langfristige Chancen
- Raum am Damenflügel und die c-Linie bleiben bis ins Endspiel.
- Nach dem Tausch b4 gegen e5 oder c5 hast du einen Mittelbauern mehr.

## Risiken
- Gegen **...Lg4** nicht **h3** spielen, wenn e3 schon steht: Der Läufer schlägt die Dame.
- Lass den Läufer b2 nicht ungedeckt, wenn Schwarz ...Db6 spielt.
- Vergiss die Entwicklung am Königsflügel nicht.

```brett
züge: 1.b4 Nf6 2.Bb2 g6 3.e3 Bg7 4.c4 O-O 5.Nf3 d6 6.Be2 e5 7.O-O e4 8.Ne1
pfeile: [%cal Rf6g4,Rf8e8,Gd2d3,Ge1c2]
text: Der Plan des Gegners: ...e4 nimmt Raum für einen Königsangriff. Greif die Spitze mit d3 an.
```

## Praxis statt Engine
- Lern zuerst **1...e5 2.Lb2** mit den Fallen auf g7, danach den festen Aufbau gegen **1...d5**.
- Stockfish sieht Schwarz nach 1.b4 minimal vorn. Unter 1800 Elo spielt das keine Rolle.
- Prüf in jedem Zug, ob **Lxg7** geht.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.b4 c6 2.Lb2 Db6 3.a3 a5 4.c4 axb4 5.c5: **5...Dxc5?** Antwort: **6.axb4** (+5,1 für dich, Häufigkeit etwa 86 %). Dame und Turm a8 hängen zugleich.
- Nach 1.b4 d5 2.Lb2 Sf6 3.e3 Lg4 4.Le2 Lxe2 5.Dxe2 e6 6.Sf3: **6...Lxb4?** Antwort: **7.Db5+** (+2,4 für dich, Häufigkeit etwa 65 %). Schwarz deckt den Läufer mit ...Sc6, dann fällt b7.
- Nach 1.b4 e5 2.Lb2 d5 3.Lxe5: **3...Lxb4?** Antwort: **4.Lxg7** (+5,9 für dich, Häufigkeit etwa 57 %). Der Turm h8 fällt.
- Nach 1.b4 d5 2.Lb2 Lg4 3.h3 Lh5 4.Sf3 e6 5.c4: **5...Lxb4?** Antwort: **6.Lxg7** (+4,7 für dich, Häufigkeit etwa 44 %). Der Läufer f8 deckt g7 nicht mehr.
- Nach 1.b4 e6 2.Lb2: **2...Lxb4?** Antwort: **3.Lxg7** (+6,3 für dich, Häufigkeit etwa 34 %). Der Turm h8 fällt.
- Nach 1.b4 e5 2.Lb2 Sc6 3.b5 Sd4 4.e3: **4...Sxb5?** Antwort: **5.Lxb5** (+5,6 für dich, Häufigkeit etwa 26 %). Der Läufer f1 hat b5 gedeckt.
- Nach 1.b4 d5 2.Lb2 Sc6 3.b5: **3...Sb4?** Antwort: **4.a3** (+5,2 für dich, Häufigkeit etwa 24 %). Der Springer hat kein Feld mehr.
- Nach 1.b4 e5 2.Lb2 Sc6 3.b5 Sce7 4.Lxe5 Sg6 5.Lb2: **5...Lc5?** Antwort: **6.Lxg7** (+4,9 für dich, Häufigkeit etwa 23 %). Der Läufer f8 deckt g7 nicht mehr.
- Nach 1.b4 e5 2.Lb2 Lxb4 3.Lxe5: **3...Sc6?** Antwort: **4.Lxg7** (+6,0 für dich, Häufigkeit etwa 17 %). Schwarz greift an, aber der Turm h8 fällt.
- Nach 1.b4 e5 2.Lb2 Lxb4 3.Lxe5: **3...d6?** Antwort: **4.Lxg7** (+6,7 für dich, Häufigkeit etwa 16 %). Schwarz greift an, aber der Turm h8 fällt.
- Nach 1.b4 Sf6 2.Lb2 g6 3.e3 Lg7 4.c4 d5 5.cxd5: **5...Sxd5?** Antwort: **6.Lxg7** (+6,3 für dich, Häufigkeit etwa 16 %). Der Springer hat die Diagonale geöffnet.
- Nach 1.b4 d5 2.Lb2 Lf5 3.e3 e6 4.a3: **4...Ld6?** Antwort: **5.Lxg7** (+6,2 für dich, Häufigkeit etwa 13 %). Der Läufer f8 deckt g7 nicht mehr.
