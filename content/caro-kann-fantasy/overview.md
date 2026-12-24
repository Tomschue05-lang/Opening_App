> Drei Züge gegen Caro-Kann, und du bestimmst das Spiel. Du deckst e4 mit dem f-Bauern, hältst die ganze Mitte und greifst danach auf f7 an.

## Die Idee
Mit **3.f3** bleibt dein Bauer auf e4 stehen. Tauscht Schwarz, nimmst du mit dem f-Bauern zurück. So bekommst du eine **offene f-Linie**, und dein Läufer kommt nach c4. Beides zielt auf **f7**.

```brett
züge: 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Nf3 Bg4 6.Bc4 Nd7 7.O-O
pfeile: [%cal Gc4f7,Gf1f7,Gd4e5]
text: Die Grundidee: Läufer c4 und Turm f1 zielen gemeinsam auf f7.
```

## Welche Antwort, welcher Plan
- **3...dxe4 4.fxe4 e5:** Sf3, dann Lc4 und Rochade. Nie sofort auf e5 nehmen.
- **3...dxe4 4.fxe4 Sf6:** e5 und c4 jagen den Springer.
- **3...e6:** Sc3, auf ...Lb4 folgt Lf4 mit Dd3 und langer Rochade.
- **3...g6:** Sc3, Le3, Dd2, dann h4.
- **3...Sf6:** e5 und f4 wie im Franzosen.
- **3...e5:** dxe5, auf ...Lc5 folgt Sc3 mit der Idee Sa4.

## Bauernhebel
- **e4–e5** jagt den Springer f6 und nimmt Raum.
- **c2–c4** vertreibt den Springer von d5.
- **h2–h4–h5** öffnet Linien gegen ...g6.
- **f3–f4** stützt e5, sobald Schwarz ...Sf6 gespielt hat.
- Schwarz hofft auf **...e5** und **...c5**.

```brett
züge: 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 Nf6 5.e5 Nd5 6.c4 Nb6 7.Nc3 Bf5 8.Nf3 e6 9.Bd3
pfeile: [%cal Gd3f5,Ge1g1,Gd4d5]
text: Nach ...Sf6 jagst du den Springer und bekommst drei Bauern in der Mitte.
```

## Wohin die Figuren gehören
- **Königsläufer** nach **c4**, wenn ...e5 kam, sonst nach **d3**.
- **Königsspringer** nach **f3**, sobald das Feld frei ist.
- **Damenläufer** nach **e3**, gegen ...Lb4 nach **f4**.
- **Dame** nach **d2** oder **d3**.
- **Rochade** kurz nach ...dxe4, sonst meist lang.

```brett
züge: 1.e4 c6 2.d4 d5 3.f3 g6 4.Nc3 Bg7 5.Be3 e6 6.Qd2 Ne7 7.O-O-O O-O 8.h4
pfeile: [%cal Gh4h5,Ge3h6,Gg2g4]
text: Zielstellung gegen ...g6: lange Rochade, Lh6 und h5.
```

## Wichtige Felder
- **f7**: das Ziel fast jeder Falle.
- **h4**: hier will die schwarze Dame Schach geben.
- **e5**: Vorposten für deinen Bauern.
- **g1**: auf dieser Diagonale lauert der schwarze Läufer.

## Stärken
- Viele Caro-Kann-Spieler kennen den Zug kaum.
- Die Fallen auf f7 kommen oft vor.
- Du bekommst Raum und offene Linien.

## Schwächen
- f3 nimmt deinem Springer zuerst sein bestes Feld.
- Die Diagonalen nach e1 und g1 sind offen.
- Gegen genaues Spiel steht es ausgeglichen.

## Langfristige Chancen
- Die f-Linie bleibt ein Angriffsweg bis ins Mittelspiel.
- Mit e5 fehlt Schwarz das Feld f6 für den Springer.
- Dein Freibauer auf d5 oder e5 kann das Endspiel entscheiden.

## Risiken
- Nimm nach 3...dxe4 4.fxe4 e5 nicht auf **e5**: ...Dh4+ gewinnt e4.
- Spiel **0-0**, bevor Schwarz auf der Diagonale nach g1 Schach gibt.
- Wer d4 opfert, muss schnell angreifen.

```brett
züge: 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.dxe5 Qh4+
pfeile: [%cal Rh4e1,Rh4e4]
text: Der Trick des Gegners: Nach 5.dxe5 gibt die Dame Schach und holt e4. Spiel deshalb 5.Sf3.
```

## Praxis statt Engine
- Lern zuerst **5...Lg4** und **5...exd4**, dort stecken die meisten Fallen.
- Merk dir eine Frage: Kann ich auf **f7** schlagen und danach Schach mit Figurengewinn geben?
- Danach kommen **3...e6** und **3...g6**, das sind die ruhigen Antworten.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3 exd4 6.Lc4 Lb4+ 7.c3: **7...dxc3?** Antwort: **8.Lxf7+** (+2,5 für dich, Häufigkeit etwa 85 %). Nimmt der König, fällt die Dame d8.
- Nach 1.e4 c6 2.d4 d5 3.f3 g6 4.Sc3 Lg7 5.Le3 e6 6.Dd2 Se7 7.0-0-0: **7...0-0?** Antwort: **8.h4** (+2,0 für dich, Häufigkeit etwa 50 %). Schwarz rochiert in deinen Angriff.
- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3 exd4 6.Lc4 Lb4+ 7.c3 dxc3 8.Lxf7+: **8...Kxf7?** Antwort: **9.Dxd8** (+4,9 für dich, Häufigkeit etwa 40 %). Auch die neue Dame auf a1 rettet Schwarz nicht vor dem Matt.
- Nach 1.e4 c6 2.d4 d5 3.f3 g6 4.Sc3 Lg7 5.Le3 Sf6 6.e5 Sfd7 7.f4: **7...0-0?** Antwort: **8.h4** (+2,5 für dich, Häufigkeit etwa 39 %). Der Läufer g7 ist eingesperrt, die h-Linie geht auf.
- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3 exd4 6.Lc4 Sf6 7.0-0: **7...Sxe4?** Antwort: **8.Te1** (+4,1 für dich, Häufigkeit etwa 31 %). Der Springer ist gegen den König gefesselt.
- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3 Lg4 6.Lc4: **6...exd4?** Antwort: **7.Lxf7+** (+2,2 für dich, Häufigkeit etwa 29 %). Nach Kxf7 gabelt Se5+ König und Läufer.
- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4: **4...Sf6?** Antwort: **5.e5** (+1,3 für dich, Häufigkeit etwa 29 %). Du jagst den Springer und nimmst Raum.
- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3 Lg4 6.Lc4: **6...Lxf3?** Antwort: **7.Dxf3** (+1,4 für dich, Häufigkeit etwa 27 %). Du drohst sofort Matt auf f7.
- Nach 1.e4 c6 2.d4 d5 3.f3 e5 4.dxe5 Lc5 5.Sc3 Lxg1 6.Txg1: **6...Dh4+?** Antwort: **7.g3** (+4,0 für dich, Häufigkeit etwa 25 %). Die Dame holt h2 und wird dann gejagt.
- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3 Sd7 6.Lc4: **6...Sgf6?** Antwort: **7.Sg5** (+1,6 für dich, Häufigkeit etwa 12 %). Zwei Angreifer auf f7, nur der König deckt.
- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3 Lg4 6.Lc4: **6...Sf6?** Antwort: **7.Lxf7+** (+3,0 für dich, Häufigkeit etwa 8 %). Nach Kxf7 gabelt Sxe5+ König und Läufer.
- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3 Lg4 6.Lc4 Sd7 7.0-0: **7...Ld6?** Antwort: **8.Lxf7+** (+3,6 für dich, Häufigkeit etwa 7 %). Nach Kxf7 öffnet Sg5+ die Dame auf g4.
- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3 Lg4 6.Lc4 Lxf3 7.Dxf3: **7...Dxd4?** Antwort: **8.Dxf7+** (+7,1 für dich, Häufigkeit etwa 7 %). Nach Kd8 nimmst du den Läufer f8.
- Nach 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3: **5...Ld6?** Antwort: **6.dxe5** (+1,6 für dich, Häufigkeit etwa 4 %). Der Läufer kann e5 wegen Dxd8+ nicht zurückholen.
