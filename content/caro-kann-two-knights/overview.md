> Schnelle Entwicklung statt sofort d4. Du bringst beide Springer heraus und wartest darauf, dass Schwarz wie gewohnt spielt, denn dann greifen deine Fallen.

## Die Idee
Du lässt den **d-Bauern** zunächst stehen. Dadurch bleibt das Feld **e5** für deinen Springer frei. Der übliche Zug ...Lf5 wird so zum Fehler, und ...Lg4 kostet Schwarz meist das Läuferpaar.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4 h6 7.Ne5
pfeile: [%cal Ge5g6,Ge5f7,Gd1h5]
text: Die Grundidee: Ohne Bauer auf d4 springt der Springer nach e5, dann folgt Dh5.
```

## Welche Antwort, welcher Plan
- **3...Lg4:** h3. Nach **...Lxf3** nimmst du mit der Dame, nach **...Lh5** folgt exd5, Lb5+ und g4.
- **3...dxe4 4.Sxe4 Sf6:** auf f6 tauschen, d4, Ld3, 0-0 und c4.
- **3...dxe4 4.Sxe4 Lf5:** Sg3, h4 und **Se5**.
- **3...dxe4 4.Sxe4 Sd7:** De2, denn ...Sgf6 wird sofort matt.
- **3...d4:** Se2, auf ...c5 folgt c3, auf ...e5 nimmst du den Bauern.
- **3...Sf6:** e5 jagt den Springer.

## Bauernhebel
- **d2–d4** kommt später und besetzt die Mitte.
- **h2–h4–h5** jagt den Läufer g6.
- **g2–g4** löst die Fesselung und gewinnt Raum.
- **c2–c4** bringt nach ...exf6 deine Mehrheit in Gang.
- Schwarz hofft auf **...c5** und **...e5**.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3 Bg4 4.h3 Bh5 5.exd5 cxd5 6.Bb5+ Nc6 7.g4 Bg6 8.Ne5
pfeile: [%cal Ge5c6,Gb5c6,Gh3h4]
text: Nach ...Lh5 jagst du mit g4 und greifst c6 doppelt an.
```

## Wohin die Figuren gehören
- **Dame** nach **f3**, wenn Schwarz auf f3 tauscht.
- **Königsläufer** nach **d3**, gegen ...Lh5 nach **b5**.
- **Königsspringer** nach **e5**, solange d4 frei ist.
- **Damenläufer** nach **d2**, **e3** oder **f4**.
- **Rochade** kurz, mit g4 lang.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3 Bg4 4.h3 Bxf3 5.Qxf3 e6 6.d4 Nf6 7.Bd3 dxe4 8.Nxe4 Nxe4 9.Qxe4 Nd7 10.O-O
pfeile: [%cal Gc2c3,Gf1e1,Ge4e3]
text: Zielstellung der Hauptlinie: Läuferpaar, Raum und ein sicherer König.
```

## Wichtige Felder
- **e5**: das Sprungbrett für deinen Springer.
- **d6**: hier setzt der Springer nach ...Sd7 und ...Sgf6 matt.
- **f7**: Ziel von Dame, Läufer und Springer.
- **g4**: h3 nimmt es dem schwarzen Läufer.

## Stärken
- Schwarz spielt oft automatisch die falschen Züge.
- Du bekommst fast immer das Läuferpaar.
- Wenig Theorie, natürliche Entwicklung.

## Schwächen
- Du hast zunächst weniger Einfluss auf d4.
- Mit 3...Lg4 4.h3 Lxf3 steht Schwarz solide.
- Nach ...d4 muss dein Springer ausweichen.

## Langfristige Chancen
- Das Läuferpaar wird stärker, je offener die Stellung ist.
- Nach ...exf6 hast du eine Mehrheit am Damenflügel, das zählt im Endspiel.
- Der Läufer auf h7 bleibt in der Falle nach ...Lf5 oft bis zum Schluss eingesperrt.

## Risiken
- Spiel **d4** nicht zu früh, sonst fehlt dir e5 gegen ...Lf5.
- Lass den Springer nicht auf **c3** stehen, wenn ...d4 kommt.
- Wer d4 opfert, muss sich schnell entwickeln.

```brett
züge: 1.e4 c6 2.Nf3 d5 3.Nc3 d4 4.Ne2 c5 5.c3
pfeile: [%cal Rb8c6,Rd4c3,Gc3d4,Gd1a4]
text: Der Plan des Gegners: Raum mit ...d4 und ...c5. Du sprengst mit c3 und Da4.
```

## Praxis statt Engine
- Lern zuerst **3...Lg4** und **3...dxe4 mit 4...Lf5**, das kommt am häufigsten.
- Gegen gute Vorbereitung steht es ruhig und etwa gleich.
- Nach 4...Sd7 setzt **5.De2** eine Falle: 5...Sgf6 6.Sd6 ist matt. Das passiert Spielern mit 1100 bis 1500 Elo oft.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c6 2.Sf3 d5 3.Sc3 Sf6 4.e5 Se4 5.Se2 Lg4 6.Sfg1: **6...e6?** Antwort: **7.f3** (+2,4 für dich, Häufigkeit etwa 54 %). Der Bauer gabelt Springer und Läufer.
- Nach 1.e4 c6 2.Sf3 d5 3.Sc3 d4 4.Se2 c5 5.c3: **5...d3?** Antwort: **6.Sf4** (+1,5 für dich, Häufigkeit etwa 41 %). Der Bauer d3 steht allein.
- Nach 1.e4 c6 2.Sf3 d5 3.Sc3 Lg4 4.h3 Lxf3 5.Dxf3 e6 6.d4 Sf6 7.Ld3: **7...Lb4?** Antwort: **8.e5** (+1,3 für dich, Häufigkeit etwa 37 %). Der Läufer fehlt am Königsflügel, g7 wird schwach.
- Nach 1.e4 c6 2.Sf3 d5 3.Sc3 Sf6 4.e5: **4...Sg4?** Antwort: **5.d4** (+1,7 für dich, Häufigkeit etwa 34 %). Der Springer steht falsch und wird mit h3 gejagt.
- Nach 1.e4 c6 2.Sf3 d5 3.Sc3 dxe4 4.Sxe4 Lf5 5.Sg3: **5...e6?** Antwort: **6.Sxf5** (+1,6 für dich, Häufigkeit etwa 20 %). Du bekommst das Läuferpaar, Schwarz Doppelbauern.
- Nach 1.e4 c6 2.Sf3 d5 3.Sc3 Lg4 4.h3 Lh5 5.exd5 cxd5 6.Lb5+ Sd7 7.g4 Lg6 8.Se5: **8...a6?** Antwort: **9.Lxd7+** (+7,2 für dich, Häufigkeit etwa 16 %). Nimmt die Dame, nimmt der Springer die Dame.
- Nach 1.e4 c6 2.Sf3 d5 3.Sc3 Lg4 4.h3 Lxf3 5.Dxf3 e6 6.d4 Sf6 7.Ld3: **7...Sbd7?** Antwort: **8.e5** (+1,4 für dich, Häufigkeit etwa 8 %). Der Springer f6 muss nach Hause.
- Nach 1.e4 c6 2.Sf3 d5 3.Sc3 d4 4.Se2: **4...d3?** Antwort: **5.Sc3** (+2,0 für dich, Häufigkeit etwa 8 %). Der Bauer d3 fällt.
- Nach 1.e4 c6 2.Sf3 d5 3.Sc3 Lg4 4.h3 Lh5 5.exd5 cxd5 6.Lb5+: **6...Sd7?** Antwort: **7.g4** (+3,9 für dich, Häufigkeit etwa 8 %). Danach greift Se5 den gefesselten Springer an.
- Nach 1.e4 c6 2.Sf3 d5 3.Sc3 d4 4.Se2 e5 5.Sxe5: **5...Da5?** Antwort: **6.Sc4** (+2,5 für dich, Häufigkeit etwa 7 %). Der Springer flieht mit Angriff auf die Dame.
