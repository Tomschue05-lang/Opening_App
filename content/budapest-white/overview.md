> Deck e5 mit Lf4, gib den Bauern ohne Zögern zurück und behalte Läuferpaar und Raum.

## Die Idee
Schwarz opfert mit ...e5 einen Bauern und holt ihn mit ...Sg4 zurück. Du spielst Lf4, Sf3 und gegen ...Lb4+ Sbd2. Nach e3 und Le2 lässt du den Bauern auf e5 fallen und stehst etwas freier.

```brett
züge: 1.d4 Nf6 2.c4 e5 3.dxe5 Ng4 4.Bf4 Nc6 5.Nf3 Bb4+ 6.Nbd2 Qe7
pfeile: [%cal Ge2e3,Rg4e5,Rc6e5] [%csl Ye5]
text: Schwarz greift e5 dreimal an. Spiel ruhig e3.
```

## Bauernhebel
- **c4-c5**: nimmt Raum am Damenflügel.
- **b2-b4**: vergrößert den Raum, oft nach a3.
- **f2-f4**: vertreibt später den Springer von e5.
- Schwarz spielt **...d6** und **...a5** und bringt oft den Turm über a6.

```brett
züge: 1.d4 Nf6 2.c4 e5 3.dxe5 Ng4 4.Bf4 Nc6 5.Nf3 Bb4+ 6.Nbd2 Qe7 7.a3 Ngxe5
pfeile: [%cal Ge2e3,Re5d3] [%csl Rd3]
text: Achtung: 8.axb4 verliert, denn ...Sd3 ist matt. Spiele anders.
```

## Wichtige Felder
- **d5**: dein Vorposten für Dame oder Springer.
- **d3**: Hier droht Matt, wenn du nach a3 auf b4 schlägst.
- **e5**: Hier sammelt Schwarz seine Springer.

## Stärken
- Läuferpaar, wenn Schwarz auf d2 oder c3 tauscht.
- Gesunde Stellung ohne Zugeständnisse.

## Schwächen
- Der Vorteil ist klein, wenn Schwarz genau spielt.
- Nach 5.Sc3 und ...Lxc3+ hast du Doppelbauern.

## Langfristige Chancen
- Druck am Damenflügel mit b4 und c5.
- Gegen die Fajarowicz-Variante mit ...Se4 nimmt a3 das Schach auf b4.

```brett
züge: 1.d4 Nf6 2.c4 e5 3.dxe5 Ne4 4.a3 d6 5.Qc2 Nc5 6.exd6 Bxd6 7.b4 Ne6 8.Bb2
pfeile: [%cal Gg1f3,Gb2g7,Rd6h2]
text: Gegen ...Se4: b4 und Lb2 mit Blick auf g7.
```

## Risiken
- Spiele nicht automatisch a3 und dann axb4.
- Unterschätze den schwarzen Turm auf der h-Linie nicht.

## Praxis statt Engine
Stockfish gibt dir rund +0,7. Der Vorteil verschwindet, wenn du dich an den Bauern e5 klammerst: Gib ihn zurück und entwickle, dann bleibt dir mehr Raum.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 Sf6 2.c4 e5 3.dxe5 Sg4 4.Lf4 g5 5.Lg3: **5...Lc5?** Antwort: **6.h3** (+4,1 für dich, Häufigkeit etwa 21 %). Der Springer muss an den Rand, denn 6...Sxf2 7.Lxf2 kostet ihn.
- Nach 1.d4 Sf6 2.c4 e5 3.dxe5 Sg4 4.Lf4 Lb4+ 5.Sc3 Sc6 6.Sf3 De7 7.Dd5 Lxc3+ 8.bxc3: **8...0-0?** Antwort: **9.h3 Sh6 10.g4** (+2,9 für dich, Häufigkeit etwa 29 %). Der Springer steht auf h6 abseits.
- Nach 1.d4 Sf6 2.c4 e5 3.dxe5 Sg4 4.Lf4 Lb4+ 5.Sc3 Sc6 6.Sf3 De7 7.Dd5 Lxc3+ 8.bxc3 f6 9.exf6: **9...gxf6?** Antwort: **10.Dh5+ Df7 11.Dxg4** (+6,3 für dich, Häufigkeit etwa 10 %). Doppelangriff auf König und Sg4.
- Nach 1.d4 Sf6 2.c4 e5 3.dxe5 Sg4 4.Lf4 Lb4+ 5.Sc3 Sc6 6.Sf3 De7 7.Dd5: **7...Lc5?** Antwort: **8.e3** (+2,4 für dich, Häufigkeit etwa 10 %). e3 sperrt den Läufer aus, du behältst den Mehrbauern.
