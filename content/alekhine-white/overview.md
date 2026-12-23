> Jag den Springer, aber überzieh nicht: Raum gewinnst du auch mit wenigen Bauern.

## Die Idee
Nach 1.e4 Sf6 ziehst du 2.e5, dann d4 und Sf3. Schwarz will dein Zentrum später angreifen. Du entwickelst ruhig mit Le2 und 0-0 und vertreibst den Springer mit c4 nach b6.

```brett
züge: 1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.Nf3 Bg4 5.Be2 e6 6.O-O Be7 7.c4 Nb6 8.Nc3
pfeile: [%cal Gc1e3,Gh2h3,Ge5d6,Rb8c6]
text: Le3 und h3, dann im passenden Moment auf d6 tauschen.
```

## Bauernhebel
- **c2-c4**: vertreibt den Springer von d5.
- **e5xd6**: nimmt die Spannung, danach ist oft d4-d5 stark.
- **e5-e6**: Bauernopfer gegen 4...Sc6, Schwarz bekommt einen Doppelbauern.
- **f2-f3 und f3-f4**: Gegen 2...Se4 vertreibt f3 den Springer, danach festigt f4 deinen Bauern e5.

```brett
züge: 1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.Nf3 Nc6 5.c4 Nb6
pfeile: [%cal Ge5e6,Gc1e3]
text: 6.e6 stört den Aufbau: Schwarz muss mit dem f-Bauern schlagen.
```

## Wichtige Felder
- **e5**: dein vorgeschobener Bauer oder ein Springer.
- **d5**: nach dem Tausch auf d6 Ziel deines d-Bauern.
- **c4**: Von hier vertreibt dein Bauer den Springer d5, oder dein Läufer zielt auf f7.

## Stärken
- Du hast von Anfang an mehr Raum.
- Der Springer von Schwarz zieht oft und verliert Zeit.

## Schwächen
- Dein Zentrum ist ein Ziel für ...Sc6, ...Lg4 und ...c5.
- Gegen 4...dxe5 ist dein Vorteil sehr klein.

## Langfristige Chancen
- Raumvorteil im Mittelspiel, wenn das Zentrum hält.
- Angriff mit h4 und h5 gegen ...g6.

## Risiken
- Zu viele Bauern vorziehen lässt Löcher hinter ihnen.
- Der Bauer c4 kann schwach werden, deck ihn mit b3.

## Praxis statt Engine
Stockfish gibt dir nach 1.e4 Sf6 2.e5 rund +0,7. Praktisch zählt: Dein Raumvorteil hilft nur, solange die Bauern gedeckt sind. Rücke lieber nur bis d4 und e5 vor und entwickle dann.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 Sf6 2.e5 Sd5 3.d4 d6 4.Sf3 Sc6 5.c4 Sb6 6.e6: **6...Lxe6?** Antwort: **7.d5 Lc8 8.dxc6** (+3,9 für dich, Häufigkeit etwa 61 %). Die Bauerngabel gewinnt eine Figur.
- Nach 1.e4 Sf6 2.e5 Sd5 3.d4 e6 4.c4 Sb6 5.Sc3 d5 6.exd6: **6...Lxd6?** Antwort: **7.c5 Lxc5 8.dxc5** (+6,2 für dich, Häufigkeit etwa 36 %). Gabel auf Läufer und Springer.
- Nach 1.e4 Sf6 2.e5 Se4 3.d4 e6 4.Ld3 d5 5.Se2 f6 6.f3: **6...fxe5?** Antwort: **7.fxe4** (+5,8 für dich, Häufigkeit etwa 21 %). Der angegriffene Springer musste ziehen.
- Nach 1.e4 Sf6 2.e5 Se4 3.d4 e6 4.Ld3: **4...Sg5?** Antwort: **5.h4** (+8,1 für dich, Häufigkeit etwa 16 %). Der Springer hat kein sicheres Feld mehr.
