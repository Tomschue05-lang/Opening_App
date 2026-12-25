> Statt e5 zu decken, holst du dir e4. Danach dreht sich alles um deinen Springer dort: stützen, zurückziehen oder tauschen.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4 5.d4 d5 6.Bd3 Nc6
pfeile: [%cal Gd5e4,Gc6d4,Rd3e4]
text: Weiß greift den Springer e4 an, dein Bauer d5 hält ihn. Der Springer c6 drückt dafür auf d4.
```

## 1. Angreifen statt decken
Weiß bedroht e5. Du bedrohst mit dem Springer auf f6 genauso e4, also gewinnt er keine Zeit.

```brett
züge: 1.e4 e5 2.Nf3 Nf6
pfeile: [%cal Rf3e5,Gf6e4]
text: Beide Springer greifen einen Bauern an. Nimmt Weiß e5, holst du dir e4 zurück.
```

### Warum nicht sofort zurücknehmen?
Weil die Dame nach e2 kommt und dein König auf derselben Linie steht. Weicht der Springer nach f6 aus, verlierst du die Dame.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 Nxe4 4.Qe2 Nf6 5.Nc6+
pfeile: [%cal Re2e8,Rc6d8]
text: Die Dame gibt Schach, und der Springer c6 greift zugleich deine Dame an. Beides kannst du nicht retten.
```

## 2. Erst verjagen, dann nehmen
Darum muss der Springer e5 zuerst weg. Mit ...d6 zwingst du ihn zum Rückzug.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6
pfeile: [%cal Gd6e5,Gf6e4]
text: Der Bauer d6 greift den Springer an. Sobald er weg ist, nimmst du e4 und hast den Bauern zurück.
```

## 3. Den Springer auf e4 halten
Jetzt steht dein Springer weit vorn. Spielt Weiß d4, stützt du ihn mit ...d5, bei Bedarf auch mit ...f5.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4 5.d4 d5 6.Bd3 Be7 7.O-O Bg4 8.Re1 Nc6 9.c3 f5
pfeile: [%cal Gd5e4,Gf5e4,Gg4f3]
text: Zwei Bauern decken den Springer e4. Der Läufer g4 fesselt den Springer f3 an die Dame.
```

### Was wäre, wenn du auf c4 nimmst?
Weiß spielt c4, um deine Stütze wegzulocken. Schlägst du, solange der Läufer auf e4 zielt, verlierst du eine Figur.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4 5.d4 d5 6.Bd3 Nc6 7.O-O Be7 8.c4 dxc4
pfeile: [%cal Rd3e4] [%csl Yd5]
text: Auf d5 steht kein Bauer mehr. Der Läufer schlägt den Springer e4, und du hast nur einen Bauern dafür.
```

## 4. Die offene e-Linie nutzen
Die e-Bauern sind weg, also gehört die Linie dem, der dort zuerst gut steht. Rochiere früh und bring den Turm nach e8.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4 5.d4 d5 6.Bd3 Nc6 7.O-O Be7 8.c4 Nb4 9.Be2 O-O 10.Nc3 Bf5 11.a3 Nxc3 12.bxc3 Nc6 13.Re1 Re8 14.Bf4 Bd6
pfeile: [%cal Ge8e2,Gd6f4]
text: Der Läufer hat e7 geräumt: Dein Turm zielt auf e2. Auf d6 bietet der Läufer zugleich den Tausch gegen f4 an.
```

### Was wäre, wenn die Dame nach e2 kommt?
Solange dein König auf e8 steht, ist der Springer gefesselt. ...d5 hilft dann nicht, du brauchst die Dame auf e7.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4 5.Qe2 d5 6.d3
pfeile: [%cal Re2e8,Rd3e4]
text: Der Springer darf wegen des Königs nicht weg, und d3 greift ihn an. Er ist verloren.
```

## Welcher Plan wann?
Schau, wie Weiß deinen Springer auf e4 behandelt.
### Er greift die Stütze mit c4 an
Dann störst du den Läufer d3, denn er ist der wichtigste Angreifer von e4.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4 5.d4 d5 6.Bd3 Nc6 7.O-O Be7 8.c4 Nb4
pfeile: [%cal Gb4d3,Rc4d5,Rd3e4]
text: c4 greift d5 an, der Läufer greift e4 an. Der Springer b4 zwingt den Läufer zur Entscheidung.
```

### Er vertreibt den Springer mit d3 oder dem Läufer
Dann geht der Springer zurück nach f6. Du hast den Bauern wieder und entwickelst dich ohne Sorgen.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4 5.Bd3 Nf6 6.O-O Be7 7.c3 O-O 8.Bc2 Bg4
pfeile: [%cal Gg4f3,Gb8d7]
text: Der Läufer fesselt den Springer f3 an die Dame. Danach kommt der Springer nach d7.
```

### Er tauscht die Springer auf c3
Dann rochiert Weiß oft lang. Du rochierst kurz und richtest deine Figuren auf seinen König.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4 5.Nc3 Nxc3 6.dxc3 Be7 7.Be3 O-O 8.Qd2 Nd7 9.O-O-O Nf6 10.Bd3 c5 11.Rhe1 Be6 12.Kb1 Qa5
pfeile: [%cal Ga5a2,Ge6a2]
text: Dame und Läufer zielen beide auf a2, direkt neben dem König b1.
```

### Er spielt schon im dritten Zug d4
Du darfst sofort auf e4 nehmen, denn hier steht noch kein Springer auf e5. Danach hilft wieder ...d5.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.d4 Nxe4 4.Bd3 d5
pfeile: [%cal Gd5e4,Rd3e4]
text: Dasselbe Bild wie zuvor: Der Läufer greift den Springer an, und d5 hält ihn.
```

## Bauernstruktur und Hebel
Die Bauern d4 und d5 stehen sich gegenüber. Der Hebel gehört Weiß: c4. Danach wird oft sein Bauer c3 dein Ziel.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.d4 Nxe4 4.Bd3 d5 5.Nxe5 Nd7 6.Nxd7 Bxd7 7.O-O Bd6 8.c4 c6 9.cxd5 cxd5 10.Nc3 Nxc3 11.bxc3 O-O
pfeile: [%cal Ga8c8] [%csl Yc3]
text: Neben c3 steht auf b2 kein Bauer mehr. Ein Turm auf c8 greift ihn später von vorn an.
```

## Was Weiß will
Er setzt deinen Bauern d5 unter Druck, damit der Springer e4 seinen Halt verliert.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4 5.d4 d5 6.Bd3 Be7 7.O-O Bg4 8.Re1 Nc6 9.c3 f5 10.Qb3
pfeile: [%cal Rb3d5,Rb3b7]
text: Die Dame greift d5 und b7 zugleich an. Deine Dame deckt d5, also rochiere ruhig.
```

### Das Cochrane-Gambit
Weiß opfert einen Springer auf f7 und will deinen König mit seinen Mittelbauern überrollen. Greif sie sofort an.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nxf7 Kxf7 5.d4 c5
pfeile: [%cal Gc5d4] [%csl Yf7]
text: Dein König steht offen auf f7, aber du hast eine Figur mehr. c5 bricht die Bauernmitte, bevor sie rollt.
```

## Stärken
Deine Stellung hat keine schwachen Bauern, und jede Figur findet ein gutes Feld.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4 5.d3 Nf6 6.d4 d5 7.Bd3 Bd6 8.O-O O-O 9.Bg5 Bg4 10.Nbd2 Nbd7 11.c3 c6 12.Qc2 Qc7
pfeile: [%cal Gc6d5,Gd6h2]
text: c6 deckt d5 fest. Der Läufer d6 zielt auf h2, die Dame c7 steht hinter ihm.
```

## Schwächen
Weiß kann früh die Damen tauschen. Dann ist es schwer, auf Gewinn zu spielen, und viele Partien enden remis.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4 5.Qe2 Qe7 6.d3 Nf6 7.Bg5 Qxe2+ 8.Bxe2 Be7
pfeile: [%csl Yd3,Yd6]
text: d3 und d6 stehen sich gegenüber, und jede Seite hat sieben Bauern auf denselben Linien. Das lässt wenig Spiel übrig.
```

## Langfristige Chancen
Nach dem Tausch auf c3 hast du die bessere Bauernstruktur für das Endspiel.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4 5.Nc3 Nxc3 6.dxc3 Be7 7.Be3 O-O
pfeile: [%csl Yc2,Yc3,Yd6]
text: Weiß hat Doppelbauern auf c2 und c3. Dein Bauer d6 hat auf seiner Linie keinen Gegner mehr.
```

## Risiken
Verlässt dein Springer e4, wird h7 zum Ziel. Schau nach jedem Tausch zuerst dorthin.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4 5.c4 Be7 6.d4 O-O 7.Bd3 Ng5 8.Nxg5 Bxg5 9.Qh5
pfeile: [%cal Rh5h7,Rd3h7,Gf8e8]
text: Es droht Matt auf h7. Der Turm gibt auf e8 Schach und macht f8 für deinen König frei.
```

## Praxis statt Engine
Stockfish gibt Weiß nur etwa +0,4. Kennst du die Idee um e4, darfst du auch überraschen, etwa nach 3.d4 mit dem Springer auf c6.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.d4 Nxe4 4.Bd3 Nc6 5.Bxe4 d5 6.Bg5 Qd7 7.Bd3 e4
pfeile: [%cal Ge4d3,Ge4f3]
text: Weiß hat den Springer genommen, aber der Bauer e4 greift Läufer und Springer an. Du bekommst die Figur zurück.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sf6 3.d4 exd4 4.e5 Se4 5.Dxd4 d5: **6.Ld3?** Antwort: **6...Lc5** (+2,1 für dich, Häufigkeit etwa 26 %). Die Dame muss weichen, danach fällt f2.
- Nach 1.e4 e5 2.Sf3 Sf6 3.d4 Sxe4 4.Ld3 Sc6 5.Lxe4 d5 6.Lg5 Dd7: **7.dxe5?** Antwort: **7...dxe4 8.Sfd2 Df5** (+2,8 für dich, Häufigkeit etwa 20 %). Der Läufer g5 verliert seine Deckung.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sf3 Sxe4 5.c4 Le7 6.d4 0-0 7.Ld3 Sg5 8.Sxg5 Lxg5 9.Dh5 Te8+: **10.Le2?** Antwort: **10...Lxc1** (+8,9 für dich, Häufigkeit etwa 15 %). Die Dame steht auf h5 und deckt c1 nicht mehr.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sxf7 Kxf7 5.d4 c5: **6.e5?** Antwort: **6...dxe5** (+3,9 für dich, Häufigkeit etwa 17 %). Nach 7.dxe5 Dxd1+ sind die Damen weg und der Angriff vorbei.
