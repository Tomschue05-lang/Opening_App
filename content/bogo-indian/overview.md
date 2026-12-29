> Du gibst sofort Schach, tauschst deinen dunklen Läufer und stellst danach deine Bauern auf dunkle Felder. Ein Plan reicht für fast alles.

## Die Idee
Der Läufer f8 steht sonst oft hinter eigenen Bauern. Mit ...Lb4+ tauschst du ihn früh ab. Danach sind ...d6 und ...e5 genau richtig: Die Bauern stehen auf Dunkel, dein Läufer c8 hat freie Bahn.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nf3 Bb4+ 4.Bd2 a5
pfeile: [%cal Ga5b4,Gd7d6,Ge6e5]
text: Dein Rezept: Läufer decken, dann ...d6 und ...e5.
```

## Welche Antwort, welcher Plan
- **4.Ld2:** ...a5, ...d6, ...0-0 und ...e5.
- **4.Sbd2:** ...b6 und ...Lb7, nach a3 tauschst du auf d2.
- **4.Sc3:** ...b6 und ...Lb7, der Springer c3 bleibt gefesselt.
- **4.Sfd2:** ...d5, Weiß hat Zeit verloren.
- **3.g3 oder 3.e3:** ebenfalls ...Lb4+.

## Bauernhebel
- **...e5** greift d4 an und ist dein wichtigster Zug.
- **...e4** gabelt oft Läufer d3 und Springer f3.
- **...c5** greift d4 an, wenn der Läufer auf b7 steht.
- **...a4** gewinnt Raum am Damenflügel.
- Weiß hofft auf **e4** und **b4**.

## Wohin die Figuren gehören
- **Königsläufer** nach **b4**, dort wird er meist getauscht.
- **Damenspringer** nach **d7**, danach gern nach **c5**.
- **Damenläufer** nach **b7**, sonst nach **g4**.
- **Königsturm** nach **e8**, hinter den e-Bauern.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nf3 Bb4+ 4.Bd2 a5 5.Nc3 O-O 6.e3 d6 7.Qc2 Nbd7 8.Bd3 e5 9.O-O Re8
pfeile: [%cal Ge5e4,Gb4c3]
text: Deine Zielstellung: Jetzt droht ...Lxc3 und dann die Gabel ...e4.
```

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nf3 Bb4+ 4.Nbd2 b6 5.a3 Bxd2+ 6.Qxd2 Bb7 7.e3 O-O 8.Be2 d6 9.O-O Nbd7 10.b4 Ne4
pfeile: [%cal Gb7e4,Ge4d2,Gf7f5]
text: Der zweite Plan: Läufer b7 und Springer beherrschen das Feld e4.
```

## Wichtige Felder
- **e4**: hier entscheidet sich, wer die Mitte hat.
- **c5**: dank ...a5 steht dein Springer dort sicher.
- **b4**: nach Lxb4 axb4 nimmt dein Bauer Weiß das Feld c3.
- **e5**: das Ziel deines e-Bauern.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nf3 Bb4+ 4.Bd2 a5 5.Bxb4 axb4
pfeile: [%cal Ga8a2,Gb4c3]
text: Schlägt Weiß auf b4, arbeitet dein Turm sofort und der Springer b1 verliert sein bestes Feld.
```

## Stärken
- Du lernst einen Aufbau statt vieler Zugfolgen.
- Früher Läufertausch macht deine Stellung leicht zu spielen.
- Weiß übersieht oft die Gabel auf e4.

## Schwächen
- Weiß hat etwas mehr Raum.
- Nach a3 und Lxd2 bekommt Weiß manchmal das Läuferpaar.
- Ohne dunklen Läufer musst du d6 im Auge behalten.

## Langfristige Chancen
- Die offene a-Linie bleibt bis ins Endspiel nützlich.
- In geschlossener Mitte sind deine Springer stärker als die Läufer.
- Doppelbauern auf c3 und c4 werden später zum Ziel.

## Risiken
- Zieh den Läufer nach a3 nicht nach **a5**, wenn **b4** ihn fängt.
- Spiel gegen g3 zuerst **...e5** und rochiere danach: Sonst fängt Weiß deinen Läufer mit **Lc1** und **a3**.
- Spring nicht nach **e4**, solange dein Läufer b4 ungedeckt ist.

```brett
züge: 1.d4 Nf6 2.c4 e6 3.Nf3 Bb4+ 4.Nbd2 b6 5.a3 Bxd2+ 6.Bxd2 Bb7 7.e3 O-O 8.Bd3 d6 9.O-O Nbd7 10.b4
pfeile: [%cal Rb4b5,Re3e4,Rd2c3]
text: Der Plan des Gegners: Raum mit b4, dann e4 und das Läuferpaar öffnen. Antworte mit ...e5.
```

## Praxis statt Engine
- Weiß steht meist nur minimal besser, der Plan zählt mehr als einzelne Züge.
- Passt gut zu Nimzo-Indisch: Dort spielst du ...Lb4 nach 3.Sc3.
- Merke dir zuerst: **...a5**, **...d6**, **...e5** und die Gabel **...e4**.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 Sf6 2.c4 e6 3.Sf3 Lb4+ 4.Ld2 a5 5.e3 0-0 6.Ld3 d6 7.0-0 Sbd7 8.Sc3 e5: **9.a3?** Antwort: **9...Lxc3** (+3,4 für dich, Häufigkeit etwa 30 %). Nach Lxc3 gabelt ...e4 Läufer und Springer.
- Nach 1.d4 Sf6 2.c4 e6 3.e3 Lb4+ 4.Sc3 b6 5.Ld3 Lb7: **6.Ld2?** Antwort: **6...Lxg2** (+4,7 für dich, Häufigkeit etwa 22 %). Bauer g2 und Turm h1 fallen.
- Nach 1.d4 Sf6 2.c4 e6 3.Sf3 Lb4+ 4.Ld2 a5 5.Sc3 0-0: **6.e4?** Antwort: **6...Lxc3** (+0,8 für dich, Häufigkeit etwa 21 %). Danach nimmst du auf e4.
- Nach 1.d4 Sf6 2.c4 e6 3.Sf3 Lb4+ 4.Sbd2 b6 5.Dc2 Lb7: **6.e4?** Antwort: **6...Lxe4** (+2,5 für dich, Häufigkeit etwa 11 %). Der Springer d2 ist gefesselt und kann nicht nehmen.
- Nach 1.d4 Sf6 2.c4 e6 3.Sf3 Lb4+ 4.Sbd2 b6 5.Dc2 Lb7 6.e4 Lxe4: **7.Ld3?** Antwort: **7...Lxf3** (+4,0 für dich, Häufigkeit etwa 58 %). Weiß verliert weiteres Material um d4.
- Nach 1.d4 Sf6 2.c4 e6 3.Sf3 Lb4+ 4.Ld2 a5 5.Sc3 0-0 6.e3 d6 7.Dc2 Sbd7 8.Ld3 e5 9.0-0 Te8: **10.a3?** Antwort: **10...Lxc3** (+4,0 für dich, Häufigkeit etwa 16 %). Danach kommt die Gabel ...e4.
- Nach 1.d4 Sf6 2.c4 e6 3.f3 d5 4.cxd5 exd5 5.Sc3 c5 6.e3 Sc6: **7.e4?** Antwort: **7...cxd4** (+3,3 für dich, Häufigkeit etwa 14 %). Der Springer c3 ist angegriffen, die Mitte fällt.
- Nach 1.d4 Sf6 2.c4 e6 3.Sf3 Lb4+ 4.Ld2 a5 5.Lxb4 axb4 6.e3 0-0 7.Ld3 d6 8.0-0 e5: **9.d5?** Antwort: **9...e4** (+5,0 für dich, Häufigkeit etwa 9 %). Der Bauer gabelt Läufer und Springer.
