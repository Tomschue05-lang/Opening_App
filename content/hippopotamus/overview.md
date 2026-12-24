> Eine kleine Mauer auf der dritten eigenen Reihe, zwei Läufer auf langen Diagonalen. Du lässt Weiß kommen und schlägst zu, sobald ein Bauer zu weit vorrückt.

## Die Idee
Du spielst fast immer dieselben Züge: **...g6, ...Lg7, ...d6, ...e6, ...Se7, ...b6, ...Lb7, ...Sd7**, dazu ...h6 und ...a6. Kein Bauer überschreitet am Anfang die Mitte. Weiß findet kein Ziel, muss aber irgendwann vorstoßen. Dann öffnen sich deine Diagonalen.

```brett
züge: 1.e4 g6 2.d4 Bg7 3.Nf3 d6 4.Nc3 e6 5.Be2 Ne7 6.O-O b6 7.Be3 Bb7 8.Qd2 Nd7 9.Rad1 h6 10.Rfe1 a6
seite: schwarz
pfeile: [%cal Gb7e4,Gg7d4,Gd7c5]
text: Der fertige Nilpferd-Aufbau: Beide Läufer zielen auf die weiße Mitte, alle Einbruchsfelder sind gedeckt.
```

## Welche Antwort, welcher Plan
- **Weiß entwickelt sich ruhig (Sf3, Le2):** voller Aufbau, dann ...g5 oder ...c5.
- **Lc4:** ...e6 macht die Diagonale zu, auf Sg5 folgt ...h6.
- **Le3 und Dd2:** ...a6 und ...b5, denn Weiß will lang rochieren.
- **f4:** ...e6 und ...Se7 halten f5, dann sprengt ...c5.
- **c4 und e4:** kurz rochieren, dann ...c5, ...d5 oder ...Sc6 gegen d4.
- **Früher h-Bauer:** ...h5 stoppt ihn, ohne d4 kommt sofort ...d5.
- **London mit Lf4:** ...h6 und ...e5 jagen den Läufer.
- **Englisch und 1.Sf3 mit c4:** Weiß lässt die Mitte frei, also ...e5.

## Bauernhebel
- **...c5** greift d4 an und ist fast immer dein erster Hebel.
- **...f5** kommt, sobald Weiß mit d5 die Mitte schließt.
- **...d5** trifft einen Läufer auf c4 oder eine unfertige Mitte.
- **...g5** nimmt Raum, wenn Weiß nur wartet.
- **...b5** stürmt gegen die lange Rochade.

```brett
züge: 1.e4 g6 2.d4 Bg7 3.Nc3 d6 4.Be3 a6 5.Qd2 b5 6.O-O-O Nd7 7.f3 Bb7 8.h4 h5 9.Nh3 Rc8
seite: schwarz
pfeile: [%cal Gc7c5,Gb5b4,Gc8c1]
text: Weiß rochiert lang: Du stoppst h5 und öffnest mit ...c5 und ...b4 den Weg zum König.
```

## Wohin die Figuren gehören
- **Läufer** nach **g7** und **b7**, dort bleiben sie.
- **Königsspringer** nach **e7**, damit g7 und f7–f5 frei bleiben.
- **Damenspringer** nach **d7**, später nach f6 oder c5.
- **König** kurz rochieren, aber erst, wenn du weißt, wo Weiß angreift.
- **Dame** bleibt lange auf d8 oder geht nach e7.

```brett
züge: 1.e4 g6 2.d4 Bg7 3.Nc3 d6 4.f4 e6 5.Nf3 Ne7 6.Bd3 O-O 7.O-O b6 8.Be3 Bb7 9.Qe2 Nd7 10.Rad1 c5
seite: schwarz
pfeile: [%cal Gc5d4,Gg7d4,Gb7e4]
text: Zielstellung gegen f4: Der Hebel ...c5 trifft die breite Mitte.
```

## Wichtige Felder
- **d4** und **e4**: hierauf zielen deine Läufer.
- **e5**: stößt Weiß vor, zählst du sofort die Angreifer.
- **f5** und **d5**: ...e6 bewacht beide.
- **g4**: nach ...Sf6 ein gutes Sprungfeld gegen Le3.

## Stärken
- Ein Aufbau gegen fast alles, wenig Theorie.
- Gegner werden ungeduldig und stoßen zu früh vor.
- Du kannst auf beiden Seiten angreifen.

## Schwächen
- Weiß hat mehr Raum und steht bei gutem Spiel etwas besser.
- Wer zu lange wartet, wird langsam eingeschnürt.
- Der Tausch von g7 nimmt dir den besten Läufer.

## Langfristige Chancen
- Vorgerückte weiße Bauern werden im Endspiel zu Zielen.
- Nach ...cxd4 bekommst du die c-Linie.
- Gewinnst du d4 oder e5, leben beide Läufer auf.

## Risiken
- Spiel **...f5** nicht zu früh, sonst wird e6 schwach.
- Tausch nicht auf f3, wenn du auf e5 einen Bauern gewinnen kannst.
- Gegen h4–h5 immer rechtzeitig **...h5** oder ...h6 mit ...g5 bereithalten.

```brett
züge: 1.e4 g6 2.d4 Bg7 3.Nc3 d6 4.Be3 a6 5.Qd2 b5 6.f3 Nd7
seite: schwarz
pfeile: [%cal Re3h6,Rg2g4,Rh2h4,Gd7b6]
text: Der Plan des Gegners: Lh6 tauscht deinen Läufer, dann rollen g4 und h4.
```

## Praxis statt Engine
- Lern zuerst den Aufbau gegen **Sf3 mit Le2 oder Lc4**, dann **Le3 mit Dd2**.
- Merk dir eine Frage: Welcher Bauer ist gerade vorgerückt, und wie greife ich ihn an?
- Stockfish gibt Weiß meist etwa einen halben bis einen ganzen Bauern. Unter 1800 Elo zählt mehr, wer den Plan kennt.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 g6 2.d4 Lg7 3.Sf3 d6 4.Sc3 e6 5.Le2 Se7 6.0-0 b6 7.Le3 Lb7 8.Dd2 Sd7 9.e5 dxe5: **10.dxe5?** Antwort: **10...Sxe5** (+2,3 für dich, Häufigkeit etwa 78 %). Der Läufer b7 greift f3 an, e5 ist nicht zu halten.
- Nach 1.e4 g6 2.Lc4 Lg7 3.Df3 e6 4.d4 Lxd4 5.Se2 Lg7 6.Sbc3 Sc6: **7.0-0?** Antwort: **7...Se5** (+5,8 für dich, Häufigkeit etwa 39 %). Der Springer gabelt Dame und Läufer.
- Nach 1.e4 g6 2.d4 Lg7 3.Sc3 d6 4.Lg5 a6 5.Dd2 b5 6.0-0-0 Lb7 7.f4 Sd7 8.Sf3 c5: **9.d5?** Antwort: **9...Da5** (+0,7 für dich, Häufigkeit etwa 30 %). Die Diagonale g7 ist offen, ...b4 droht.
- Nach 1.e4 g6 2.Sc3 Lg7 3.g3 d6 4.Lg2 e6 5.d3 Se7 6.Le3 Sbc6 7.Dd2 Sd4: **8.Lh6?** Antwort: **8...Lxh6** (+4,3 für dich, Häufigkeit etwa 27 %). Nimmt die Dame, gabelt ...Sxc2+ König und Turm.
- Nach 1.e4 g6 2.Sf3 Lg7 3.Lc4 e6 4.0-0 Se7 5.d3 d5 6.exd5 exd5 7.Lb3 0-0: **8.Lg5?** Antwort: **8...Lxb2** (+1,1 für dich, Häufigkeit etwa 24 %). Der Läufer c1 deckte b2.
- Nach 1.e4 g6 2.Sc3 Lg7 3.g3 d6 4.Lg2 e6 5.d3 Se7 6.Le3 Sbc6 7.Dd2 Sd4 8.Td1 e5: **9.Sf3?** Antwort: **9...Lh3** (+1,7 für dich, Häufigkeit etwa 20 %). Der Läufer g2 ist überlastet.
- Nach 1.d4 g6 2.c4 Lg7 3.Sc3 d6 4.e4 e6 5.Ld3 Lxd4: **6.Le3?** Antwort: **6...Lxe3** (+2,5 für dich, Häufigkeit etwa 14 %). Danach gibt ...Dh4+ Schach.
- Nach 1.e4 g6 2.d4 Lg7 3.Sc3 d6 4.Lg5 a6 5.Dd2 b5 6.0-0-0 Lb7 7.f4 Sd7: **8.f5?** Antwort: **8...gxf5** (+1,0 für dich, Häufigkeit etwa 14 %). Weiß hat einen Bauern weniger und keinen Angriff.
- Nach 1.e4 g6 2.d4 Lg7 3.Sf3 d6 4.Lc4 e6 5.Sg5 h6: **6.Sxf7?** Antwort: **6...Kxf7** (+2,6 für dich, Häufigkeit etwa 12 %). Das Opfer bringt keinen Angriff, e6 hält.
- Nach 1.e4 g6 2.d4 Lg7 3.Sf3 d6 4.Lc4 e6 5.Sg5 h6 6.Sf3 Se7: **7.e5?** Antwort: **7...dxe5** (+1,7 für dich, Häufigkeit etwa 10 %). Nimmt der Springer, nimmt dein Läufer.
- Nach 1.e4 g6 2.d4 Lg7 3.Sc3 d6 4.Le3 a6 5.Dd2 b5: **6.Lh6?** Antwort: **6...Lxh6** (+6,4 für dich, Häufigkeit etwa 10 %). Nimmt die Dame, nimmt dein Springer g8.
- Nach 1.d4 g6 2.Lf4 Lg7 3.Sf3 d6 4.h4 c5 5.dxc5 Da5+ 6.Sbd2 Dxc5: **7.Se4?** Antwort: **7...Df5** (+3,6 für dich, Häufigkeit etwa 9 %). Die Dame greift Springer und Läufer an.
