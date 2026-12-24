> Du nimmst d5 nicht sofort zurück. Du entwickelst Figuren mit Tempo und öffnest die Mitte mit ...e6, solange der weiße König auf e1 steht.

## Die Idee
Nach 2...Sf6 will Weiß seinen Mehrbauern behalten. Genau dafür zahlt es mit Zeit. Gegen 3.d4 kommt ...Lg4 (Portugiesisch), gegen 3.c4 kommt ...e6 (Isländisch).

```brett
züge: 1.e4 d5 2.exd5 Nf6 3.d4 Bg4 4.f3 Bf5 5.c4 e6
pfeile: [%cal Ge6d5,Gf8b4,Gb8c6]
text: Der Kern: ...e6 öffnet die Mitte, dann kommen Springer c6 und Läufer b4 mit Tempo.
```

## Welche Antwort, welcher Plan
- **3.d4 Lg4 4.f3:** ...Lf5, nach c4 sofort ...e6.
- **3.d4 Lg4 4.Sf3:** ...Dxd5, ...Sc6 und lange Rochade.
- **3.c4 e6 4.dxe6:** ...Lxe6 und ...De7 gegen den König.
- **3.c4 e6 4.d4:** ...exd5 und Spiel gegen den Einzelbauern.
- **3.Sf3 oder 3.Sc3:** einfach ...Sxd5.

## Bauernhebel
- **...e6** öffnet die e-Linie und ist dein wichtigster Zug.
- **...e5** greift d4 an, wenn dein Turm auf d8 steht.
- **...e4** gewinnt oft den Springer f3.
- Weiß hofft auf **d5** und **c5**.

## Wohin die Figuren gehören
- **Damenläufer** nach **f5** oder **e6**, immer vor den Bauern.
- **Dame** nach **e7** im Isländischen, nach **h5** im Portugiesischen.
- **Damenspringer** nach **c6**, von dort nach **b4**.
- **Königsläufer** nach **b4**, am besten mit Schach.
- **Turm** nach **d8**, durch die lange Rochade.

```brett
züge: 1.e4 d5 2.exd5 Nf6 3.c4 e6 4.dxe6 Bxe6 5.Nf3 Qe7
pfeile: [%cal Ge7e1,Ge6c4]
text: Zielstellung im Isländischen: ...Lxc4 gibt gleichzeitig Schach durch die Dame.
```

```brett
züge: 1.e4 d5 2.exd5 Nf6 3.d4 Bg4 4.Nf3 Qxd5 5.Be2 Nc6 6.O-O O-O-O 7.c4 Qh5 8.Be3 e5
pfeile: [%cal Gd8d4,Ge5d4,Gh5h2]
text: Zielstellung im Portugiesischen: Alles zielt auf d4, die Dame auf h2.
```

## Wichtige Felder
- **c2**: der Springer auf b4 droht dort eine Gabel.
- **d3**: nach f3 und c4 ein Loch für deinen Springer.
- **e2**: steht dort ein Läufer, ist er oft gefesselt.
- **d4**: dein Ziel, sobald der Turm auf d8 steht.

```brett
züge: 1.e4 d5 2.exd5 Nf6 3.d4 Bg4 4.f3 Bf5 5.c4 e6 6.dxe6 Nc6 7.exf7+ Kxf7 8.Ne2 Nb4 9.Na3 Nd3+
pfeile: [%cal Gd3e1,Gf8b4,Gd3f2]
text: Das Loch auf d3: Der Springer gibt Schach, und der König hat nur noch d2.
```

## Stärken
- Weiß muss früh genaue Züge finden, viele natürliche verlieren.
- Deine Figuren finden ihre Felder fast von allein.
- Die meisten Gegner kennen nur 2...Dxd5.

## Schwächen
- Du gibst oft einen, manchmal zwei Bauern.
- Nach Damentausch zählt der Mehrbauer mehr.
- Nach ...e6 steht dein König manchmal auf f7.

## Langfristige Chancen
- Der Einzelbauer d4 bleibt ein Ziel bis ins Endspiel.
- Hat Weiß nicht rochiert, bleibt die e-Linie dein Weg zum König.
- Doppelbauern auf f3 schwächen den weißen Königsflügel.

## Risiken
- Nimm nicht zu früh auf **c4**, solange **Da4+** möglich ist.
- Greif nicht nach **g2** oder **b2**, solange du angreifst.
- Tausch die **Damen** nicht, wenn dir noch ein Bauer fehlt.

```brett
züge: 1.e4 d5 2.exd5 Nf6 3.d4 Bg4 4.f3 Bf5 5.c4 e6 6.dxe6 Nc6 7.Be3
pfeile: [%cal Rd4d5,Re3f2,Re6f7]
text: Der Plan des Gegners: d4 decken, d5 vorstoßen, den Mehrbauern behalten. Antworte mit ...Lb4+ und ...De7.
```

## Praxis statt Engine
- Mit bestem Spiel steht Weiß etwas besser. Der Weg dorthin ist schmal.
- Ideal für schnelle Partien und für Gegner, die gern Bauern behalten.
- Merke dir zuerst: **...Lg4** gegen d4, **...e6** gegen c4, danach jeder Zug mit Drohung.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 d5 2.exd5 Sf6 3.d4 Lg4 4.f3 Lf5 5.c4 e6 6.dxe6 Sc6 7.exf7+ Kxf7 8.Se2 Sb4: **9.Sa3?** Antwort: **9...Sd3+** (+6,5 für dich, Häufigkeit etwa 69 %). Der König muss ziehen oder die Dame geht verloren.
- Nach 1.e4 d5 2.exd5 Sf6 3.d4 Lg4 4.Sf3 Dxd5 5.Le2 Sc6 6.0-0 0-0-0 7.c4 Dh5 8.Le3 e5: **9.d5?** Antwort: **9...e4** (+4,2 für dich, Häufigkeit etwa 65 %). Der Bauer d5 ist gefesselt, der Springer f3 hängt.
- Nach 1.e4 d5 2.exd5 Sf6 3.c4 e6 4.d4 exd5 5.c5 b6: **6.b4?** Antwort: **6...a5** (+1,4 für dich, Häufigkeit etwa 51 %). Die Bauernkette bricht zusammen.
- Nach 1.e4 d5 2.exd5 Sf6 3.d4 Lg4 4.f3 Lf5 5.c4 e6 6.dxe6 Sc6 7.exf7+ Kxf7: **8.d5?** Antwort: **8...Sb4** (+3,3 für dich, Häufigkeit etwa 48 %). Der Springer droht die Gabel auf c2.
- Nach 1.e4 d5 2.exd5 Sf6 3.c4 e6 4.Sc3 exd5 5.cxd5 Sxd5: **6.Sxd5?** Antwort: **6...Dxd5** (+1,2 für dich, Häufigkeit etwa 47 %). Deine Dame beherrscht die Mitte, kein Springer stört sie.
- Nach 1.e4 d5 2.exd5 Sf6 3.c4 e6 4.dxe6 Lxe6 5.d4 Lb4+ 6.Sc3 Se4 7.Dd3 Lf5: **8.De3?** Antwort: **8...0-0** (+3,8 für dich, Häufigkeit etwa 40 %). Der Turm kommt nach e8 und trifft Dame und König.
- Nach 1.e4 d5 2.exd5 Sf6 3.c4 e6 4.dxe6 Lxe6 5.d4 Lb4+ 6.Sc3 Se4: **7.Ld2?** Antwort: **7...Dxd4** (+1,9 für dich, Häufigkeit etwa 37 %). Du drohst Matt auf f2.
- Nach 1.e4 d5 2.exd5 Sf6 3.c4 e6 4.dxe6 Lxe6 5.b3 Lc5: **6.Lb2?** Antwort: **6...Se4** (+4,0 für dich, Häufigkeit etwa 33 %). Springer und Läufer greifen f2 an.
- Nach 1.e4 d5 2.exd5 Sf6 3.c4 e6 4.Sc3 exd5 5.cxd5 Sxd5 6.Sxd5 Dxd5 7.d4 Sc6 8.Sf3 Lg4: **9.Le3?** Antwort: **9...Lb4+** (+6,3 für dich, Häufigkeit etwa 21 %). Danach fällt der Springer f3.
- Nach 1.e4 d5 2.exd5 Sf6 3.c4 e6 4.dxe6 Lxe6 5.d4 Lb4+ 6.Ld2 De7 7.Sf3 Lxc4+ 8.Le2 Sc6: **9.0-0?** Antwort: **9...Lxe2** (+6,5 für dich, Häufigkeit etwa 18 %). Nach Dxe2 nimmt deine Dame zurück.
- Nach 1.e4 d5 2.exd5 Sf6 3.c4 e6 4.dxe6 Lxe6 5.Sf3 De7 6.Le2 Lxc4: **7.0-0?** Antwort: **7...Lxe2** (+6,0 für dich, Häufigkeit etwa 13 %). Dieselbe Fesselung kostet eine Figur.
