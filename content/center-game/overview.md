> Deine Dame holt d4 zurück und geht nach e3. Dort deckt sie e4 und macht den Weg zur langen Rochade frei. Erst wenn der König die e-Linie verlassen hat, greifst du an.

```brett
züge: 1.e4 e5 2.d4 exd4 3.Qxd4 Nc6 4.Qe3 Nf6 5.Nc3 Bb4 6.Bd2 O-O 7.O-O-O
pfeile: [%cal Gc3e4,Ge3e4] [%csl Yc1]
text: Springer und Dame decken e4. Der König auf c1 steht nicht mehr hinter der Dame.
```

## 1. Die Dame geht nach e3
Die Dame auf d4 wird angegriffen und kostet dich einen Zug. Darum muss ihr neues Feld etwas leisten.

```brett
züge: 1.e4 e5 2.d4 exd4 3.Qxd4 Nc6
pfeile: [%cal Rc6d4,Gd4e3]
text: Der Springer greift die Dame an. Von e3 aus deckt sie e4, und d1 bleibt frei für den Turm.
```

### Warum nicht zurück nach d1?
Dann hast du zwei Damenzüge gemacht und nichts dafür bekommen.

```brett
züge: 1.e4 e5 2.d4 exd4 3.Qxd4 Nc6 4.Qd1
pfeile: [%csl Yd1,Yc6]
text: Die Dame versperrt auf d1 wieder die lange Rochade. Schwarz hat schon den Springer c6 im Spiel.
```

## 2. e4 sichern
Dein einziger Bauer in der Mitte wird jetzt zum Ziel. Du deckst ihn mit Figuren, die du ohnehin für die lange Rochade ziehen musst.

```brett
züge: 1.e4 e5 2.d4 exd4 3.Qxd4 Nc6 4.Qe3 Nf6 5.Nc3 Bb4 6.Bd2
pfeile: [%cal Gc3e4,Rb4c3,Gd2c3]
text: Der Springer deckt e4, der Läufer b4 greift ihn an. Dein Läufer d2 hebt die Fesselung auf.
```

## 3. Der König verlässt die e-Linie
Nach der Rochade kommt der schwarze Turm nach e8. Dann ist deine Dame nur eine gute Deckung, wenn kein König hinter ihr steht.

```brett
züge: 1.e4 e5 2.d4 exd4 3.Qxd4 Nc6 4.Qe3 Nf6 5.Nc3 Bb4 6.Bd2 O-O 7.O-O-O Re8
pfeile: [%cal Re8e4,Ge3e4] [%csl Yc1]
text: Der Turm drückt auf e4. Deine Dame hält dagegen und ist nicht gefesselt, denn der König steht auf c1.
```

### Was wäre, wenn du stattdessen Lc4 spielst?
Dann steht der König noch auf e1, und Schwarz nimmt e4.

```brett
züge: 1.e4 e5 2.d4 exd4 3.Qxd4 Nc6 4.Qe3 Nf6 5.Nc3 Bb4 6.Bd2 O-O 7.Bc4 Bxc3 8.Bxc3 Nxe4 9.Qxe4 Re8
pfeile: [%cal Re8e4] [%csl Ye1]
text: Die Dame hat den Springer genommen. Jetzt ist sie an den König e1 gefesselt und geht gegen den Turm verloren.
```

### Was wäre, wenn Schwarz nach deiner Rochade dasselbe versucht?
Dann verliert er einfach eine Figur.

```brett
züge: 1.e4 e5 2.d4 exd4 3.Qxd4 Nc6 4.Qe3 Nf6 5.Nc3 Bb4 6.Bd2 O-O 7.O-O-O Bxc3 8.Bxc3 Nxe4
pfeile: [%cal Ge3e4] [%csl Yc1]
text: Die Dame nimmt den Springer e4. Ein Turm auf e8 fesselt sie nicht mehr, weil der König auf c1 steht.
```

## 4. Angriff am Königsflügel
Du hast lang rochiert, Schwarz kurz. Darum dürfen deine Bauern vor seinem König laufen, ohne deinen zu entblößen.

```brett
züge: 1.e4 e5 2.d4 exd4 3.Qxd4 Nc6 4.Qe3 d6 5.Nc3 Nf6 6.Bd2 Be7 7.O-O-O O-O 8.Qg3
pfeile: [%cal Gg3g7,Gf2f4,Gh2h4]
text: Die Dame zielt auf g7. Dann rücken f-Bauer und h-Bauer nach.
```

### Was wäre, wenn du zuerst Sf3 spielst?
Dann nimmst du deiner Dame den Rückweg.

```brett
züge: 1.e4 e5 2.d4 exd4 3.Qxd4 Nc6 4.Qe3 d6 5.Nc3 Nf6 6.Bd2 Be7 7.O-O-O O-O 8.Qg3 Re8 9.Nf3 Nh5
pfeile: [%cal Rh5g3,Rc8h3] [%csl Yf4]
text: Der Springer greift die Dame an. Der Läufer c8 nimmt ihr h3, der Springer selbst f4: Sie ist gefangen.
```

## Welcher Plan wann?
Schau auf den Läufer f8: Greift er c3 an und damit indirekt e4?
### Er geht nach b4
Dann rochierst du lang und stellst den Läufer nach c4.

```brett
züge: 1.e4 e5 2.d4 exd4 3.Qxd4 Nc6 4.Qe3 Nf6 5.Nc3 Bb4 6.Bd2 O-O 7.O-O-O Re8 8.Bc4
pfeile: [%cal Gc4d5,Gc4f7]
text: Der Läufer bremst den Befreiungszug ...d5 und zielt auf f7.
```

### Er geht nach e7
Dann ist e4 nicht in Gefahr. Du kannst dich ruhig entwickeln und auch kurz rochieren.

```brett
züge: 1.e4 e5 2.d4 exd4 3.Qxd4 Nc6 4.Qe3 Be7 5.Bc4 Nf6 6.Nc3 O-O 7.Nf3 d6 8.O-O
pfeile: [%cal Gc4f7,Gc3e4]
text: Niemand greift den Springer c3 an, darum hält e4. Der Läufer c4 schaut nach f7.
```

### Er will mit ...g6 nach g7
Dann ist der Bauer g6 ein Ziel für deinen h-Bauern.

```brett
züge: 1.e4 e5 2.d4 exd4 3.Qxd4 Nc6 4.Qe3 g6 5.h4
pfeile: [%cal Gh4h5] [%csl Yg6]
text: Der Bauer geht nach h5 und greift g6 an. Du bietest ihn für die offene h-Linie an.
```

### Er spielt zuerst ...Sf6
Dann deckst du e4 mit dem Springer. Kommt danach ...Sc6, hat die Dame ein anderes gutes Feld.

```brett
züge: 1.e4 e5 2.d4 exd4 3.Qxd4 Nf6 4.Nc3 Nc6 5.Qa4
pfeile: [%cal Ga4e4,Gc3e4]
text: Von a4 aus deckt die Dame e4 auf der vierten Reihe. Der Springer hilft mit.
```

## Bauernstruktur und Hebel
Du hast in der Mitte nur e4, Schwarz nur einen Bauern auf d6 oder d7. Dein Hebel ist e5, vorbereitet durch f4.

```brett
züge: 1.e4 e5 2.d4 exd4 3.Qxd4 Nc6 4.Qe3 d6 5.Nc3 Nf6 6.Bd2 Be7 7.O-O-O O-O 8.Qg3 Re8 9.f4
pfeile: [%cal Ge4e5] [%csl Yf6]
text: f4 stützt den Vorstoß e5. Er vertreibt später den Springer f6, den besten Verteidiger des Königs.
```

## Was Schwarz will
Er will ...d5 spielen, bevor dein König sicher steht.

```brett
züge: 1.e4 e5 2.d4 exd4 3.Qxd4 Nc6 4.Qe3 Nf6 5.Nc3 Bb4 6.Bd2 O-O 7.Nge2 d5
pfeile: [%cal Rd5e4] [%csl Ye1]
text: Ein langsamer Zug genügt: d5 greift e4 an und öffnet die Mitte, während dein König noch auf e1 steht.
```

## Stärken
Spielt Schwarz schon im dritten Zug ...d5, hilft dir die Dame in der Mitte sogar.

```brett
züge: 1.e4 e5 2.d4 exd4 3.Qxd4 d5 4.exd5 Nf6 5.Bb5+ c6 6.dxc6
pfeile: [%cal Rd8d4,Gc6b7] [%csl Ya8]
text: Nimmt Schwarz deine Dame, schlägst du auf b7 mit Abzugsschach und danach den Turm a8.
```

## Schwächen
Die frühe Dame kostet Zeit. Deshalb hast du aus der Eröffnung keinen Vorteil.

```brett
züge: 1.e4 e5 2.d4 exd4 3.Qxd4 Nc6 4.Qe3 Nf6
pfeile: [%csl Yc6,Yf6,Ye3]
text: Schwarz hat zwei Springer entwickelt, auf c6 und f6. Bei dir ist nur die Dame auf e3 draußen.
```

## Langfristige Chancen
Deine Bauern sind gesund. Kommt es früh zum Damentausch, stehst du nach ...d5 sogar einen Bauern besser.

```brett
züge: 1.e4 e5 2.d4 exd4 3.Qxd4 d5 4.exd5 Nf6 5.Bb5+ c6 6.dxc6 Nxc6 7.Qxd8+ Kxd8 8.Bg5
pfeile: [%cal Gg5f6] [%csl Yd8,Yc2]
text: Der Bauer c2 ist dein Mehrbauer. Der Läufer fesselt den Springer f6 an den König d8.
```

## Risiken
Zieh die Dame nicht nach g3, solange der Turm e8 auf e4 drückt.

```brett
züge: 1.e4 e5 2.d4 exd4 3.Qxd4 Nc6 4.Qe3 Nf6 5.Nc3 Bb4 6.Bd2 O-O 7.O-O-O Re8 8.Qg3
pfeile: [%cal Re8e4,Rf6e4,Gc3e4]
text: Die Dame deckt e4 nicht mehr. Turm und Springer greifen an, nur noch dein Springer c3 hält dagegen.
```

## Praxis statt Engine
Die Engine sieht Schwarz minimal vorn (−0,2). Auf 500 bis 1800 Elo verliert er aber oft selbst Zeit mit Dame und Springer.

```brett
züge: 1.e4 e5 2.d4 exd4 3.Qxd4 Nc6 4.Qe3 Qe7 5.Nc3 Nf6 6.Bd2 Ne5 7.O-O-O
pfeile: [%cal Gf2f4] [%csl Ye5,Yf8]
text: Der Springer e5 hat schon zweimal gezogen, die Dame sperrt den Läufer f8 ein. Bald vertreibst du den Springer mit f4.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.d4 exd4 3.Dxd4 d5 4.exd5 Sf6 5.Lb5+ c6 6.dxc6: **6...Dxd4?** Antwort: **7.cxb7+ Kd8 8.bxa8=D** (+5,5 für dich, Häufigkeit etwa 50 %). Der Bauer wandelt mit Turmgewinn um.
- Nach 1.e4 e5 2.d4 exd4 3.Dxd4 Sc6 4.De3 De7 5.Sc3 Sf6 6.Ld2: **6...Sb4?** Antwort: **7.0-0-0** (+2,1 für dich, Häufigkeit etwa 13 %). Die Rochade deckt c2, der Springer steht im Leeren.
