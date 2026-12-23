> Schlag mit ...c5 ins Zentrum und bring die Dame nach b6: Dort fehlt Weiß der Läufer.

## Die Idee
Weiß stellt d4, Lf4 und e3 auf, fast egal, was du ziehst. Du greifst diesen Aufbau sofort an: ...c5 gegen d4, ...Db6 gegen b2 und ...Sc6 als Verstärkung.

```brett
züge: 1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.c3 Nf6 5.Nf3 Qb6
pfeile: [%cal Gb6b2,Gc6d4,Gc5d4] [%csl Yb2]
seite: schwarz
text: Die Dame zielt auf b2, Springer und c-Bauer auf d4.
```

## Bauernhebel
- **...c5**: dein erster Hebel, meist schon im zweiten Zug.
- **...c4 und ...b5-b4**: nach dem Damentausch auf b6 gegen c3.
- **...e5**: greift den Läufer f4 und den Bauern d4 zugleich an. Bereite den Zug vor, bis e5 genug gedeckt ist.

```brett
züge: 1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.c3 Nf6 5.Nf3 Qb6 6.Qb3 c4 7.Qxb6 axb6 8.Nbd2 b5
pfeile: [%cal Gb5b4,Ga8a2] [%csl Yc3]
seite: schwarz
text: Halboffene a-Linie und ...b4: So spielst du nach dem Damentausch.
```

## Wichtige Felder
- **b2**: ungedeckt, sobald Lc1 weg ist.
- **e4**: guter Posten für deinen Springer.
- **f5**: dorthin will dein weißfeldriger Läufer, bevor du ...e6 ziehst.

## Stärken
- Du bestimmst das Geschehen, statt Weiß in Ruhe aufbauen zu lassen.
- Schlägt Weiß auf c5, bekommst du den Bauern zurück oder starkes Spiel.

## Schwächen
- Auf b6 kann Weiß deine Dame mit Sc3-a4 angreifen, und nach Sb5 droht Sc7+.
- Nach 1...Sf6 2.Lf4 c5 3.d5 hat Weiß mehr Raum und steht leicht besser.

## Langfristige Chancen
- Im Endspiel drückt dein Damenflügel mit b-Bauern und a-Linie.
- Nach 1...Sf6 2.Lf4 c5 3.Sf3 cxd4 ist 4.Sxd4? ein Fehler. Mit ...e5 gewinnst du eine Figur, denn auf Lxe5 folgt ...Da5+.

```brett
züge: 1.d4 Nf6 2.Bf4 c5 3.Nf3 cxd4 4.Nxd4 e5 5.Bxe5 Qa5+
pfeile: [%cal Ga5e5,Ga5e1]
seite: schwarz
text: Schach und Angriff auf e5: Der Läufer geht verloren.
```

## Risiken
- Nimm b2 nur, wenn du Sb5 oder Tb1 berechnet hast.
- Nach 3.dxc5 mit ...e5 musst du genau weiterspielen, sonst bleibt nur der Minusbauer.

## Praxis statt Engine
Stockfish sieht fast Gleichstand (+0,1). Das London-System ist für Weiß bequem, aber nicht besser. Mit ...c5 und ...Db6 stellst du sofort Fragen, statt nur mitzuspielen.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 Sf6 2.Lf4 c5 3.e3 Db6 4.Sc3 e6 5.Sf3 a6: **6.b3?** Antwort: **6...Da5** (+2,1 für dich, Häufigkeit etwa 34 %). Der Springer c3 hat seine Deckung durch b2 verloren.
- Nach 1.d4 Sf6 2.Lf4 c5 3.c3 cxd4 4.cxd4 Db6 5.b3 Sc6 6.Sf3 Se4 7.Sbd2 e5: **8.dxe5?** Antwort: **8...Dxf2#** (Matt, Häufigkeit etwa 21 %). Der d-Bauer hat die Diagonale nach f2 geöffnet.
- Nach 1.d4 Sf6 2.Lf4 c5 3.d5 d6 4.c4 g6 5.Sc3 e5 6.dxe6 Lxe6 7.e4 Db6: **8.e5?** Antwort: **8...dxe5** (+1,5 für dich, Häufigkeit etwa 13 %). Das Zentrum öffnet sich, bevor Weiß rochiert hat, und b2 hängt.
- Nach 1.d4 Sf6 2.Lf4 c5 3.dxc5 Da5+ 4.Sc3 Dxc5 5.e3 Sc6 6.Sf3 Da5 7.Sd2 d5: **8.Sb5?** Antwort: **8...e5** (+1,8 für dich, Häufigkeit etwa 10 %). ...e5 kommt mit Tempo, danach vertreibt ...a6 den Springer.
