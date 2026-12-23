> 1.d4 Sf6 2.c4 e5: Du opferst einen Bauern für schnelle Entwicklung und holst ihn in den meisten Linien zurück.

## Die Idee
Nach 3.dxe5 Sg4 greift der Springer e5 und f2 an. Mit ...Sc6, ...Lb4+ und ...De7 holst du den Bauern zurück, bevor Weiß seine Figuren entwickelt hat.

```brett
züge: 1.d4 Nf6 2.c4 e5 3.dxe5 Ng4
pfeile: [%cal Gg4e5,Gg4f2] [%csl Ye5]
seite: schwarz
text: Der Springer greift e5 und f2 an.
```

## Bauernhebel
- **...e5**: das Gambit, öffnet die Linie.
- **...a5**: macht dem Turm den Weg frei. Über ...Ta6 kommt er nach h6 oder g6 zum Angriff auf den König.
- **...d6**: stützt e5 und öffnet den Läufer.
- **...f6**: selten, um e5 zu halten.

## Wichtige Felder
- **e5**: Ziel von Sg4, Sc6 und De7.
- **f2**: Druckpunkt von Läufer und Springer.
- **d2**: Hier drückt Lb4 auf den gefesselten Springer.

```brett
züge: 1.d4 Nf6 2.c4 e5 3.dxe5 Ng4 4.Bf4 Nc6 5.Nf3 Bb4+ 6.Nbd2 Qe7
pfeile: [%cal Gb4d2,Ge7e5,Gc6e5] [%csl Yd2]
seite: schwarz
text: Der Springer d2 ist gefesselt, e5 fällt zurück.
```

## Stärken
- Schnelle Entwicklung und Überraschung.
- Wenig Theorie für den Einstieg.
- Der Bauer kommt oft zurück.

## Schwächen
- Weiß kann das Gambit mit 3.e3 oder 3.d5 ablehnen.
- Wer den Bauern nicht zurückholt, steht schlechter.

## Langfristige Chancen
- Gleiches Spiel mit Initiative.
- Der Gegner kennt die Fallen oft nicht.

## Risiken
- Opfere den Springer nicht auf f2, ohne die Folgen genau zu rechnen.
- Spiele die Läuferfesselung nur, wenn du den Bauern wirklich zurückholst.

## Vorteile und Nachteile
- **Pro**: aktive Figuren, klare Angriffsziele auf e5 und h2.
- **Contra**: ein Bauer weniger, wenn Weiß alles deckt; dann ruhig zurückholen statt angreifen.

## Praxis statt Engine
Stockfish gibt Weiß rund +0,7, und in Meisterpartien gewinnt Weiß 45 %. Unter 1800 Elo kennen wenige die Fallen, und du holst den Bauern meist zurück. Der Preis ist weniger Raum.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 Sf6 2.c4 e5 3.dxe5 Sg4 4.Lf4 Sc6 5.Sf3 Lb4+ 6.Sbd2 De7 7.a3 Sgxe5 8.Sxe5 Sxe5: **9.axb4?** Antwort: **9...Sd3#** (Matt, Häufigkeit etwa 68 %). Erstickt: Der e-Bauer ist von der Dame e7 gefesselt.
- Nach 1.d4 Sf6 2.c4 e5 3.dxe5 Sg4 4.Lf4 Lb4+ 5.Sd2 d6 6.exd6 Df6 7.e3 Dxb2: **8.dxc7?** Antwort: **8...Lxd2+ 9.Dxd2 Dxa1+** (+6,0 für dich, Häufigkeit etwa 42 %). Der Turm auf a1 fällt mit Schach.
- Nach 1.d4 Sf6 2.c4 e5 3.dxe5 Sg4 4.e3 Sxe5 5.Sh3 Lb4+ 6.Ld2 Lxd2+ 7.Dxd2 d6: **8.Sc3?** Antwort: **8...Lxh3** (+2,8 für dich, Häufigkeit etwa 25 %). Auf 9.gxh3 gabelt 9...Sf3+ König und Dame.
- Nach 1.d4 Sf6 2.c4 e5 3.dxe5 Sg4 4.Lf4 Lb4+ 5.Sd2 d6 6.exd6 Df6: **7.Da4+?** Antwort: **7...Sc6** (+3,0 für dich, Häufigkeit etwa 16 %). Das Schach rettet nichts, der Lf4 bleibt angegriffen.
