> Dein Läufer greift auf b5 den Springer an, der d4 bewacht. Bekommt Schwarz durch den Tausch Doppelbauern, spielst du gegen sie. Sonst baust du mit c3 und d4 die Mitte auf.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.Bb5
pfeile: [%cal Gb5c6] [%csl Yd4,Ye5]
text: Der Springer c6 bewacht d4 und e5. Dein Läufer kann ihn jederzeit schlagen.
```

## 1. Erst den Bewacher angreifen
Schwarz hält d4 mit Bauer und Springer. Statt d4 sofort zu öffnen, nimmst du dir einen der beiden vor.

```brett
züge: 1.e4 c5 2.Nf3 Nc6
pfeile: [%cal Gf1b5,Rc6d4]
text: Der Springer c6 wirkt auf d4. Der Läufer geht nach b5 und macht zugleich f1 für die Rochade frei.
```

### Warum nicht nach c4?
Dort steht der Läufer vor einer Wand und wird bald vertrieben.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.Bc4 e6
pfeile: [%cal Rd7d5] [%csl Yc4]
text: Der Bauer e6 sperrt die Diagonale. Danach greift d5 deinen Läufer auf c4 an.
```

## 2. Der Tausch hinterlässt Doppelbauern
Sobald ...g6 kommt, schlägst du auf c6. Du gibst das Läuferpaar her und bekommst dafür ein festes Ziel.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.Bb5 g6 4.Bxc6 dxc6
pfeile: [%csl Yc5,Yc6]
text: Schwarz hat mit dem d-Bauern genommen. Nun kann ...d6 den Bauern c5 nicht mehr decken.
```

### Was wäre, wenn du jetzt d4 spielst?
Dann tauscht Schwarz seinen Doppelbauern ab, und seine Läufer bekommen freie Linien.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.Bb5 g6 4.Bxc6 dxc6 5.d4 cxd4 6.Qxd4 Qxd4 7.Nxd4
pfeile: [%cal Rf8g7] [%csl Yc6,Yd4]
text: Auf c6 steht nur noch ein gesunder Bauer. Der Läufer kommt nach g7 und greift deinen Springer d4 an.
```

## 3. Darum bleibt die Mitte zu
Läufer brauchen offene Linien, Springer nicht. Mit d3 hältst du alles geschlossen, mit h3 nimmst du dem Läufer c8 sein bestes Feld.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.Bb5 g6 4.Bxc6 dxc6 5.d3 Bg7 6.h3
pfeile: [%csl Yd3,Yg4]
text: d3 stützt e4 und hält die Mitte fest. h3 verhindert, dass ein Läufer von g4 aus deinen Springer fesselt.
```

## 4. Nimmt der b-Bauer, machst du auf
Dann hat Schwarz mehr Bauern für die Mitte und will ...d5. Du bist aber schneller entwickelt, also kommst du ihm mit e5 zuvor.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.Bb5 g6 4.Bxc6 bxc6 5.O-O Bg7 6.Re1 Nf6 7.e5
pfeile: [%cal Ge5f6] [%csl Ye1]
text: e5 greift den Springer f6 an. Der Turm auf e1 deckt den Bauern.
```

## 5. Ohne Doppelbauern bleibt der Läufer
Deckt Schwarz c6 mit dem Läufer oder Springer, bringt der Tausch weniger. Dann ziehst du den Turm nach e1 und den Läufer zurück.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.Bb5 d6 4.O-O Bd7 5.Re1 Nf6 6.c3 a6 7.Bf1
pfeile: [%cal Gd2d4] [%csl Yf1]
text: Der Turm hat f1 frei gemacht, dort steht dein Läufer sicher. Später besetzt d4 mit Hilfe von c3 die Mitte.
```

### Was wäre, wenn er ohne c3 nach a4 ausweicht?
Dann fangen ihn die schwarzen Bauern.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.Bb5 d6 4.O-O Bd7 5.Re1 a6 6.Ba4 b5 7.Bb3 c4
pfeile: [%cal Rc4b3] [%csl Yc2]
text: c4 greift den Läufer an, und er hat kein sicheres Feld. Mit einem Bauern auf c3 wäre c2 frei gewesen.
```

## Welcher Plan wann?
Schau, wie Schwarz deinen Läufer beantwortet.
### Er nimmt mit dem d-Bauern
Du stellst Läufer und Dame hintereinander und tauschst seinen besten Läufer.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.Bb5 g6 4.Bxc6 dxc6 5.d3 Bg7 6.h3 Nf6 7.Nc3 O-O 8.Be3 b6 9.Qd2
pfeile: [%cal Ge3h6] [%csl Yg7]
text: Die Dame auf d2 stützt den Läufer. Als Nächstes geht er nach h6 und tauscht den Verteidiger auf g7.
```

### Er nimmt mit dem b-Bauern
Du baust die volle Mitte, bevor er sie bekommt.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.Bb5 g6 4.Bxc6 bxc6 5.O-O Bg7 6.Re1 Nh6 7.c3 O-O
pfeile: [%cal Gd2d4] [%csl Yc3]
text: d4 greift c5 an. Tauscht Schwarz, nimmt der Bauer c3 zurück, und du hast zwei Bauern in der Mitte.
```

### Er deckt c6 mit dem Springer auf e7
Sein Königsflügel braucht dann länger. Du öffnest die Mitte.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.Bb5 e6 4.O-O Nge7 5.Re1 a6 6.Bf1 d5 7.exd5 Nxd5 8.d4
pfeile: [%cal Gd4c5] [%csl Ye8]
text: d4 greift c5 an, während der schwarze König noch auf e8 steht. Du hast schon rochiert.
```

### Er spielt d6 und tauscht auf d7
Das ist die Moskauer Variante. Ohne Doppelbauern spielst du auf Raum, mit c3 und d4.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.Bb5+ Bd7 4.Bxd7+ Qxd7 5.O-O g6 6.c3 Bg7 7.d4 cxd4 8.cxd4 Nf6 9.Nc3 O-O 10.h3
pfeile: [%csl Yd4,Ye4,Yg4]
text: Deine Bauern auf d4 und e4 beherrschen die Mitte. h3 hält den Springer f6 von g4 fern.
```

## Bauernstruktur und Hebel
Nimmt der d-Bauer auf c6, hängt c5 an einem einzigen Bauern: b6. Genau den greifst du mit dem a-Bauern an.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.Bb5 g6 4.Bxc6 dxc6 5.d3 Bg7 6.h3 e5 7.Be3 b6 8.a4
pfeile: [%cal Ga4a5] [%csl Yb6,Yc5]
text: Lässt Schwarz a5 zu, greift der Bauer b6 an. Tauscht er dort, verliert c5 seine Stütze.
```

## Was Schwarz will
Er hält mit ...e5 dagegen und sucht für seinen Springer das Feld d4.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.Bb5 g6 4.Bxc6 dxc6 5.d3 Bg7 6.h3 Nf6 7.Nc3 Nd7 8.Be3 e5 9.Qd2
pfeile: [%cal Rd7f8] [%csl Ye6,Yd4]
text: Der Springer will über f8 und e6 nach d4. Dort kann ihn nur noch der Bauer c2 vertreiben.
```

## Stärken
Du rochierst schon im vierten Zug. Darum kannst du früh angreifen, wenn Schwarz ungenau spielt.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.Bb5 e6 4.O-O Nf6 5.e5
pfeile: [%cal Ge5f6] [%csl Yg1]
text: Dein König steht sicher auf g1, und e5 vertreibt schon den Springer f6.
```

## Schwächen
Nach dem Tausch auf c6 fehlt dir der Läufer für die hellen Felder. Öffnet sich die Stellung, spürst du das.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.Bb5 g6 4.Bxc6 dxc6 5.d3 Bg7
pfeile: [%cal Rg7b2] [%csl Yc8,Yc1]
text: Schwarz hat noch beide Läufer, auf c8 und g7. Du hast nur den auf c1, und b2 steht schon unter Druck.
```

## Langfristige Chancen
Spielt Schwarz ...e5, kann kein Bauer mehr d5 decken. Das bleibt bis ins Endspiel so.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.Bb5+ Nd7 4.d4 Nf6 5.Nc3 cxd4 6.Qxd4 e5 7.Qd3 h6 8.Nd2 Be7 9.Nc4
pfeile: [%cal Gc3d5] [%csl Yd6]
text: Der Springer c3 kann später nach d5. Der andere drückt von c4 aus auf den schwachen Bauern d6.
```

## Risiken
Auf b5 steht der Läufer zunächst ohne Deckung. Achte auf die Dame.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.Bb5 Qb6
pfeile: [%cal Rb6b5,Gb1c3]
text: Die Dame greift den Läufer b5 an. Der Springer deckt ihn von c3 aus und entwickelt sich dabei.
```

## Praxis statt Engine
Stockfish gibt dir etwa +0,3. Du umgehst damit Najdorf, Drachen und Sweschnikow und brauchst Pläne statt langer Varianten.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.Bb5 a6 4.Bxc6 dxc6 5.d3 e5
pfeile: [%cal Gf3e5] [%csl Yd3]
text: Ein typischer Fehler: e5 ist ungedeckt. Weil d3 schon e4 deckt, gewinnst du den Bauern ohne Gegenschlag.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.Sf3 Sc6 3.Lb5 Sf6 4.Sc3 e6 5.0-0 Le7 6.e5 Sg4 7.Lxc6: **7...dxc6?** Antwort: **8.d3** (+1,9 für dich, Häufigkeit etwa 25 %). Der Springer g4 hat kaum Rückwege.
- Nach 1.e4 c5 2.Sf3 Sc6 3.Lb5 Sd4 4.Sxd4 cxd4 5.0-0 e5 6.d3 Ld6 7.f4: **7...exf4?** Antwort: **8.e5** (+2,2 für dich, Häufigkeit etwa 19 %). Der Läufer muss weg, dann kommt Dg4.
- Nach 1.e4 c5 2.Sf3 Sc6 3.Lb5 a6 4.Lxc6 dxc6 5.d3 e5 6.Sxe5: **6...Dd4?** Antwort: **7.Sf3** (+2,5 für dich, Häufigkeit etwa 16 %). Du ziehst mit Angriff auf die Dame zurück.
- Nach 1.e4 c5 2.Sf3 Sc6 3.Lb5 a6 4.Lxc6 dxc6 5.d3: **5...e5?** Antwort: **6.Sxe5** (+1,5 für dich, Häufigkeit etwa 5 %). Weil d3 schon steht, gibt es keine Gabel auf e4.
