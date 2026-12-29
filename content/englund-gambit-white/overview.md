> Nimm den Bauern, entwickle ruhig und antworte auf ...Dxb2 mit Sc3, nie mit Lc3.

## Die Idee
Schwarz opfert mit 1...e5 einen Bauern für schnelles Spiel. Du nimmst, deckst e5 mit Sf3 und Lf4 und gibst notfalls b2 her. Dafür jagst du die schwarze Dame mit Tb1 und Tb3 und gewinnst Zeit. Am Ende stehst du klar besser.

```brett
züge: 1.d4 e5 2.dxe5 Nc6 3.Nf3 Qe7 4.Bf4 Qb4+ 5.Bd2 Qxb2 6.Nc3
pfeile: [%cal Ga1b1,Gc3d5,Rf8b4] [%csl Yc7]
text: 6.Sc3 ist richtig. Danach kommen Tb1 und Sd5.
```

## Bauernhebel
- **e2-e4**: öffnet deinen Figuren den Weg und nimmt das Zentrum.
- **a2-a3**: vertreibt den Läufer von b4.
- Schwarz spielt **...d6** oder **...f6**, um den Bauern e5 zurückzutauschen.

## Wichtige Felder
- **d5**: Dein Springer greift von dort c7 und die Dame an.
- **c2**: Hier droht die Gabel nach ...Sb4.
- **c7**: oft die schwächste Stelle im schwarzen Lager.

```brett
züge: 1.d4 e5 2.dxe5 Nc6 3.Nf3 Qe7 4.Bf4 Qb4+ 5.Bd2 Qxb2 6.Nc3 Nb4 7.Nd4 c5 8.Rb1 Qa3 9.Ndb5 Qa5 10.Nd5
pfeile: [%cal Gd5c7,Gb5c7,Gd5b4] [%csl Rc7]
text: Die Falle: Nach 8...Da3 greifen beide Springer c7 an.
```

## Stärken
- Du hast einen Mehrbauern oder klar die bessere Entwicklung.
- Die schwarze Dame steht früh im Freien und kostet Schwarz Züge.

## Schwächen
- In der Hauptlinie werden deine Bauern am Damenflügel locker.
- Du musst ein paar genaue Züge kennen.

## Langfristige Chancen
- Offene b-Linie und Angriff auf b7.
- Im Gambit mit ...d6 tauschst du ab und verwertest den Mehrbauern.

## Risiken
- Nach 6.Lc3 gewinnt Schwarz mit ...Lb4. Dieser Zug ist der Kern der Falle.
- Halte e5 nicht um jeden Preis, Entwicklung zählt mehr.

## Praxis statt Engine
Stockfish gibt dir rund +1,4, das Gambit ist objektiv schlecht. Praktisch lebt es von einer Falle: Nach Db4+ darfst du nicht mit Ld2 und Lc3 in die Fesselung laufen.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 e5 2.dxe5 f6 3.exf6: **3...gxf6?** Antwort: **4.e4** (+4,9 für dich, Häufigkeit etwa 21 %). Ohne e- und g-Bauer wird Dh5+ gefährlich.
- Nach 1.d4 e5 2.dxe5 Sc6 3.Sf3 De7 4.Lf4 Db4+ 5.Ld2 Dxb2 6.Sc3 Sb4 7.Sd4: **7...Lc5?** Antwort: **8.Tb1 Da3 9.Scb5** (+7,2 für dich, Häufigkeit etwa 31 %). Der Springer greift die Dame und c7 an.
- Nach 1.d4 e5 2.dxe5 Sc6 3.Sf3 De7 4.Lf4 Db4+ 5.Ld2 Dxb2 6.Sc3 Lb4 7.Tb1 Da3 8.Sd5 Lxd2+ 9.Dxd2: **9...Da5?** Antwort: **10.Dxa5 Sxa5 11.Sxc7+** (+8,0 für dich, Häufigkeit etwa 20 %). Der Springer gabelt König und Turm.
