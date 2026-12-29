> Der Läufer c5 bewacht d4. Du gibst einen Bauern, um ihn wegzulocken, und besetzt mit c3 und d4 die Mitte. Dann greifst du f7 an, bevor Schwarz rochiert.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3
pfeile: [%cal Gc3b4,Gd2d4]
text: c3 greift den Läufer b4 an. Während er wegzieht, kommst du zu d4.
```

## 1. Den Wächter weglocken
Du willst d4 spielen, doch dort schaut der Läufer c5 hin. Mit b4 zwingst du ihn zu einer Entscheidung.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4
pfeile: [%cal Gb4c5,Rc5d4]
text: b4 greift den Läufer c5 an, der d4 bewacht. Das kostet dich nur einen Bauern am Flügel.
```

### Was wäre, wenn du c3 ohne b4 spielst?
Das ist gutes Italienisch, aber Schwarz bekommt Zeit für ein Schach und Druck auf e4.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+
pfeile: [%cal Rb4e1,Rf6e4]
text: Der Läufer gibt deinem König auf e1 Schach, der Springer greift e4 an. Mit b4 kommst du dem zuvor.
```

## 2. Die Mitte mit Tempo
Der Läufer hat gezogen, du hast c3 gewonnen. Jetzt folgt d4, und deine Figuren bekommen Platz.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4
pfeile: [%cal Gd4e5,Gc1a3,Gc1g5]
text: d4 greift e5 an. Weil b2 und d2 leer sind, kann der Läufer c1 nach a3 oder g5.
```

### Was wäre, wenn du nach ...exd4 sofort zurücknehmen willst?
Steht der Läufer auf a5, geht das gar nicht. Rochiere zuerst.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 exd4
pfeile: [%cal Ra5c3,Ge1g1]
text: Der Läufer a5 fesselt den Bauern c3 an deinen König. Steht dein König auf g1, ist c3 wieder frei.
```

## 3. Zwei Angreifer auf f7
Die Mitte steht, Schwarz hat noch nicht rochiert. Darum stellst du die Dame nach b3, auf dieselbe Diagonale wie den Läufer.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 d6 7.Qb3
pfeile: [%cal Gc4f7,Gb3f7]
text: Der Läufer greift f7 an, die Dame steht dahinter. Nur der König deckt f7.
```

### Was wäre, wenn du sofort auf f7 opferst?
Steht der Läufer auf a5, bekommst du die Figur nicht zurück.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 exd4 7.O-O dxc3 8.Bxf7+ Kxf7 9.Qd5+ Kf8
pfeile: [%cal Gd5a5,Rc6a5]
text: Deine Dame greift den Läufer a5 an, aber der Springer c6 deckt ihn. Spiele vorher Dame b3.
```

### Und wenn der Springer c6 wegzieht?
Dann ist der Läufer a5 ungedeckt, und ein Schach gewinnt ihn.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 d6 7.Qb3 Qe7 8.d5 Nd8 9.Qb5+
pfeile: [%cal Gb5e8,Gb5a5]
text: Die Dame gibt Schach auf e8 und greift zugleich den Läufer a5 an.
```

## 4. Den König festhalten
Rochiert Schwarz, ist f7 gedeckt und dein Angriff vorbei. Darum nimmst du ihm das Feld f8.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 exd4 7.O-O Nf6 8.Ba3
pfeile: [%cal Ga3f8] [%csl Yg8]
text: Der Läufer a3 beherrscht f8. Über dieses Feld darf der König nicht nach g8 rochieren.
```

## Welcher Plan wann?
Schau, wohin der Läufer nach c3 geht. Lehnt Schwarz den Bauern ab, jagst du den Läufer.
### Er geht nach a5
Schlägt Schwarz auch noch d4 und c3, holst du die Bauern nicht hastig zurück. Du bringst alle Figuren.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 exd4 7.O-O dxc3 8.Qb3 Qf6 9.e5 Qg6 10.Nxc3 Nge7 11.Ba3 O-O 12.Rad1
pfeile: [%cal Ga3e7,Gd1d7]
text: Dein Läufer greift den Springer e7 an, der Turm drückt auf d7. Schwarz hat zwei Bauern mehr, steht aber eng.
```

### Er geht nach c5
Dann greift d4 ihn gleich noch einmal an. Schlägt Schwarz auf d4 und c3, funktioniert das Opfer auf f7.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Bc5 6.d4 exd4 7.O-O dxc3 8.Bxf7+ Kxf7 9.Qd5+
pfeile: [%cal Gd5f7,Gd5c5]
text: Die Dame gibt Schach auf f7 und greift den Läufer c5 an. Niemand deckt ihn.
```

### Er geht nach e7
Dann stellst du die Dame nach b3. Greift der Springer sie von a5 aus an, schlägst du auf f7 und rettest sie mit Gewinn.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Be7 6.d4 d6 7.Qb3 Na5 8.Bxf7+ Kf8 9.Qa4
pfeile: [%cal Ga4a5,Rf8f7]
text: Der König darf auf f7 nehmen, dafür schlägt deine Dame den Springer a5. Du hast den Bauern zurück und den offeneren König vor dir.
```

### Er weicht nach b6 aus
Dann hast du nichts geopfert und gewinnst mit a4 Raum am Damenflügel.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bb6 5.a4
pfeile: [%cal Ga4a5] [%csl Yb6]
text: Du drohst a5. Dann hat der Läufer b6 kaum noch Felder.
```

## Bauernstruktur und Hebel
Deine Bauern auf e4 und d4 geben dir zwei Vorstöße. Halte beide in Reserve, denn jeder gibt auch Felder ab.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Bc5 6.d4 exd4 7.O-O d6 8.cxd4 Bb6
pfeile: [%cal Gd4d5,Ge4e5]
text: Mit d5 vertreibst du später den Springer c6. Mit e5 öffnest du Linien gegen den König in der Mitte.
```

## Was Schwarz will
Er gibt den Bauern gern zurück, wenn er dafür mit ...d5 deine Mitte sprengt.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 exd4 7.O-O Nge7 8.cxd4 d5
pfeile: [%cal Rd5c4,Rd5e4,Ge4d5]
text: d5 greift den Läufer c4 und den Bauern e4 an. Du schlägst auf d5.
```

## Stärken
Weil Schwarz mit dem Läufer so oft zieht, werden natürliche Züge schnell zu Fehlern.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Be7 6.d4 Nf6 7.dxe5 Nxe4 8.Qd5
pfeile: [%cal Gd5f7,Gd5e4]
text: Der schwarze Springer nahm auf e4. Jetzt droht die Dame Matt auf f7 und greift den Springer an.
```

## Schwächen
Dame und Läufer stehen nebeneinander und lassen sich vom Rand aus gabeln.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 d6 7.Qb3 Qd7 8.dxe5 Bb6 9.Nbd2 Na5
pfeile: [%cal Ra5b3,Ra5c4]
text: Der Springer a5 greift die Dame b3 und den Läufer c4 an. Meist tauscht er sich gegen den Läufer.
```

## Langfristige Chancen
Auch ohne schnellen Angriff bleibt dir die Mitte. Schwarz findet dahinter schwer gute Felder.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Bc5 6.d4 exd4 7.O-O d6 8.cxd4 Bb6 9.Nc3 Na5 10.Bd3 Ne7 11.h3 O-O 12.Re1
pfeile: [%csl Yd4,Ye4,Ya5]
text: Deine Bauern d4 und e4 nehmen Schwarz den Raum. Sein Springer steht auf a5 am Rand.
```

## Risiken
Spring nicht zu früh nach g5. Ein einzelner Angriff auf f7 lässt sich decken, und dir fehlen weiter die Bauern.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 exd4 7.O-O d6 8.Ng5 Nh6
pfeile: [%cal Rh6f7,Re8g8]
text: Der Springer h6 deckt f7, danach rochiert Schwarz nach g8. Spiele lieber erst die Dame nach b3.
```

## Praxis statt Engine
Stockfish sieht Ausgleich, mehr nicht. In Partien bis 1800 Elo muss aber Schwarz die genauen Züge finden, während du einfachen Mustern folgst.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Bc5 6.d4 exd4 7.O-O Nge7 8.cxd4 Bb6 9.Ng5 O-O 10.Qh5
pfeile: [%cal Gh5h7,Gh5f7]
text: Schwarz hat ganz natürlich rochiert. Trotzdem droht deine Dame schon Matt auf h7 und greift f7 mit an.
```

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
