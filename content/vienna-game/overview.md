> Springer c3, Läufer c4, danach f4: Du zielst auf f7 und behältst den f-Bauern frei, weil der Königsspringer noch wartet. Nimmt Schwarz auf e4, drohst du mit Dh5 sofort Matt.

## Die Idee
Mit 2.Sc3 deckst du e4 und lässt den Weg für den f-Bauern offen. Der Läufer auf c4 greift f7 an. Spielt Schwarz ruhig, kommt der Hebel f4. Spielt Schwarz gierig oder ungenau, trifft deine Dame von h5, g4 oder f3.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.Bc4 Nxe4 4.Qh5
pfeile: [%cal Gh5f7,Gc4f7,Gh5e5]
text: Matt auf f7 und Angriff auf e5 zugleich. Nur 4...Sd6 hält das Gleichgewicht.
```

## Drei Muster, die fast alles abdecken
- **3...Sxe4:** 4.Dh5, dann 5.Lb3. Du suchst Sd5 oder Sb5 gegen den Verteidiger auf d6.
- **3...Lc5 oder 3...Sc6 mit ...Lc5:** f4, Sf3, dann Sa4. So verschwindet der Läufer, der deine Rochade stört.
- **2...Sc6 und 3...Lc5:** 4.Dg4 greift das ungedeckte g7 an.

## Bauernhebel
- **f4** ist dein wichtigster Hebel. Er öffnet die f-Linie gegen f7.
- **f4-f5** sperrt den Lc8 aus, wenn du am Königsflügel angreifst.
- **c3 und d4** nimmt die Mitte, wenn der schwarze Lc5 getauscht ist.
- Schwarz sprengt mit **...d5**. Dann schlägst du mit exd5 und öffnest Linien für deine Läufer.

## Wohin die Figuren gehören
- **Königsläufer** auf **c4**, bei Angriff nach **b3**.
- **Damenspringer** nach **a4** gegen den Lc5, nach **d5** gegen eine Dame auf f6.
- **Königsspringer** nach **f3** nach dem Zug f4, sonst nach **e2**.
- **König** kurz, sobald der Lc5 weg ist. Nach ...exf4 passt auch die lange Rochade.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.Bc4 Nc6 4.d3 Bc5 5.f4 d6 6.Nf3 Bg4 7.Na4
pfeile: [%cal Ga4c5,Gf4e5,Ge1g1]
text: Sa4 tauscht den Läufer auf c5. Danach kannst du rochieren und auf der f-Linie spielen.
```

## Wichtige Felder
- **f7**: das Ziel von Läufer und Dame.
- **c7**: Dort landet dein Springer oft mit einer Gabel.
- **g1**: Solange ein Läufer auf c5 dorthin schaut, kannst du nach f4 nicht rochieren.
- **g7**: ungedeckt, sobald der schwarze Läufer f8 früh verlässt.

## Stärken
- Viele natürliche schwarze Züge verlieren sofort Material.
- Du brauchst wenig Theorie, der Plan f4 bleibt gleich.
- Schwarz kennt meistens nur das Wiener Gambit mit 3.f4.

## Schwächen
- Nach 3...Sxe4 4.Dh5 Sd6 steht es bei genauem Spiel ausgeglichen.
- Nach f4 ist die Diagonale zu deinem König offen.
- Mit ...Sa5 kann Schwarz deinen besten Läufer tauschen.

## Langfristige Chancen
- Die halb offene f-Linie gibt dir lange Druck auf f7.
- Tauscht Schwarz auf c3, hast du das Läuferpaar.

## Risiken
- In der Variante mit 6.Sb5 gewinnst du einen Turm, aber Schwarz bekommt dafür starken Angriff. Wer es ruhig mag, spielt 5.Dxe5+ mit Damentausch.
- Mit ...d5 kann der Lc8 plötzlich deine Dame auf g4 angreifen. Prüfe das vor jedem ruhigen Zug.

## Praxis statt Engine
Die Engine sieht Gleichstand. Bis 1800 Elo findet Schwarz den einzigen guten Zug 4...Sd6 aber selten, und danach warten weitere Fallen.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sc3 Sf6 3.Lc4 Sxe4 4.Dh5: **4...Df6?** Antwort: **5.Sxe4** (+4,3 für dich, Häufigkeit etwa 31 %). Du hast eine Figur mehr und greifst die Dame an.
- Nach 1.e4 e5 2.Sc3 Sf6 3.Lc4 Sxe4 4.Dh5: **4...g6?** Antwort: **5.Dxe5+** (+6,0 für dich, Häufigkeit etwa 18 %). Das Schach trifft auch den Springer auf e4 und den Turm auf h8.
- Nach 1.e4 e5 2.Sc3 Sf6 3.Lc4 Sxe4 4.Dh5 Sd6 5.Lb3: **5...Df6?** Antwort: **6.Sd5** (+3,8 für dich, Häufigkeit etwa 37 %). Der Springer greift die Dame und c7 an.
- Nach 1.e4 e5 2.Sc3 Sf6 3.Lc4 Sxe4 4.Dh5 Sg5 5.d4: **5...g6?** Antwort: **6.Dxg5** (+6,0 für dich, Häufigkeit etwa 40 %). Der Läufer c1 deckt die Dame, du hast eine Figur mehr.
- Nach 1.e4 e5 2.Sc3 Sc6 3.Lc4 Lc5 4.Dg4: **4...Df6?** Antwort: **5.Sd5** (+1,3 für dich, Häufigkeit etwa 48 %). Du lässt f2 fallen und jagst danach die schwarze Dame.
- Nach 1.e4 e5 2.Sc3 Sc6 3.Lc4 Lc5 4.Dg4 g6 5.Df3 Sf6 6.Sge2 0-0 7.d3: **7...d6?** Antwort: **8.Lg5** (+5,3 für dich, Häufigkeit etwa 58 %). Dame und Läufer greifen den Sf6 an, nur die schwarze Dame deckt ihn.
- Nach 1.e4 e5 2.Sc3 Sf6 3.Lc4 Lc5 4.d3 d6 5.f4 exf4 6.Lxf4: **6...Sg4?** Antwort: **7.d4** (+1,6 für dich, Häufigkeit etwa 43 %). Du greifst den Lc5 an und nimmst die ganze Mitte.
- Nach 1.e4 e5 2.Sc3 Lb4 3.Lc4 Lxc3 4.bxc3 Sf6 5.d3 d5 6.exd5 Sxd5 7.Sf3 Sc6 8.0-0: **8...Sxc3?** Antwort: **9.De1** (+1,7 für dich, Häufigkeit etwa 59 %). Die Dame greift den Springer an, danach fällt e5.
