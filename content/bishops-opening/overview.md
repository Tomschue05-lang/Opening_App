> Dein Läufer zielt schon im zweiten Zug auf f7. Dafür lässt du e5 in Ruhe, und Schwarz greift e4 an. Also sicherst du zuerst e4, dann baust du mit c3 und d4 die Mitte.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.d3 Nc6 4.Nf3
pfeile: [%cal Gc4f7,Gd3e4,Gf3e5]
text: Der Läufer zielt auf f7, der Bauer d3 deckt e4, und der Springer drückt auf e5.
```

## 1. Der Läufer kommt zuerst
Mit dem Läufer auf c4 stellst du zwei Fragen auf einmal: Was wird aus f7, und wie kommt Schwarz noch zu ...d5?

```brett
züge: 1.e4 e5 2.Bc4
pfeile: [%cal Gc4f7,Gc4d5]
text: f7 deckt nur der König. Auf d5 bremst der Läufer den Befreiungszug ...d5.
```

### Warum nicht sofort auf f7 schlagen?
Ein Angreifer allein reicht nicht. Du brauchst danach eine zweite Drohung.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.Bxf7+ Kxf7
pfeile: [%cal Rf6e4] [%csl Yf7]
text: Der König steht auf f7, und keine deiner Figuren greift ihn an. Außerdem bedroht der Springer noch e4.
```

## 2. Erst e4 sichern
e5 ist nicht angegriffen, darum hat Schwarz Zeit, mit dem Springer e4 anzugreifen. Der kleine Zug d3 löst das Problem.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.d3
pfeile: [%cal Rf6e4,Gd3e4]
text: Der Springer greift e4 an, der Bauer d3 hält dagegen.
```

### Was wäre, wenn du sofort f4 spielst?
Der f-Bauer ist zwar frei, aber e4 hängt noch.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.f4
pfeile: [%cal Rf6e4]
text: Zu früh: Der Springer nimmt e4 umsonst. f4 braucht vorher Deckung für e4.
```

## 3. Dann die Mitte: c3 und d4
e4 ist fest. Jetzt bereitest du in Ruhe den zweiten Schritt des d-Bauern vor.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.d3 Nc6 4.Nf3 Be7 5.O-O O-O 6.c3
pfeile: [%cal Gd3d4] [%csl Yc2]
text: c3 stützt den späteren Vorstoß d4 und macht c2 für den Läufer frei.
```

### Was wäre, wenn du c3 weglässt?
Dann tauscht Schwarz deinen besten Läufer gegen einen Springer.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.d3 Nc6 4.Nf3 Be7 5.O-O O-O 6.Re1 d6 7.h3 Na5
pfeile: [%cal Ra5c4] [%csl Yb3,Yc2]
text: Der Springer greift den Läufer an und erreicht ihn auch auf b3. Der Rückzug nach c2 ist versperrt.
```

## 4. Oder sofort d4
Statt e4 zu decken, kannst du den Bauern anbieten. Du rochierst schnell, und die offene e-Linie holt ihn zurück.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.d4 exd4 4.Nf3 Nc6 5.O-O Nxe4 6.Re1
pfeile: [%cal Ge1e4] [%csl Ye8]
text: Der Springer e4 ist an den König e8 gefesselt. So bekommst du den Bauern zurück.
```

### Was wäre, wenn Schwarz auf e4 statt auf d4 nimmt?
Dann schlägst du auf e5, und deine Dame findet auf d5 zwei Ziele.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.d4 Nxe4 4.dxe5 Bc5 5.Qd5
pfeile: [%cal Gd5f7,Gd5e4]
text: Die Dame droht Matt auf f7 und greift den Springer e4 an. Eine Figur oder f7 geht verloren.
```

## Welcher Plan wann?
Schau zuerst, ob Schwarz e4 angreift. Davon hängt ab, wie schnell du d4 spielen darfst.
### Er spielt nur ...d6
Dann ist e4 nicht bedroht, und du sparst dir d3.

```brett
züge: 1.e4 e5 2.Bc4 d6 3.Nf3 h6 4.d4
pfeile: [%cal Gd4e5] [%csl Ye4]
text: Kein Springer steht auf f6, also ist e4 sicher. d4 greift sofort e5 an.
```

### Er spielt ...Sc6 und dann ...Sf6
Hast du noch nicht d3 gezogen, geht dein Springer direkt auf f7 los.

```brett
züge: 1.e4 e5 2.Bc4 Nc6 3.Nf3 Nf6 4.Ng5
pfeile: [%cal Gg5f7,Gc4f7]
text: Zwei Figuren greifen f7 an. Nur der König deckt, denn Schwarz hat noch nicht rochiert.
```

### Er stellt den Läufer nach c5
Dann fehlt dieser Läufer auf e7, und du kannst den Springer f6 fesseln.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.d3 Bc5 4.Nf3 d6 5.h3 O-O 6.Bg5
pfeile: [%cal Gg5f6] [%csl Yd8]
text: Der Springer f6 ist an die Dame d8 gefesselt, weil auf e7 kein Läufer steht.
```

### Er spielt ...c6 und ...d5
Dann hältst du die Mitte unter Druck, statt den Läufer zu tauschen.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.d3 c6 4.Nf3 d5 5.Bb3 Bd6 6.O-O O-O 7.Nc3
pfeile: [%cal Gb3d5,Gc3d5,Ge4d5]
text: Läufer, Springer und Bauer greifen d5 an. Tauscht Schwarz dort ungenau, gewinnst du den Bauern.
```

## Bauernstruktur und Hebel
d4 ist dein Hebel gegen e5, und c3 macht ihn stabil. f4 kommt nur, wenn e4 sicher ist.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.d3 Nc6 4.Nf3 Be7 5.O-O O-O 6.c3 d6 7.Re1 Bd7 8.d4
pfeile: [%cal Gd4e5,Gc3d4]
text: d4 greift e5 an. Tauscht Schwarz, schlägt der Bauer c3 zurück, und die Mitte gehört dir.
```

## Was Schwarz will
Er will mit ...c6 und ...d5 Zeit gegen deinen Läufer gewinnen.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.d3 c6 4.Nf3 d5
pfeile: [%cal Rd5c4,Rd5e4,Gc4b3]
text: Der Bauer d5 greift Läufer und e4 an. Auf b3 bleibt der Läufer im Spiel und schaut weiter nach d5.
```

## Stärken
Viele Verteidigungen scheitern, weil f7 mit Schach fällt und danach eine Gabel folgt.

```brett
züge: 1.e4 e5 2.Bc4 Qf6 3.Nf3 Qg6 4.O-O Qxe4 5.Bxf7+ Kxf7 6.Ng5+
pfeile: [%cal Gg5f7,Gg5e4]
text: Die Dame hat e4 geraubt. Jetzt greift der Springer König f7 und Dame e4 zugleich an.
```

## Schwächen
Weil du e5 anfangs nicht angreifst, kann Schwarz ...d5 oft durchsetzen und ausgleichen.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.d3 Nc6 4.Nf3 d5 5.exd5 Nxd5
pfeile: [%cal Gf3e5] [%csl Yd5]
text: Der Springer steht gut auf d5. Dein Ziel ist nun e5, denn kein d-Bauer kann ihn mehr stützen.
```

## Langfristige Chancen
Tauscht Schwarz deinen Läufer auf e6, bekommt er Doppelbauern.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.Nc3 Bc5 4.d3 d6 5.h3 Be6 6.Bxe6 fxe6 7.Na4
pfeile: [%cal Ga4c5] [%csl Ye5,Ye6]
text: Der Springer tauscht nun den Läufer c5. Die Doppelbauern e5 und e6 bleiben Schwarz.
```

## Risiken
Sobald Schwarz rochiert hat, ist ein früher Angriff auf f7 nur noch Zeitverlust.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.d3 Be7 4.Nf3 O-O 5.Ng5
pfeile: [%cal Gg5f7,Gc4f7,Rf8f7]
text: Zwei Angreifer, aber neben dem König deckt jetzt auch der Turm f8. Der Springer muss bald zurück.
```

## Praxis statt Engine
Die Engine sieht Gleichstand. Bis 1800 Elo vergessen aber viele den Bauern e5, wenn ihr Läufer auf c5 steht, und f7 fällt gleich mit.

```brett
züge: 1.e4 e5 2.Bc4 Bc5 3.Nf3 Nf6 4.Nxe5 Nc6 5.Bxf7+
pfeile: [%cal Ge5f7] [%csl Yf8]
text: Der Springer e5 deckt den Läufer f7. Der König muss ziehen, meist nach f8, und darf nie mehr rochieren.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Lc4 Sf6 3.d4 Sc6 4.d5: **4...Sd4?** Antwort: **5.c3 Sxe4 6.cxd4** (+5,2 für dich, Häufigkeit etwa 47 %). Der Springer hat kein sicheres Feld, auf b5 schlägt ihn der Lc4.
- Nach 1.e4 e5 2.Lc4 Df6 3.Sf3 Dg6 4.0-0: **4...d5?** Antwort: **5.Sxe5** (+6,1 für dich, Häufigkeit etwa 11 %). Der Springer greift die Dame an, danach fällt auch d5.
- Nach 1.e4 e5 2.Lc4 Sf6 3.d4 d6 4.dxe5 dxe5 5.Lxf7+ Kxf7 6.Dxd8: **6...Sxe4?** Antwort: **7.Dd5+ Le6 8.Dxe4** (+9,2 für dich, Häufigkeit etwa 13 %). Doppelangriff auf König und Se4.
- Nach 1.e4 e5 2.Lc4 Sf6 3.d4 Sc6 4.d5 Sa5 5.Ld3: **5...Lc5?** Antwort: **6.c3** (+2,6 für dich, Häufigkeit etwa 22 %). Es droht b4 mit Gabel auf Läufer und Springer.
