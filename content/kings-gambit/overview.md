> Du gibst den f-Bauern, um e5 wegzulocken: Dann gehören dir d4 und die f-Linie gegen f7.

## 1. e5 weglocken
Schwarz stützt sich auf e5. Nimmt er f4, ist diese Stütze weg.

```brett
züge: 1.e4 e5 2.f4 exf4
pfeile: [%cal Gd2d4,Rd8h4] [%csl Yf4]
text: d4 wird frei, aber dein König hat eine Lücke zur Dame.
```

## 2. Zuerst h4 decken
Die offene Diagonale e1-h4 ist der Preis. Sf3 nimmt der Dame das Feld.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Nf3
pfeile: [%cal Gf3h4,Gd2d4,Gf1c4]
text: Erst Sf3, dann d4 und Lc4.
```

## 3. Ziel f7
Lc4 und der Turm auf der f-Linie treffen den schwächsten Punkt bei Schwarz.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Nf3 Be7 4.Bc4
pfeile: [%cal Gc4f7,Ge1g1] [%csl Yf7]
text: Rochierst du kurz, steht der Turm auf der f-Linie.
```

### Was wäre, wenn du sofort auf f7 opferst?
Dann fehlen dir die Angreifer.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Nf3 Be7 4.Bc4 Nf6 5.Bxf7+ Kxf7
pfeile: [%csl Yf7]
text: Eine Figur weniger und kaum Angriff.
```

## 4. Schwarz hält f4 mit ...g5
Der g-Bauer ist die Stütze. h4 greift sie an, bevor ...Lg7 kommt.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Nf3 g5 4.h4
pfeile: [%cal Gh4g5,Rg5g4] [%csl Yf4]
text: Nach ...g4 springt der Springer nach e5.
```

## 5. Springer für die f-Linie
Im Muzio-Gambit lässt du den Springer stehen und rochierst.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Nf3 g5 4.Bc4 g4 5.O-O gxf3 6.Qxf3
pfeile: [%cal Gf3f4,Gf1f3]
text: Dame und Turm drücken gemeinsam. Objektiv steht Schwarz besser.
```

## 6. Schwarz kontert mit ...d5
Er öffnet die Mitte, bevor du d4 spielst. Nimm mit dem e-Bauern.

```brett
züge: 1.e4 e5 2.f4 d5 3.exd5
pfeile: [%cal Rd8d5,Rf8c5]
text: Nicht fxe5: Darauf kommt ...Dh4+.
```

### Was wäre, wenn du e5 schlägst?
Das Damenschach gewinnt den Turm.

```brett
züge: 1.e4 e5 2.f4 d5 3.fxe5 Qh4+ 4.g3 Qxe4+
pfeile: [%cal Re4h1]
text: Die Dame trifft König und Turm h1 zugleich.
```

## 7. Schwarz lehnt ab
Mit ...Lc5 sperrt er deine Rochade. c3 und d4 vertreiben den Läufer.

```brett
züge: 1.e4 e5 2.f4 Bc5 3.Nf3 d6 4.c3 Nf6 5.d4
pfeile: [%cal Gd4c5,Ge4e5]
text: Du bekommst zwei Bauern in der Mitte.
```

## 8. Frühes Damenschach
Vor Sf3 kommt ...Dh4+: Blocke mit g3 oder weiche mit Kf1 aus. Dann jagst du die Dame.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Bc4 Qh4+ 4.Kf1
pfeile: [%cal Gg1f3] [%csl Yh4]
text: Sf3 gewinnt bald Zeit gegen die Dame.
```

## Welcher Plan wann?
- **...g5**: h4 gegen die Kette, oder im Muzio den Springer für die f-Linie geben.
- **...Le7, ...Sf6, ...d5 nach 3.Sf3**: Mitte nehmen, sicher rochieren, f4 zurückholen.
- **2...d5**: exd5 und den Keil oder Bauern angreifen.
- **Schwarz lehnt ab**: c3 oder d3 bauen die Mitte, fxe5 öffnet später die f-Linie.
- **...Dh4+**: blocken oder ausweichen, dann mit Tempo entwickeln.

## Was der Gegner will
- Den Bauern f4 mit ...g5 halten und deinen Springer mit ...g4 jagen.
- Mit ...d5 die Mitte öffnen und den Bauern zurückgeben.
- Deinen König über h4 oder die Diagonale a7-g1 erwischen.

## Bauernstruktur und Hebel
- **d2-d4**: baut die Mitte und öffnet den Lc1 gegen f4.
- **h2-h4**: sprengt die Kette f4-g5.
- **g2-g3**: greift f4 an, sobald dein König weg ist.
- **c2-c3**: bereitet d4 vor, wenn Schwarz ablehnt.

## Stärken
- Schnelles Spiel um die Initiative, der Gegner muss sofort genau verteidigen.
- Klarer Plan: Zentrum, Entwicklung, Turm auf f1 und Angriff gegen f7.
- Viele Gegner kennen die Theorie schlecht.

## Schwächen
- Dein König bleibt eine Weile ungeschützt auf e1.
- Hält Schwarz den Mehrbauern mit ...g5 fest, brauchst du dafür Angriff.
- Gegen genaue Verteidigung mit ...d5 oder ...Sf6 ist der Vorteil weg.

## Langfristige Chancen
- Holst du f4 zurück, hast du Druck auf der f-Linie und ein starkes Zentrum.
- Im abgelehnten Gambit hast du am Königsflügel mehr Raum.
- Im Endspiel ist die Mehrheit im Zentrum nützlich.

## Risiken
- Spiel nie zu viele Bauernzüge vor der Rochade: ...Lc5 auf der Diagonale a7-g1 ist gefährlich.
- Fehlt Sf3 noch, rechne mit ...Dh4+: Direkt nach 2.f4 antwortest du mit g3, nach 2...exf4 3.Lc4 mit Kf1.
- Ohne Angriff bleibt ein schwacher König und ein Bauer weniger.

## Praxis statt Engine
Die Engine sieht dich rund einen halben Bauern hinten. Auf 500 bis 1800 Elo verteidigt Schwarz aber selten genau, und dein Druck auf f7 führt oft zu schnellen Fehlern.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.f4 exf4 3.Sf3 g5 4.h4 g4 5.Se5 Sf6 6.Lc4 d5 7.exd5 Ld6 8.d4 Sh5 9.0-0 Dxh4 10.De1: **10...g3?** Antwort: **11.Sg6+ Kd8 12.Sxh4** (+8,4 für dich, Häufigkeit etwa 69 %). Das Abzugsschach gewinnt die Dame.
- Nach 1.e4 e5 2.f4 exf4 3.Lc4 Dh4+ 4.Kf1 Lc5 5.d4 Lb6 6.Sf3: **6...Dg4?** Antwort: **7.Lxf7+** (+6,7 für dich, Häufigkeit etwa 32 %). Auf 7...Kxf7 gabelt 8.Se5+ König und Dame.
- Nach 1.e4 e5 2.f4 exf4 3.Sf3 d6 4.d4 g5 5.h4 g4 6.Sg1 Lh6 7.Sc3 c6 8.Sge2 Df6 9.e5 dxe5 10.Se4: **10...Df5?** Antwort: **11.Sd6+ Kf8 12.Sxf5** (+8,8 für dich, Häufigkeit etwa 42 %). Der Springer gabelt König und Dame.
