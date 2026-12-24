> Ein fester Bauer auf e5, ein Springer auf c5. Du hältst die Mitte zu und greifst sie an, sobald Weiß sich festlegt.

## Die Idee
Du spielst **...Sf6, ...d6, ...e5**, dann **...Le7** und die kurze Rochade. Der Läufer steht bescheidener als im Königsindischen, dafür ist dein König sicherer. Weiß muss sich entscheiden: tauschen, vorstoßen oder die Spannung halten. Jede Wahl gibt dir einen klaren Plan.

```brett
züge: 1.d4 Nf6 2.c4 d6 3.Nc3 e5 4.Nf3 Nbd7 5.e4 Be7 6.Be2 O-O 7.O-O c6
seite: schwarz
pfeile: [%cal Ge5d4,Gd7e5,Gc6d5]
text: Der Grundaufbau: Der Springer d7 stützt e5, der Bauer c6 bewacht d5.
```

## Welche Antwort, welcher Plan
- **4.dxe5 dxe5 5.Dxd8+:** Der König nimmt und geht nach **c7**. Dort steht er ohne Damen gut.
- **4.d5:** ...Le7, Rochade, dann **...a5** und **...Sa6–c5**.
- **4.Sf3:** ...Sbd7, ...Le7, Rochade, ...c6. Danach **...a6** und **...b5**.
- **4.e4:** auf d4 tauschen, ...Sc6 jagt die Dame, der Läufer geht nach **g7**.
- **3.f3:** ...e5, auf d5 folgen **...Sh5** und **...f5**.
- **2.Sf3:** erst **...Sbd7**, dann ...e5. Sofort ...e5 verliert einen Bauern.
- **2.Sf3 mit Lf4:** ...Sbd7, ...g6 und ...Lg7, danach greift **...c5** an.

## Bauernhebel
- **...f5** greift e4 an, wenn Weiß mit d5 geschlossen hat.
- **...b5** greift c4 an, wenn die Mitte offen bleibt.
- **...exd4** öffnet die e-Linie, sobald dein Turm auf e8 steht.
- **...c6** nimmt d5 und greift später einen Bauern dort an.
- **...a5** ist kein Hebel, sichert aber deinem Springer c5.

```brett
züge: 1.d4 Nf6 2.c4 d6 3.Nc3 e5 4.Nf3 Nbd7 5.e4 Be7 6.Be2 O-O 7.O-O c6 8.Re1 a6 9.Bf1 b5
seite: schwarz
pfeile: [%cal Gb5c4,Gc8b7,Ge5d4]
text: Bleibt die Mitte offen, spielst du am Damenflügel: ...b5 greift c4 an.
```

## Wohin die Figuren gehören
- **Königsläufer** nach **e7**. Nach 4.e4 exd4 geht er besser nach **g7**.
- **Damenspringer** nach **d7**. Nach d5 führt sein Weg über **a6** nach **c5**.
- **Damenläufer** wartet, nach ...b5 geht er nach **b7**.
- **Dame** nach **c7**, sie stützt e5.
- **Turm** nach **e8**, gegen den Bauern e4.

```brett
züge: 1.d4 Nf6 2.c4 d6 3.Nc3 e5 4.d5 Be7 5.e4 O-O 6.Nf3 a5 7.Be2 Na6 8.O-O Nc5 9.Qc2 b6 10.b3 Ne8
seite: schwarz
pfeile: [%cal Gc5e4,Gf7f5,Gg7g6]
text: Zielstellung nach d5: Der Springer c5 sitzt fest, jetzt kommen ...g6 und ...f5.
```

## Wichtige Felder
- **e5**: Dein Bauer hier hält alles zusammen.
- **c5**: das beste Feld deines Springers, sobald Weiß d5 spielt.
- **e4**: hierauf richtest du Springer, Turm und später ...f5.
- **d6**: der Bauer hier braucht Schutz, wenn die d-Linie aufgeht.

## Stärken
- Immer dieselben ersten Züge, wenig Theorie.
- Der König steht sicher.
- Viele Gegner tauschen früh die Damen und stehen dann nicht besser.

## Schwächen
- Weiß hat mehr Raum.
- Der Läufer e7 steht oft hinter den eigenen Bauern.
- Wer keinen Hebel spielt, wird langsam eingeengt.

## Langfristige Chancen
- Nach dem Damentausch ist **d4** ein Loch im weißen Lager, wenn c4 und e4 stehen.
- Der Springer c5 ist im geschlossenen Endspiel oft stärker als ein Läufer.
- Tauschst du den Läufer e7 über **g5**, bleibt Weiß der schlechte Läufer.

## Risiken
- Spiel **...a5**, bevor der Springer nach c5 geht. Sonst jagt ihn b4.
- Zieh **...e5** nach 2.Sf3 nur vorbereitet durch ...Sbd7.
- Gegen g4 und h4 brauchst du Gegenspiel, nicht nur Verteidigung.

```brett
züge: 1.d4 Nf6 2.c4 d6 3.Nc3 e5 4.d5 Be7 5.e4 O-O 6.Be3 a5 7.f3 Na6 8.Qd2 h6
seite: schwarz
pfeile: [%cal Rg2g4,Rh2h4,Re1c1,Ga6c5]
text: Der Plan des Gegners: lange Rochade, dann g4 und h4. Du antwortest mit ...Sc5 und ...c6.
```

## Praxis statt Engine
- Lern zuerst drei Stellungen: **Damentausch**, **d5** und die **Hauptlinie mit ...c6**.
- Frag dich bei jedem weißen Zug: Ist die Mitte offen oder zu? Offen heißt ...b5, zu heißt ...f5.
- Stockfish gibt Weiß meist einen kleinen Vorteil. Unter 1800 Elo entscheidet, wer den Plan kennt.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 Sf6 2.c4 d6 3.Sc3 e5 4.dxe5 dxe5 5.e4 Dxd1+: **6.Sxd1?** Antwort: **6...Sxe4** (+3,3 für dich, Häufigkeit etwa 48 %). Der Springer deckt e4 nicht mehr.
- Nach 1.d4 Sf6 2.c4 d6 3.Sc3 e5 4.dxe5 dxe5 5.Sd5 Le6: **6.Lg5?** Antwort: **6...Sxd5** (+2,9 für dich, Häufigkeit etwa 29 %). Nach 7.Lxd8 Lb4+ holst du die Dame zurück und behältst eine Figur.
- Nach 1.d4 Sf6 2.c4 d6 3.Sc3 e5 4.Sf3 Sbd7 5.e4 Le7 6.Le2 0-0 7.0-0 c6 8.d5 Sc5: **9.b4?** Antwort: **9...Sfxe4** (+0,9 für dich, Häufigkeit etwa 26 %). Weiß greift den Springer an und lässt e4 hängen.
- Nach 1.d4 Sf6 2.Sf3 d6 3.e3 Sbd7 4.Ld3 e5: **5.c3?** Antwort: **5...e4** (+4,5 für dich, Häufigkeit etwa 19 %). Die Bauerngabel trifft Läufer und Springer.
- Nach 1.d4 Sf6 2.c4 d6 3.Sc3 e5 4.d5 Le7 5.e4 0-0 6.Sf3 a5 7.Le2 Sa6 8.0-0 Sc5: **9.Le3?** Antwort: **9...Scxe4** (+1,7 für dich, Häufigkeit etwa 19 %). Der Bauer e4 war nur einmal gedeckt.
- Nach 1.d4 Sf6 2.c4 d6 3.Sc3 e5 4.Sf3 Sbd7 5.dxe5 dxe5 6.e4 Lb4: **7.Ld3?** Antwort: **7...Sc5** (+1,6 für dich, Häufigkeit etwa 18 %). Du greifst d3 und e4 an.
- Nach 1.d4 Sf6 2.c4 d6 3.f3 e5 4.d5 Le7 5.e4 0-0 6.Sc3 Sh5 7.g3 f5: **8.Ld3?** Antwort: **8...f4** (+1,0 für dich, Häufigkeit etwa 15 %). Auf 9.g4 folgt das Schach ...Lh4+.
- Nach 1.d4 Sf6 2.Sf3 d6 3.e3 Sbd7 4.Ld3 e5: **5.0-0?** Antwort: **5...e4** (+4,1 für dich, Häufigkeit etwa 13 %). Wieder gewinnt die Gabel eine Figur.
- Nach 1.d4 Sf6 2.c4 d6 3.Sc3 e5 4.dxe5 dxe5 5.Lg5 Dxd1+: **6.Sxd1?** Antwort: **6...Se4** (+1,6 für dich, Häufigkeit etwa 12 %). Der Springer jagt den Läufer, ...Lb4+ droht.
- Nach 1.d4 Sf6 2.c4 d6 3.Sc3 e5 4.d5 Le7 5.e4 0-0 6.Sf3 a5 7.Le2 Sa6 8.0-0 Sc5: **9.a3?** Antwort: **9...Sfxe4** (+1,9 für dich, Häufigkeit etwa 10 %). Weiß bereitet b4 vor und verliert e4.
- Nach 1.d4 Sf6 2.c4 d6 3.Sc3 e5 4.d5 Le7 5.e4 0-0: **6.Lg5?** Antwort: **6...Sxd5** (+1,9 für dich, Häufigkeit etwa 8 %). Dein Läufer e7 greift g5 an.
- Nach 1.d4 Sf6 2.c4 d6 3.Sc3 e5 4.d5 Le7: **5.Lg5?** Antwort: **5...Sxd5** (+1,8 für dich, Häufigkeit etwa 7 %). Derselbe Abzug, einen Zug früher.
