> Du gibst im dritten Zug einen Bauern und zielst mit Läufer, Springer und Dame auf f2 und h2. Kaum eine Eröffnung hat so viele Fallen auf so wenigen Zügen. Ehrlich dazu: Gegen die besten Antworten steht Weiß klar besser.

## Die Idee
Nach 4...dxc6 haben deine Dame und beide Läufer freie Bahn. Weiß hat bisher nur mit einem Springer gezogen, und der ist getauscht. Du nutzt den Vorsprung sofort: ...Lc5, ...Sg4 und die Dame nach h4, d4 oder d6.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 Nc6 4.Nxc6 dxc6 5.d3 Bc5
pfeile: [%cal Gc5f2,Gf6g4,Gd8d4]
text: Läufer, Springer und Dame zielen alle auf f2.
```

## Welche Antwort, welcher Plan
- **5.d3:** 5...Lc5. Auf 6.Lg5 kommt 6...Sxe4, auf 6.h3 das Opfer 6...Lxf2+, auf 6.Le2 der Zug 6...h5.
- **5.Sc3:** 5...Lc5. Auf 6.Lc4 oder 6.d3 kommt 6...Sg4, auf 6.Le2 oder 6.h3 die Dame nach d4.
- **5.e5:** 5...Se4. Auf 6.d3 kommt 6...Lc5, auf 6.d4 die Dame nach h4, auf 6.De2 der Springer nach c5.
- **4.Sf3:** 4...Sxe4 holt den Bauern zurück, die Stellung ist ausgeglichen.
- **4.d4:** 4...Sxe5 5.dxe5 Sxe4 stellt das Material wieder her.

## Bauernhebel
- **...h5** stützt den Springer auf g4. Nimmt Weiß dort, öffnet sich die h-Linie.
- **...f6** greift einen Bauern auf e5 an.
- **...f5** öffnet die f-Linie, wenn der weiße König in der Mitte steht.
- Weiß kontert mit **c3** und **d4**. Das ist sein bester Plan.

## Wohin die Figuren gehören
- **Königsläufer** auf **c5**, mit Blick auf f2.
- **Königsspringer** nach **g4**, bei 5.e5 nach **e4**.
- **Dame** nach **h4**, **d4** oder **d6**, je nachdem, wo Matt droht.
- **Damenläufer** bleibt oft auf c8 und greift von dort g4 und h3 an.
- **Turm h8** bleibt stehen, die h-Linie öffnet sich für ihn.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 Nc6 4.Nxc6 dxc6 5.d3 Bc5 6.Be2 h5 7.O-O Ng4 8.h3 Qd6
pfeile: [%cal Gd6h2,Gh5g4,Gh8h1]
text: Das Muster zum Merken: Der Springer bleibt stehen. Nimmt Weiß ihn, öffnet sich die h-Linie.
```

## Wichtige Felder
- **f2**: Ziel von Läufer, Springer und Dame.
- **h2**: Hier wird Weiß nach der kurzen Rochade matt.
- **g4**: Dein wichtigstes Springerfeld. Nimmt Weiß es dir mit h3, wird es schwer.
- **e4**: Oft nur scheinbar gedeckt, weil der d-Bauer die Dame freigibt.

## Stärken
- Viele natürliche weiße Züge verlieren sofort.
- Die Muster wiederholen sich, du lernst sie schnell.
- Weiß muss schon ab Zug 5 genau spielen.

## Schwächen
- Objektiv reicht die Kompensation nicht: Weiß steht nach 4...dxc6 klar besser.
- Gegen 5.d3 Lc5 6.Le2 h5 7.c3 und gegen 5.Sc3 Lc5 6.h3 hast du nur einen Bauern weniger und wenig Angriff.
- Überlebt Weiß die ersten zehn Züge, spielst du auf Verteidigung.

## Langfristige Chancen
- Du behältst oft beide Läufer und halboffene Linien.
- Nach langer Rochade kannst du mit dem h-Bauern weiter angreifen.

## Risiken
- Opfere nicht nach Gefühl: ...Sxe4 gegen Lg5 geht mit weißem Läufer auf f1, aber nicht nach Le2.
- ...Lxf2+ gegen h3 geht nach 5.d3, aber nicht nach 5.Sc3, weil dort der Springer e4 deckt.
- Zieh den angegriffenen Sg4 nicht zurück, ohne ...Dd6 oder ...Dh4 zu prüfen.

## Praxis statt Engine
Die Engine gibt Weiß nach 4...dxc6 fast zwei Bauern Vorteil. Für Blitz und Schnellschach bis etwa 1500 Elo ist das Gambit trotzdem gefährlich. Für lange Partien und stärkere Gegner lernst du besser zusätzlich 3...d6 aus der Russischen Verteidigung.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.d3 Lc5: **6.Lg5?** Antwort: **6...Sxe4** (+5,5 für dich, Häufigkeit etwa 17 %). Nimmt Weiß die Dame, folgt 7...Lxf2+ 8.Ke2 Lg4 matt.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.d3 Lc5 6.h3 Lxf2+ 7.Kxf2 Sxe4+: **8.Ke1?** Antwort: **8...Dh4+** (gewonnen für dich, Häufigkeit etwa 26 %). Es folgt 9.g3 Dxg3+ 10.Ke2 Df2 matt.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.d3 Lc5 6.Le2 h5 7.0-0 Sg4 8.h3 Dd6: **9.hxg4?** Antwort: **9...hxg4** (gewonnen für dich, Häufigkeit etwa 39 %). Matt auf h2 droht, und 10.g3 scheitert an 10...Dxg3 matt.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.d3 Lc5 6.Le2 h5 7.0-0 Sg4 8.Lxg4 hxg4: **9.Le3?** Antwort: **9...Lxe3** (+2,6 für dich, Häufigkeit etwa 33 %). Nach 10.fxe3 Dh4 kann Weiß h2 nicht mehr decken.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.d3 Lc5 6.Le2 h5 7.Lg5 Dd4 8.0-0 Sg4 9.Lxg4 hxg4: **10.c3?** Antwort: **10...De5** (+6,0 für dich, Häufigkeit etwa 34 %). Matt auf h2 droht, und der Lg5 hängt.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.Sc3 Lc5 6.Lc4 Sg4: **7.0-0?** Antwort: **7...Dh4** (+2,6 für dich, Häufigkeit etwa 71 %). Du drohst Matt auf h2, und f2 ist zweimal angegriffen.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.e5 Se4: **6.d3?** Antwort: **6...Lc5** (+2,9 für dich, Häufigkeit etwa 12 %). Auf 7.dxe4 gewinnst du mit 7...Lxf2+ 8.Ke2 Lg4+ die Dame.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.e5 Se4 6.d4 Dh4: **7.g3?** Antwort: **7...Sxg3** (+2,7 für dich, Häufigkeit etwa 39 %). Nach 8.fxg3 De4+ gewinnst du den Turm h1.
