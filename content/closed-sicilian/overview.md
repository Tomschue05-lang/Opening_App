> Du lässt d4 liegen und hältst e4 mit d3 und dem Läufer g2 fest. Weil die Mitte zu bleibt, kannst du deine Bauern am Königsflügel vorschieben.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.d3 d6 6.f4 e6 7.Nf3 Nge7 8.O-O O-O
pfeile: [%cal Gg3g4] [%csl Yf5]
text: Die Mitte ist ruhig. Nach g4 kann der f-Bauer mit Rückhalt nach f5 gehen.
```

## 1. Kein Tausch auf d4
Schwarz spielt ...c5, um seinen Flügelbauern gegen deinen d-Bauern zu tauschen. Diesen Tausch gibst du ihm nicht, also bleibt die c-Linie zu.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.g3 g6
pfeile: [%csl Yc5,Yd4]
text: Auf d4 steht nichts zum Schlagen. Der Bauer c5 bleibt stehen und versperrt seinen eigenen Schwerfiguren die Linie.
```

### Was wäre, wenn du doch d4 spielst?
Dann verlierst du einen Bauern, denn deine Dame darf nicht zurückschlagen.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.d4 cxd4
pfeile: [%cal Rd4c3,Rc6d4]
text: Der Bauer d4 greift deinen Springer an. Schlägt ihn die Dame, nimmt der Springer c6 sie.
```

## 2. e4 fest machen
Ohne d4 hängt alles an e4. Mit g3, dem Läufer auf g2 und d3 steht dieser Bauer so sicher, dass du ihn vergessen darfst.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.d3 d6
pfeile: [%cal Gg2e4,Gd3e4,Gc3e4]
text: Läufer, Bauer und Springer decken e4. Schwarz kann die Mitte kaum aufreißen.
```

## 3. Der f-Bauer geht voran
Jetzt hast du Zeit für den Flügel. Spiel f4, bevor der Springer nach f3 geht, sonst steht er dem Bauern im Weg.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.d3 d6 6.f4 e6 7.Nf3
pfeile: [%cal Ge1g1] [%csl Yf4]
text: Der Bauer steht schon auf f4, der Springer dahinter. Nach der Rochade hilft auch der Turm auf der f-Linie.
```

### Was wäre, wenn f5 sofort kommt?
Dann schlägt Schwarz, und du bekommst den Bauern nicht zurück. Erst h3 und g4 geben f5 genug Halt.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.d3 d6 6.f4 e6 7.Nf3 Nge7 8.O-O O-O 9.f5
pfeile: [%cal Re6f5] [%csl Yg4]
text: Schwarz schlägt mit dem Bauern e6. Stünde deiner schon auf g4, könntest du f5 behaupten.
```

### Was wäre, wenn du lang rochierst?
Dann läuft dein König dorthin, wo Schwarz seine Bauern vorschiebt.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.d3 d6 6.Be3 Nf6 7.Qd2 O-O 8.Nge2 Rb8 9.O-O-O Ng4
pfeile: [%cal Rg4e3,Rb7b5] [%csl Yc1]
text: Schwarz tauscht deinen Läufer e3 und stürmt mit b5 gegen den König auf c1. Rochiere kurz.
```

### Was wäre, wenn der Springer nach g4 springt?
Er will deinen Läufer e3 tauschen, der für den Angriff wichtig ist. Weiche aus.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.d3 d6 6.Be3 Nf6 7.Qd2 O-O 8.Nge2 Rb8 9.O-O Ng4
pfeile: [%cal Rg4e3,Ge3f4]
text: Der Läufer geht nach f4. Danach vertreibst du den Springer mit h3.
```

## Welcher Plan wann?
Schau zuerst, wo der schwarze Königsspringer steht und ob ...d5 kommt.
### Er steht auf e7
Dann ist f4 dein Zug, und der Springer unterstützt es von f3 aus.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.d3 d6 6.f4 e6 7.Nf3 Nge7 8.O-O O-O 9.Be3
pfeile: [%cal Gh2h3,Gg3g4]
text: Mit h3 bereitest du g4 vor. Der Springer e7 wartet hinter f5, also brauchst du dort Verstärkung.
```

### Er steht auf f6
Dann stellst du Läufer und Dame hintereinander und tauschst den Verteidiger des Königs.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.d3 d6 6.Be3 Nf6 7.Qd2 O-O
pfeile: [%cal Ge3h6] [%csl Yg7]
text: Die Dame d2 deckt den Läufer auf h6. Er tauscht den Läufer g7, der die Felder um den König schützt.
```

### Schwarz spielt ...d5
Dann tauschst du dort, und dein Läufer g2 bekommt eine offene Diagonale. Geht der Bauer weiter nach d4, wird er dein Ziel.

```brett
züge: 1.e4 c5 2.Nc3 e6 3.g3 d5 4.exd5 exd5 5.Bg2 d4 6.Nce2 Nc6 7.d3 Nf6 8.Nf3
pfeile: [%cal Gf3d4,Ge2d4]
text: Beide Springer greifen d4 an. Der Bauer steht weit vorn und braucht ständig Schutz.
```

### Schwarz greift e4 mit dem Springer an
Dann schiebst du e5 und darfst danach doch d4 spielen, denn Schwarz hat Zeit verloren.

```brett
züge: 1.e4 c5 2.Nc3 Nf6 3.e5 Ng8 4.d4
pfeile: [%cal Gd4c5] [%csl Ye5,Yg8]
text: Der Springer musste vor e5 zurück nach g8. Du öffnest die Mitte, während er wieder zu Hause steht.
```

### Schwarz spielt früh ...d6
Dann geht es auch ohne g3: f4, Springer f3, und der Läufer kommt nach c4.

```brett
züge: 1.e4 c5 2.Nc3 d6 3.f4 Nc6 4.Nf3 g6 5.Bc4 Bg7 6.O-O e6 7.d3 Nge7 8.Qe1
pfeile: [%cal Ge1h4] [%csl Yc4]
text: Ohne g3 ist der Weg der Dame nach h4 frei. Der Läufer steht dafür auf c4 statt auf g2.
```

## Bauernstruktur und Hebel
Dein Hebel ist immer f4. Gegen ...e5 trifft er sofort einen Bauern.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.g3 e5 4.Bg2 d6 5.d3 Nge7 6.Be3 g6 7.Qd2 Bg7 8.Nge2 O-O 9.O-O
pfeile: [%cal Gf2f4] [%csl Ye5]
text: f4 greift e5 an. Tauschst du dort, öffnet sich die f-Linie für deinen Turm.
```

## Was Schwarz will
Er greift am Damenflügel an, so wie du am Königsflügel. Sein erstes Ziel ist dein Springer c3.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.d3 d6 6.Be3 Nf6 7.Qd2 O-O 8.Nge2 Rb8 9.O-O b5
pfeile: [%cal Rb5b4] [%csl Yc3]
text: b4 vertreibt den Springer von c3. Er geht nach d1 und bleibt dort in der Nähe deines Königs.
```

## Stärken
Dein ruhiger Aufbau verleitet Schwarz dazu, c5 zu vergessen. Schau nach dem Zug des Läufers nach e3 jedes Mal dorthin.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.g3 e6 4.Bg2 Nge7 5.d3 g6 6.Be3 Bg7
pfeile: [%cal Ge3c5]
text: Ohne d6 ist c5 ungedeckt. Der Läufer nimmt den Bauern umsonst.
```

## Schwächen
Du überlässt Schwarz das Feld d4, und dort steht sein Springer gut.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.g3 e5 4.Bg2 d6 5.d3 Nge7 6.Be3 g6 7.Qd2 Bg7 8.Nge2 O-O
pfeile: [%cal Rc6d4] [%csl Yc3]
text: Dein Springer auf c3 versperrt dem c-Bauern den Weg. Darum kannst du d4 nicht einfach mit c3 bewachen.
```

## Langfristige Chancen
Ist der Läufer g7 getauscht, fehlt dem schwarzen König auf Dauer ein Verteidiger.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.d3 d6 6.Be3 Nf6 7.Qd2 O-O 8.Bh6 Bxh6 9.Qxh6
pfeile: [%csl Yg7,Yh6]
text: Deine Dame steht auf h6 direkt vor dem König. Auf g7 fehlt der Läufer, der sie fernhalten könnte.
```

## Risiken
Bist du am Königsflügel zu langsam, bricht dein Damenflügel zuerst ein.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.d3 d6 6.f4 e6 7.Nf3 Nge7 8.O-O O-O 9.Be3 Rb8 10.h3 b5
pfeile: [%cal Rb5b4,Rg7c3] [%csl Yb2]
text: b4 vertreibt den Springer. Dann schaut der Läufer g7 durch bis b2.
```

## Praxis statt Engine
Stockfish sieht etwa Gleichstand. Du brauchst kaum Theorie, denn der Aufbau und der Plan bleiben fast immer gleich.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.d3 d6 6.Be3 Nf6 7.Qd2 O-O 8.Nge2 Rb8 9.O-O b5
pfeile: [%cal Gh2h3,Gf2f4] [%csl Yg4]
text: Mit h3 nimmst du dem Springer das Feld g4. Danach kannst du f4 in Ruhe vorbereiten.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.Sc3 d6 3.f4 Sc6 4.Sf3 g6 5.Lc4 Lg7 6.0-0: **6...Lg4?** Antwort: **7.Lxf7+ Kxf7 8.Sg5+ Ke8 9.Dxg4** (+2,6 für dich, Häufigkeit etwa 18 %). Das Abzugsmotiv gewinnt den Läufer g4 zurück.
