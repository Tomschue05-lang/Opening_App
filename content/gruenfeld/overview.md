> Lass Weiß ein großes Zentrum bauen und mach es sofort zum Ziel.

## Die Idee
Du verzichtest auf eigene Bauern in der Mitte und drückst mit Figuren und ...c5 dagegen. Fällt d4, hast du das bessere Spiel.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5 5.e4 Nxc3 6.bxc3 Bg7
pfeile: [%cal Gg7d4,Gc7c5] [%csl Yd4]
seite: schwarz
text: Weiß hat das Zentrum, dein Läufer zielt auf d4. Als Nächstes kommt ...c5.
```

## Schritt 1: ...c5 und Figuren gegen d4
Erst ...c5, dann ...Sc6: Bauer, Springer, Läufer und Dame drücken auf d4.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5 5.e4 Nxc3 6.bxc3 Bg7 7.Bc4 c5 8.Ne2 Nc6
pfeile: [%cal Gc5d4,Gc6d4,Gg7d4]
seite: schwarz
text: Jeder weitere Angreifer zwingt Weiß zum Decken.
```

## Schritt 2: Verteidiger beseitigen
Greif die Figuren an, die d4 halten: den Sf3 mit ...Lg4, den Lc4 mit ...Sa5.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5 5.e4 Nxc3 6.bxc3 Bg7 7.Nf3 c5 8.Be3 Qa5 9.Qd2 Bg4
pfeile: [%cal Gg4f3,Ga5c3]
seite: schwarz
text: Der Sf3 deckt d4. Fällt er, wackelt das Zentrum.
```

## Was wäre, wenn du die Mitte nicht angreifst?
Ohne ...c5 behält Weiß sein Zentrum und rückt später mit d5 oder e5 vor. Dann stehst du eng.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5 5.e4 Nb6
pfeile: [%cal Ra2a4]
seite: schwarz
text: Auch 5...Sb6 weicht nur aus: a4 gewinnt Raum. Tausch lieber auf c3.
```

## Was wäre, wenn Weiß auf d5 vorschiebt?
Der Bauer d5 kann zum Freibauern werden. Greif ihn mit ...e6 an und nutze die offenen Linien.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.Nf3 Bg7 5.Qb3 dxc4 6.Qxc4 O-O 7.e4 Na6 8.Be2 c5 9.d5
pfeile: [%cal Ge7e6,Ga6b4]
seite: schwarz
text: Mit ...e6 brichst du die Spitze auf.
```

## Was wäre, wenn die Dame nach b3 geht?
Schlag auf c4: Die Dame muss hinterher, und du entwickelst dich gegen sie und das Zentrum.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.Nf3 Bg7 5.Qb3
pfeile: [%cal Gd5c4,Rb3d5]
seite: schwarz
text: 5...dxc4 nimmt den Druck von d5.
```

## Welcher Plan wann?
- **7.Lc4:** ...c5, ...Sc6, rochieren, dann ...Sa5 oder ...Lg4.
- **7.Sf3:** ...c5, dann ...Da5 oder ...cxd4 mit ...Da5+.
- **Db3:** ...dxc4, rochieren, dann ...Sa6 oder ...Lg4.
- **Lf4:** rochieren und sofort ...c5.

## Bauern und Endspiel
Nach dem Tausch auf d4 hast du am Damenflügel oft die Mehrheit. Im Endspiel wird daraus ein Freibauer.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5 5.e4 Nxc3 6.bxc3 Bg7 7.Nf3 c5 8.Rb1 O-O 9.Be2 cxd4 10.cxd4 Qa5+ 11.Bd2 Qxa2
pfeile: [%cal Ga7a5,Gb7b5]
seite: schwarz
text: a- und b-Bauer haben keinen weißen Gegner mehr.
```

## Was der Gegner will
Weiß will d4 halten, dann mit d5 oder e5 Raum nehmen und deinen König angreifen.

```brett
züge: 1.d4 Nf6 2.c4 g6 3.Nc3 d5 4.cxd5 Nxd5 5.e4 Nxc3 6.bxc3 Bg7 7.Bc4
pfeile: [%cal Rd4d5,Rc4f7]
seite: schwarz
text: Lass ihm dafür keine Zeit: Greif sofort an.
```

## Stärken
- Aktives Spiel gegen das weiße Zentrum.
- Weiß muss d4 ständig decken. Übersieht er einen Angreifer, gewinnst du den Bauern.

## Schwächen
- Viel Theorie in der Abtauschvariante.
- Weiß hat lange Zeit mehr Raum.

## Risiken
- Rückt Weiß mit d5 oder e5 ungestört vor, stehst du eng.
- Der Lg7 ist auch dein wichtigster Verteidiger, tausch ihn nicht leichtfertig.

## Praxis statt Engine
Stockfish gibt Weiß nur rund +0,2. Ohne Wissen ist die Stellung aber schwer: Greifst du die Mitte nicht sofort mit c5 an, wirst du überrollt.
