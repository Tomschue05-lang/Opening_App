> Mit 4.b4 opferst du einen Bauern am Damenflügel. Der Läufer auf c5 verliert Zeit, du bekommst mit c3 und d4 die Mitte und greifst f7 an, bevor Schwarz rochiert.

## Die Idee
Schwarz nimmt auf b4, du spielst c3 mit Tempo und dann d4. Danach zählen Rochade, Db3 gegen f7 und La3 gegen die Rochade. Material ist zweitrangig: Dein Ziel ist der König in der Mitte.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3
pfeile: [%cal Gc3b4,Gd2d4,Gd1b3]
text: Der Bauer c3 greift den Läufer an, danach kommen d4 und Db3.
```

## Welche Antwort, welcher Plan
- **5...La5:** 6.d4. Nach 6...exd4 rochierst du, nach 6...d6 kommt 7.Db3.
- **5...Lc5:** 6.d4 exd4 7.0-0. Nimmt Schwarz auf c3, folgt 8.Lxf7+ und Dd5+.
- **5...Le7:** 6.d4. Auf 6...exd4 und 6...d6 folgt 7.Db3, auf 6...Sa5 geht der Läufer nach e2.
- **5...Ld6:** 6.d4 und Rochade. Nimmt Schwarz auf d4, gabelt e5.
- **4...Lb6:** 5.a4 droht, den Läufer mit a5 zu fangen.
- **4...Sxb4:** 5.c3 und 6.d4, du hast die volle Mitte.

## Bauernhebel
- **c3** und **d4** bauen die Mitte mit Tempo auf.
- **e5** vertreibt den Sf6 oder gabelt Figuren auf d6 und f6.
- **d5** vertreibt den Sc6, oft hängt danach ein Läufer auf a5 oder b4.
- Schwarz kontert mit **...d5**. Öffne dann die e-Linie mit exd5.

## Wohin die Figuren gehören
- **Dame** nach **b3**, wenn Schwarz nicht mit ...Sa5 gabeln kann, oder mit Schach nach **a4** und **b5**.
- **Damenläufer** nach **a3** gegen die Rochade oder nach **b2** auf die lange Diagonale.
- **Turm f1** nach **e1**, sobald die e-Linie offen ist.
- **Damenspringer** nach **c3** oder **d2**.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Bc5 6.d4 exd4 7.O-O dxc3 8.Bxf7+ Kxf7 9.Qd5+
pfeile: [%cal Gd5f7,Gd5c5]
text: Das Muster zum Merken: Schach und Angriff auf den losen Läufer.
```

## Wichtige Felder
- **f7**: Ziel von Läufer und Dame.
- **d5**, **a4** und **b5**: Von hier gibt die Dame Schach und greift einen losen Läufer an.
- **a3**: Der Läufer dort hält den König in der Mitte fest.
- **a5**: Das Feld für die schwarze Gabel ...Sa5.

## Stärken
- Du entwickelst viel schneller und bestimmst das Spiel.
- Viele natürliche schwarze Züge verlieren sofort eine Figur.
- Die Muster wiederholen sich: loser Läufer, Schach, Figurgewinn.

## Schwächen
- Gegen genaues Spiel bekommst du nur Ausgleich.
- Verpufft der Angriff, fehlen dir ein oder zwei Bauern.
- Die Gabel ...Sa5 trifft Dame und Läufer, wenn du nicht vorbereitet bist.

## Langfristige Chancen
- Zwei Bauern auf d4 und e4 bleiben auch ohne Angriff stark.
- Ein schwarzer König ohne Rochade leidet bis ins Endspiel.

## Risiken
- Tausche die Damen nicht, solange du Bauern weniger hast.
- Spring nicht zu früh nach g5: ...Sxd4 oder ...Sxe5 trifft Dame und Läufer.
- Stell den Turm nicht nach e1, solange ein Läufer auf a5 dorthin schaut und die Diagonale offen ist.

## Praxis statt Engine
Die Engine nennt das Gambit ausgeglichen. In Partien bis 1800 Elo muss aber Schwarz jeden Zug finden, du folgst einfachen Mustern.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 La5 6.d4 exd4 7.0-0 dxc3 8.Db3 Df6 9.e5: **9...Sxe5?** Antwort: **10.Te1** (+4,6 für dich, Häufigkeit etwa 45 %). Der Springer ist gefesselt, und nach 10...d6 holt 11.Db5+ den La5.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 La5 6.d4 exd4 7.0-0 d6 8.Db3 Df6 9.cxd4: **9...Sxd4?** Antwort: **10.Sxd4** (+4,8 für dich, Häufigkeit etwa 42 %). Nach 10...Dxd4 11.Lb2 trifft dein Läufer die Dame und danach g7.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 La5 6.d4 d6 7.Db3: **7...Le6?** Antwort: **8.d5** (+4,4 für dich, Häufigkeit etwa 19 %). Die Gabel gewinnt eine Figur.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 La5 6.d4 d6 7.Db3 De7 8.d5: **8...Sd8?** Antwort: **9.Db5+** (+4,8 für dich, Häufigkeit etwa 55 %). Das Schach greift auch den La5 an.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 Lc5 6.d4 exd4 7.0-0 Sge7 8.cxd4 Lb6 9.Sg5: **9...0-0?** Antwort: **10.Dh5** (+3,8 für dich, Häufigkeit etwa 74 %). Du drohst Matt auf h7 und greifst f7 dreimal an.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 Le7 6.d4 d6 7.Db3: **7...Le6?** Antwort: **8.d5** (+4,0 für dich, Häufigkeit etwa 47 %). Nach 8...Sa5 rettet 9.Da4+ deine Dame mit Schach.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 Le7 6.d4 Sf6 7.dxe5: **7...Sxe4?** Antwort: **8.Dd5** (+4,4 für dich, Häufigkeit etwa 84 %). Matt auf f7 droht, und der Se4 hängt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 Ld6 6.d4 Sf6 7.0-0: **7...exd4?** Antwort: **8.e5** (+3,0 für dich, Häufigkeit etwa 36 %). Der Bauer gabelt Läufer und Springer.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lb6 5.a4: **5...Sxb4?** Antwort: **6.a5** (+1,3 für dich, Häufigkeit etwa 29 %). Der Läufer muss weg, danach vertreibt c3 den Springer.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lb6 5.a4 a5 6.b5 Sd4 7.Sxd4 Lxd4 8.c3: **8...Lc5?** Antwort: **9.d4** (+2,6 für dich, Häufigkeit etwa 65 %). Nach 9...exd4 folgt 10.Lxf7+ Kxf7 11.Dh5+ mit Läufergewinn.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Le7 5.b5: **5...Sd4?** Antwort: **6.Sxe5** (+1,8 für dich, Häufigkeit etwa 42 %). Niemand deckt e5 mehr.
