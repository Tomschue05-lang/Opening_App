> Nimm auf d5 und jag die Dame mit Sc3: Jeder Angriff auf sie ist ein Tempo für deine Entwicklung.

## Die Idee
Nach 1.e4 d5 nimmst du mit 2.exd5. Holt Schwarz mit der Dame zurück, kommt 3.Sc3 mit Tempo. Die Dame geht nach a5, d6 oder d8, und du entwickelst schnell mit d4, Sf3 und den Läufern. Holt Schwarz mit 2...Sf6 zurück, nimmst du mit d4 und c4 das Zentrum.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3
pfeile: [%cal Gc3d5,Rd5a5,Rd5d6,Rd5d8]
text: 3.Sc3 greift die Dame an. Sie geht meist nach a5, d6 oder d8.
```

## Bauernhebel
- **d2-d4**: das Zentrum, bevor Schwarz ...e5 spielt.
- **c2-c4**: gegen 2...Sf6 vertreibst du den Springer von d5.
- **d4-d5**: Raumgewinn mit Tempo, oft gegen einen Springer auf c6.
- Schwarz spielt **...c6** und **...e6**: solide, aber passiv.

```brett
züge: 1.e4 d5 2.exd5 Nf6 3.d4 Nxd5 4.Nf3 g6 5.c4
pfeile: [%cal Gc4d5] [%csl Yd5]
text: Gegen 2...Sf6: c4 vertreibt den Springer, du hast zwei Bauern im Zentrum.
```

## Wichtige Felder
- **e5**: Vorposten für deinen Springer.
- **d5**: Steht dein Läufer auf d2, greift er nach Sd5 im Abzug die Dame auf a5 an.
- **b5**: gegen 3...Dd6 droht Sb5, darum spielt Schwarz oft ...a6.
- **f7**: Ziel deines Läufers auf c4.

## Stärken
- Du gewinnst Tempi gegen die Dame.
- Mehr Raum und freies Spiel für die Figuren.
- Typische Fallen, wenn Schwarz ungenau spielt.

## Schwächen
- Schwarz steht solide, ein großer Vorteil ist selten.
- Gegen 3...Da5 musst du die Fesselung ...Lb4 beachten.

## Langfristige Chancen
- Lange Rochade und Angriff mit g4 und h4.
- Ein Springer auf e5 drückt auf f7 und d7.
- Das Läuferpaar, wenn Schwarz ...Lxf3 spielt.

## Risiken
- Die Dame nicht planlos jagen: Entwicklung geht vor.
- Gegen Portugiesisch 3...Lg4 nicht gierig werden, erst sicher rochieren.

## Praxis statt Engine
Stockfish gibt dir rund +0,7. Der Vorteil ist Entwicklung: Greif die Dame mit Figurenzügen an und rochiere schnell, statt Bauern zu jagen.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 d5 2.exd5 Dxd5 3.Sc3 Dd6 4.d4 Sf6 5.Sf3 c6 6.Se5 Sbd7 7.Sc4: **7...Db4?** Antwort: **8.a3** (+8,7 für dich, Häufigkeit etwa 19 %). Die Dame hat kein sicheres Feld.
- Nach 1.e4 d5 2.exd5 Dxd5 3.Sc3 Dd6 4.d4 Sf6 5.Sf3 c6 6.Se5 Sbd7 7.Sc4 Dc7 8.Df3: **8...e5?** Antwort: **9.dxe5** (+4,8 für dich, Häufigkeit etwa 36 %). Der Bauer greift den Sf6 an und ist vom Sc4 gedeckt.
- Nach 1.e4 d5 2.exd5 Dxd5 3.Sc3 Dd8 4.d4 Sf6 5.Sf3 Lg4 6.h3 Lxf3 7.Dxf3: **7...Dxd4?** Antwort: **8.Dxb7 Dd8 9.Dxa8** (+8,6 für dich, Häufigkeit etwa 18 %). b7 hängt mit Angriff auf den Turm.
- Nach 1.e4 d5 2.exd5 Dxd5 3.Sc3 Da5 4.d4 Sf6 5.Sf3 Lg4 6.h3 Lh5 7.g4 Lg6 8.Se5 e6 9.Lg2 c6 10.h4: **10...h6?** Antwort: **11.Sxg6 fxg6** (+4,0 für dich, Häufigkeit etwa 41 %). Danach sind e6 und g6 schwach.
