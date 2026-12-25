> Gib Bauern für Tempo: Beide Läufer zielen auf f7 und g7, bevor Schwarz entwickelt ist.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4 cxb2 5.Bxb2
pfeile: [%cal Gb2g7,Gc4f7]
text: Du hast zwei Bauern weniger. Dafür zielen beide Läufer auf den Königsflügel.
```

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
pfeile: [%cal Gb2g7,Gc4f7]
text: Zwei Läufer gegen den Königsflügel: Einer zielt auf g7, der andere auf f7.
```

## 3. Dame in die Batterie
Stellt Schwarz Springer und Läufer nach f6 und b4, geht deine Dame nach b3. Nach dem Tausch schlägt sie auf c3 zurück. Fällt der Springer f6, ist g7 verloren.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4 cxb2 5.Bxb2 Nf6 6.Nc3 Bb4 7.Qb3 Bxc3+ 8.Qxc3
pfeile: [%cal Gc3f6] [%csl Yg7]
text: Dame vorn, Läufer dahinter. Nur der Springer auf f6 steht noch vor g7.
```

## Was wäre, wenn Schwarz den e-Bauern nimmt?
Der Springer f6 ist die einzige Sperre auf der Diagonale. Zieht er nach e4, folgt Matt auf g7.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4 cxb2 5.Bxb2 Nf6 6.Nc3 Bb4 7.Qb3 Bxc3+ 8.Qxc3 O-O 9.Ne2 Nxe4
pfeile: [%cal Gc3g7] [%csl Yg7]
text: Schlägt die Dame auf g7, ist es matt.
```

## Was wäre, wenn Schwarz mit ...d5 zurückgibt?
Das ist die beste Antwort. Du schlägst auf d5 und f7, dann werden die Damen getauscht. Danach ist das Material gleich und das Spiel offen.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4 cxb2 5.Bxb2 d5 6.Bxd5
pfeile: [%cal Gd5f7,Rg8f6]
text: Greift Schwarz den Läufer mit dem Springer von f6 aus an, schlägst du auf f7.
```

## Welcher Plan wann?
Zähl zuerst, wie viele Bauern Schwarz genommen hat.
### Er nimmt beide Bauern
Dann muss der Angriff kommen, und zwar über f5.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4 cxb2 5.Bxb2 Nf6 6.Nc3 Bb4 7.Qb3 Bxc3+ 8.Qxc3 O-O 9.Ne2 d6 10.O-O
pfeile: [%cal Ge2g3] [%csl Yf5]
text: Der Springer geht über g3 nach f5. Dort greift er g7 ein weiteres Mal an.
```

### Er nimmt nur einen
Dann sammelst du alles gegen f7.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4 d6 5.Nxc3 Nc6 6.Nf3 Nf6 7.Qb3
pfeile: [%cal Gc4f7,Gf3g5]
text: Läufer und Dame zielen auf f7. Der Springer kommt über g5 dazu.
```

### Er nimmt keinen
Dann hast du die Mitte, ohne etwas zu opfern.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 Nc6 4.cxd4
pfeile: [%csl Yd4,Ye4]
text: Zwei Bauern auf d4 und e4: Du stehst einfach gut.
```

## Bauernstruktur und Hebel
Nach 3...d5 hast du einen Einzelbauern auf d4: Er will Aktivität. Im Angriff sind e5 und f4 deine Hebel, aber erst mit fertigen Figuren.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 d5 4.exd5 Qxd5 5.cxd4
pfeile: [%cal Rd5d4,Rb8c6]
text: Dein Bauer d4 steht allein. Die Dame greift ihn an, der Springer kommt über c6 dazu.
```

## Was der Gegner will
Schwarz will mit ...d5 oder Tausch Tempo gewinnen und seinen König wegbringen. Dann zählen seine Mehrbauern.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4 cxb2 5.Bxb2 d6
pfeile: [%cal Rc8e6] [%csl Yc4]
text: Der Läufer will nach e6, um deinen Läufer auf c4 zu tauschen.
```

## Stärken
Schwarz muss genau spielen, sonst verliert er sofort Material.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4 cxb2 5.Bxb2 Qg5 6.Nf3 Qxg2 7.Rg1 Qh3 8.Bxf7+ Kxf7 9.Ng5+
pfeile: [%cal Gg5f7,Gg5h3]
text: Ein Springerzug, zwei Ziele: Schach auf f7 und Angriff auf die Dame h3.
```

## Schwächen
Kennt Schwarz den Gegenschlag mit d5, ist dein Angriff vorbei.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4 cxb2 5.Bxb2 d5 6.Bxd5 Nf6 7.Bxf7+ Kxf7 8.Qxd8 Bb4+ 9.Qd2 Bxd2+ 10.Nxd2
pfeile: [%csl Ya7,Yb7,Yc7,Ya2]
text: Das Material ist gleich, die Damen sind weg. Schwarz hat am Damenflügel drei Bauern (a7, b7, c7) gegen deinen auf a2.
```

## Langfristige Chancen
Auch ohne schnelles Matt bleiben dir offene Linien.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4 cxb2 5.Bxb2 Nf6 6.Nc3 Bb4 7.Qb3 Bxc3+ 8.Qxc3 O-O 9.Ne2 d6 10.O-O
pfeile: [%cal Gf1d1] [%csl Yd6]
text: Der Turm geht nach d1 und drückt auf den Bauern d6.
```

## Risiken
Dein König steht in der offenen Mitte. Rochiere, bevor Schwarz die e-Linie besetzt.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4 cxb2 5.Bxb2 Nf6 6.Nc3 Bb4 7.Qb3 Bxc3+ 8.Qxc3 O-O 9.Ne2 d6
pfeile: [%cal Ge1g1,Rf8e8] [%csl Ye4]
text: Der Turm will nach e8 und dann gegen e4 drücken. Bring den König vorher nach g1.
```

## Praxis statt Engine
Die Engine sieht Schwarz vorn. In einer echten Partie ist der Angriff trotzdem gefährlich, wenn du die Pläne kennst.

```brett
züge: 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4 cxb2 5.Bxb2 Nf6 6.Nc3 Bb4 7.Qb3 Bxc3+ 8.Qxc3 O-O 9.Ne2 d6 10.O-O
pfeile: [%cal Ge2g3] [%csl Yf5,Yg7]
text: So ein Plan: Der Springer geht über g3 nach f5 und greift g7 an.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.d4 exd4 3.c3 Sc6 4.cxd4 Lb4+ 5.Sc3 d6 6.d5: **6...Se5?** Antwort: **7.Da4+ Ld7 8.Dxb4** (+7,0 für dich, Häufigkeit etwa 76 %). Doppelangriff auf König und Läufer.
- Nach 1.e4 e5 2.d4 exd4 3.c3 d5 4.exd5 Dxd5 5.cxd4 Sc6 6.Sf3 Lg4 7.Le2 Lb4+ 8.Sc3 Lxf3 9.Lxf3: **9...Dxd4?** Antwort: **10.Lxc6+ bxc6 11.Dxd4** (+9,2 für dich, Häufigkeit etwa 47 %). Das Schach öffnet die d-Linie zur schwarzen Dame.
- Nach 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Lc4 cxb2 5.Lxb2 d5 6.Lxd5: **6...c6?** Antwort: **7.Lxf7+ Kxf7 8.Dxd8** (+8,0 für dich, Häufigkeit etwa 23 %). Das Opfer lenkt den König von der Dame ab.
- Nach 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Lc4 cxb2 5.Lxb2 d5 6.Lxd5 Sf6 7.Lxf7+: **7...Ke7?** Antwort: **8.Db3** (+3,6 für dich, Häufigkeit etwa 49 %). Dein Läufer bleibt auf f7, denn die Dame deckt ihn jetzt.
