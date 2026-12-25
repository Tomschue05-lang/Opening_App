> Du tauschst den d-Bauern gegen den c-Bauern. Nutze deinen Vorsprung, bevor Schwarz auf der c-Linie ankommt.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6
pfeile: [%cal Gc1e3,Gd1d2] [%csl Yc3,Yd4]
text: Beide Springer stehen schon auf c3 und d4. Läufer und Dame folgen, bevor Schwarz fertig ist.
```

## Die Idee
Mit 3.d4 gibst du deinen Mittelbauern für seinen Flügelbauern. Dafür sind deine Figuren schneller und du hast mehr Raum.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3
pfeile: [%cal Gc1e3,Gd1d2]
text: Der Läufer geht nach e3, die Dame nach d2. Schwarz hofft auf die c-Linie.
```

## Schritt 1: Der Springer in der Mitte
Du schlägst auf d4 mit dem Springer. Kein Bauer vertreibt ihn leicht, und deine Dame bleibt zu Hause.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4
pfeile: [%cal Gd4c6,Gd4b5]
text: Von d4 aus zielt der Springer nach c6 und b5.
```

## Schritt 2: e4 decken, dann aufstellen
Schwarz greift e4 an, dein Springer auf c3 deckt ihn. Danach wählst du je nach Aufbau Angriff, Feld d5 oder Bindung.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3
pfeile: [%cal Gd1d2] [%csl Ye3]
text: Läufer auf e3, Dame nach d2, lange Rochade: So baust du den Angriff auf.
```

## Welcher Plan wann?
Der Aufbau von Schwarz sagt dir, wo du angreifst.
### Er stellt den Läufer nach g7
Dann öffnest du die h-Linie und tauschst diesen Läufer.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.Bc4 Bd7 10.O-O-O Rc8 11.Bb3
pfeile: [%cal Gh2h4,Ge3h6] [%csl Yg7]
text: Der Bauer geht nach h4, dein Läufer nach h6 gegen den Verteidiger auf g7.
```

### Er spielt a6 und e5
Dann läuft ein Wettrennen: du rechts, er links.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3 e5 7.Nb3 Be6 8.f3 Be7 9.Qd2 O-O 10.O-O-O Nbd7 11.g4
pfeile: [%cal Gg4g5,Rb7b5]
text: g5 vertreibt den Springer. Schwarz kommt mit b5.
```

### Er bleibt mit e6 und a6 hinten
Dann nimmst du ihm die Luft.

```brett
züge: 1.e4 c5 2.Nf3 e6 3.d4 cxd4 4.Nxd4 a6 5.Bd3 Qc7 6.O-O Nf6 7.Qe2 d6 8.f4 Nbd7 9.c4
pfeile: [%cal Gc4d5,Ge4d5]
text: c4 und e4 verhindern seinen Befreiungszug d5.
```

## Das Feld d5
Spielt Schwarz ...e5, bleibt d5 ohne Bauernschutz. Setz einen Springer hin und tausch seine Verteidiger.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 e5 5.Nb5 d6 6.N1c3 a6 7.Na3 b5 8.Nd5 Nf6 9.Bg5 Be7
pfeile: [%cal Gg5f6] [%csl Yd5]
text: Erst schlägst du auf f6. Dann hat d5 einen Verteidiger weniger.
```

## Die Bindung mit c4
Gegen ...g6 oder ...a6 nehmen c4 und e4 Schwarz die Befreiung ...d5.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.c4 Bg7 6.Be3 Nf6 7.Nc3 O-O 8.Be2 d6 9.O-O Bd7 10.Qd2
pfeile: [%cal Gc4d5,Ge4d5]
text: c4 und e4 bewachen d5. Schwarz kommt dort nicht durch.
```

## Was wäre, wenn du auf d4 nur eine Deckung hast?
Gegen ...g6 greifen Läufer und Springer deinen Springer d4 an. Ohne den Läufer auf e3 geht er verloren.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.c4 Bg7
pfeile: [%cal Rg7d4,Rc6d4,Gc1e3]
text: Zieh den Läufer nach e3. Ziehst du den anderen Springer nach c3, ist der auf d4 verloren.
```

## Was wäre, wenn du zu früh g4 spielst?
Steht dein König noch auf e1, schlägt Schwarz mit ...d5 im Zentrum zurück.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3 e5 7.Nb3 Be6 8.f3 Be7 9.Qd2 O-O
pfeile: [%cal Ge1c1,Rd6d5]
text: Bring zuerst den König nach c1. Sonst trifft dich d5.
```

## Was der Gegner will
Er will auf der c-Linie drücken und mit ...b5 oder ...d5 ausbrechen. Lass ihm dafür keine Zeit.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.Bc4 Bd7 10.O-O-O Rc8
pfeile: [%cal Gc4b3] [%csl Yc8]
text: Hinter dem Springer lauert der Turm c8. Bring den Läufer vorher nach b3.
```

## Der Stoß e5
Er vertreibt den Springer von f6. Tausch vorher seinen Bewacher auf c6.

```brett
züge: 1.e4 c5 2.Nf3 e6 3.d4 cxd4 4.Nxd4 Nc6 5.Nc3 Nf6 6.Nxc6 bxc6 7.e5
pfeile: [%cal Ge5f6]
text: Kein Springer steht mehr auf c6. Jetzt greift e5 den Springer f6 an.
```

## Stärken
Im offenen Spiel ergeben sich viele Taktiken für dich.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 Nc6 6.Bc4 g6 7.Nxc6 bxc6 8.e5 dxe5 9.Bxf7+
pfeile: [%cal Gf7e8,Gd1d8]
text: Das Schach lenkt den König ab. Danach schlägst du die Dame auf d8.
```

## Schwächen
Auf der c-Linie ist Schwarz stark.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.Bc4 Bd7 10.O-O-O Rc8 11.Bb3 Nxd4 12.Bxd4
pfeile: [%cal Rc8c3]
text: Der Turm schaut auf c3. Oft opfert Schwarz ihn dort, um deinen König freizulegen.
```

## Langfristige Chancen
Hat Schwarz e5 gespielt, bleibt d6 schwach und d5 gehört dir.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 e5 6.Ndb5 d6 7.Bg5 a6 8.Na3 b5 9.Nd5 Be7 10.Bxf6 Bxf6 11.c3 O-O 12.Nc2
pfeile: [%cal Gc2b4] [%csl Yd5,Yd6]
text: Ein Springer steht auf d5 vor dem Bauern d6. Der zweite kommt über b4 dazu.
```

## Risiken
Lass den Springer auf d4 nicht ohne zweite Deckung stehen.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.Bc4 O-O 8.f3 Qb6
pfeile: [%cal Rb6b2,Rb6d4]
text: Die Dame greift b2 und d4 an. Darum geht dein Läufer vorher nach b3.
```

## Praxis statt Engine
Offenes Sizilianisch ist scharf. Du brauchst mehr Wissen als in ruhigen Aufbauten, bekommst dafür aber echte Angriffe.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.Bc4 Bd7 10.O-O-O Rc8 11.Bb3
pfeile: [%cal Gh2h4] [%csl Yg6,Yh1]
text: So ein Angriff: Der h-Bauer läuft gegen g6 und öffnet dem Turm h1 die Linie.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sxd4 5.Dxd4 e6 6.Sc3 Sf6 7.e5: **7...Sh5?** Antwort: **8.g4** (+6,7 für dich, Häufigkeit etwa 26 %). Der Springer am Rand ist gefangen.
- Nach 1.e4 c5 2.Sf3 g6 3.d4 cxd4 4.Sxd4 Lg7 5.Sc3 Sc6 6.Le3: **6...e6?** Antwort: **7.Sdb5** (+2,8 für dich, Häufigkeit etwa 20 %). Der Springer nutzt das Loch auf d6.
- Nach 1.e4 c5 2.Sf3 e6 3.d4: **3...Sc6?** Antwort: **4.d5** (+2,4 für dich, Häufigkeit etwa 20 %). Der Springer muss an den Rand oder zurück.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.Lc4 0-0 8.Lb3 Sa5 9.e5: **9...Sg4?** Antwort: **10.Dxg4 Sxb3 11.axb3** (+6,0 für dich, Häufigkeit etwa 19 %). Du schlägst auf b3 zurück und hast eine Figur mehr.
