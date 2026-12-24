> c3 bereitet d4 vor, damit zwei Bauern in der Mitte stehen. Weil c3 nichts entwickelt, schlägt Schwarz sofort zu: Antworte genau.

## 1. Die Idee: c3, dann d4
Schlägt Schwarz auf d4, nimmst du mit dem c-Bauern zurück und behältst die Mitte.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3
pfeile: [%cal Gc3d4,Gd2d4] [%csl Yd4]
text: c3 stützt d4, bevor der d-Bauer kommt.
```

## 2. Der Preis
c3 entwickelt keine Figur und nimmt dem Sb1 sein bestes Feld.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3
pfeile: [%cal Rd7d5,Rg8f6] [%csl Yc3]
text: Schwarz schlägt sofort: mit ...d5 oder ...Sf6.
```

## 3. Gegen ...d5: erst Da4
Nach ...d5 ist d7 leer, also fesselt die Dame den Verteidiger von e5.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 d5 4.Qa4
pfeile: [%cal Ga4c6,Gf3e5]
text: Der Sc6 ist gefesselt und deckt e5 nicht mehr.
```

## 4. Gegen ...Sf6: sofort d4
Statt e4 zu decken, greifst du selbst an. Nimmt Schwarz e4, verjagt d5 den Sc6.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 Nf6 4.d4 Nxe4 5.d5
pfeile: [%cal Gd5c6,Gf3e5]
text: Ohne Sc6 holst du e5 zurück.
```

### Was wäre, wenn du sofort auf e5 nimmst?
Dann fehlt die Fesselung, und dein Springer ist weg.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 d5 4.Nxe5 Nxe5
pfeile: [%cal Re5f3] [%csl Ye5]
text: Erst 4.Da4, dann greifst du e5 an.
```

### Was wäre, wenn du nach ...exd4 gleich zurücknimmst?
Dann verlierst du e4. Darum kommt zuerst e5.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 Nf6 4.d4 exd4 5.cxd4 Nxe4
pfeile: [%cal Re4f2] [%csl Yd4]
text: Besser ist 5.e5: erst den Springer verjagen.
```

## 5. Die Bauernmitte
Verjagt e5 den Springer, nimmt der c-Bauer auf d4: so entsteht eine breite Mitte.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 Nf6 4.d4 exd4 5.e5 Nd5 6.cxd4
pfeile: [%csl Gd4,Ge5]
text: Genau dafür war c3 da: d4 und e5 geben Raum.
```

## Welcher Plan wann?
- **3...d5:** 4.Da4 (oder 4.Lb5), erst fesseln, dann die Mitte öffnen.
- **3...Sf6:** 4.d4 für offenes Spiel, 4.d3 für ruhiges.
- **3...d6:** 4.d4 und 5.Lb5, du hast mehr Raum.
- **3...f5:** 4.d4 und auf e5 zurückschlagen.

## Bauernhebel
- **d2-d4**: der zentrale Hebel, gegen 3...Sf6, 3...d6 und 3...f5 sofort.
- **e4xd5** gegen 3...d5: Spiel zuerst 4.Da4. Das fesselt den Sc6, der e5 deckt, und danach nimmst du auf d5.
- Schwarz kontert mit **...d5** oder **...exd4**.

## Was der Gegner will
Er nutzt dein langsames c3: Er schlägt in der Mitte zu, bevor du entwickelt bist.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 d5 4.Qa4 Bd7 5.exd5 Nd4
pfeile: [%cal Rd7a4,Rd4f3]
text: Caro-Gambit: Schwarz opfert d5 und jagt deine Dame.
```

## Stärken und Schwächen
- Stärke: Du kennst die Pläne, wenig Theorie nötig.
- Schwäche: Der Sb1 hat nicht das Feld c3.
- Chance: Gegen 3...Sf6 4.d4 Sxe4 5.d5 gewinnst du Raum.

## Wichtige Felder
- **d4**: Hierhin willst du den d-Bauern stellen.
- **e4**: Dein c3 nimmt dem Springer das Feld, darum greift Schwarz genau hier an.
- **c6**: Der Springer dort wird mit d5 vertrieben.

## Langfristige Chancen
- Bleibt deine Mitte mit d4 und e4 stehen, hast du dauerhaft mehr Raum.

## Risiken
- Gegen 3...d5 brauchst du genaue Züge, sonst ist Schwarz schneller entwickelt.
- Der Sb1 kommt spät ins Spiel. Rochiere, bevor du angreifst.

## Praxis statt Engine
Stockfish sieht dich minimal hinten (−0,2), einen Vorteil gibt es objektiv nicht. Unter 1800 Elo kennen wenige die richtige Antwort 3...Sf6 oder 3...d5, und du bekommst oft die volle Mitte.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d4 Sxe4 5.d5 Se7 6.Sxe5: **6...d6?** Antwort: **7.Lb5+ c6 8.dxc6 bxc6 9.Sxc6** (+6,4 für dich, Häufigkeit etwa 57 %). ...d6 hat die Diagonale von b5 nach e8 geöffnet.
- Nach 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d4 Sxe4 5.d5 Se7 6.Sxe5 Sg6 7.Dd4 Df6 8.Dxe4: **8...Sxe5?** Antwort: **9.f4** (+6,1 für dich, Häufigkeit etwa 81 %). Der Springer ist auf der e-Linie gefesselt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d4 Sxe4 5.d5: **5...Sa5?** Antwort: **6.b4** (+3,5 für dich, Häufigkeit etwa 23 %). Der Springer am Rand hat kein gutes Feld.
