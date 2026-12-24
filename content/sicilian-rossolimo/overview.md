> Der Läuferzug nach b5 gegen Sizilianisch: gegen 2...Sc6 heißt er Rossolimo, gegen 2...d6 Moskauer Variante. Du rochierst schnell und brauchst wenig Theorie.

## Die Idee
Du gibst oft den Läufer für einen Springer. Dafür bekommt Schwarz **Doppelbauern** oder du einen Vorsprung in der Entwicklung. Danach spielst du auf feste Ziele statt auf scharfe Varianten.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.Bb5 g6 4.Bxc6 dxc6 5.d3 Bg7 6.h3 Nf6 7.Nc3 O-O 8.Be3 b6 9.Qd2
pfeile: [%cal Ge3h6,Gf3h2,Gf2f4] [%csl Gc5]
text: Der Hauptplan: Lh6 tauscht den Verteidiger, der Bauer c5 bleibt schwach.
```

## Welche Antwort, welcher Plan
- **2...Sc6 3...g6:** auf c6 tauschen. Nach **...dxc6** d3 und h3, nach **...bxc6** 0-0, Te1 und e5.
- **2...Sc6 3...e6:** 0-0, Te1 und der Läufer geht nach **f1**.
- **2...Sc6 3...d6:** 0-0, Te1, c3 und d4.
- **2...Sc6 3...Sf6:** Sc3 und dann **e5**.
- **2...d6 3...Ld7:** tauschen, 0-0, c3 und d4.
- **2...d6 3...Sd7:** sofort **d4**.

## Bauernhebel
- **c3 mit d4** baut die volle Mitte.
- **e4–e5** jagt den Springer f6 und sperrt den Läufer g7 ein.
- **a4–a5** greift ...b6 an, wenn Schwarz mit dem d-Bauern nahm.
- **c4** hält Doppelbauern fest und verhindert ...d5.
- Schwarz hofft auf **...d5**, **...e5** und **...f5**.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.Bb5 g6 4.Bxc6 bxc6 5.O-O Bg7 6.Re1 Nf6 7.e5 Nd5 8.c4 Nc7 9.d4 cxd4 10.Qxd4
pfeile: [%cal Gd4h4,Gc1h6,Gb1c3]
text: Nach ...bxc6 öffnest du die Mitte, solange der König noch dort steht.
```

## Wohin die Figuren gehören
- **Königsläufer** tauscht auf **c6** oder geht nach **f1**.
- **Turm** nach **e1**, er stützt e4 und e5.
- **Damenspringer** über **d2** nach **c4**.
- **Damenläufer** nach **e3**, oft weiter nach **h6**.
- **Dame** nach **d2** oder **f3**.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.Bb5+ Bd7 4.Bxd7+ Qxd7 5.O-O g6 6.c3 Bg7 7.d4 cxd4 8.cxd4 Nf6 9.Nc3 O-O 10.h3
pfeile: [%cal Gc1e3,Gf1e1,Gd4d5]
text: Zielstellung in der Moskauer Variante: volle Mitte, sicherer König.
```

## Wichtige Felder
- **c5**: der schwache Bauer nach ...dxc6.
- **c4**: Traumfeld für deinen Springer.
- **e5**: Vorposten oder Ziel für deinen Bauern.
- **d5**: gehört dir, sobald Schwarz ...e5 spielt.

## Stärken
- Schnelle Rochade und ein sicherer König.
- Wenig auswendig lernen, klare Pläne.
- Du umgehst Najdorf, Drachen und Sveshnikov.

## Schwächen
- Schwarz bekommt oft das Läuferpaar.
- Der Vorteil ist klein, du musst Geduld haben.
- Öffnet sich die Stellung, werden die Läufer stark.

## Langfristige Chancen
- Doppelbauern bleiben bis ins Endspiel schwach.
- Springer sind hier oft besser als Läufer.
- Der Tausch der hellen Läufer in der Moskauer Variante nimmt Schwarz viel Gegenspiel.

## Risiken
- Halt nach **...dxc6** die Mitte geschlossen, sonst leben die Läufer auf.
- Zieh den Läufer nicht nach **a4**, wenn ...b5 und ...c4 ihn einsperren.
- Decke den Läufer **b5**, bevor die Dame ihn von b6 aus angreift.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.Bb5 e6 4.O-O Nge7 5.Re1 a6 6.Bf1 d5
pfeile: [%cal Rd5e4,Re7g6,Gd2d4,Ge4d5]
text: Der Plan des Gegners: c6 decken und ...d5 spielen. Du tauschst und öffnest mit d4.
```

## Praxis statt Engine
- Lern zuerst **3...g6**, **3...e6** und **2...d6 3...Ld7**.
- Merk dir eine Regel: Kommt ...Sf6 früh, prüf zuerst **e5**.
- Der Rossolimo passt zu Spielern, die Stellungen lieber verstehen als rechnen.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.Sf3 Sc6 3.Lb5 Sf6 4.Sc3 e6 5.0-0 Le7 6.e5 Sg4 7.Lxc6: **7...dxc6?** Antwort: **8.d3** (+1,9 für dich, Häufigkeit etwa 25 %). Der Springer g4 hat kaum Rückwege.
- Nach 1.e4 c5 2.Sf3 Sc6 3.Lb5 Sd4 4.Sxd4 cxd4 5.0-0 e5 6.d3 Ld6 7.f4: **7...exf4?** Antwort: **8.e5** (+2,2 für dich, Häufigkeit etwa 19 %). Der Läufer muss weg, dann kommt Dg4.
- Nach 1.e4 c5 2.Sf3 Sc6 3.Lb5 a6 4.Lxc6 dxc6 5.d3 e5 6.Sxe5: **6...Dd4?** Antwort: **7.Sf3** (+2,5 für dich, Häufigkeit etwa 16 %). Du ziehst mit Angriff auf die Dame zurück.
- Nach 1.e4 c5 2.Sf3 Sc6 3.Lb5 a6 4.Lxc6 dxc6 5.d3: **5...e5?** Antwort: **6.Sxe5** (+1,5 für dich, Häufigkeit etwa 5 %). Weil d3 schon steht, gibt es keine Gabel auf e4.
