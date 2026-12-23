> Du opferst den f-Bauern, um das Zentrum mit d4 zu besetzen und die f-Linie gegen f7 zu öffnen.

## Die Idee
2.f4 ist eines der ältesten Gambits. Nimmt Schwarz, gehört dir das Zentrum: d4 und Lc4 kommen mit Tempo, und später holst du den Bauern auf f4 zurück oder greifst über die f-Linie an. Lehnt Schwarz ab, steht dein Bauer f4 gegen e5, und fxe5 öffnet ebenfalls die f-Linie.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Nf3
pfeile: [%cal Gd2d4,Gf1c4,Rd8h4] [%csl Yf4]
text: Dein Sf3 deckt h4, also würde ...Dh4+ die Dame kosten. Nächste Ziele: d4 und Lc4.
```

## Bauernhebel
- **f2-f4**: der Gambitzug, er greift e5 an.
- **d2-d4**: Mit zwei Bauern im Zentrum hast du Raum und freie Linien.
- **h2-h4** gegen einen Bauern auf g5: Er löst die schwarze Bauernkette f4-g5 auf (Kieseritzky).
- Schwarz kontert mit **...d5**: Gibt den Bauern zurück und öffnet das Zentrum, oft die beste Antwort.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Nf3 g5 4.h4
pfeile: [%cal Gh4g5,Rg5g4] [%csl Yf4,Yg5]
text: Kieseritzky: h4 greift die Bauernkette an. Nach ...g4 springt der Springer nach e5.
```

## Wichtige Felder
- **f4**: Holst du diesen Bauern zurück, ist das Gambit aufgegangen.
- **f7**: Ziel für Lc4, Turm f1 und Sg5 oder Se5.
- **e5**: Für deinen Springer nach ...g4 und für den Bauernvorstoß e5.
- **Diagonale e1-h4**: Deine größte Schwäche, ...Dh4+ kann vor Sf3 gefährlich werden.

## Stärken
- Schnelles Spiel um die Initiative, der Gegner muss sofort genau verteidigen.
- Klarer Plan: Zentrum, Entwicklung, Turm auf f1 und Angriff gegen f7.
- Viele Gegner kennen die Theorie schlecht.

## Schwächen
- Dein König bleibt eine Weile ungeschützt auf e1.
- Hält Schwarz den Mehrbauern mit ...g5 fest, brauchst du dafür Angriff.
- Gegen genaue Verteidigung mit ...d5 oder ...Sf6 ist der Vorteil weg.

## Langfristige Chancen
- Holst du f4 zurück, hast du Druck auf der f-Linie und ein starkes Zentrum.
- Im abgelehnten Gambit hast du am Königsflügel mehr Raum.
- Im Endspiel ist die Mehrheit im Zentrum nützlich.

## Risiken
- Spiel nie zu viele Bauernzüge vor der Rochade: ...Lc5 auf der Diagonale a7-g1 ist gefährlich.
- Fehlt Sf3 noch, rechne mit ...Dh4+: Direkt nach 2.f4 antwortest du mit g3, nach 2...exf4 3.Lc4 mit Kf1.
- Ohne Angriff bleibt ein schwacher König und ein Bauer weniger.

## Praxis statt Engine
Die Engine sieht dich rund einen halben Bauern hinten. Auf 500 bis 1800 Elo verteidigt Schwarz aber selten genau, und dein Druck auf f7 führt oft zu schnellen Fehlern.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.f4 exf4 3.Sf3 g5 4.h4 g4 5.Se5 Sf6 6.Lc4 d5 7.exd5 Ld6 8.d4 Sh5 9.0-0 Dxh4 10.De1: **10...g3?** Antwort: **11.Sg6+ Kd8 12.Sxh4** (+8,4 für dich, Häufigkeit etwa 69 %). Das Abzugsschach gewinnt die Dame.
- Nach 1.e4 e5 2.f4 exf4 3.Lc4 Dh4+ 4.Kf1 Lc5 5.d4 Lb6 6.Sf3: **6...Dg4?** Antwort: **7.Lxf7+** (+6,7 für dich, Häufigkeit etwa 32 %). Auf 7...Kxf7 gabelt 8.Se5+ König und Dame.
- Nach 1.e4 e5 2.f4 exf4 3.Sf3 d6 4.d4 g5 5.h4 g4 6.Sg1 Lh6 7.Sc3 c6 8.Sge2 Df6 9.e5 dxe5 10.Se4: **10...Df5?** Antwort: **11.Sd6+ Kf8 12.Sxf5** (+8,8 für dich, Häufigkeit etwa 42 %). Der Springer gabelt König und Dame.
