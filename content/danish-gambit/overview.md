> Gib Bauern für Tempo: Beide Läufer zielen auf f7 und g7, bevor Schwarz entwickelt ist.

## Die Idee
Du öffnest mit d4 und c3 die Linien und bezahlst mit bis zu zwei Bauern. Die helfen Schwarz erst später, also musst du mit Tempo spielen.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3
pfeile: [%cal Gc3d4]
text: 3.c3 bietet den Bauern an, statt die Dame früh zu ziehen.
```

## 1. Läufer nach c4
Der erste Läufer nimmt f7 ins Visier, den nur der König deckt. Zurücknehmen kann warten.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4
pfeile: [%cal Gc4f7] [%csl Yf7]
text: Schwarz am Zug, f7 steht schon im Visier.
```

## 2. Läufer nach b2
Der zweite Läufer zielt durch das leere Zentrum auf g7. Genau dafür hast du die Bauern gegeben.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4 cxb2 5.Bxb2
pfeile: [%cal Gb2g7,Gc4f7] [%csl Yf7,Yg7]
text: Zwei Läufer gegen den Königsflügel.
```

## 3. Dame in die Batterie
Gegen ...Sf6 und ...Lb4 kommt Db3, nach dem Tausch Dxc3. Fällt der Sf6, ist g7 verloren.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4 cxb2 5.Bxb2 Nf6 6.Nc3 Bb4 7.Qb3 Bxc3+ 8.Qxc3
pfeile: [%cal Gc3g7,Rf6e4]
text: Dame vorn, Läufer dahinter.
```

## Was wäre, wenn Schwarz den e-Bauern nimmt?
Der Sf6 ist die einzige Sperre auf der Diagonale. Zieht er nach e4, folgt Matt auf g7.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4 cxb2 5.Bxb2 Nf6 6.Nc3 Bb4 7.Qb3 Bxc3+ 8.Qxc3 O-O 9.Ne2 Nxe4
pfeile: [%cal Gc3g7] [%csl Yg7]
text: 10.Dxg7 ist matt.
```

## Was wäre, wenn Schwarz mit ...d5 zurückgibt?
Das ist die beste Antwort. Nach Lxd5, Lxf7+ und Damentausch ist das Material gleich und das Spiel offen.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4 cxb2 5.Bxb2 d5 6.Bxd5
pfeile: [%cal Gd5f7,Rg8f6]
text: Der Läufer zielt weiter auf f7.
```

## Welcher Plan wann?
- **Zwei Bauern genommen:** Batterie auf g7, Springer nach g3 und f5, Türme ins Zentrum.
- **...d5 sofort:** zurückschlagen, Fesselung lösen, mit Tempo gegen die Dame.
- **Nur ein Bauer (...d6):** Db3 und Sg5 gegen f7.
- **...d3 oder ...Sc6:** du bekommst die Mitte und mehr Raum.

## Bauernstruktur und Hebel
Nach 3...d5 hast du einen Einzelbauern auf d4: Er will Aktivität. Im Angriff sind e4-e5 und f2-f4 deine Hebel, aber erst mit fertigen Figuren.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 d5 4.exd5 Qxd5 5.cxd4
pfeile: [%cal Rb8c6,Rd5d4] [%csl Yd4]
text: Der Einzelbauer d4.
```

## Was der Gegner will
Schwarz will mit ...d5 oder Tausch Tempo gewinnen und seinen König wegbringen. Dann zählen seine Mehrbauern.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4 cxb2 5.Bxb2 d6
pfeile: [%cal Rg8f6,Rc8e6]
text: ...Le6 will deinen Lc4 tauschen.
```

## Stärken
- Riesiger Entwicklungsvorsprung und klare Angriffsziele.
- Viele Fallen (Matt auf g7, Damengewinn mit Sg5+).
- Schwarz muss die richtige Verteidigung kennen.

## Schwächen
- Zwei Bauern weniger: Wenn der Angriff verpufft, ist das Endspiel verloren.
- Die Schlechter-Verteidigung (5...d5) gibt Material zurück und führt in ein ruhiges Endspiel.
- Dein Läufer auf c4 kann mit ...Le6 oder ...d5 abgetauscht werden.

## Langfristige Chancen
- Angriff gegen den kurz rochierten König mit Dame und zwei Läufern.
- Türme auf c1 und d1: Druck gegen den rückständigen Bauern d7/d6.
- Auch im Endspiel ist das Läuferpaar stark.

## Risiken
- Spiel nie auf Material: Der Angriff ist die Kompensation, nicht der Rückgewinn.
- Rochiere rechtzeitig, sonst kontert Schwarz mit Schachs auf der e-Linie.
- Gegen 3...d5 ist ein ruhiges Spiel besser als ein erzwungener Angriff.

## Praxis statt Engine
Die Engine sieht Schwarz vorne. Auf 500–1800 Elo ist der Angriff sehr gefährlich, wenn man die Pläne kennt.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.d4 exd4 3.c3 Sc6 4.cxd4 Lb4+ 5.Sc3 d6 6.d5: **6...Se5?** Antwort: **7.Da4+ Ld7 8.Dxb4** (+7,0 für dich, Häufigkeit etwa 76 %). Doppelangriff auf König und Läufer.
- Nach 1.e4 e5 2.d4 exd4 3.c3 d5 4.exd5 Dxd5 5.cxd4 Sc6 6.Sf3 Lg4 7.Le2 Lb4+ 8.Sc3 Lxf3 9.Lxf3: **9...Dxd4?** Antwort: **10.Lxc6+ bxc6 11.Dxd4** (+9,2 für dich, Häufigkeit etwa 47 %). Das Schach öffnet die d-Linie zur schwarzen Dame.
- Nach 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Lc4 cxb2 5.Lxb2 d5 6.Lxd5: **6...c6?** Antwort: **7.Lxf7+ Kxf7 8.Dxd8** (+8,0 für dich, Häufigkeit etwa 23 %). Das Opfer lenkt den König von der Dame ab.
- Nach 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Lc4 cxb2 5.Lxb2 d5 6.Lxd5 Sf6 7.Lxf7+: **7...Ke7?** Antwort: **8.Db3** (+3,6 für dich, Häufigkeit etwa 49 %). Richtig war 7...Kxf7 8.Dxd8 Lb4+ mit Rückgewinn der Dame.
