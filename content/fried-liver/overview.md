> Lc4 und Sg5 greifen f7 an. Nimmt Schwarz auf d5 mit dem Springer, opferst du auf f7 und jagst den König.

## 1. Zwei Angreifer auf f7
f7 deckt nur der König. Lc4 und Sg5 greifen es zu zweit an, bevor Schwarz rochiert.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5
pfeile: [%cal Gg5f7,Gc4f7]
text: Zwei Angreifer, ein Verteidiger.
```

## 2. Der Sperrzug ...d5
Decken reicht nicht. Nur ...d5 verstellt deinem Läufer den Weg, deshalb entscheidet, wie Schwarz danach zurücknimmt.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5
pfeile: [%cal Gd5c6,Rc6a5]
text: Du hältst die Diagonale zu und greifst den Sc6 an.
```

## 3. Nach ...Sxd5: der König muss nach vorn
Sxf7 holt den König auf die Diagonale. Df3+ greift den gefesselten Sd5 an, und nur ...Ke6 hält ihn.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7 Kxf7 7.Qf3+ Ke6 8.Nc3
pfeile: [%cal Gc3d5,Gc4d5,Gf3d5]
text: Drei Figuren greifen den Springer an, den die Fesselung festhält.
```

## 4. Die Mitte öffnen
Erst der König, dann d4. Wer in der Mitte steht, leidet unter offenen Linien.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7 Kxf7 7.Qf3+ Ke6 8.Nc3 Nb4 9.O-O c6 10.d4
pfeile: [%cal Gd4e5,Gc1f4]
text: d4 greift e5 an und befreit den Lc1.
```

## 5. Nach ...Sa5: Bauer gegen Tempo
Schwarz gibt einen Bauern, um deine Figuren zu jagen. Lb5+, nimm ihn und sichere Läufer und Springer.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Na5 6.Bb5+ c6 7.dxc6 bxc6 8.Be2 h6 9.Nf3 e4 10.Ne5
pfeile: [%cal Ge5f7,Ge5c6]
text: Der Springer weicht nach vorn aus, nicht an den Rand.
```

## 6. Der Traxler zielt auf f2
Schwarz lässt f7 hängen. Lxf7+ kommt mit Schach, danach sicherst du f2 und behältst den Mehrbauern.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 Bc5 5.Bxf7+ Ke7 6.Bc4 Rf8 7.O-O
pfeile: [%cal Rc5f2,Gf1f2]
text: Nach der Rochade deckt der Turm f2.
```

## Was wäre, wenn du mit dem Läufer auf d5 nimmst?
Dann verschwindet dein Angreifer, und der Sg5 hängt nach ...Sxd5 6.exd5 Dxg5.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.Bxd5 Nxd5 6.exd5
pfeile: [%cal Rd8g5]
text: Der Sg5 ist ungedeckt.
```

## Was wäre, wenn du zu früh a3 spielst?
Nach 9.a3 kommt ...Sxc2+ mit Schach, und dein Turm hängt.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7 Kxf7 7.Qf3+ Ke6 8.Nc3 Nb4 9.a3
pfeile: [%cal Rb4c2]
text: Erst rochieren, dann a3.
```

## Was wäre, wenn du die Damen tauschst?
Im Fried Liver fehlt dir eine Figur. Ohne Damen ist der Angriff weg.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7 Kxf7 7.Qf3+ Ke6 8.Nc3 Nb4 9.O-O c6 10.d4 Qf6 11.Qxf6+
pfeile: [%cal Rg7f6,Re6f6]
text: Weiche mit De2 oder Dd1 aus.
```

## Welcher Plan wann?
- **5...Sxd5:** Sxf7, Df3+, Sc3, rochieren, d4.
- **5...Sa5:** Lb5+, den Bauern nehmen, Le2 und Se5.
- **5...Sd4 oder ...b5:** c3 oder Lf1, g2 gedeckt halten.
- **4...Lc5:** Lxf7+, Läufer zurück, f2 sichern.
- **4...Sxe4:** Lxf7+, dann d4.
- **4...h6, ...d6 oder ...Le7:** Sxf7 gewinnt Material.

## Bauernstruktur und Hebel
**d4** öffnet die Mitte gegen den König, **f4** greift e5 nach, **c3** vertreibt einen Springer von d4. Schwarz kontert mit ...c6 und ...e4.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7 Kxf7 7.Qf3+ Ke6 8.Nc3 Nb4 9.O-O c6 10.d4 Qf6 11.Qe2 Bd6 12.a3 Na6 13.f4
pfeile: [%cal Gf4e5,Gd4e5]
text: Zwei Bauern greifen e5 an.
```

## Was der Gegner will
Schwarz will Damen tauschen, die Mitte geschlossen halten oder mit Tempo gegen deinen Sg5 und Lc4 spielen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Na5 6.Bb5+ c6 7.dxc6 bxc6 8.Be2 h6
pfeile: [%cal Rh6g5,Ra5c4]
text: Jeder Zug greift eine deiner Figuren an.
```

## Stärken
- Fast jede falsche Antwort verliert sofort Material oder den König.
- Die Züge kommen in fester Reihenfolge und lassen sich gut merken.
- Auch gegen die beste Antwort behältst du einen Bauern.

## Schwächen
- Nach 5...Sa5 hat Schwarz für den Bauern die Initiative, du musst dich zuerst verteidigen.
- Du ziehst den Springer früh zweimal und entwickelst langsamer.
- Im Fried Liver hast du eine Figur weniger. Ohne Damen bleibt davon nichts.

## Langfristige Chancen
- Der Mehrbauer am Damenflügel zählt im Endspiel, wenn die Initiative vorbei ist.
- Nach ...bxc6 bleiben a7 und c6 schwach.

## Risiken
- Tausche nach dem Opfer nicht auf f6 die Damen.
- Ziehe nach 7...Ke6 8.Sc3 Sb4 nicht 9.a3: ...Sxc2+ kommt mit Schach.
- Rochiere in der Fritz-Variante, bevor du d3 spielst. Sonst fällt g2.

## Praxis statt Engine
Die Engine sieht nach 5...Sa5 Ausgleich. Bis 1800 Elo spielt das aber nur etwa jeder Fünfte. Rund zwei Drittel nehmen auf d5, und dann stehst du besser und hast den leichteren Angriff.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5: **5...Sxd5?** Antwort: **6.Sxf7** (+1,1 für dich, Häufigkeit etwa 67 %). Der König muss nehmen und kommt nach 7.Df3+ nicht mehr in Sicherheit.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sxd5 6.Sxf7 Kxf7 7.Df3+: **7...Ke8?** Antwort: **8.Lxd5** (+2,5 für dich, Häufigkeit etwa 44 %). Die Figur ist zurück, und es droht Matt auf f7.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sxd5 6.Sxf7 Kxf7 7.Df3+ Ke8 8.Lxd5: **8...Sd4?** Antwort: **9.Df7#** (gewonnen für dich, Häufigkeit etwa 29 %). Schwarz greift die Dame an und wird matt gesetzt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sxd5 6.Sxf7 Kxf7 7.Df3+ Ke6 8.Sc3 Sd4 9.Lxd5+: **9...Ke7?** Antwort: **10.Df7+** (gewonnen für dich, Häufigkeit etwa 28 %). Nach 10...Kd6 folgt 11.Se4 matt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sxd5 6.Sxf7 Kxf7 7.Df3+ Ke6 8.Sc3 Sb4 9.0-0 c6 10.d4: **10...Sxc2?** Antwort: **11.dxe5** (+2,6 für dich, Häufigkeit etwa 34 %). Der Sd5 verliert einen Verteidiger, der Turm auf a1 ist dir egal.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 b5 6.Lf1 Sxd5 7.Lxb5: **7...Dxg5?** Antwort: **8.Lxc6+** (+5,5 für dich, Häufigkeit etwa 53 %). Nach 8...Ld7 9.Lxd5 sind beide Springer weg.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 Lc5 5.Lxf7+ Ke7 6.Lc4 Tf8 7.0-0 d6 8.Sc3: **8...Lg4?** Antwort: **9.Sd5+** (+5,6 für dich, Häufigkeit etwa 31 %). Nach 9...Sxd5 10.Dxg4 hängt auch noch der Sd5.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 Sxe4 5.Lxf7+ Ke7 6.d4: **6...Sxg5?** Antwort: **7.Lxg5+** (+6,8 für dich, Häufigkeit etwa 45 %). Hinter dem König steht die Dame, sie geht verloren.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sa5 6.Lb5+ Ld7 7.De2: **7...Sxd5?** Antwort: **8.Dxe5+** (+2,1 für dich, Häufigkeit etwa 16 %). Nach dem Damentausch fällt auch f7.
