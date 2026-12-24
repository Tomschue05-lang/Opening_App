> Fessle c3, frag den Läufer g5 sofort und greif dann mit ...c5 die Mitte an.

## Die Idee
Du hältst **d5** wie im abgelehnten Damengambit, aber dein Läufer steht aktiv auf **b4** statt passiv auf e7. Er fesselt den Springer, der e4 vorbereiten will. So bekommst du feste Mitte **und** aktive Figuren.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Nf3 Bb4
seite: schwarz
pfeile: [%cal Gb4c3,Gf6e4,Gc7c5]
text: Die Grundstellung: c3 ist gefesselt, danach kommen ...Se4 oder ...c5.
```

## Welche Antwort, welcher Plan
- **5.Lg5:** immer **...h6**. Auf Lh4 folgt ...g5 und ...Se4, auf Lxf6 nimmst du mit der Dame.
- **5.cxd5:** ...exd5, danach ist der Läufer c8 frei. Lg5 beantwortest du wieder mit ...h6.
- **5.Da4+:** **...Sc6** deckt b4. Später stellt ...Ld7 die Dame.
- **5.Db3:** **...c5** deckt b4 und greift d4 an.
- **5.e3:** Rochade, dann **...c5** und ...dxc4.
- **5.Dc2, 5.Ld2 oder 5.Lf4:** Rochade, dann ...c5. Auf a3 tauschst du auf c3.
- **5.a3:** ...Lxc3+, Rochade, ...c5. Ziel sind die c-Bauern.
- **5.g3:** Rochade, dann nimmst du **c4**.

## Bauernhebel
- **...c5** ist dein wichtigster Hebel: Er greift d4 an und deckt oft b4.
- **...dxc4** kommt am besten, wenn der Läufer f1 schon gezogen hat.
- **...e5** kommt nach ...Sc6 und ...Ld6.
- **...h6 und ...g5** lösen die Fesselung durch Lg5.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Nf3 Bb4 5.Bg5 h6 6.Bh4 g5 7.Bg3 Ne4 8.Qc2 h5
seite: schwarz
pfeile: [%cal Gh5h4,Ge4g3,Gb4c3]
text: Der scharfe Weg: ...h4 droht den Läufer g3 zu fangen, c3 steht unter Druck.
```

## Wohin die Figuren gehören
- **Königsläufer** nach **b4**. Er tauscht sich auf c3 oder geht nach d6.
- **Königsspringer** nach **f6**, dann nach **e4**.
- **Dame** nach **f6**, wenn Weiß dort tauscht.
- **Damenläufer** nach **b7** oder **a6**, nach cxd5 exd5 nach **f5** oder **g4**.
- **Damenspringer** nach **c6** gegen Schachs auf a4, sonst nach **d7**.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Nf3 Bb4 5.cxd5 exd5 6.Bg5 h6 7.Bxf6 Qxf6 8.e3 O-O
seite: schwarz
pfeile: [%cal Gc7c5,Gc8f5,Gf6d4]
text: Zielstellung: rochiert, Läuferpaar, aktive Dame und der Hebel ...c5.
```

## Wichtige Felder
- **b4**: Dein Läufer steht dort oft ungedeckt. Schau bei jedem Damenzug von Weiß hin.
- **c3**: das Ziel deiner Figuren.
- **e4**: Vorposten für deinen Springer.
- **d4**: das Ziel von ...c5.

## Stärken
- Du stehst aktiver als in den klassischen Linien des Damengambits.
- Die Pläne wiederholen sich: ...h6, Rochade, ...c5.
- Fast jeder weiße Aufbau lässt dir Ausgleich.

## Schwächen
- Der Läufer b4 kann mit Da4+ oder Db3 angegriffen werden.
- Nach ...h6 und ...g5 ist dein Königsflügel offener.
- Ein Einzelbauer auf d5 will verteidigt sein.

## Langfristige Chancen
- Weiße Doppelbauern auf c3 und c4 bleiben im Endspiel schwach.
- Dein Läuferpaar wird stark, wenn sich die Mitte öffnet.
- Auch über **1...Sf6 2.c4 e6 3.Sf3 d5 4.Sc3 Lb4** kommst du in diese Stellung.

## Risiken
- Spielst du bei **Da4+** nicht ...Sc6, verlierst du den Läufer.
- Rochiere nicht kurz, nachdem du ...g5 und ...h5 gespielt hast.
- Zieh ...b6 nicht vor der Rochade: Da4+ trifft dann Läufer und Springer.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Nf3 Bb4 5.Qa4+ Nc6 6.e3 O-O 7.Bd2 dxc4 8.Bxc4 Bd6
seite: schwarz
pfeile: [%cal Rd2c3,Re1g1,Ge6e5,Gc6b4]
text: Der Plan des Gegners: Fesselung lösen und rochieren. Du stößt vorher ...e5.
```

## Praxis statt Engine
- Lern zuerst **5.Lg5 h6** mit beiden Läuferzügen, dann **5.cxd5** und **5.e3**.
- Stockfish sieht fast alle Linien ausgeglichen. Es gewinnt, wer die Pläne kennt.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Lb4 5.cxd5 exd5 6.Da4+ Sc6 7.Lg5 h6: **8.Lh4?** Antwort: **8...g5** (+0,9 für dich, Häufigkeit etwa 45 %). Danach springt ...Se4 mit Druck auf c3.
- Nach 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Lb4 5.Da4+ Sc6 6.Se5 Ld7 7.Sxd7 Dxd7: **8.Ld2?** Antwort: **8...Sxd4** (+1,3 für dich, Häufigkeit etwa 31 %). Du öffnest den Angriff auf die Dame a4 und gewinnst einen Bauern.
- Nach 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Lb4 5.Lg5 h6 6.Lxf6 Dxf6 7.Da4+ Sc6: **8.Se5?** Antwort: **8...Ld7** (+1,2 für dich, Häufigkeit etwa 30 %). c6 ist gedeckt und d4 hängt.
- Nach 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Lb4 5.Db3 c5 6.dxc5 Sc6: **7.Ld2?** Antwort: **7...d4** (+1,2 für dich, Häufigkeit etwa 17 %). Der Bauer jagt den Springer und nimmt Raum.
- Nach 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Lb4 5.Lg5 h6 6.Lxf6 Dxf6 7.Dc2 0-0: **8.e4?** Antwort: **8...Dg6** (+0,7 für dich, Häufigkeit etwa 17 %). Deine Dame greift e4 an, der Läufer c3.
- Nach 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Lb4 5.Se5 c5 6.e3 Sbd7: **7.Da4?** Antwort: **7...Se4** (+1,5 für dich, Häufigkeit etwa 15 %). c3 ist zweimal angegriffen.
- Nach 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Lb4 5.Lg5 h6 6.Lh4 g5 7.Lg3 Se4: **8.Da4+?** Antwort: **8...Sc6** (+0,6 für dich, Häufigkeit etwa 13 %). Das Schach entwickelt nur dich, c3 bleibt schwach.
- Nach 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Lb4 5.Da4+ Sc6 6.Se5 Ld7 7.Sxd7 Dxd7: **8.cxd5?** Antwort: **8...Sxd5** (+0,9 für dich, Häufigkeit etwa 13 %). Der Springer greift c3 an, und d4 hängt.
- Nach 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Lb4 5.Se5 c5: **6.Lg5?** Antwort: **6...Da5** (+1,6 für dich, Häufigkeit etwa 11 %). c3 fällt.
- Nach 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Lb4 5.Dc2 0-0 6.Lg5 h6: **7.h4?** Antwort: **7...hxg5** (+0,8 für dich, Häufigkeit etwa 11 %). Nimm die Figur, nach hxg5 rettet ...Se4 den Springer.
- Nach 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Lb4 5.cxd5 exd5 6.Dc2 0-0 7.Lg5 h6: **8.h4?** Antwort: **8...Lxc3+** (+2,9 für dich, Häufigkeit etwa 10 %). Erst c3 tauschen, dann den Läufer g5 nehmen.
- Nach 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Lb4 5.cxd5 exd5 6.Da4+ Sc6 7.e3 0-0: **8.Se5?** Antwort: **8...Lxc3+** (+1,1 für dich, Häufigkeit etwa 9 %). Nach bxc3 nimmst du e5 und springst nach e4.
