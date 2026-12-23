> Schieb e5 und halte d4: Solange die Kette steht, hast du mehr Raum.

## Die Idee
Nach 1.e4 e6 2.d4 d5 ziehst du 3.e5. Schwarz bekommt den Damenläufer schwer ins Spiel und greift deine Kette mit ...c5 an. Du stützt d4 mit c3 und Sf3. In der Hauptlinie folgt 6.a3, um mit b4 Raum am Damenflügel zu nehmen.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.a3 cxd4 7.cxd4 Nge7 8.Nc3 Nf5 9.Na4 Qc7 10.Be2
pfeile: [%cal Gb2b4,Ge1g1,Rf5d4,Rc6d4]
text: Schwarz zielt auf d4. Du rochierst und spielst b4.
```

## Bauernhebel
- **b2-b4**: gewinnt Raum am Damenflügel. Danach kann dein Läufer von b2 aus d4 decken.
- **g2-g4**: vertreibt den Springer von f5, wenn dein König sicher ist.
- **h4-h5**: jagt den Springer auf g6.
- Schwarz spielt **...c5** und **...f6** gegen deine Kette.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 Nc6 4.c3 Nge7 5.Nf3 Ng6 6.h4 f6 7.h5 Nge7 8.Na3
pfeile: [%cal Ga3c2,Gh5h6,Rf6e5]
text: Sa3-c2 stützt d4. Der h-Bauer bedrängt den Königsflügel.
```

## Wichtige Felder
- **d4**: Basis deiner Kette, hier entscheidet sich die Partie.
- **c2**: Ziel des Springers über a3.
- **b5**: Läuferschach mit Gewinn, wenn die Dame auf d4 schlägt.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.Bd3 cxd4 7.cxd4 Nxd4 8.Nxd4 Qxd4
pfeile: [%cal Gd3b5] [%csl Yd4]
text: 9.Lb5+ gibt Schach und öffnet deiner Dame den Weg nach d4.
```

## Stärken
- Mehr Raum, besonders am Königsflügel.
- Ein klarer Plan, der in vielen Linien gleich bleibt.

## Schwächen
- d4 wird ständig angegriffen.
- Gegen 2...b6 bekommst du deine Bauernkette nicht sofort. Dafür besetzt du mit Ld3 und Sf3 bequem die Mitte und stehst besser.

## Langfristige Chancen
- Der eingesperrte Läufer von Schwarz hilft dir im Endspiel.
- Angriff auf den König, wenn Schwarz kurz rochiert.

## Risiken
- Das Bauernopfer mit 6.Ld3 und 8.0-0 ist zweifelhaft.
- f4 zu früh gezogen öffnet die Diagonale zu deinem König.

## Praxis statt Engine
Stockfish gibt dir nur +0,2. Praktisch ist die Vorstoßvariante stark, weil Schwarz eng steht. Sie kippt, sobald d4 fällt.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Sc6 5.Sf3 Db6 6.Ld3 cxd4 7.cxd4 Sxd4 8.Sxd4: **8...Ld7?** Antwort: **9.Sf3** (+6,2 für dich, Häufigkeit etwa 10 %). Du bringst den Springer zurück und behältst die Mehrfigur.
- Nach 1.e4 e6 2.d4 b6 3.Sc3 Lb7 4.Sf3 Lb4 5.Ld3 Sf6 6.De2 d5 7.e5 Se4 8.Ld2: **8...0-0?** Antwort: **9.Sxe4 dxe4 10.Lxe4** (+2,5 für dich, Häufigkeit etwa 10 %). Du gewinnst einen Bauern.
