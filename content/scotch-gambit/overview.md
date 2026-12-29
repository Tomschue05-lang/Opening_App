> Du holst d4 nicht sofort zurück, sondern bringst den Läufer nach c4 und rochierst. Mit e5 oder c3 schlägst du genau dann zu, wenn es eine schwarze Figur trifft.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Nf6 5.e5 Ng4 6.O-O
pfeile: [%cal Gc4f7] [%csl Ye5,Yd4]
text: e5 hat den Springer verjagt, der Läufer zielt auf f7, dein König ist sicher. d4 darf warten.
```

## 1. Zeit statt Bauer
Der Bauer d4 kommt nicht weit. Also nutzt du den Zug lieber für einen Angreifer.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4
pfeile: [%cal Gc4f7,Ge1g1]
text: Der Läufer zielt auf f7, und schon ist der Weg für die kurze Rochade frei.
```

### Was wäre, wenn du im nächsten Zug doch d4 nimmst?
Gegen ...Sf6 ist das zu langsam, denn e4 ist ungedeckt.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Nf6 5.Nxd4
pfeile: [%cal Rf6e4]
text: Der Springer nimmt den Bauern e4. Du hast deinen Vorsprung verschenkt.
```

## 2. Gegen ...Sf6: e5
Der Springer greift e4 an und steht dabei selbst im Weg. Darum rettest du den Bauern mit Tempo.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Nf6 5.e5
pfeile: [%cal Ge5f6]
text: Der Bauer e5 greift den Springer an und ist selbst durch f3 gedeckt.
```

### Er antwortet mit ...d5
Das ist der beste Zug. Dein Läufer weicht nicht zurück, sondern fesselt.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Nf6 5.e5 d5 6.Bb5
pfeile: [%cal Gb5c6,Gf3d4] [%csl Ye8]
text: Der Springer c6 ist an den König e8 gefesselt. Er kann auf d4 nicht zurückschlagen, also holst du dort den Bauern.
```

### Was wäre, wenn du auf f6 nimmst?
Dann tauschst du deinen besten Läufer gegen einen Springer und stehst schlecht.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Nf6 5.e5 d5 6.exf6 dxc4
pfeile: [%cal Rd8f6] [%csl Yc4,Yd4]
text: Die Dame holt sich noch f6. Schwarz behält seine Bauern auf c4 und d4 und damit die Mitte.
```

## 3. Gegen ...Lc5: c3
Hier gibt es keinen Springer zu jagen. Dafür steht der Läufer c5 so, dass ein Bauer auf d4 ihn trifft. c3 bereitet genau das vor.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Bc5 5.c3 d6 6.cxd4
pfeile: [%cal Gd4c5] [%csl Ye4]
text: Der Bauer d4 greift den Läufer an. Mit e4 daneben hast du die ganze Mitte.
```

### Was wäre, wenn Schwarz auf c3 nimmt?
Dann ist die d-Linie offen, und deine Dame nutzt sie.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Bc5 5.c3 dxc3 6.Bxf7+ Kxf7 7.Qd5+
pfeile: [%cal Gd5f7,Gd5c5]
text: Schach auf f7 und Angriff auf den Läufer c5: Du bekommst die Figur zurück, sein König darf nicht mehr rochieren.
```

### Was wäre, wenn du ohne c3 auf f7 opferst?
Dann fehlt genau diese offene Linie.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Bc5 5.Bxf7+ Kxf7
pfeile: [%csl Yd4,Yd5]
text: Der Bauer d4 versperrt deiner Dame den Weg nach d5. Der Läufer ist umsonst geopfert.
```

## 4. Die e-Linie entscheidet
Weil du schneller rochierst, ist dein Turm vor dem schwarzen König auf e1. Wer dann e5 nimmt, wird gefesselt.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Nf6 5.e5 Ng4 6.O-O Ngxe5 7.Nxe5 Nxe5 8.Re1 d6 9.f4
pfeile: [%cal Ge1e5,Gf4e5] [%csl Ye8]
text: Der Springer e5 ist an den König e8 gefesselt. Der Bauer f4 gewinnt ihn.
```

## Welcher Plan wann?
Frag nach jedem Zug: Welche Figur kann ich mit e5 oder c3 treffen?
### Er gibt Schach auf b4
Dann blockst du mit c3, rochierst und opferst bis zu zwei Bauern.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Bb4+ 5.c3 dxc3 6.O-O cxb2 7.Bxb2
pfeile: [%cal Gb2g7,Gc4f7]
text: Der Läufer b2 zielt auf g7, der Läufer c4 auf f7. Sein Läufer b4 fehlt in der Verteidigung.
```

### Er spielt ...Le7
Auch hier kommt c3. Nimmt er, geht die Dame sofort nach d5.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Be7 5.c3 dxc3 6.Qd5
pfeile: [%cal Gd5f7,Gc4d5]
text: Der Läufer c4 stützt die Dame. Sie droht Matt auf f7.
```

### Er spielt ...d6 oder ...h6
Dann gibt es nichts zu treffen. Hol den Bauern zurück und freu dich über mehr Raum.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 d6
pfeile: [%cal Gf3d4] [%csl Ye4]
text: Weil kein Springer e4 angreift, hast du Zeit und nimmst auf d4.
```

## Bauernstruktur und Hebel
Dein Vorposten ist e5. Der f-Bauer stützt ihn, wenn du rochiert hast.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Nf6 5.e5 d5 6.Bb5 Ne4 7.Nxd4 Bd7 8.Bxc6 bxc6 9.O-O Bc5 10.f3 Ng5 11.f4
pfeile: [%cal Gf4e5,Gf4g5]
text: f4 deckt e5 und vertreibt zugleich den Springer g5.
```

## Was Schwarz will
Er will im richtigen Moment ...d5 spielen und deinen Läufer treffen. Das gilt auch nach c3.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Bc5 5.c3 Nf6 6.e5 d5
pfeile: [%cal Rd5c4,Gc4b5]
text: Der Bauer d5 greift den Läufer an. Antworte wieder mit dem Läufer nach b5, nicht mit Schlagen auf f6.
```

## Stärken
Viele natürliche Züge verlieren Material, weil der schwarze König noch auf e8 steht.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Nf6 5.e5 Qe7 6.O-O Nxe5 7.Nxe5 Qxe5 8.Re1
pfeile: [%cal Ge1e5] [%csl Ye8]
text: Die Dame hat e5 geraubt. Jetzt ist sie an ihren König e8 gefesselt.
```

## Schwächen
Gegen genaues Spiel musst du deinen aktiven Läufer oft auf c6 tauschen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Nf6 5.e5 d5 6.Bb5 Ne4 7.Nxd4 Bd7 8.Bxc6 bxc6
pfeile: [%csl Yd7,Yf8]
text: Schwarz hat das Läuferpaar auf d7 und f8. Öffnet sich die Stellung, werden beide stark.
```

## Langfristige Chancen
Der Tausch auf c6 hat auch eine gute Seite für dich: Schwarz bekommt Doppelbauern.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Nf6 5.e5 Ng4 6.O-O d6 7.exd6 Bxd6 8.Re1+ Be7 9.h3 Nf6 10.Bb5 O-O 11.Bxc6 bxc6 12.Nxd4
pfeile: [%cal Gd4c6] [%csl Yc7]
text: Der Springer greift c6 an. Weder ein b-Bauer noch ein d-Bauer ist da, um c6 und c7 zu decken.
```

## Risiken
Nimm d4 nicht, solange Schwarz auf h2 droht. Gib zuerst mit dem Turm auf e1 Schach.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Nf6 5.e5 Ng4 6.O-O d6 7.exd6 Bxd6
pfeile: [%cal Rd6h2,Gf3h2,Gf1e1]
text: Zieht dein Springer von f3 weg, schlägt der Läufer auf h2 mit Schach. Darum kommt zuerst das Schach auf e1.
```

## Praxis statt Engine
Die Engine sieht Gleichstand. Bis 1800 Elo findet Schwarz aber selten ...d5 und zieht lieber den Springer noch einmal.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Nf6 5.e5 Ne4 6.Qe2
pfeile: [%cal Ge2e4]
text: Der Springer ist nach e4 gesprungen. Die Dame greift ihn an, und er muss zum dritten Mal ziehen.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Sf6 5.e5 Sg4 6.0-0: **6...Sgxe5?** Antwort: **7.Sxe5** (+2,5 für dich, Häufigkeit etwa 51 %). Schlägt der andere Springer zurück, fesselt ihn dein Turm auf e1, und f4 gewinnt ihn.
- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Sf6 5.e5: **5...De7?** Antwort: **6.0-0** (+1,9 für dich, Häufigkeit etwa 19 %). Die Dame steht auf der e-Linie vor ihrem König, und der Sf6 hängt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Sf6 5.e5 De7 6.0-0 Sxe5 7.Sxe5 Dxe5 8.Te1 Se4 9.f4: **9...Dc5?** Antwort: **10.Txe4+** (+4,5 für dich, Häufigkeit etwa 52 %). Niemand deckt den Se4 mehr, du gewinnst ihn mit Schach.
- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Lc5 5.c3 d6 6.cxd4 Lb4+ 7.Sc3 Sf6 8.0-0: **8...Lg4?** Antwort: **9.Sd5** (+2,5 für dich, Häufigkeit etwa 35 %). Der Läufer b4 ist angegriffen. Tauscht Schwarz auf d5, greift dein Bauer dort auch den Springer c6 an.
- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Lb4+ 5.c3 dxc3 6.0-0 cxb2 7.Lxb2 Sf6 8.Sg5 0-0 9.e5: **9...Se8?** Antwort: **10.Dh5** (+6,2 für dich, Häufigkeit etwa 36 %). Du drohst Matt auf h7 und greifst f7 mit drei Figuren an.
- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Lb4+ 5.c3 dxc3 6.0-0 cxb2 7.Lxb2: **7...d6?** Antwort: **8.Lxg7** (+6,0 für dich, Häufigkeit etwa 15 %). Der Turm auf h8 ist verloren.
- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Le7 5.c3 dxc3 6.Dd5: **6...d6?** Antwort: **7.Dxf7+** (gewonnen für dich, Häufigkeit etwa 14 %). Nach dem Königszug setzt der Läufer auf e6 matt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 d6 4.dxe5 dxe5 5.Dxd8+: **5...Sxd8?** Antwort: **6.Sxe5** (+2,1 für dich, Häufigkeit etwa 45 %). Der Springer deckt e5 nicht mehr, der Bauer ist weg.
