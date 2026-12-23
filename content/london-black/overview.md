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
Züge, die naheliegen und verlieren (mit Stockfish geprüft):

- Nach 1.d4 Sf6 2.Lf4 c5 3.c3 cxd4: **4.Sd2?** Antwort: **4...dxc3 5.bxc3 g6 6.Le5 Lg7** (+2,6 für dich).
- Nach 1.d4 Sf6 2.Lf4 c5 3.e3 Db6: **4.d5?** Antwort: **4...Dxb2 5.Sd2 Sxd5 6.Tb1 Dc3** (+1,9 für dich).
- Nach 1.d4 d5 2.Lf4 c5 3.dxc5 Sc6: **4.f3?** Antwort: **4...e5 5.Le3 d4 6.Lf2 Lxc5** (+2,4 für dich).
