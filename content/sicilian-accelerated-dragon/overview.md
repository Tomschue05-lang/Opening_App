> Der beschleunigte Drache stellt den Läufer nach g7, ohne vorher ...d6 zu spielen. Das gesparte Tempo brauchst du für den Schlag ...d5 in einem Zug.

## Die Idee
Läufer g7 und Springer c6 greifen den Sd4 sofort an. Lässt Weiß es zu, folgt ...d5, und du stehst mindestens gleich. Verhindert Weiß ...d5 mit Lc4 oder c4, findest du Tricks auf e4 oder tauschst Figuren.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.f3 O-O 8.Qd2 d5
pfeile: [%cal Gd5e4,Gg7d4,Gc6d4]
text: Im normalen Drachen brauchst du zwei Züge für ...d5, hier nur einen.
```

## Welche Antwort, welcher Plan
- **7.Lc4:** rochieren, dann ...a5. Nach f3 kommt ...Db6 mit ...Sxe4.
- **7.f3:** rochieren, dann ...d5 in einem Zug.
- **7.Sxc6 mit e5:** ...Sg8 und danach e5 angreifen.
- **7.Dd2:** sofort ...Sg4, der Le3 hat kein gutes Feld.
- **5.c4:** Springer tauschen, ...Le6 und ...a5.
- **5.Sxc6:** mit dem b-Bauern nehmen und ...d5 vorbereiten.

## Bauernhebel
- **...d5** ist dein wichtigster Hebel. Prüfe ihn in jedem Zug.
- **...a5** und **...a4** jagen den Lb3 oder greifen die Kette b3 und c4 an.
- **...b5** gewinnt Raum, wenn Weiß ruhig spielt.
- Weiß will mit **e5** deinen Springer vertreiben oder mit **c4** das Feld d5 sperren.

## Wohin die Figuren gehören
- **Königsläufer** nach **g7**, er greift d4 und b2 an.
- **Dame** nach **b6** gegen b2 und d4 oder nach **a5** gegen a2 und c3.
- **Königsspringer** nach **f6**, oft weiter nach **g4** oder **e4**.
- **Damenläufer** nach **e6**, in der Maróczy-Bindung gegen c4.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.Bc4 O-O 8.f3 Qb6
pfeile: [%cal Gf6e4,Gb6b2,Gb6d4,Gg7d4]
text: Das Muster zum Merken: Die Dame greift an, und ...Sxe4 öffnet den Läufer.
```

## Wichtige Felder
- **d4**: Zähle bei jedem Zug, wie oft es angegriffen und gedeckt ist.
- **d5**: Hier schlägst du zu.
- **e4**: Fehlt der Schutz, nimmt dein Springer.
- **g4**: Ohne f3 oder h3 jagst du von hier den Le3.

## Stärken
- Weiß verliert schnell Material, wenn er wie im normalen Drachen spielt.
- Du vermeidest viele scharfe Linien des Jugoslawischen Angriffs.
- Die Pläne wiederholen sich: d4 angreifen, ...d5 spielen.

## Schwächen
- Gegen 5.c4 hast du weniger Raum und brauchst Geduld.
- Ohne ...d6 kann Weiß früh e5 spielen.
- Nach ...e6 werden d6 und f6 schwach.

## Langfristige Chancen
- In der Maróczy-Bindung helfen dir getauschte Figuren und die a-Linie.
- Nach ...bxc6 hast du mehr Bauern in der Mitte und die b-Linie.
- Im Endspiel bleibt dein Läufer auf der langen Diagonale stark.

## Risiken
- Spiele nicht ...e6: Der Springer kommt über b5 nach d6.
- Nimm nach f3 und ...d5 nie auf e4 oder c6, bevor du die offene d-Linie geprüft hast.
- Ziehe nach e5 den Springer nicht nach h5, dort wird er mit g4 gefangen.

## Praxis statt Engine
Die Engine gibt Weiß mit 5.c4 einen kleinen Vorteil. Bis 1800 Elo spielen die meisten aber 5.Sc3 und danach Züge aus dem normalen Drachen. Genau dagegen wirken deine Tricks.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.Lc4 0-0 8.0-0 Sxe4 9.Sxe4 d5 10.Sxc6 bxc6: **11.Lxd5?** Antwort: **11...cxd5** (+2,1 für dich, Häufigkeit etwa 43 %). Der Se4 hängt immer noch, und ...d4 droht die nächste Gabel.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.Lc4 0-0 8.f3 Db6 9.Lb3 Sxe4: **10.fxe4?** Antwort: **10...Lxd4** (+1,0 für dich, Häufigkeit etwa 52 %). Du behältst einen Bauern mehr, und der weiße König bleibt in der Mitte.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.Lc4 0-0 8.f3 Db6 9.Lb3 Sxe4: **10.Sxe4?** Antwort: **10...Lxd4** (+1,8 für dich, Häufigkeit etwa 21 %). Der Springer deckt d4 nicht mehr.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.Lc4 0-0 8.Dd2 Sg4: **9.Lf4?** Antwort: **9...Sxd4** (+5,0 für dich, Häufigkeit etwa 17 %). Ohne den Le3 ist der Springer nur einmal gedeckt.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.Lc4 0-0 8.Lb3 a5: **9.Dd2?** Antwort: **9...a4** (+0,9 für dich, Häufigkeit etwa 22 %). Der Läufer wird abgelenkt, danach fällt e4.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.f3 0-0 8.Dd2 d5 9.exd5 Sxd5 10.Sxd5 Dxd5: **11.0-0-0?** Antwort: **11...Dxa2** (+5,5 für dich, Häufigkeit etwa 29 %). Der Bauer ist weg, und der Sd4 fällt auch.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.f3 0-0 8.Dd2 d5 9.0-0-0 dxe4: **10.Sxe4?** Antwort: **10...Sxe4** (+1,8 für dich, Häufigkeit etwa 31 %). Nach 11.fxe4 Lxd4 hast du eine Figur mehr.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.Dd2 Sg4: **8.0-0-0?** Antwort: **8...Sxe3** (+1,1 für dich, Häufigkeit etwa 18 %). Danach gewinnst du auf d4 Turm gegen Leichtfigur.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.c4 Sf6 6.Sc3 d6 7.Le2 Sxd4 8.Dxd4 Lg7 9.Le3 0-0 10.Dd2 Le6: **11.Lh6?** Antwort: **11...Lxh6** (+0,4 für dich, Häufigkeit etwa 56 %). Die Dame steht danach am Rand, und c4 wird schwach.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.c4 Sf6 6.Sc3 d6 7.Le2 Sxd4 8.Dxd4 Lg7 9.Lg5 0-0 10.Dd2 Le6: **11.b3?** Antwort: **11...Sxe4** (+3,0 für dich, Häufigkeit etwa 9 %). Der Lg7 gewinnt den Turm a1.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Lb5 Lg7 6.Lxc6 dxc6: **7.Le3?** Antwort: **7...c5** (+2,6 für dich, Häufigkeit etwa 52 %). Der Springer muss weg, und b2 fällt.
