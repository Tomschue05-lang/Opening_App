> Erst der Springer, dann die Mitte: Du reagierst auf Schwarz und spielst mit e4 oder d4 los.

## Die Idee
**1.Sc3** entwickelt eine Figur und verrät noch nichts. Danach greifst du die Mitte sofort an: Gegen **1...d5** kommt **2.e4**, gegen **1...e5** kommen **2.Sf3** und **3.d4**. Schwarz kennt diese Stellungen kaum und muss früh selbst denken. Benannt ist der Zug nach dem Niederländer Dirk van Geet.

```brett
züge: 1.Nc3 d5 2.e4
pfeile: [%cal Ge4d5,Gc3d5]
text: Du greifst d5 sofort an. Schwarz muss schlagen, vorrücken oder decken.
```

## Welche Antwort, welcher Plan
- **1...d5 2.e4 d4:** **Sce2** und **Sg3**, dazu **Lc4, d3, Sf3** und Rochade.
- **1...d5 2.e4 dxe4:** **Sxe4**, der Springer steht stark. Auf ...Sf6 tauschst du.
- **1...d5 2.e4 Sf6:** **e5** jagt den Springer.
- **1...e5:** **2.Sf3**, auf ...Sc6 folgt **3.d4**, der Napoleon-Angriff.
- **1...c5:** **2.d4** öffnet sofort die Mitte.
- **1...Sf6:** **2.e4** geht trotzdem, danach meist **e5**.
- **1...f5:** **2.e4** und **3.d3** als Gambit gegen den offenen König.

## Bauernhebel
- **e4** greift d5 an, dein erster Hebel.
- **d4** sprengt die Mitte nach ...e5 oder ...c5.
- **c3** greift einen Bauern auf d4 an.
- **f4** öffnet Linien, wenn du kurz rochiert hast.
- **e5** jagt einen Springer von f6.

```brett
züge: 1.Nc3 d5 2.e4 d4 3.Nce2 e5 4.Ng3 g6 5.Bc4 Bg7 6.d3 Ne7 7.Nf3 O-O 8.O-O
pfeile: [%cal Gc2c3,Gf3e5,Gc4f7]
text: Gegen die Kette d4 und e5 hilft c3. Der Läufer c4 zielt dabei auf f7.
```

## Wohin die Figuren gehören
- **Damenspringer** über **e2** nach **g3** oder direkt nach **e4**.
- **Königsläufer** nach **c4**, wenn f7 offen liegt, sonst nach **d3** oder **e2**.
- **Königsspringer** nach **f3**.
- **Dame** nach dem Tausch auf d4 ruhig in die Mitte, wenn kein Springer sie jagt.
- **König** kurz, nach frühem d4 oft lang.

```brett
züge: 1.Nc3 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nxd4 5.Qxd4 Nf6 6.e4 d6 7.Bg5 Be7 8.O-O-O
pfeile: [%cal Gf2f4,Ge4e5,Gd1d6]
text: Zielstellung im Napoleon-Angriff: f4 und e5 sprengen die Mitte, dein Turm steht schon da.
```

## Wichtige Felder
- **e4**: dein Springerfeld nach ...dxe4.
- **f7**: nur vom König gedeckt, hier schlägt Lc4 oder Dh5 ein.
- **e5**: Schwarz lässt diesen Bauern oft ungedeckt.
- **f5 und h5**: Dorthin schaut dein Springer von g3.

## Stärken
- Kaum Theorie, du kommst schnell ins eigene Spiel.
- Du entwickelst dich mit fast jedem Zug.
- Viele Gegner verlieren schon früh den Bauern e5.

## Schwächen
- Der Springer c3 steht deinem c-Bauern im Weg.
- Rückt Schwarz mit ...d4 vor, ziehst du den Springer mehrmals.

## Langfristige Chancen
- Nach Tausch auf f6 oder c6 bleiben Schwarz Doppelbauern.
- Tauschst du früh die Damen, steht der schwarze König oft auf d8.

## Risiken
- Nach **2...d4** gehört der Springer nach e2, nicht nach b5 oder d5.
- Viele Stellungen gehen in andere Openings über, etwa Caro-Kann oder Französisch.
- Bring deine Dame nach dxe4 und e5 nicht in Gefahr, sie braucht immer einen Rückweg.

```brett
züge: 1.Nc3 d5 2.e4 d4 3.Nce2 c5 4.Ng3 Nc6 5.Bc4 Nf6 6.d3 e6 7.Nf3 Be7 8.O-O
pfeile: [%cal Rb7b5,Ra7a6,Re6e5,Ge4e5]
text: Der Plan des Gegners: ...a6 und ...b5 jagen deinen Läufer. Bremse mit a4 oder spiel e5.
```

## Praxis statt Engine
- Lern zuerst **1...d5 2.e4** und **1...e5 2.Sf3**, das deckt die meisten Partien ab.
- Stockfish sieht 1.Sc3 etwa ausgeglichen. Unter 1800 Elo zählt, dass du die Stellungen kennst und dein Gegner nicht.
- Prüf nach jedem schwarzen Zug, ob **e5** oder **d4** noch gedeckt ist.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.Sc3 d5 2.e4 d4 3.Sce2 d3 4.cxd3 e5 5.Sf3: **5...Dxd3?** Antwort: **6.Sc3** (+2,6 für dich, Häufigkeit etwa 90 %). Der Läufer f1 greift jetzt die Dame an, dazu hängt e5.
- Nach 1.Sc3 d5 2.e4 Sf6 3.e5 Se4 4.Sce2 d4 5.c3 Sc6 6.Sxd4 Sxd4 7.Da4+: **7...Sc6?** Antwort: **8.Dxe4** (+2,3 für dich, Häufigkeit etwa 73 %). Der zweite Springer war ungedeckt.
- Nach 1.Sc3 c5 2.d4 Sf6 3.dxc5 e6 4.e4 Lxc5 5.e5 Sd5 6.Se4 Le7 7.c4: **7...Sb6?** Antwort: **8.Sd6+** (+4,0 für dich, Häufigkeit etwa 57 %). Schwarz muss den Läufer geben, und dein Bauer auf d6 lähmt ihn.
- Nach 1.Sc3 e5 2.Sf3 Sc6 3.d4 d6 4.dxe5 dxe5 5.Dxd8+: **5...Sxd8?** Antwort: **6.Sxe5** (+2,2 für dich, Häufigkeit etwa 51 %). Der Springer deckte e5.
- Nach 1.Sc3 e5 2.Sf3 Lc5 3.Sxe5 Lxf2+ 4.Kxf2: **4...Df6+?** Antwort: **5.Sf3** (+7,1 für dich, Häufigkeit etwa 50 %). Du blockst das Schach und hast eine Figur mehr.
- Nach 1.Sc3 d5 2.e4 dxe4 3.Sxe4 e5 4.Lc4 Le7 5.Dh5 g6 6.Dxe5: **6...Sf6?** Antwort: **7.Sxf6+** (+7,5 für dich, Häufigkeit etwa 41 %). Der Läufer e7 ist gefesselt und kann nicht nehmen.
- Nach 1.Sc3 d5 2.e4 e5 3.exd5 Sf6 4.Lc4 Lc5 5.Sf3 0-0 6.d3 Te8 7.0-0: **7...e4?** Antwort: **8.Sxe4** (+2,6 für dich, Häufigkeit etwa 37 %). Der Bauer war nicht genug gedeckt.
- Nach 1.Sc3 f5 2.e4 fxe4 3.d3 exd3 4.Lxd3 Sf6 5.Lg5 g6 6.h4 Lg7 7.h5: **7...Sxh5?** Antwort: **8.Txh5** (+6,0 für dich, Häufigkeit etwa 35 %). Nimmt Schwarz den Turm, kommt Dxh5+ mit starkem Angriff.
- Nach 1.Sc3 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sf3 d5 5.d4 Ld6 6.Lg5: **6...0-0?** Antwort: **7.Sxd5** (+4,2 für dich, Häufigkeit etwa 30 %). Der Springer f6 ist gefesselt.
- Nach 1.Sc3 g6 2.e4 Lg7 3.d4 c6 4.Sf3 d5 5.h3 dxe4 6.Sxe4 Sd7 7.Lc4: **7...e6?** Antwort: **8.Sd6+** (+5,5 für dich, Häufigkeit etwa 25 %). Der Springer schlägt danach auf f7 ein.
- Nach 1.Sc3 d5 2.e4 dxe4 3.Sxe4 e5 4.Lc4 Sc6 5.Sf3: **5...Lg4?** Antwort: **6.Lxf7+** (+2,7 für dich, Häufigkeit etwa 17 %). Nach Sfg5+ hängt der Läufer g4.
- Nach 1.Sc3 e5 2.Sf3 f6 3.e4 Lc5 4.d4 exd4 5.Sxd4: **5...Se7?** Antwort: **6.Dh5+** (+7,9 für dich, Häufigkeit etwa 14 %). Das Schach gewinnt den Läufer c5.
