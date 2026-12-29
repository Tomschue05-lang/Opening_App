> Dein Läufer auf f4 und dein Springer auf b5 zielen zusammen auf c7. Schwarz muss das abwehren, und seine Antwort zeigt dir, wo du weiterspielst.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bf4 e6 4.Nb5
pfeile: [%cal Gb5c7,Gf4c7]
text: Der Springer droht auf c7 eine Gabel gegen König und Turm. Der Läufer deckt ihn dort.
```

## 1. Zwei Figuren, ein Ziel
Im normalen London-System steht auf c3 ein Bauer. Hier steht dort dein Springer, und er kann sofort nach b5.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bf4
pfeile: [%cal Gc3b5,Gf4c7]
text: Der Läufer zielt schon auf c7. Der Springer kommt über b5 als zweiter Angreifer dazu.
```

### Was wäre, wenn Schwarz nur den Springer verjagt?
Dann ist er zu langsam, denn dein Springer schlägt schon auf c7.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bf4 e6 4.Nb5 a6 5.Nxc7+
pfeile: [%cal Gc7e8,Gc7a8,Gf4c7]
text: Der Springer greift König und Turm an. Schlägt die Dame ihn, nimmt dein Läufer sie auf c7.
```

## 2. Prüfe erst das Schach auf a5
Mit ...c5 öffnet Schwarz seiner Dame den Weg nach a5. Darum spielst du dann zuerst e3 und erst danach den Springer nach b5.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bf4 c5 4.e3 Nc6 5.Nb5 Qa5+ 6.c3
pfeile: [%cal Gf1b5] [%csl Yc3]
text: Der Bauer auf c3 stoppt das Schach. Dank e3 deckt der Läufer f1 den Springer auf b5.
```

### Warum nicht sofort mit dem Springer nach b5?
Ohne e3 ist der Springer dort ungedeckt.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bf4 c5 4.Nb5 Qa5+
pfeile: [%cal Ra5e1,Ra5b5]
text: Die Dame gibt Schach und greift zugleich den Springer an. Er muss zurück, und Schwarz steht klar besser.
```

## 3. Die Abwehr kostet ihn etwas
Schwarz kann c7 decken, aber selten ohne Nachteil. Oft gibt er dafür einen Läufer oder viel Zeit her.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bf4 e6 4.Nb5 Bd6
pfeile: [%cal Gb5d6]
text: Der Läufer verstellt deinem Läufer den Weg nach c7. Dein Springer tauscht ihn, und du behältst das Läuferpaar.
```

## 4. Ist b5 bewacht, wechselst du das Ziel
Nach ...a6 oder ...c6 kommt dein Springer nicht mehr nach b5. Dafür hat Schwarz einen Zug weniger für seine Figuren. Also entwickelst du dich und öffnest die Mitte.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bf4 a6 4.e3 e6 5.Nf3 c5 6.dxc5 Bxc5 7.Bd3 O-O 8.O-O Nc6
pfeile: [%cal Ge3e4,Gc3e4,Gd3e4]
text: Springer und Läufer stützen den Vorstoß e4. Er greift d5 an und öffnet die Mitte für deine Figuren.
```

### Was wäre, wenn du trotzdem nach b5 springst?
Dann verlierst du einfach den Springer.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bf4 c6 4.Nb5
pfeile: [%cal Rc6b5]
text: Der Bauer schlägt den Springer. Auf c7 hast du danach keine Drohung mehr.
```

## Welcher Plan wann?
Schau, wie Schwarz c7 deckt und wo sein Läufer von c8 steht.
### Der Springer deckt c7 von a6
Vertreibt er deinen Springer mit ...c6, gehst du zurück. Danach besetzt du e5.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bf4 e6 4.Nb5 Na6 5.e3 c6 6.Nc3 Nc7 7.Nf3 Bd6 8.Ne5
pfeile: [%cal Gf4e5] [%csl Ye5]
text: Dein zweiter Springer steht auf e5, der Läufer deckt ihn. Schwarz hat zwei Züge für den Springer auf c7 gebraucht.
```

### Der Läufer kommt nach f5
Dann jagst du ihn mit f3, g4 und h4.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bf4 Bf5 4.f3 e6 5.g4 Bg6 6.h4
pfeile: [%cal Gh4h5] [%csl Yg6]
text: Du drohst h5. Der Läufer auf g6 hätte dann kein Fluchtfeld, darum muss Schwarz mit dem h-Bauern antworten.
```

### Er spielt ...g6 und rochiert
Dann öffnest du die h-Linie gegen seinen König.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bf4 g6 4.e3 Bg7 5.h4 O-O
pfeile: [%cal Gh4h5] [%csl Yg6]
text: h5 greift g6 an. Dein Turm steht noch auf h1, also genau hinter dem Bauern.
```

### Er spielt ...c5 und sperrt mit ...e5
Dann nimmst du e5, und danach fällt auch d5.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bf4 c5 4.e3 Nc6 5.Nb5 e5 6.Bxe5 Nxe5 7.dxe5 Nd7
pfeile: [%cal Gd1d5]
text: Der Springer musste von f6 nach d7. Dort verstellt er seiner Dame die d-Linie, und d5 ist ungedeckt.
```

### Er lässt ...d5 weg
Dann nimmst du dir mit e4 die Mitte und tauschst den Läufer g7.

```brett
züge: 1.d4 Nf6 2.Nc3 g6 3.Bf4 d6 4.e4 Bg7 5.Qd2 O-O
pfeile: [%cal Gf4h6] [%csl Ye4]
text: Der Bauer steht schon auf e4. Der Läufer geht nach h6 und bietet den Tausch gegen den Verteidiger des Königs an.
```

## Bauernstruktur und Hebel
Dein Hebel in der Mitte ist e4. Spielt Schwarz ...c5, nimmst du dort oft vorher.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bf4 a6 4.e3 e6 5.Nf3 c5
pfeile: [%cal Gd4c5] [%csl Yc4]
text: Schlage auf c5, bevor dein Läufer nach d3 geht. Sonst vertreibt ihn der Bauer mit ...c4.
```

## Was Schwarz will
Er greift deine Mitte mit ...c5 an, manchmal auch mit ...e5.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bf4 c5
pfeile: [%cal Rc5d4] [%csl Yc3]
text: Der Bauer greift d4 an. Dein c-Bauer kann nicht nach c3, weil dort der Springer steht. Darum stützt du mit e3.
```

## Stärken
Fehlt der Springer auf f6, wird dein Angriff auf h7 schnell gefährlich.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bf4 g6 4.e3 Bg7 5.h4 O-O 6.h5 Nxh5 7.Rxh5 gxh5 8.Qxh5 c6 9.Bd3
pfeile: [%cal Gd3h7,Gh5h7]
text: Du hast einen Turm für den wichtigsten Verteidiger gegeben, den Königsspringer. Jetzt droht die Dame auf h7 matt.
```

## Schwächen
Du kannst d5 nicht mit c4 angreifen. Spielt Schwarz genau, steht es darum ausgeglichen.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bf4 g6 4.e3
pfeile: [%csl Yc2,Yc3]
text: Der Springer auf c3 steht vor dem Bauern c2. Der übliche Hebel c4 fehlt dir, solange er dort bleibt.
```

## Langfristige Chancen
Tauscht dein Springer auf d6, bekommt Schwarz einen Doppelbauern.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bf4 e6 4.Nb5 Bd6 5.Nxd6+ cxd6 6.e3 O-O 7.Nf3 Nc6 8.c3
pfeile: [%cal Gf4d6] [%csl Yd5]
text: Auf d6 und d5 stehen zwei Bauern hintereinander. Dein Läufer zielt auf den hinteren, ein schwarzfeldriger Gegenspieler fehlt.
```

## Risiken
Droht ...e5, gehört dein Läufer nach e2 statt nach d3.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bf4 e6 4.Nb5 Bd6 5.Nxd6+ cxd6 6.e3 O-O 7.Nf3 Nc6 8.c3 Re8 9.Bd3 e5
pfeile: [%cal Re5f4] [%csl Yd3,Yf3]
text: Der Bauer greift f4 an. Danach droht er mit ...e4 eine Gabel gegen Läufer d3 und Springer f3.
```

## Praxis statt Engine
Die Engine sieht Gleichstand. In der Partie muss Schwarz aber schon im vierten Zug genau spielen, und natürliche Züge verlieren oft sofort.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bf4 e6 4.Nb5 Bb4+ 5.c3 Ba5 6.Nf3 c6 7.Nd6+
pfeile: [%cal Gd6e8,Gf4d6]
text: Schwarz wollte mit ...c6 nur den Springer vertreiben. Jetzt gibt er auf d6 Schach, vom Läufer gedeckt.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 d5 2.Sc3 Sf6 3.Lf4 g6 4.e3 Lg7 5.h4 0-0 6.h5: **6...Sxh5?** Antwort: **7.Txh5 gxh5 8.Dxh5** (+1,5 für dich, Häufigkeit etwa 69 %). Du drohst Ld3 mit Angriff auf h7, und der Verteidiger auf f6 fehlt.
- Nach 1.d4 d5 2.Sc3 Sf6 3.Lf4 Lf5 4.f3 e6 5.g4 Lg6 6.h4 h6 7.e3 Ld6 8.Sh3: **8...Lxf4?** Antwort: **9.Sxf4** (+1,3 für dich, Häufigkeit etwa 42 %). Der Springer greift den Lg6 an, danach rollt g5.
- Nach 1.d4 d5 2.Sc3 Sf6 3.Lf4 c5 4.e3: **4...Sc6?** Antwort: **5.Sb5** (+1,8 für dich, Häufigkeit etwa 36 %). Der Springer droht auf c7 mit einer Gabel. Sperrt Schwarz mit dem e-Bauern, fällt erst e5 und dann auch d5.
- Nach 1.d4 d5 2.Sc3 Sf6 3.Lf4 e6 4.Sb5 Lb4+ 5.c3 La5 6.Sf3: **6...c6?** Antwort: **7.Sd6+** (+4,0 für dich, Häufigkeit etwa 29 %). Der Lf4 deckt den Springer, danach kommt die Dame über b3 nach a3.
- Nach 1.d4 d5 2.Sc3 Sf6 3.Lf4 e6 4.Sb5 Lb4+ 5.c3 La5 6.Sf3: **6...Sa6?** Antwort: **7.Da4** (+3,8 für dich, Häufigkeit etwa 16 %). Die Dame greift den La5 an, und dein Springer kann mit Abzug auf den König losgehen.
- Nach 1.d4 d5 2.Sc3 Sf6 3.Lf4 c5 4.e3 cxd4 5.exd4 Lf5 6.Sb5: **6...Da5+?** Antwort: **7.b4** (+2,8 für dich, Häufigkeit etwa 49 %). Schlägt die Dame auf b4, stoppt dein Läufer das Schach auf d2 und greift sie an. Danach droht die Gabel auf c7.
- Nach 1.d4 d5 2.Sc3 Sc6 3.Lf4 Sf6 4.Sb5 e5 5.dxe5 Se4 6.Dxd5: **6...Dxd5?** Antwort: **7.Sxc7+** (+4,5 für dich, Häufigkeit etwa 71 %). Die Gabel holt die Dame zurück, und du hast drei Bauern mehr.
