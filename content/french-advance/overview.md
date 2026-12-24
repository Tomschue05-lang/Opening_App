> Schieb e5 und halte d4: Solange die Kette steht, hast du mehr Raum.

## 1. Raum nehmen
e5 nimmt dem Sg8 das Feld f6 und sperrt den Lc8 hinter e6 ein.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5
pfeile: [%csl Yf6,Yc8]
text: Schwarz hat wenig Platz, du hast viel.
```

## 2. Die Basis stützen
Deine Kette steht auf d4, also greift Schwarz dort an. c3 und Sf3 halten sie.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6
pfeile: [%cal Gc3d4,Gf3d4,Rb6d4]
text: Bauer und Springer gegen Bauer, Springer und Dame.
```

## 3. Raum am Damenflügel
a3 bereitet b4 vor. Danach kann dein Läufer von b2 aus d4 decken.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.a3
pfeile: [%cal Gb2b4]
text: b4 kommt, sobald d4 sicher genug ist.
```

## 4. Den Angreifer vertreiben
Drei Figuren belagern d4. Statt nur zu decken, jagst du die Dame mit Sa4.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.a3 cxd4 7.cxd4 Nge7 8.Nc3 Nf5 9.Na4
pfeile: [%cal Ga4b6,Rf5d4,Rc6d4]
text: Die Dame muss weg, der Druck auf d4 lässt nach.
```

## 5. Dann der Königsflügel
Steht d4 sicher, zählt dein Raum vor dem schwarzen König: Ld3, Dg4 oder h4-h5.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 Nc6 4.c3 Nge7 5.Nf3 Ng6 6.h4 f6
pfeile: [%cal Gh4h5] [%csl Yg6]
text: h5 vertreibt den Springer, der e5 angreift.
```

## Was wäre, wenn die Dame sofort auf d4 nimmt?
Steht dein Läufer auf d3 und fehlt ...Ld7, gewinnt Lb5+ die Dame.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.Bd3 cxd4 7.cxd4 Nxd4 8.Nxd4 Qxd4
pfeile: [%cal Gd3b5,Gd1d4] [%csl Yd4]
text: 9.Lb5+ gibt Schach und öffnet deiner Dame den Weg nach d4.
```

## Was wäre, wenn Schwarz erst ...Ld7 spielt?
Dann ist Lb5+ weg. Du gibst d4 für Entwicklung; 10...Dxe5 kann Schwarz sogar spielen.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.Bd3 cxd4 7.cxd4 Bd7 8.O-O Nxd4 9.Nxd4 Qxd4 10.Nc3
pfeile: [%cal Gc3b5,Rd4e5]
text: Ein Bauer weniger, dafür greifen deine Figuren zuerst an.
```

## Welcher Plan wann?
- **5...Db6:** 6.a3 mit ruhigem Raum oder 6.Ld3 mit Bauernopfer.
- **5...Ld7 oder frühes ...cxd4:** d4 ruhig stützen, über Sc2 oder mit Lb5.
- **3...Sc6:** den Springer mit h4-h5 verjagen.
- **Andere zweite Züge:** mit d5 oder e5 Raum nehmen.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Bd7 6.Be2 Qb6 7.O-O cxd4 8.cxd4 Nge7 9.Na3
pfeile: [%cal Ga3c2,Re7f5]
text: Der Springer deckt d4 über c2.
```

## Was der Gegner will
Schwarz bricht deine Kette an der Basis mit ...c5 und an der Spitze mit ...f6.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.a3 cxd4 7.cxd4 Nge7 8.Nc3 Nf5
pfeile: [%cal Rf5d4,Rb6d4,Rf7f6]
text: Fällt d4, wackelt auch e5.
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
