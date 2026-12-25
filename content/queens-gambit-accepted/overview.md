> Du nimmst auf c4, um Zeit zu gewinnen, nicht um den Bauern zu behalten. Während Weiß ihn zurückholt, greifst du d4 an: mit ...e5 oder mit ...c5.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.e3 e5 4.Bxc4 exd4 5.exd4 Nf6 6.Nf3 Bd6
pfeile: [%cal Ge8g8] [%csl Yd4]
text: Du hast den Bauern zurückgegeben. Dafür steht d4 allein, und du kannst schon rochieren.
```

## 1. Nimm auf c4
Damit verschwindet der Angreifer von d5. Weiß muss sich jetzt um c4 kümmern.

```brett
züge: 1.d4 d5 2.c4 dxc4
pfeile: [%csl Yc4,Yd4]
text: Weiß will c4 zurückholen. Diese Zeit nutzt du gegen d4.
```

### Warum hältst du den Bauern nicht mit ...b5?
Weil Weiß deine Stütze mit a4 sprengt und dann deinen Turm angreift.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.e3 b5 4.a4 c6 5.axb5 cxb5 6.Qf3
pfeile: [%cal Rf3a8]
text: Die Diagonale nach a8 ist offen. Du verlierst den Turm oder eine Leichtfigur.
```

## 2. Schlag sofort mit ...e5 zu
Spielt Weiß 3.e3 oder 3.e4, bewacht noch kein Springer e5. Darum greifst du d4 gleich an.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.e3 e5
pfeile: [%cal Ge5d4]
text: Dein Bauer greift d4 an. Tauschst du dort, bleibt Weiß dort oft ein einzelner Bauer.
```

### Was wäre, wenn Weiß an e5 vorbeizieht?
Dann ist d4 zwar weg, aber seine Mittelbauern stehen ungeschützt vorn.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.e4 e5 4.d5 Nf6
pfeile: [%cal Gf6e4,Gf6d5]
text: Dein Springer greift e4 und d5 zugleich an. Weiß kommt mit dem Decken kaum nach.
```

### Was wäre, wenn Weiß auf e5 schlägt?
Dann tauschst du die Damen, und sein König verliert die Rochade.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.e4 e5 4.dxe5 Qxd1+ 5.Kxd1 Nc6
pfeile: [%cal Gc6e5] [%csl Yd1]
text: Der König steht auf d1 in der Mitte. Dein Springer greift schon e5 an.
```

## 3. Setz den Bauern d4 unter Druck
Jetzt steht d4 allein. Entwickle deine Figuren so, dass sie auf diesen Bauern zielen.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.e3 e5 4.Bxc4 exd4 5.exd4 Nf6 6.Nf3 Bd6 7.O-O O-O 8.Nc3 Nc6 9.Bg5 h6 10.Bh4 Bg4
pfeile: [%cal Gg4f3,Gc6d4]
text: Dein Läufer fesselt den Springer f3, der d4 deckt. Der Springer c6 drückt auf den Bauern.
```

## 4. Bewacht der Springer e5, hilft ...c5
Zieht Weiß zuerst den Springer nach f3, ist e5 bewacht. Darum greifst du d4 von der anderen Seite an.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.Nf3 Nf6 4.e3 e6 5.Bxc4 c5
pfeile: [%cal Gc5d4,Rf3e5]
text: Der Springer verhindert deinen Vorstoß nach e5. c5 greift denselben Bauern d4 an.
```

### Was wäre, wenn du trotzdem ...e5 spielst?
Dann verlierst du einfach einen Bauern.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.Nf3 e5
pfeile: [%cal Rf3e5,Rd4e5]
text: Springer und Bauer können auf e5 schlagen. Du hast dort keinen Verteidiger.
```

## 5. Gewinne Zeit gegen den Läufer
Weiß hat c4 mit dem Läufer zurückgeholt. Damit steht dort ein Ziel für deinen b-Bauern.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.Nf3 Nf6 4.e3 e6 5.Bxc4 c5 6.O-O a6 7.Qe2 b5
pfeile: [%cal Gb5c4,Gc8b7]
text: b5 vertreibt den Läufer und macht b7 frei. Dort bekommt dein eigener Läufer eine lange Diagonale.
```

## Welcher Plan wann?
Schau, womit Weiß c4 zurückholen will. Nach e3 und e4 hilft ...e5, nach dem Springer auf f3 meist ...c5.
### Er entwickelt beide Springer und lässt c4 liegen
Dann darfst du den Bauern doch halten, denn ...a6 hat ...b5 vorbereitet.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.Nf3 Nf6 4.Nc3 a6 5.e4 b5
pfeile: [%cal Ga6b5,Gb5c4]
text: a6 stützt b5, und b5 stützt c4. Weiß bekommt dafür viel Platz in der Mitte.
```

### Er holt den Bauern mit der Dame
Nach dem Schach auf a4 stellst du den Springer nach c6. Schlägt die Dame auf c4, fällt d4.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.Qa4+ Nc6 4.Qxc4
pfeile: [%cal Gd8d4,Gc6d4] [%csl Yc4]
text: Dame und Springer greifen d4 an, nur die Dame auf c4 deckt ihn. Der Mittelbauer geht verloren.
```

## Bauernstruktur und Hebel
Gegen den einzelnen Bauern d4 gehört dir das Feld davor. Von dort hältst du ihn auf.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.Nf3 Nf6 4.e3 e6 5.Bxc4 c5 6.O-O a6 7.Qe2 b5 8.Bd3 cxd4 9.exd4 Bb7
pfeile: [%cal Gf6d5,Gb7d5]
text: Der Springer kann nach d5, der Läufer b7 deckt das Feld. Dann kommt der Bauer d4 nicht mehr weiter.
```

## Was Weiß will
Er richtet Läufer und Dame auf deine schwachen Bauern f7 und b7.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.e3 e5 4.Bxc4 exd4 5.Qb3
pfeile: [%cal Rc4f7,Rb3b7,Gd8e7]
text: Der Läufer zielt auf f7, die Dame auf b7. Mit der Dame auf e7 deckst du beide Bauern.
```

## Stärken
Anders als im abgelehnten Damengambit ist dein Läufer c8 sofort frei.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.e4 e5 4.Nf3 exd4 5.Bxc4 Nc6 6.O-O Be6
pfeile: [%cal Ge6c4]
text: Der Läufer steht schon auf e6 und stellt sich dem weißen Läufer auf c4 entgegen.
```

## Schwächen
Weiß entwickelt sich schnell. Nach 3.e4 musst du genau spielen.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.e4 e5 4.Nf3 exd4 5.Bxc4 Nc6 6.O-O Be6 7.Bxe6 fxe6 8.Qb3
pfeile: [%cal Rb3e6,Rb3b7]
text: Die Dame greift e6 und b7 an. Du deckst e6 und bekommst für b7 die offene b-Linie.
```

## Langfristige Chancen
Werden die Damen früh getauscht, stört es dich nicht, wenn du die Rochade verlierst.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.Nf3 Nf6 4.e3 e6 5.Bxc4 c5 6.O-O a6 7.dxc5 Bxc5 8.Qxd8+ Kxd8
pfeile: [%cal Gd8e7]
text: Ohne Damen droht deinem König wenig. Auf e7 steht er für das Endspiel gut und macht dem Turm h8 den Weg frei.
```

## Risiken
Zwei natürliche Läuferzüge kommen oft zu früh.
### Der Läufer geht zu früh nach g4
Dann fehlt er bei der Verteidigung von b7.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.e3 e5 4.Bxc4 exd4 5.exd4 Nf6 6.Nf3 Bg4 7.Qb3
pfeile: [%cal Rb3b7,Rc4f7]
text: Die Dame greift b7 an, der Läufer f7. Rochiere zuerst, dann darf dein Läufer nach g4.
```

### Der Läufer geht nach d5 zu früh nach b4
Dann verlierst du ihn durch ein Schach.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.e4 e5 4.d5 Nf6 5.Nc3 Bb4 6.Qa4+
pfeile: [%cal Ra4e8,Ra4b4,Rd5c6]
text: Die Dame gibt dem König auf e8 Schach und greift den Läufer an. Stellst du den Springer nach c6, schlägt ihn der Bauer d5.
```

## Praxis statt Engine
In der Hauptvariante sieht die Engine völligen Ausgleich. Dein Ziel bleibt dabei fast immer dasselbe: der Bauer d4.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.Nf3 Nf6 4.e3 e6 5.Bxc4 c5 6.O-O a6 7.Qe2 b5 8.Bb3 Bb7 9.Rd1 Nbd7 10.Nc3 Qc7
pfeile: [%cal Gc5d4,Gb7f3]
text: c5 greift d4 an, der Läufer b7 zielt auf f3. Alle deine Figuren haben gute Felder.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 d5 2.c4 dxc4 3.Da4+ Sc6: **4.Dxc4?** Antwort: **4...Dxd4** (+1,7 für dich, Häufigkeit etwa 81 %). Weiß holt c4 und verliert d4.
- Nach 1.d4 d5 2.c4 dxc4 3.Sf3 Sf6 4.Sc3 a6 5.e4 b5 6.e5 Sd5 7.a4 Sxc3 8.bxc3 Dd5: **9.axb5?** Antwort: **9...axb5** (+1,1 für dich, Häufigkeit etwa 70 %). Deine Dame deckt a8, der Druck ist weg.
- Nach 1.d4 d5 2.c4 dxc4 3.Sf3 Sf6 4.Sc3 a6 5.e4 b5 6.e5 Sd5: **7.Sxd5?** Antwort: **7...Dxd5** (+1,1 für dich, Häufigkeit etwa 48 %). Deine Dame steht unangreifbar in der Mitte.
- Nach 1.d4 d5 2.c4 dxc4 3.a4 e5: **4.d5?** Antwort: **4...Sf6** (+2,4 für dich, Häufigkeit etwa 29 %). Der Bauer d5 fällt nach ...Lb4.
- Nach 1.d4 d5 2.c4 dxc4 3.Sf3 Sf6 4.Lg5 Se4: **5.Lf4?** Antwort: **5...e5** (+1,9 für dich, Häufigkeit etwa 21 %). Nimmt Weiß mit dem Bauern, folgt ...Dxd1+ mit Gabel auf f2.
- Nach 1.d4 d5 2.c4 dxc4 3.e4 e5 4.d5 Sf6 5.Lxc4 Sxe4: **6.Df3?** Antwort: **6...Sd6** (+2,2 für dich, Häufigkeit etwa 21 %). Der Springer deckt f7 und greift den Läufer an.
- Nach 1.d4 d5 2.c4 dxc4 3.e4 e5 4.d5 Sf6 5.Lxc4 Sxe4: **6.Da4+?** Antwort: **6...Sd7** (+1,7 für dich, Häufigkeit etwa 21 %). Der Springer e4 bleibt gedeckt, f2 hängt.
- Nach 1.d4 d5 2.c4 dxc4 3.e4 e5 4.Sf3 exd4 5.Lxc4 Sc6: **6.Sg5?** Antwort: **6...Se5** (+1,1 für dich, Häufigkeit etwa 19 %). Der Springer deckt f7 mit Tempo.
- Nach 1.d4 d5 2.c4 dxc4 3.e4 e5 4.dxe5 Dxd1+ 5.Kxd1 Sc6 6.Sf3 Lg4: **7.Le2?** Antwort: **7...Lxf3** (+1,4 für dich, Häufigkeit etwa 17 %). Danach fällt e5.
- Nach 1.d4 d5 2.c4 dxc4 3.e4 e5 4.Sf3 exd4 5.Lxc4 Sc6 6.0-0 Le6 7.Lxe6 fxe6: **8.e5?** Antwort: **8...Dd5** (+1,0 für dich, Häufigkeit etwa 15 %). Deine Dame beherrscht die Mitte.
- Nach 1.d4 d5 2.c4 dxc4 3.Sc3 e5 4.d5 Sf6 5.e3 c6: **6.e4?** Antwort: **6...Lb4** (+2,2 für dich, Häufigkeit etwa 13 %). Der Springer c3 ist gefesselt, e4 fällt.
- Nach 1.d4 d5 2.c4 dxc4 3.e4 e5 4.d5 Sf6 5.Sc3 b5: **6.a4?** Antwort: **6...b4** (+2,2 für dich, Häufigkeit etwa 11 %). Der Verteidiger von e4 muss weg.
- Nach 1.d4 d5 2.c4 dxc4 3.e4 e5 4.Sf3 exd4 5.Lxc4 Sc6: **6.Sxd4?** Antwort: **6...Dxd4** (+5,5 für dich, Häufigkeit etwa 10 %). Zwei Angreifer, ein Verteidiger.
- Nach 1.d4 d5 2.c4 dxc4 3.e3 e5 4.d5 c6: **5.e4?** Antwort: **5...Sf6** (+2,3 für dich, Häufigkeit etwa 9 %). Weiß verliert ein Tempo und bald e4.
