> Erst ...d5, dann ...c6: Dein Zentrum hält, der Lc8 kommt vor ...e6 heraus, und ...dxc4 mit ...b5 bedroht den Bauern.

## 1. ...c6 statt ...e6
c6 stützt d5 und lässt dem Lc8 den Weg frei. Der Preis: Dein Damenspringer verliert das Feld c6.

```brett
züge: 1.d4 d5 2.c4 c6
pfeile: [%cal Gc6d5,Gc8f5]
seite: schwarz
text: d5 ist gestützt, die Diagonale des Lc8 bleibt offen.
```

## 2. Die Drohung ...dxc4 und ...b5
Nimmst du auf c4, kann c6 den Bauern b5 stützen. Dann behältst du den Mehrbauern.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 dxc4 5.e3 b5
pfeile: [%cal Gc6b5,Gb5c4]
seite: schwarz
text: Ohne a4 hält ...b5 den Bauern c4.
```

## 3. a4 verhindert ...b5, kostet aber b4
Nach a4 kann kein weißer Bauer mehr b4 angreifen. Dort wird dein Läufer später sitzen.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 dxc4 5.a4
pfeile: [%csl Gb4]
seite: schwarz
text: b4 ist ein Loch im weißen Damenflügel.
```

## 4. Erst ...Lf5, dann ...e6 und ...Lb4
Der Lc8 kommt heraus, dann darf ...e6 folgen. ...Lb4 fesselt den Sc3 und bremst e4.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 dxc4 5.a4 Bf5 6.e3 e6 7.Bxc4 Bb4
pfeile: [%cal Gb4c3,Gf5e4]
seite: schwarz
text: Lf5 und Lb4 kämpfen beide gegen e4.
```

### Was wäre, wenn du sofort ...e6 spielst?
Dann bleibt dein Lc8 eingesperrt, wie im Damengambit.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 dxc4 5.a4 e6
pfeile: [%csl Rc8]
seite: schwarz
text: Spielbar, aber der Läufer steckt hinter e6 fest.
```

### Was wäre, wenn du ...b5 trotz a4 spielst?
Weiß schlägt zweimal auf b5, und deine Kette ist zerstört.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 dxc4 5.a4 b5 6.axb5 cxb5 7.Nxb5
pfeile: [%csl Yb5]
seite: schwarz
text: Zu früh: Die Bauernkette ist weg, der Sb5 steht stark.
```

## Welcher Plan wann?
- **4.Sc3 dxc4 5.a4**: ...Lf5, ...e6, ...Lb4.
- **5.e3 oder 5.e4 ohne a4**: c4 mit ...b5 halten.
- **4.e3**: ...Lf5 oder ...Lg4 vor ...e6, oder ...e6 mit ...e5.
- **3.cxd5**: ...cxd5, ...Sc6, ...a6 und den Damenläufer heraus.
- **3.Sc3 Sf6 4.Lg5**: ...Se4, oft folgt ...Da5+.
- **Db3**: Prüfe b7 und ob d4 noch Schutz hat.

```brett
züge: 1.d4 d5 2.c4 c6 3.cxd5 cxd5 4.Nc3 Nf6 5.Bf4 Nc6 6.e3 a6 7.Bd3 Bg4
pfeile: [%cal Gg4d1,Gc6d4]
seite: schwarz
text: Abtausch: symmetrisch, also die Figuren aktiv stellen.
```

## Die Befreiungshebel
Steht alles, schlägst du mit ...c5 oder ...e5 gegen d4. Ohne einen davon stehst du passiv.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.e3 e6 5.Bd3 Nbd7 6.O-O Bd6 7.Nc3 O-O 8.e4 dxc4 9.Bxc4
pfeile: [%cal Ge6e5,Gd6e5]
seite: schwarz
text: Jetzt ist ...e5 vorbereitet: Springer d7 und Läufer d6 helfen.
```

## Die Halbslawisch-Idee
Mit ...e6 bleibt der Lc8 erst drin. Nach ...dxc4 und ...b5 kommt er über b7.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6 5.e3 Nbd7 6.Bd3 dxc4 7.Bxc4 b5 8.Bd3 Bb7
pfeile: [%cal Gc6c5,Gb7e4]
seite: schwarz
text: Folgt ...c5, wird die lange Diagonale frei.
```

## Was Weiß will
Er will e4 spielen und die Mitte besetzen. Fessle den Sc3 oder halte e4 mit Figuren im Blick.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 dxc4 5.a4 Bf5 6.e3 e6 7.Bxc4 Bb4 8.O-O O-O 9.Qe2
pfeile: [%cal Re3e4,Gf5e4]
seite: schwarz
text: De2 bereitet e4 vor. Entwickle weiter mit ...Sbd7.
```

## Wichtige Felder
- **d5**: das Zentrum, gestützt von c6.
- **b4**: nach a4 dein Feld für Läufer oder Springer.
- **e5**: dein Befreiungsfeld.

## Stärken
- Solide: wenig Schwächen, gute Endspiele, der Läufer c8 bleibt aktiv.
- Du hast die Wahl: ruhig (Slawisch) oder scharf (Halbslawisch).

## Risiken
- Weiß hat oft etwas mehr Raum. Ohne ...c5 oder ...e5 stehst du passiv.
- Halten mit ...b5 geht gut nach 5.e3 oder 5.e4, aber nicht nach 5.a4.
- Anti-Moskauer Gambit und Botwinnik sind scharf: Spiel sie erst, wenn du die Linien kennst.

## Praxis statt Engine
Stockfish gibt Weiß rund +0,3, mehr als die Hälfte der Meisterpartien endet remis. Praktisch angenehm: Dein Lc8 kommt meist heraus, und du hast kaum Schwächen.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 d5 2.c4 c6 3.Sf3 Sf6 4.Sc3 dxc4 5.e4 b5 6.e5 Sd5: **7.Sxd5?** Antwort: **7...cxd5** (+1,6 für dich, Häufigkeit etwa 37 %). Deine Bauern stehen fest, du behältst den Mehrbauern.
- Nach 1.d4 d5 2.c4 c6 3.cxd5 cxd5 4.Sc3 Sf6 5.Lf4 Sc6: **6.Sb5?** Antwort: **6...e5** (+2,5 für dich, Häufigkeit etwa 21 %). ...e5 sperrt den Läufer von c7 ab.
- Nach 1.d4 d5 2.c4 c6 3.Sf3 Sf6 4.Sc3 dxc4 5.e3 b5 6.a4 b4 7.Sb1 La6 8.Le2 e6 9.0-0 Le7: **10.b3?** Antwort: **10...c3** (+6,1 für dich, Häufigkeit etwa 14 %). Der Freibauer sperrt den Springer b1 ein.
- Nach 1.d4 d5 2.c4 c6 3.Sf3 Sf6 4.Sc3 e6 5.Lg5 dxc4 6.e4 b5 7.e5 h6: **8.exf6?** Antwort: **8...hxg5** (+2,3 für dich, Häufigkeit etwa 22 %). Du holst die Figur zurück und behältst den Mehrbauern.
