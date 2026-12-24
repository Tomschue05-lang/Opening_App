> Statt d5 mit einem Bauern zu decken, greifst du mit Figuren an. Fast jeder deiner Züge zielt auf d4.

## Die Idee
Du stellst den Springer nach c6, den Läufer nach g4 und spielst früh ...dxc4 oder ...e5. Weiß bekommt oft das Läuferpaar und die größere Mitte. Du bekommst Tempo, offene Linien und einen weißen König ohne sicheres Zuhause.

```brett
züge: 1.d4 d5 2.c4 Nc6 3.Nf3 Bg4
pfeile: [%cal Gc6d4,Gg4f3]
text: Das Grundmuster: Der Springer greift d4 an, der Läufer fesselt den Verteidiger.
```

## Welche Antwort, welcher Plan
- **3.Sc3:** ...dxc4 und ...Sf6, nach e4 kommt ...Lg4.
- **3.Sf3:** ...Lg4, nach cxd5 zuerst ...Lxf3.
- **3.cxd5:** ...Dxd5 und ...e5, nach Sc3 kommt ...Lb4.
- **3.e3:** sofort ...e5.
- **4.d5:** ...Se5, der Springer deckt c4.

## Bauernhebel
- **...e5** ist dein wichtigster Zug und öffnet die Mitte.
- **...dxc4** nimmt, sobald d4 schwach gedeckt ist.
- **...e6** greift den vorgerückten Bauern d5 an.
- **...f5** startet nach geschlossener Mitte den Angriff.
- Weiß hofft auf **e4** und **d5**.

## Wohin die Figuren gehören
- **Damenspringer** nach **c6**, nach d5 weiter nach **e5** oder **a5**.
- **Damenläufer** nach **g4**.
- **Königsläufer** nach **b4**, um c3 zu fesseln.
- **Dame** nach **d5**, solange Sc3 sie nicht vertreiben kann.

```brett
züge: 1.d4 d5 2.c4 Nc6 3.Nc3 dxc4 4.Nf3 Nf6 5.e4 Bg4 6.Be3 e6 7.Bxc4 Bb4 8.Qc2 O-O
pfeile: [%cal Gg4f3,Gb4c3,Gf6e4,Gc6d4]
text: Deine Zielstellung: Vier Figuren drücken auf d4 und e4.
```

```brett
züge: 1.d4 d5 2.c4 Nc6 3.Nc3 dxc4 4.Nf3 Nf6 5.e4
pfeile: [%cal Rd4d5,Re4e5,Rf1c4]
text: Der Plan des Gegners: volle Mitte, c4 zurückholen und deine Springer mit d5 oder e5 jagen.
```

## Wichtige Felder
- **d4**: der Bauer, den du ständig angreifst.
- **e5**: hierhin stößt dein e-Bauer vor, hierhin flieht dein Springer.
- **c2**: von d4 oder b4 aus droht deine Springergabel.
- **a4**: von hier droht das weiße Damenschach.

```brett
züge: 1.d4 d5 2.c4 Nc6 3.cxd5 Qxd5 4.Nc3 Qxd4 5.Qxd4 Nxd4 6.Nd5 Kd8 7.Bf4 Nc2+
pfeile: [%cal Gc2e1,Gc2a1]
text: Das Motiv, das immer wiederkommt: Der Springer auf d4 springt mit Gabel nach c2.
```

## Stärken
- Viele Gegner kennen nur ruhige Damengambit-Stellungen.
- Natürliche Züge wie Sc3 oder e4 verlieren oft d4.
- Du entwickelst dich schnell und mit Drohungen.

## Schwächen
- Du gibst oft das Läuferpaar ab.
- Weiß bekommt bei genauem Spiel etwas Vorteil.
- Dein Springer c6 kann mit d5 gejagt werden.

## Langfristige Chancen
- Nach gxf3 bleibt der weiße König lange unsicher.
- In geschlossenen Stellungen sind deine Springer so gut wie die Läufer.
- Ein weißer Einzelbauer auf d4 ist im Endspiel ein Ziel.

```brett
züge: 1.d4 d5 2.c4 Nc6 3.Nf3 Bg4 4.cxd5 Bxf3 5.gxf3 Qxd5 6.e3 e5 7.Nc3 Bb4 8.Bd2 Bxc3 9.bxc3 Qd6
pfeile: [%cal Gg8e7,Ge5d4,Ge8g8]
text: Der Handel: Weiß hat Läuferpaar und Mitte, du die gesündere Königsstellung.
```

## Risiken
- Zieh den Läufer nicht nach **b4**, wenn **Da4+** ihn gewinnt.
- Spring nach d5 nicht nach **b4**, auch dort kommt **Da4+**.
- Nimm d4 nicht mit dem Springer, solange die weiße Dame auf d4 zurückschlagen kann.

```brett
züge: 1.d4 d5 2.c4 Nc6 3.Nc3 dxc4 4.d5 Nb4 5.Qa4+
pfeile: [%cal Ra4e8,Ra4b4]
text: Der häufigste Fehler: Das Schach auf a4 gewinnt den Springer. Richtig ist 4...Se5.
```

## Praxis statt Engine
- Stockfish gibt Weiß einen kleinen Vorteil, unter 1800 Elo entscheidet meist die Taktik.
- Merke dir zuerst: **...Lg4**, **...e5** und die Gabel auf **c2**.
- Tauschst du auf f3, spiel danach auf Angriff und nicht auf Abwarten.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 d5 2.c4 Sc6 3.Sf3 Lg4 4.cxd5 Lxf3 5.gxf3 Dxd5: **6.e4?** Antwort: **6...Dxd4** (+1,2 für dich, Häufigkeit etwa 33 %). Weiß greift die Dame an und vergisst d4.
- Nach 1.d4 d5 2.c4 Sc6 3.Sf3 Lg4 4.cxd5 Lxf3 5.gxf3 Dxd5 6.e4 Dxd4: **7.Dxd4?** Antwort: **7...Sxd4** (+3,9 für dich, Häufigkeit etwa 79 %). Der Springer gabelt c2 und f3.
- Nach 1.d4 d5 2.c4 Sc6 3.Sc3 dxc4 4.d5 Se5 5.e4 e6 6.f4 Sd3+ 7.Lxd3 cxd3 8.Dxd3 exd5: **9.Sxd5?** Antwort: **9...c6** (+5,0 für dich, Häufigkeit etwa 40 %). Der Springer ist an die Dame d3 gefesselt.
- Nach 1.d4 d5 2.c4 Sc6 3.Sf3 Lg4 4.cxd5 Lxf3 5.gxf3 Dxd5 6.e3 e5 7.Sc3 Lb4 8.Ld2 Lxc3: **9.Lxc3?** Antwort: **9...exd4** (+1,3 für dich, Häufigkeit etwa 85 %). d4 fällt, und f3 hängt auch.
- Nach 1.d4 d5 2.c4 Sc6 3.Sc3 dxc4 4.Sf3 Sf6 5.Da4 Sd5 6.Dxc4 Sdb4 7.Db3 Le6: **8.Dd1?** Antwort: **8...Sxd4** (+2,5 für dich, Häufigkeit etwa 55 %). Danach droht die Gabel auf c2.
- Nach 1.d4 d5 2.c4 Sc6 3.Sc3 dxc4 4.e3 e5 5.Lxc4 exd4 6.exd4 Dxd4: **7.Dxd4?** Antwort: **7...Sxd4** (+1,8 für dich, Häufigkeit etwa 58 %). Du behältst den Mehrbauern.
- Nach 1.d4 d5 2.c4 Sc6 3.Sc3 dxc4 4.Sf3 Sf6 5.e4 Lg4 6.d5 Se5: **7.Sxe5?** Antwort: **7...Lxd1** (+3,9 für dich, Häufigkeit unter 10 %). Der Bauer c4 sperrt das Schach auf b5.
- Nach 1.d4 d5 2.c4 Sc6 3.c5 e5 4.e3 Sf6 5.Sf3 e4: **6.Se5?** Antwort: **6...Sxe5** (+2,0 für dich, Häufigkeit etwa 35 %). Nach dxe5 greift ...Sg4 den Bauern an.
- Nach 1.d4 d5 2.c4 Sc6 3.Sc3 dxc4 4.d5 Se5 5.f4 Sg4 6.e4 e5: **7.h3?** Antwort: **7...Dh4+** (+4,4 für dich, Häufigkeit etwa 27 %). Der weiße König muss in die Mitte.
- Nach 1.d4 d5 2.c4 Sc6 3.g3 dxc4 4.Lg2 Sxd4 5.Da4+ Ld7 6.Dxc4 Lb5: **7.Db4?** Antwort: **7...Sc2+** (Gewinn für dich, Häufigkeit etwa 18 %). Nach Kf1 folgt ...Dd1+ und Matt.
- Nach 1.d4 d5 2.c4 Sc6 3.cxd5 Dxd5 4.e4 Dxd4 5.Dxd4 Sxd4: **6.Le3?** Antwort: **6...Sc2+** (+4,7 für dich, Häufigkeit etwa 18 %). Der Springer gabelt König und Turm.
- Nach 1.d4 d5 2.c4 Sc6 3.Sc3 dxc4 4.Sf3 Sf6 5.e4 Lg4 6.Le3 e6 7.Lxc4 Lb4 8.Dc2 0-0: **9.Le2?** Antwort: **9...Lxf3** (+2,1 für dich, Häufigkeit etwa 16 %). Danach nimmst du d4.
