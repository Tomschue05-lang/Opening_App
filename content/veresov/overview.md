> Greif den Wächter von e4 an, dann spiel e4. Du öffnest die Mitte, bevor Schwarz fertig ist, und rochierst oft lang.

## Die Idee
Schwarz stoppt **e4** mit dem Bauern d5 und dem Springer f6. Mit **Lg5** störst du den Springer. Danach kommt **e4**: sofort, nach Lxf6 oder gestützt durch f3. Deine Figuren sind schnell draußen, die Partie wird scharf.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bg5
pfeile: [%cal Gg5f6,Gc3d5,Ge2e4]
text: Die Grundstellung: Läufer und Springer greifen die beiden Wächter von e4 an.
```

## Welche Antwort, welcher Plan
- **3...e6:** sofort **e4**. Auf ...Le7 folgen e5 und **h4**.
- **3...Sbd7:** **f3**, dann e4.
- **3...Lf5:** **f3**, dann e4 mit Tempo gegen den Läufer.
- **3...h6, 3...c5 und 3...g6:** **Lxf6**, Schwarz bekommt Doppelbauern.
- **3...Sc6:** ruhig mit **e3**, denn d4 braucht Schutz.
- **3...c6:** **Sf3**, e4 kommt später.
- **3...Se4:** auf e4 tauschen und den Bauern dort später angreifen.
- **2...e6, 2...c6, 2...c5:** **e4** geht sofort.

## Bauernhebel
- **e2–e4** ist der Zug, um den sich alles dreht.
- **e4–e5** jagt den Springer f6, wenn Schwarz ...e6 gespielt hat.
- **h2–h4** stützt den Läufer g5 und öffnet die h-Linie.
- **f3xe4** öffnet dir die f-Linie.
- Schwarz hofft auf **...c5** gegen d4.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bg5 e6 4.e4 Be7 5.e5 Nfd7 6.h4 Bxg5 7.hxg5 Qxg5 8.Nh3 Qe7 9.Qg4 g6 10.Ng5
pfeile: [%cal Gg5h7,Gh1h7,Gg4h4]
text: Das Bauernopfer h4: Für einen Bauern bekommst du die offene h-Linie gegen h7.
```

## Wohin die Figuren gehören
- **Damenläufer** nach **g5**, meist tauscht er sich gegen f6 oder e7.
- **Damenspringer** nach **c3**, der c-Bauer bleibt dahinter stehen.
- **Königsläufer** nach **d3**, er zielt auf h7.
- **Dame** nach **d2** vor der langen Rochade oder nach **g4** gegen g7.
- **König** meist lang rochieren.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bg5 h6 4.Bxf6 gxf6 5.e4 dxe4 6.Nxe4 Bg7 7.Nf3 O-O 8.Qd2
pfeile: [%cal Gd2h6,Ge1c1,Ge4g3]
text: Zielstellung: starker Springer auf e4, die Dame zielt auf h6, du rochierst lang.
```

## Wichtige Felder
- **e4**: erreichst du es gut, hast du das Spiel, das du wolltest.
- **e5**: dein Bauer hier engt den Königsflügel ein.
- **g7** und **h7**: Ziele von Dame und Läufer.
- **d4**: hier greift Schwarz an, vor allem mit ...c5 und ...Sc6.

## Stärken
- Selten gespielt, viele Gegner kennen den Plan nicht.
- Du bekommst offene Angriffsstellungen aus 1.d4.
- Ein Leitgedanke gilt fast immer: e4 durchsetzen.

## Schwächen
- Der Springer c3 steht vor dem c-Bauern, c4 fehlt dir.
- Spielt Schwarz genau, ist die Stellung nur ausgeglichen.
- Nach f3 ist der eigene Königsflügel etwas löchrig.

## Langfristige Chancen
- Schwarze Doppelbauern auf der f-Linie zählen im Endspiel nicht voll.
- Deine Mehrheit am Damenflügel kann dann einen Freibauern bilden.
- Gegen den eingesperrten Läufer c8 sind deine Springer oft besser.

## Risiken
- Spiel **e4** nicht, wenn Schwarz zweimal nimmt und du nichts zurückbekommst.
- Gegen **3...Sbd7 4.f3 c5** wird es schwierig: Dort gibst du einen Bauern für Raum.
- Achte auf **...Da5** mit Angriff auf g5 und c3.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bg5 Nbd7 4.f3 c5 5.e4 dxe4 6.d5
pfeile: [%cal Rd8a5,Re4f3,Gc3e4,Gg5f6]
text: Der Plan des Gegners: ...c5, dann ...exf3 oder ...Da5. Du brauchst jetzt schnelle Entwicklung.
```

## Praxis statt Engine
- Lern zuerst **3...e6 4.e4**, dann **3...Sbd7 4.f3** und **3...Lf5 4.f3**.
- Merk dir die Frage: Wer bewacht e4, und wie werde ich ihn los?
- Stockfish sieht etwa Gleichstand. Unter 1800 Elo zählt mehr, dass du die Stellungen kennst.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 d5 2.Sc3 Sf6 3.Lg5 Sbd7 4.f3 g6 5.e4 dxe4 6.fxe4: **6...Lg7?** Antwort: **7.e5** (+2,2 für dich, Häufigkeit etwa 85 %). Der Springer f6 hat kein gutes Feld.
- Nach 1.d4 d5 2.Sc3 Sf6 3.Lg5 h6 4.Lxf6 exf6 5.e4 dxe4 6.Sxe4 Lf5 7.Df3 Lxe4 8.Dxe4+: **8...Le7?** Antwort: **9.Dxb7** (+1,7 für dich, Häufigkeit etwa 54 %). Der Bauer b7 war ungedeckt.
- Nach 1.d4 d5 2.Sc3 Sf6 3.Lg5 Lf5 4.f3: **4...e6?** Antwort: **5.e4** (+3,8 für dich, Häufigkeit etwa 48 %). Nach dem Läufer trifft e5 den gefesselten Springer.
- Nach 1.d4 d5 2.Sc3 Sf6 3.Lg5 e6 4.e4 Le7 5.e5 Sfd7 6.h4 0-0 7.Ld3: **7...Lxg5?** Antwort: **8.Lxh7+** (+10,6 für dich, Häufigkeit etwa 47 %). Das klassische Läuferopfer, die h-Linie geht auf.
- Nach 1.d4 d5 2.Sc3 Sf6 3.Lg5 c6 4.Sf3 e6 5.e4 Le7 6.e5: **6...Se4?** Antwort: **7.Sxe4** (+2,7 für dich, Häufigkeit etwa 43 %). Der Bauer auf e4 fällt später.
- Nach 1.d4 Sf6 2.Sc3 e6 3.e4: **3...Lb4?** Antwort: **4.e5** (+1,3 für dich, Häufigkeit etwa 42 %). Der Springer muss weg, Dg4 greift dann g7 an.
- Nach 1.d4 d5 2.Sc3 Sf6 3.Lg5 c5 4.Lxf6 exf6 5.e3 Sc6 6.Sf3 cxd4 7.Sxd4: **7...Sxd4?** Antwort: **8.Dxd4** (+2,6 für dich, Häufigkeit etwa 36 %). Der Bauer d5 ist nicht zu halten.
- Nach 1.d4 d5 2.Sc3 Sf6 3.Lg5 e6 4.e4 Lb4 5.e5 h6 6.Ld2 Lxc3 7.bxc3 Se4 8.Dg4: **8...0-0?** Antwort: **9.Lxh6** (+6,7 für dich, Häufigkeit etwa 36 %). Der Bauer g7 ist gefesselt, Matt droht.
- Nach 1.d4 d5 2.Sc3 Sc6 3.e4 dxe4 4.d5 Se5 5.Lf4 Sg6 6.Lg3 a6 7.h4: **7...Sf6?** Antwort: **8.h5** (+3,7 für dich, Häufigkeit etwa 34 %). Der Springer g6 hat kein gutes Feld.
- Nach 1.d4 d5 2.Sc3 Sf6 3.Lg5 e6 4.e4 Lb4 5.e5 h6 6.Ld2: **6...Se4?** Antwort: **7.Sxe4** (+6,1 für dich, Häufigkeit etwa 32 %). Auf ...dxe4 nimmst du den Läufer b4.
- Nach 1.d4 Sf6 2.Sc3 e6 3.e4 Lb4 4.e5 Sd5 5.Dg4: **5...0-0?** Antwort: **6.Lh6** (+2,8 für dich, Häufigkeit etwa 30 %). Matt auf g7 droht, der Turm f8 fällt.
- Nach 1.d4 d5 2.Sc3 Sf6 3.Lg5 e6 4.e4 Le7 5.e5 Sg8 6.Le3 b6 7.h4: **7...Lxh4?** Antwort: **8.Dg4** (+6,7 für dich, Häufigkeit etwa 23 %). Du greifst h4 und g7 zugleich an.
- Nach 1.d4 d5 2.Sc3 Sf6 3.Lg5 h6 4.Lxf6 exf6 5.e4 dxe4 6.Sxe4 Lf5 7.Df3: **7...Dxd4?** Antwort: **8.Dxf5** (+4,8 für dich, Häufigkeit etwa 17 %). Der Läufer f5 war ungedeckt.
- Nach 1.d4 d5 2.Sc3 Sf6 3.Lg5 c6 4.Sf3 Lf5 5.e3 e6 6.Sh4: **6...Lg4?** Antwort: **7.Lxf6** (+3,5 für dich, Häufigkeit etwa 14 %). Danach greift f3 den Läufer an.
- Nach 1.d4 d5 2.Sc3 e5 3.dxe5 d4 4.Se4 Sc6 5.Sf3 Lf5 6.Sg3: **6...Sb4?** Antwort: **7.Sxf5** (+7,4 für dich, Häufigkeit etwa 9 %). Du gewinnst den Läufer, c2 ist gedeckt.
- Nach 1.d4 d5 2.Sc3 Sf6 3.Lg5 h6 4.Lxf6 exf6 5.e4 dxe4 6.Sxe4 Lf5 7.Df3: **7...Dd5?** Antwort: **8.Sxf6+** (+8,5 für dich, Häufigkeit etwa 8 %). Die Gabel kostet Schwarz die Dame.
