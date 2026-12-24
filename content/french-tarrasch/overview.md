> Deck e4 mit dem Springer auf d2: ...Lb4 fesselt nichts, und c3 bleibt frei für deinen Bauern.

## Die Idee
Gegen Französisch stört nach 3.Sc3 oft die Fesselung **...Lb4**. Mit **3.Sd2** gibt es sie nicht. Greift Schwarz mit ...c5 deine Mitte an, stützt du sie einfach mit **c3**. Dafür steht der Läufer c1 am Anfang im Weg.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 Nf6 4.e5 Nfd7 5.Bd3 c5 6.c3
pfeile: [%cal Gc3d4,Gd4e5,Gd3h7]
text: Deine Kette c3, d4, e5 steht fest. Der Läufer d3 schaut schon auf h7.
```

## Welche Antwort, welcher Plan
- **3...Sf6:** **4.e5** und die Kette mit **Ld3, c3, Se2**. Der andere Springer geht nach f3.
- **3...c5:** **4.exd5**. Nach ...exd5 spielst du gegen den **Isolani** d5.
- **4...Dxd5:** **Sgf3, Lc4** und Rochade. Den Bauern d4 holst du mit Sb3 zurück.
- **3...dxe4:** **Sxe4**, dann Sf3, Ld3 und Rochade. Du hast mehr Raum.
- **3...Le7:** **Ld3**, auf ...c5 nimmst du mit dxc5.
- **3...Sc6:** **Sgf3** und auf ...Sf6 **e5**.

## Bauernhebel
- **c3** stützt d4, dein wichtigster Zug.
- **exf6** beantwortet ...f6, danach ist e6 schwach.
- **dxc5** macht d5 zum Isolani.
- **f4 und f5** starten den Angriff, wenn Schwarz nicht auf d4 drückt.
- **h4 und h5** strafen ...g6 oder ...h6.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 c5 4.exd5 exd5 5.Ngf3 Nc6 6.Bb5 Bd6 7.dxc5 Bxc5 8.O-O Ne7 9.Nb3 Bd6 10.Re1
pfeile: [%cal Gb3d4,Gc1g5,Gb5c6]
text: Zielstellung gegen den Isolani: Dein Springer geht nach d4 und blockiert d5.
```

## Wohin die Figuren gehören
- **Damenspringer** von **d2** nach **f3** in der Kette, nach **b3** gegen den Isolani.
- **Königsspringer** nach **e2** in der Kette, sonst nach **f3**.
- **Königsläufer** nach **d3** gegen h7 oder nach **b5** gegen c6.
- **Damenläufer** nach **f4**, um den Läufer d6 zu tauschen.
- **König** kurz rochieren, der Turm kommt nach **e1**.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 Nf6 4.e5 Nfd7 5.Bd3 c5 6.c3 Nc6 7.Ne2 cxd4 8.cxd4 f6 9.exf6 Nxf6 10.Nf3 Bd6 11.O-O O-O 12.Bf4
pfeile: [%cal Gf4d6,Gf3e5,Ge2g3]
text: Zielstellung gegen ...f6: Du tauschst den Läufer d6 und bekommst das Feld e5.
```

## Wichtige Felder
- **e5**: dein Vorposten, sobald Schwarz ...f6 gespielt hat.
- **d4**: Blockadefeld gegen den Isolani d5.
- **e6**: die schwarze Dauerschwäche nach ...f6.
- **h7**: Ziel deines Läufers d3.

## Stärken
- Keine Fesselung, keine Doppelbauern, wenig zu merken.
- Du behältst eine feste Struktur in jeder Variante.
- Wartet Schwarz ab, bekommst du kostenlos Raum.

## Schwächen
- Der Springer auf d2 sperrt kurz den Läufer c1 und die Dame.
- Schwarz kann mit **3...c5** gleich um die Mitte kämpfen.

## Langfristige Chancen
- Im Endspiel gegen den Isolani hast du ein klares Ziel.
- Der schwarze Läufer c8 bleibt oft bis zum Schluss schlecht.

## Risiken
- Nimm in der Kette nicht mit **dxc5**, sonst fällt e5.
- Nach 4...Dxd5 5.Sgf3 cxd4 nicht sofort auf d4 nehmen: Die Dame nimmt den Springer.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2 Nf6 4.e5 Nfd7 5.Bd3 c5 6.c3 Nc6 7.Ne2 Qb6
pfeile: [%cal Rc5d4,Rc6d4,Rb6d4,Gd2f3]
text: Der Plan des Gegners: alles gegen d4. Mit Sf3 deckst du den Bauern rechtzeitig.
```

## Praxis statt Engine
- Lern zuerst die Kette nach **3...Sf6 4.e5** und das Spiel nach **3...c5 4.exd5**.
- Stockfish sieht Schwarz nach 3...c5 fast im Gleichgewicht. Deine Pläne sind trotzdem leichter zu spielen.
- Spielt Schwarz früh **...f6**, prüf immer zuerst **Dh5+**.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e6 2.d4 d5 3.Sd2 Le7 4.Ld3 c5 5.dxc5 Sf6 6.De2 a5 7.Sgf3: **7...Lxc5?** Antwort: **8.exd5** (+1,1 für dich, Häufigkeit etwa 87 %). Nach ...Dxd5 kommt Se4 mit Angriff auf c5.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 c5 4.exd5 cxd4 5.Lb5+ Ld7 6.dxe6: **6...Lxb5?** Antwort: **7.exf7+** (+3,1 für dich, Häufigkeit etwa 57 %). Der König muss ins Freie.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 Sf6 4.e5 Sfd7 5.Ld3 f6 6.Dh5+: **6...g6?** Antwort: **7.Lxg6+** (+4,2 für dich, Häufigkeit etwa 55 %). Nach ...hxg6 nimmt die Dame den Turm h8.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 dxe4 4.Sxe4 Dd5 5.Ld3 f5 6.Sg3: **6...Dxg2?** Antwort: **7.Sf3** (+4,3 für dich, Häufigkeit etwa 52 %). Die Dame ist fast gefangen.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 c5 4.exd5 Dxd5 5.Sgf3 cxd4 6.Lc4 Dd8 7.0-0 Sc6 8.Sb3: **8...e5?** Antwort: **9.Te1** (+2,4 für dich, Häufigkeit etwa 48 %). Der Bauer e5 ist an den König gefesselt.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 c5 4.exd5 Dxd5 5.Sgf3 cxd4 6.Lc4 Dh5 7.0-0: **7...Ld6?** Antwort: **8.Se4** (+2,7 für dich, Häufigkeit etwa 28 %). Du jagst den Läufer und bist weit voraus.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 dxe4 4.Sxe4 Dd5 5.Ld3: **5...Dxd4?** Antwort: **6.Lb5+** (+5,5 für dich, Häufigkeit etwa 28 %). Das Schach öffnet die d-Linie, die Dame fällt.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 c5 4.exd5 Dxd5 5.Sgf3 cxd4 6.Lc4 Dd6 7.0-0 Sf6 8.Sb3: **8...e5?** Antwort: **9.Te1** (+2,7 für dich, Häufigkeit etwa 25 %). Der Bauer e5 ist an den König gefesselt.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 c5 4.exd5 exd5 5.Sgf3 Sf6 6.Lb5+ Ld7 7.Lxd7+ Sbxd7 8.0-0: **8...cxd4?** Antwort: **9.Te1+** (+1,4 für dich, Häufigkeit etwa 25 %). Schwarz kommt nicht bequem zur Rochade.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 c5 4.exd5 Dxd5 5.Sgf3 cxd4 6.Lc4 Dd6 7.0-0: **7...e5?** Antwort: **8.Sxe5** (+5,7 für dich, Häufigkeit etwa 17 %). Nach ...Dxe5 gewinnt Te1 die Dame.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 b6 4.Sgf3 Lb7 5.Lb5+ Lc6 6.Ld3 dxe4 7.Sxe4: **7...f5?** Antwort: **8.Seg5** (+5,4 für dich, Häufigkeit etwa 12 %). Der Springer greift den schwachen Bauern e6 an.
- Nach 1.e4 e6 2.d4 d5 3.Sd2 dxe4 4.Sxe4 Le7 5.Sf3 Sf6 6.Sxf6+ Lxf6 7.Ld3: **7...Lxd4?** Antwort: **8.Sxd4** (+5,6 für dich, Häufigkeit etwa 12 %). Nach ...Dxd4 gewinnt Lb5+ die Dame.
