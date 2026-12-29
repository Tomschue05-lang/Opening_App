> Im zweiten Zug lässt du e5 hängen und greifst e4 an. Weiß muss sofort rechnen, und viele Spieler greifen dabei daneben. Ehrlich dazu: Mit genauem Spiel steht Weiß besser, meist mit einem Bauern mehr.

## Die Idee
Du willst die weiße Mitte sprengen und die f-Linie öffnen. Nimmt Weiß auf f5, jagst du den Springer mit ...e4. Nimmt Weiß auf e5, kommt die Dame nach f6 und greift den Springer an.

```brett
züge: 1.e4 e5 2.Nf3 f5
pfeile: [%cal Gf5e4,Rf3e5,Re4f5]
text: Beide Seiten greifen an. Weiß muss sich zwischen e5 und f5 entscheiden.
```

## Welche Antwort, welcher Plan
- **3.Sxe5:** 3...Df6. Nimm nie sofort auf e4, denn 4.Dh5+ gewinnt Material.
- **3.exf5:** 3...e4 jagt den Springer. Danach kommen ...Sf6, ...c5 und ...d5.
- **3.Lc4:** 3...fxe4 4.Sxe5 Dg5 mit Doppelangriff auf e5 und g2.
- **3.d3:** 3...Sc6, ...Sf6 und dann ...d5.
- **3.Sc3:** 3...fxe4. Auf 4.Sxe4 kommt 4...d5, auf 4.Sxe5 der Zug 4...Sf6.
- **3.d4:** 3...fxe4 4.Sxe5 Sf6 und dann ...d6.

## Bauernhebel
- **...e4** vertreibt den Sf3 und gewinnt Raum.
- **...c5** und **...d5** bauen die Mitte auf, wenn der Springer auf d4 steht.
- **...c4** ist die Gabel gegen Springer b3 und Läufer d3.
- Weiß greift deine Mitte mit **d3** an.

## Wohin die Figuren gehören
- **Dame** nach **f6** gegen 3.Sxe5, nach **e7** gegen De2, nach **g5** gegen 3.Lc4.
- **Königsspringer** nach **f6**. Dort verhindert er Dh5+.
- **Damenläufer** nach **f5** oder **g4**, sobald der d-Bauer gezogen hat.
- **König** oft auf die Damenseite, weil die Diagonale e8 bis h5 offen ist.

```brett
züge: 1.e4 e5 2.Nf3 f5 3.exf5 e4 4.Nd4 Nf6 5.d3 c5 6.Nb3 exd3 7.Bxd3 d5 8.O-O c4
pfeile: [%cal Gc4d3,Gc4b3]
text: Das Muster zum Merken: Springer b3, Läufer d3, dein Bauer auf c4.
```

## Wichtige Felder
- **h5**: Von hier gibt die weiße Dame Schach. Prüfe Dh5+ vor jedem Zug.
- **e4**: Dein Bauer dort nimmt dem Springer f3 den Platz.
- **g2**: schwach, sobald der Lf1 nach c4 gezogen ist.
- **d5**: Hier landet der weiße Springer gern. Bewache das Feld.

## Stärken
- Fast niemand kennt die Theorie, und du bestimmst das Thema.
- Offene Linien und schnelle Angriffe.
- Dieselben Muster kommen in vielen Abspielen vor.

## Schwächen
- Die Diagonale e8 bis h5 ist vom zweiten Zug an offen.
- Nach 3.Sxe5 Df6 4.Sc4 oder 4.d4 d6 5.Sc4 steht Weiß bei genauem Spiel klar besser.
- Deine Dame zieht früh und kann angegriffen werden.

## Langfristige Chancen
- Tauschst du die Damen, ist dein König kein Ziel mehr und du hältst die Stellung oft.
- Die halboffene f-Linie gehört nach der Rochade deinem Turm.

## Risiken
- Ein vergessenes Dh5+ kostet meist sofort Material.
- Nimm im Abspiel 3.Lc4 nicht jeden Bauern: ...Dxh2 ist oft Zeitverlust.
- Spiel ...c4 erst, wenn d5 den Bauern deckt.

## Praxis statt Engine
Die Engine gibt Weiß nach 3.Sxe5 Df6 gut anderthalb Bauern Vorteil. Bis etwa 1500 Elo gehen viele Spieler aber falsch zurück oder nehmen zu viel. Für Blitz und Schnellschach ist das Gambit eine gute Überraschung, für lange Partien ein echtes Risiko.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 f5 3.Sxe5 Df6 4.d4 d6 5.Sf3 fxe4: **6.Lg5?** Antwort: **6...Dg6** (+3,3 für dich, Häufigkeit etwa 38 %). Der Lg5 und der Sf3 hängen zugleich.
- Nach 1.e4 e5 2.Sf3 f5 3.Sxe5 Df6 4.Sc4 fxe4 5.Sc3 Df7: **6.Sxe4?** Antwort: **6...d5** (+1,8 für dich, Häufigkeit etwa 51 %). Der Bauer greift beide Springer an.
- Nach 1.e4 e5 2.Sf3 f5 3.Sxe5 Df6 4.Dh5+ g6: **5.Sxg6?** Antwort: **5...hxg6** (+4,0 für dich, Häufigkeit etwa 80 %). Auf 6.Dxh8 folgt 6...Dxh8, denn deine Dame deckt h8.
- Nach 1.e4 e5 2.Sf3 f5 3.exf5 e4 4.Sd4 Sf6 5.d3 c5 6.Sb3 exd3 7.Lxd3 d5 8.0-0 c4: **9.Te1+?** Antwort: **9...Le7** (+2,3 für dich, Häufigkeit etwa 71 %). Läufer und Springer hängen weiter.
- Nach 1.e4 e5 2.Sf3 f5 3.exf5 e4 4.De2 De7 5.Sg1 Sc6 6.Sc3 Sf6: **7.d3?** Antwort: **7...Sd4** (+4,9 für dich, Häufigkeit etwa 56 %). Der Springer greift die Dame und c2 an.
- Nach 1.e4 e5 2.Sf3 f5 3.Lc4 fxe4 4.Sxe5 Dg5 5.Sf7 Dxg2 6.Tf1 d5: **7.Lxd5?** Antwort: **7...Lg4** (+1,5 für dich, Häufigkeit etwa 73 %). Nach 8.f3 Le7 darf Weiß den Läufer nicht nehmen: 9.fxg4 Lh4+ führt zum Matt.
- Nach 1.e4 e5 2.Sf3 f5 3.Lc4 fxe4 4.Sxe5 Dg5 5.Sf7 Dxg2 6.Tf1 d5 7.Sxh8 Sf6: **8.Lb3?** Antwort: **8...Lg4** (+6,5 für dich, Häufigkeit etwa 43 %). Die Dame d1 hat kein gutes Feld.
- Nach 1.e4 e5 2.Sf3 f5 3.Lc4 fxe4 4.Sxe5 Dg5 5.d4 Dxg2 6.Dh5+ g6 7.Lf7+ Kd8: **8.Dh4+?** Antwort: **8...Le7** (+6,0 für dich, Häufigkeit etwa 35 %). Die Dame ist angegriffen, und der Turm h1 hängt.
- Nach 1.e4 e5 2.Sf3 f5 3.Sc3 fxe4 4.Sxe4 d5 5.Sg3 e4 6.Sd4 Sf6 7.d3 c5 8.Sb3 exd3: **9.Lxd3?** Antwort: **9...c4** (+3,2 für dich, Häufigkeit etwa 47 %). Wieder greift der Bauer Läufer und Springer an.
