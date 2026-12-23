> Entwickle den Läufer nach c5, halte e5 und schlag mit ...d5 zurück, sobald du bereit bist.

## Die Idee
Du antwortest symmetrisch: ...e5, ...Sc6, ...Lc5. Spielt Weiß ruhig mit d3, baust du dich mit ...d6, ...h6 und ...0-0 auf. Stürmt Weiß mit d4, nimmst du auf d4 und gibst Schach auf b4.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.d3 Nf6 5.O-O d6 6.h3 h6 7.c3 O-O
pfeile: [%cal Ga7a6,Gc8e6,Rd3d4,Rb2b4]
seite: schwarz
text: Ruhiger Aufbau: ...a6 rettet deinen Läufer, ...Le6 fordert den Läufer c4.
```

## Bauernhebel
- **...d5**: dein Befreiungszug, im Greco-Gambit sofort mit Tempo.
- **...a6** oder **...a5**: bremst b4 und schafft dem Läufer ein Rückzugsfeld.
- Weiß spielt **d4** und **b4**, um deinen Läufer zu jagen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+ 7.Nc3 Nxe4 8.O-O Bxc3 9.bxc3 d5 10.Bd3 O-O
pfeile: [%cal Gc8f5,Gc6a5,Rf3e5] [%csl Yc4]
seite: schwarz
text: Greco-Gambit: Du hast einen Bauern mehr. Kämpfe um die weißen Felder.
```

## Wichtige Felder
- **a7**: Von dort zielt dein Läufer weiter auf f2.
- **d5**: Hier stoppst du das weiße Zentrum.
- **c4**: Nach dem Greco-Gambit ein Feld für deinen Springer.

## Stärken
- Klare Entwicklung und ein fester Punkt auf e5.
- Gegen 4.Lxf7+ behältst du eine Figur mehr.

## Schwächen
- f7 ist früh das Ziel von Lc4 und Sg5.
- In den ruhigen Linien hat Weiß meist leichte Initiative.

## Langfristige Chancen
- Der Mehrbauer aus dem Greco-Gambit zählt im Endspiel.
- Nach dem Abtausch auf d4 wird der isolierte Bauer zum Ziel.

## Risiken
- Im Møller-Angriff muss jeder Zug sitzen: 9...Lf6, dann ...Se7 und ...d6.
- Fesselt Weiß nach 4.Sc3 mit 8.Lg5 deinen Sf6, frag den Läufer erst mit ...h6, statt sofort auf f3 zu tauschen.

## Praxis statt Engine
Stockfish sieht nur +0,2 für Weiß. Unter 1800 Elo entscheidet nicht der Vorteil, sondern ob du Sg5 und den Angriff auf f7 rechtzeitig siehst.

## Fallen zum Bestrafen
Züge, die naheliegen und verlieren (mit Stockfish geprüft):

- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.c3 Sf6: **5.Sa3?** Antwort: **5...Sxe4 6.0-0 Lxa3 7.bxa3 d5** (+1,9 für dich).
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.c3 Sf6 5.d4 exd4: **6.Ld2?** Antwort: **6...Sxe4 7.cxd4 Sxd4 8.Le3 Se6** (+3,0 für dich).
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 La5: **6.h4?** Antwort: **6...Sf6 7.Dc2 0-0 8.0-0 h6** (+2,3 für dich).
