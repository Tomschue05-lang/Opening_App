> Gib den b-Bauern, nimm die Mitte. Jede schwarze Figur, die sich herauswagt, jagst du mit einem Bauern.

## Die Idee
Sizilianisch lebt vom Bauern **c5**, der d4 bewacht. Mit **2.b4** lockst du ihn weg. Nimmt Schwarz, gehört dir mit **d4** die ganze Mitte. Dazu öffnest du mit **a3** die a-Linie für Turm und Läufer.

```brett
züge: 1.e4 c5 2.b4 cxb4 3.a3 bxa3 4.Nxa3 Nc6 5.d4
pfeile: [%cal Ga3b5,Gd4d5,Gc1f4]
text: Dein Wunschbild: volle Mitte, offene a- und b-Linie und der Sprung nach b5.
```

## Welche Antwort, welcher Plan
- **3...d5:** die beste Verteidigung. **4.exd5 Dxd5 5.Sf3!**, erst danach axb4.
- **3...bxa3:** **Sxa3** und **d4**, danach springt der Springer nach **b5**.
- **3...e6:** **axb4 Lxb4**, dann jagt **c3** den Läufer und d4 folgt.
- **3...Sc6:** **axb4**. Auf ...Sxb4 kommen d4 und c3 mit Tempo.
- **3...Sf6:** **e5** jagt den Springer.
- **3...Da5:** Zuerst **Lb2**, das deckt a1. Bis dahin ist der a-Bauer gefesselt.
- **2...e6 oder 2...b6:** **bxc5** und eine gute Mitte ohne Opfer.
- **2...Sc6:** **b5** jagt den Springer.

## Bauernhebel
- **d4** ist der Zug, für den du opferst.
- **c3** jagt Läufer und Springer von b4 und stützt d4.
- **e5** jagt den Springer f6 und nimmt Schwarz den Platz.
- **d5** jagt den Springer c6.
- **h4** startet den Angriff, wenn Schwarz ...g6 gespielt hat.

```brett
züge: 1.e4 c5 2.b4 cxb4 3.a3 d5 4.exd5 Qxd5 5.Nf3 e5 6.axb4 Bxb4 7.c3
pfeile: [%cal Gc3b4,Gd1a4,Rb4d2]
text: Gegen ...d5: Du gewinnst Zeit gegen Dame und Läufer, danach kommt Da4+.
```

## Wohin die Figuren gehören
- **Damenspringer** über **a3** nach **b5**, er zielt auf c7.
- **Damenläufer** nach **b2**, **a3** oder **f4**.
- **Königsläufer** nach **d3**, er zielt auf h7.
- **Dame** nach **g4**, sobald der Läufer f8 weg ist.
- **Turm a1** bleibt stehen: Die offene a-Linie ist sein Arbeitsplatz.

```brett
züge: 1.e4 c5 2.b4 cxb4 3.a3 e6 4.axb4 Bxb4 5.c3 Be7 6.d4 Nf6 7.Bd3 d6 8.Ne2
pfeile: [%cal Ge1g1,Gf2f4,Gd3h7]
text: Zielstellung gegen ...e6: volle Mitte, dann Rochade und f4.
```

## Wichtige Felder
- **c7**: Ziel deines Springers b5, oft als Gabel.
- **d4**: Hier steht deine Mitte.
- **g7**: schwach, wenn der Läufer f8 auf a5 oder d6 steht.
- **e5**: Vorsicht vor ...De5+, wenn der Springer noch auf g1 steht.

## Stärken
- Die meisten Sizilianisch-Spieler kennen es nicht.
- Du bestimmst ab Zug 2, worum es geht.
- Einfache Pläne: Mitte nehmen, Figuren jagen.

## Schwächen
- Du hast einen Bauern weniger, manchmal zwei.
- Findet Schwarz **3...d5**, steht er etwas besser.
- Im Endspiel zählen die schwarzen a- und b-Bauern.

## Langfristige Chancen
- Der Druck auf der a- und b-Linie bleibt oft bis ins Endspiel.
- Holst du b4 zurück, ist deine Mitte ein echter Vorteil.

## Risiken
- **5.axb4?** nach 4...Dxd5 verliert: **...De5+** gewinnt den Turm a1.
- **5.Sc3?** nach 4...Dxd5 verliert: ...bxc3 nimmt die Figur.
- Tausche nicht alle Figuren ab, solange dir ein Bauer fehlt.

```brett
züge: 1.e4 c5 2.b4 cxb4 3.a3 d5 4.exd5 Qxd5
pfeile: [%cal Rd5e5,Gg1f3]
text: Der Plan des Gegners: ...De5+ mit Doppelangriff auf König und Turm. Darum kommt zuerst Sf3.
```

## Praxis statt Engine
- Lern zuerst **3...bxa3** und **3...d5**, dann das Ablehnen mit 2...e6.
- Stockfish gibt Schwarz nach 2.b4 nur einen kleinen Vorteil, etwa ein Drittel eines Bauern. Unter 1800 Elo entscheidet, wer die Pläne kennt.
- Fehlt dir der Angriff, hol den Bauern b4 zurück und spiel normal weiter.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.b4 cxb4 3.a3 bxa3 4.Sxa3 Sc6 5.d4 g6 6.d5: **6...Se5?** Antwort: **7.f4** (+3,5 für dich, Häufigkeit etwa 72 %). Der Springer hat kein gutes Feld mehr.
- Nach 1.e4 c5 2.b4 cxb4 3.a3 bxa3 4.Sxa3 Sc6 5.d4 g6 6.d5 Lg7 7.Le3: **7...Lxa1?** Antwort: **8.Dxa1** (+1,7 für dich, Häufigkeit etwa 58 %). Du greifst h8 an, und der Springer c6 hängt auch.
- Nach 1.e4 c5 2.b4 c4 3.Lxc4 e6 4.Lb2: **4...Lxb4?** Antwort: **5.Lxg7** (+6,2 für dich, Häufigkeit etwa 45 %). Der Turm h8 geht verloren.
- Nach 1.e4 c5 2.b4 cxb4 3.a3 Sc6 4.axb4 Sf6 5.b5: **5...Se5?** Antwort: **6.d4** (+2,7 für dich, Häufigkeit etwa 43 %). Erst läuft der eine Springer, dann mit e5 der andere.
- Nach 1.e4 c5 2.b4 cxb4 3.a3 e6 4.axb4 Lxb4 5.c3 La5 6.Dg4: **6...Df6?** Antwort: **7.Txa5** (+5,3 für dich, Häufigkeit etwa 40 %). Der Läufer a5 war ungedeckt.
- Nach 1.e4 c5 2.b4 cxb4 3.a3 bxa3 4.Sxa3 e6 5.d4 d5 6.Sb5: **6...a6?** Antwort: **7.Lf4** (+1,7 für dich, Häufigkeit etwa 39 %). Der Bauer a6 ist gefesselt, Sc7+ droht.
- Nach 1.e4 c5 2.b4 cxb4 3.a3 Sc6 4.axb4 Sxb4 5.d4 e6 6.c3 Sc6 7.d5: **7...Se5?** Antwort: **8.f4** (+1,7 für dich, Häufigkeit etwa 39 %). Du jagst den Springer mit jedem Bauernzug weiter.
- Nach 1.e4 c5 2.b4 cxb4 3.a3 e6 4.axb4 Sc6 5.b5: **5...Sd4?** Antwort: **6.c3** (+4,8 für dich, Häufigkeit etwa 36 %). Der Springer hat kein Feld.
- Nach 1.e4 c5 2.b4 d5 3.exd5 Dxd5 4.Sc3: **4...Dd8?** Antwort: **5.bxc5** (+1,3 für dich, Häufigkeit etwa 32 %). Du behältst einen Bauern und die offene b-Linie.
- Nach 1.e4 c5 2.b4 Sf6 3.e5: **3...Se4?** Antwort: **4.d3** (+3,0 für dich, Häufigkeit etwa 24 %). Der Springer findet kein Feld.
- Nach 1.e4 c5 2.b4 cxb4 3.a3 bxa3 4.Sxa3 Sc6 5.d4 e6 6.Sb5 d5 7.exd5: **7...Dxd5?** Antwort: **8.Sc7+** (+6,6 für dich, Häufigkeit etwa 21 %). Die Gabel gewinnt die Dame.
- Nach 1.e4 c5 2.b4 cxb4 3.a3 d5 4.exd5 Dxd5 5.Sf3 bxa3 6.Sxa3 Sf6 7.Sb5: **7...Sa6?** Antwort: **8.Txa6** (+2,2 für dich, Häufigkeit etwa 20 %). Nimmt Schwarz zurück, kommt die Gabel auf c7.
- Nach 1.e4 c5 2.b4 Sf6 3.e5 Sd5 4.bxc5 d6 5.Lb5+ Ld7 6.Lc4: **6...dxc5?** Antwort: **7.Lxd5** (+5,4 für dich, Häufigkeit etwa 16 %). Der Springer d5 war ungedeckt.
- Nach 1.e4 c5 2.b4 cxb4 3.a3 d5 4.exd5 Dxd5 5.Sf3 Sc6 6.axb4 Lg4 7.Sc3: **7...Lxf3?** Antwort: **8.Sxd5** (+3,8 für dich, Häufigkeit etwa 10 %). Auf ...Lxd1 folgt Sc7+ mit Gewinn des Turms.
