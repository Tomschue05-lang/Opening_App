> Ein Bauer für schnelles Spiel gegen f7. Du gibst e4 auf, springst nach g5 und zielst mit Lc4 auf den schwächsten Punkt.

## Die Idee
Nach 1.e4 d5 lässt du **e4** stehen und spielst 2.Sf3. Schwarz nimmt meist, dein Springer springt nach **g5**. Er greift e4 und f7 zugleich an. Mit **Lc4** droht sofort der Einschlag auf f7.

```brett
züge: 1.e4 d5 2.Nf3 dxe4 3.Ng5 Nf6 4.Bc4
pfeile: [%cal Gg5f7,Gc4f7,Gg5e4]
text: Die Grundstellung: Zwei Figuren zielen auf f7, der Springer greift dazu e4 an.
```

## Welche Antwort, welcher Plan
- **3...Sf6:** Lc4. Nach **...e6** folgt Sc3 und du holst e4 zurück. Nach fast allem anderen schlägst du auf f7.
- **3...Lf5:** Sc3, dann d3. Auf **...exd3** greift Df3 zwei Punkte an.
- **3...Dd5:** d3, denn der Läufer c1 deckt jetzt g5.
- **3...e5:** Sxe4, dann den Druck auf e5 aufbauen.
- **3...f5:** Lc4, auf **...e5** gabelt Sf7.
- **2...Sf6:** e5 jagt den Springer.
- **2...e6 und 2...c6:** auf d5 tauschen, d4 und Ld3.

## Bauernhebel
- **d2–d3** öffnet dem Läufer c1 den Weg und greift e4 an.
- **d2–d4** nimmt die Mitte, sobald e4 zurückerobert ist.
- **c2–c3** jagt eine Dame auf d4 und stützt d4.
- Schwarz hofft auf **...e5** und **...f5**.

```brett
züge: 1.e4 d5 2.Nf3 dxe4 3.Ng5 Bf5 4.Nc3 Nf6 5.d3 exd3 6.Qf3
pfeile: [%cal Gf3f5,Gf3b7,Gf1d3]
text: Gegen 3...Lf5: Du öffnest mit d3, die Dame trifft f5 und b7.
```

## Wohin die Figuren gehören
- **Königsläufer** nach **c4**, gegen ...Lf5 nach **d3**.
- **Damenspringer** nach **c3**, er holt e4 zurück.
- **Dame** nach **e2** gegen ...Dd4, nach **f3** gegen ...Lf5.
- **Rochade** kurz, der Turm geht danach nach **e1**.

```brett
züge: 1.e4 d5 2.Nf3 dxe4 3.Ng5 Nf6 4.Bc4 e6 5.Nc3 Bb4 6.Ngxe4 Nxe4 7.Nxe4 O-O 8.c3 Be7 9.d4
pfeile: [%cal Ge1g1,Gd1e2,Gc1f4]
text: Zielstellung: Der Bauer ist zurück, die Mitte gehört dir, alle Figuren haben gute Felder.
```

## Wichtige Felder
- **f7**: hier schlägst du ein, solange nur der König deckt.
- **e4**: diesen Bauern holst du fast immer zurück.
- **e5**: steht hier ein schwarzer Bauer fest, wird dein Spiel schwer.
- **g5**: achte darauf, wann die Dame d8 den Springer angreift.

## Stärken
- Viele Gegner kennen nur 2.exd5 und denken ab Zug 2 allein.
- Ein falscher Zug verliert für Schwarz Dame oder Turm.
- Der Plan ist einfach: Lc4, Sc3, e4 zurückholen.

## Schwächen
- Gegen **3...e5 4.Sxe4 f5** steht Schwarz besser.
- Gegen **3...Lf5** bekommst du den Bauern nicht immer zurück.
- Dein Springer zieht früh dreimal.

## Langfristige Chancen
- Nach ...e6 und ...f5 bleibt e6 schwach, Te1 und Lc4 drücken darauf.
- Hat der schwarze König f7 verloren, steht er bis zum Schluss offen.
- Nach 2...Sf6 3.e5 behältst du den Raumvorteil auch im Endspiel.

## Risiken
- Spiel **Lc4** nicht, wenn die Dame d8 schon g5 angreift, etwa nach 3...e5.
- Opfere nicht nach **3...h6** auf f7. Nimm einfach e4.
- Ohne schnelle Entwicklung fehlt dir nur ein Bauer.

```brett
züge: 1.e4 d5 2.Nf3 dxe4 3.Ng5 e5 4.Nxe4 f5 5.Ng3 Nc6 6.Bb5 Ne7 7.O-O
pfeile: [%cal Re5e4,Rf5f4,Gf1e1,Gb5c6]
text: Der Plan des Gegners: eine breite Mitte mit ...e5 und ...f5. Du drückst mit Te1 auf e5.
```

## Praxis statt Engine
- Lern zuerst **3...Sf6 4.Lc4 e6 5.Sc3**, dann **3...Lf5** und **3...e5**.
- Berühmt ist die „Interkontinentalrakete“: 4.d3 exd3 5.Lxd3 **h6? 6.Sxf7! Kxf7 7.Lg6+** gewinnt die Dame. Spielt Schwarz aber 4...Lg4, fehlt dir nur ein Bauer. Darum ist hier 4.Lc4 der Hauptzug.
- Gut für Blitz und Schnellschach. In langen Partien ist 2.exd5 solider.

```brett
züge: 1.e4 d5 2.Nf3 dxe4 3.Ng5 Nf6 4.d3 exd3 5.Bxd3 h6 6.Nxf7 Kxf7 7.Bg6+
pfeile: [%cal Gg6f7,Gd1d8]
text: Die Rakete: Nimmt der König auf g6, nimmst du die Dame auf d8.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 d5 2.Sf3 dxe4 3.Sg5 Sf6 4.Lc4 e6 5.Sc3 Dd4 6.De2: **6...Lc5?** Antwort: **7.Scxe4** (+1,3 für dich, Häufigkeit etwa 26 %). Du holst den Bauern und greifst c5 an.
- Nach 1.e4 d5 2.Sf3 dxe4 3.Sg5 Dd5 4.d3 Lf5 5.Sc3: **5...Da5?** Antwort: **6.dxe4** (+2,5 für dich, Häufigkeit etwa 17 %). Der Bauer greift den Läufer an, danach droht Sd5.
- Nach 1.e4 d5 2.Sf3 dxe4 3.Sg5 e5 4.Sxe4 Lf5 5.Df3: **5...Dd7?** Antwort: **6.Sg3** (+0,8 für dich, Häufigkeit etwa 11 %). Der Läufer muss weg, b7 fällt.
- Nach 1.e4 d5 2.Sf3 dxe4 3.Sg5 Lf5 4.Sc3: **4...Dd4?** Antwort: **5.d3** (+0,7 für dich, Häufigkeit etwa 6 %). Le3 jagt gleich die Dame.
- Nach 1.e4 d5 2.Sf3 dxe4 3.Sg5 Sf6 4.Lc4 e6 5.Sc3 Dd4 6.De2: **6...De5?** Antwort: **7.Scxe4** (+0,9 für dich, Häufigkeit etwa 6 %). Der Bauer ist zurück, die Dame steht im Weg.
- Nach 1.e4 d5 2.Sf3 dxe4 3.Sg5 f5 4.Lc4: **4...e5?** Antwort: **5.Sf7** (+2,7 für dich, Häufigkeit etwa 4 %). Der Springer gabelt Dame und Turm.
- Nach 1.e4 d5 2.Sf3 dxe4 3.Sg5 Sf6 4.Lc4 Dd4 5.Lxf7+ Kd8 6.Le6: **6...Lxe6?** Antwort: **7.Sxe6+** (+8,3 für dich, Häufigkeit etwa 61 %). Der Springer gabelt König und Dame.
- Nach 1.e4 d5 2.Sf3 dxe4 3.Sg5 Sf6 4.Lc4 e5 5.Sxf7 Dd4 6.De2: **6...Tg8?** Antwort: **7.c3** (+2,5 für dich, Häufigkeit etwa 52 %). Die Dame muss weichen, dann springt der Springer nach g5.
- Nach 1.e4 d5 2.Sf3 dxe4 3.Sg5 Sf6 4.Lc4 Lg4 5.Lxf7+ Kd7 6.f3 exf3 7.gxf3: **7...Lh5?** Antwort: **8.Lxh5** (+3,0 für dich, Häufigkeit etwa 39 %). Der Läufer h5 ist nur einmal gedeckt, der König steht offen.
- Nach 1.e4 d5 2.Sf3 dxe4 3.Sg5 Dd5 4.d3 Lf5 5.Sc3: **5...De5?** Antwort: **6.dxe4** (+4,0 für dich, Häufigkeit etwa 28 %). Der Läufer hängt, danach jagt f4 die Dame.
- Nach 1.e4 d5 2.Sf3 dxe4 3.Sg5 f5 4.Lc4 Sh6 5.d3 e5 6.0-0: **6...Le7?** Antwort: **7.Dh5+** (+6,0 für dich, Häufigkeit etwa 25 %). Der König hat kein gutes Feld.
- Nach 1.e4 d5 2.Sf3 dxe4 3.Sg5 e5 4.Sxe4 Lf5 5.Df3 Dd7 6.Sg3: **6...Lxc2?** Antwort: **7.Dxb7** (+4,1 für dich, Häufigkeit etwa 24 %). Der Turm a8 fällt.
- Nach 1.e4 d5 2.Sf3 d4 3.Lc4 Sc6 4.0-0: **4...Lg4?** Antwort: **5.Lxf7+** (+2,8 für dich, Häufigkeit etwa 22 %). Nimmt der König, gewinnt Sg5+ den Läufer g4.
- Nach 1.e4 d5 2.Sf3 d4 3.Lc4 Sc6 4.0-0 e5 5.d3: **5...Sf6?** Antwort: **6.Sg5** (+3,0 für dich, Häufigkeit etwa 22 %). f7 ist zweimal angegriffen.
- Nach 1.e4 d5 2.Sf3 dxe4 3.Sg5 Lg4 4.Dxg4 e6 5.Df4: **5...f6?** Antwort: **6.Sxe6** (+8,7 für dich, Häufigkeit etwa 21 %). Der Springer greift die Dame an.
- Nach 1.e4 d5 2.Sf3 dxe4 3.Sg5 Dd5 4.d3 e5 5.Sc3 Da5 6.dxe4: **6...Sf6?** Antwort: **7.Lc4** (+3,2 für dich, Häufigkeit etwa 18 %). f7 ist nicht mehr zu halten.
