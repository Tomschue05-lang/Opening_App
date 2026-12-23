> Erst Sc3, dann f4: Du öffnest die f-Linie, eroberst mit e5 Raum und greifst den Königsflügel an.

## Die Idee
Das Wiener Gambit ist ein Königsgambit mit Vorbereitung. Weil 2.Sc3 schon das Feld d5 kontrolliert, ist der Gegenschlag ...d5 weniger wirksam als im Königsgambit. Mit 3.f4 bietest du den f-Bauern an: Nimmt Schwarz, vertreibst du mit e4-e5 den Sf6. Spielt Schwarz 3...d5, schlägst du auf e5 und hast mehr Raum am Königsflügel.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4
pfeile: [%cal Gf4e5,Gc3d5] [%csl Ge5]
text: 3.f4: Der Bauer greift e5 an, Sc3 bremst den Gegenschlag ...d5.
```

## Bauernhebel
- **f2-f4** ist der Kernhebel: Er tauscht den schwarzen e-Bauern ab und öffnet die f-Linie für den Turm f1.
- **e4-e5** vertreibt den Springer f6. Ohne ihn fehlt Schwarz der wichtigste Verteidiger von h7 und d5.
- **d2-d3 oder d2-d4**: d3 vertreibt einen Springer von e4, d4 stützt den Bauern e5.
- Schwarz kontert mit **...d5** gegen e4 und mit **...c5** oder **...f6** gegen die Bauernkette.

## Wichtige Felder
- **e5**: Dein Bauer auf e5 nimmt dem Gegner f6 und d6, er ist das Herz der Stellung.
- **f7**: Ziel für Lc4, Turm auf der f-Linie und Sg5.
- **e4**: Hier steht oft ein schwarzer Springer. Mit d3 oder Sxe4 räumst du ihn ab.
- **Diagonale a7-g1**: Nach f4 steht dein König bis zur Rochade etwas offen, ...Lc5 zielt dorthin.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3
pfeile: [%cal Gd2d3,Gf1c4,Rf8c5] [%csl Ge5,Re4]
text: Hauptlinie 3...d5: d3 vertreibt den Se4, Lc4 oder Le2 und 0-0 folgen. Rot: ...Lc5 zielt auf g1.
```

## Stärken
- Schnelle Entwicklung und ein klarer Plan: f-Linie, e5, Angriff auf den König.
- Viele Fallen für unvorbereitete Gegner, etwa nach 3...exf4 4.e5 Sh5?.
- Der Bauer e5 gibt dir dauerhaft Raum, die schwarzen Figuren haben wenig Platz.

## Schwächen
- f4 schwächt deinen eigenen König, besonders auf der Diagonale a7-g1.
- Der Bauer e5 kann zum Ziel werden, wenn er nicht mit d4 gestützt wird.
- Gegen genaues Spiel mit 3...d5 ist der Vorteil gering.

## Langfristige Chancen
- Kurze Rochade, dann **Turm und Dame auf der f-Linie** (De1-g3 oder Df3).
- Mit **d4** baust du ein breites Zentrum e5/d4 und kannst später f5 vorbereiten.
- Auch im Endspiel hast du durch e5 mehr Raum, und die schwarzen Läufer finden oft schwer gute Felder.

## Risiken
- Rochiere früh: Ein Schach auf h4 oder ein Läufer auf c5 kann schnell gefährlich werden.
- Nach 3...exf4 musst du den Bauern zurückholen, sonst fehlt dir am Ende Material.
- Nicht auf den Angriff verlassen, wenn das Zentrum offen ist: erst Entwicklung, dann f-Linie.

## Praxis statt Engine
Stockfish sieht dich nach dem richtigen 3...d5 minimal hinten (−0,1). Unter 1800 Elo nehmen aber viele mit 3...exf4, und nach 4.e5 stehst du klar besser.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sc3 Sf6 3.f4 exf4 4.e5 De7 5.De2 Sg8 6.d4 Sc6 7.Sf3: **7...d6?** Antwort: **8.Sd5** (+7,3 für dich, Häufigkeit etwa 53 %). Der Springer greift die Dame und c7 an.
- Nach 1.e4 e5 2.Sc3 Lc5 3.Sf3: **3...Df6?** Antwort: **4.Sd5** (+3,0 für dich, Häufigkeit etwa 15 %). Der Springer greift die Dame und c7 an.
- Nach 1.e4 e5 2.Sc3 Sf6 3.f4 Sc6 4.fxe5 Sxe5 5.d4: **5...Seg4?** Antwort: **6.e5** (+6,0 für dich, Häufigkeit etwa 11 %). Der Springer f6 ist angegriffen, der auf g4 steht unsicher.
- Nach 1.e4 e5 2.Sc3 Sf6 3.f4 exf4 4.e5 Sg8 5.Sf3 d6 6.d4 dxe5 7.De2: **7...f6?** Antwort: **8.dxe5** (+5,0 für dich, Häufigkeit etwa 16 %). ...f6 öffnet die Linien zum eigenen König.
