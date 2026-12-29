> Zeig zuerst nur den Läufer g7 und den Bauern d6. Weiß muss sich festlegen, und du wählst danach den passenden Hebel.

```brett
züge: 1.e4 g6 2.d4 Bg7 3.Nc3 d6
pfeile: [%cal Ge7e5,Gc7c5,Gb7b5]
text: Noch sind e5, c5 und b5 möglich. Welcher Hebel kommt, hängt vom weißen Aufbau ab.
```

## 1. Der Läufer kommt vor dem Springer
Weiß darf d4 und e4 besetzen. Dein Läufer schaut dafür sofort auf d4, weil noch kein Springer im Weg steht.

```brett
züge: 1.e4 g6 2.d4 Bg7
pfeile: [%cal Gg7d4] [%csl Yg8]
text: Die Diagonale bis d4 ist frei. Der Springer wartet auf g8, dort trifft ihn kein Vorstoß.
```

### Warum nicht gleich den Springer nach f6?
Ohne den Bauern auf d6 jagt Weiß ihn sofort weg und gewinnt Raum.

```brett
züge: 1.e4 g6 2.d4 Nf6 3.e5
pfeile: [%cal Re5f6] [%csl Yd6]
text: e5 greift den Springer an. Stünde dein Bauer schon auf d6, könntest du auf e5 schlagen.
```

## 2. Mit ...d6 das Feld e5 bewachen
Darum kommt als Nächstes ...d6. Rückt Weiß trotzdem nach e5 vor, tauschst du dort und greifst mit ...c5 weiter an.

```brett
züge: 1.e4 g6 2.d4 Bg7 3.e5 d6 4.f4 dxe5 5.fxe5 c5
pfeile: [%cal Gc5d4,Gg7e5]
text: c5 greift d4 an. Verschwindet dieser Bauer, hat e5 keinen Halt mehr, und dein Läufer zielt schon dorthin.
```

### Warum nicht sofort selbst ...e5?
Weil deine Figuren noch zu Hause stehen. Weiß tauscht die Damen, und dein König bleibt in der Mitte.

```brett
züge: 1.e4 g6 2.d4 Bg7 3.Nc3 d6 4.Nf3 e5 5.dxe5 dxe5 6.Qxd8+ Kxd8
pfeile: [%cal Rf3g5] [%csl Yf7]
text: Rochieren geht nicht mehr. Der Springer will nach g5 und greift dann f7 an.
```

## 3. Weiß zeigt seinen Plan, du antwortest
Mit Läufer e3 und Dame d2 zielt Weiß auf h6. Jetzt lohnt sich das Warten, denn dein Springer deckt dieses Feld von g8 aus.

```brett
züge: 1.e4 g6 2.d4 Bg7 3.Nc3 d6 4.Be3 a6 5.Qd2 b5 6.Bh6
pfeile: [%cal Gg7h6,Gg8h6]
text: Der Läufer auf h6 geht verloren: Du nimmst ihn, und nimmt die Dame zurück, schlägt dein Springer sie.
```

### Was wäre, wenn du trotzdem früh rochierst?
Das ist spielbar, aber dann kennt Weiß sein Angriffsziel. Du brauchst schnell ...b5 als Gegenangriff.

```brett
züge: 1.e4 g6 2.d4 Bg7 3.Nc3 d6 4.Be3 Nf6 5.Qd2 O-O 6.f3 c6 7.h4
pfeile: [%cal Rh4h5,Re3h6,Gb7b5]
text: Der h-Bauer läuft nach h5, der Läufer will nach h6. Mit b5 suchst du am anderen Flügel dein Spiel.
```

## 4. Raum holen, dann zuschlagen
Solange dein König wartet, rücken a- und b-Bauer vor. Danach folgt ...c5 gegen den Bauern d4.

```brett
züge: 1.e4 g6 2.d4 Bg7 3.Nc3 d6 4.Be3 a6 5.Qd2 b5 6.f3 Nd7 7.Bd3 Bb7 8.Nge2 c5
pfeile: [%cal Gc5d4,Gg7d4]
text: Bauer und Läufer treffen d4 zugleich. Weiß muss tauschen oder die Mitte schließen.
```

## Welcher Plan wann?
Schau, was Weiß neben die Bauern d4 und e4 stellt.
### Er spielt f4
f4 bewacht e5, darum wäre ...e5 falsch. Du greifst von der Seite mit ...c5 an.

```brett
züge: 1.e4 g6 2.d4 Bg7 3.Nc3 d6 4.f4 Nf6 5.Nf3 O-O 6.Bd3 Na6 7.O-O c5
pfeile: [%cal Gc5d4] [%csl Ye5]
text: Auf e5 warten zwei weiße Bauern und ein Springer. Auf d4 triffst du die weichere Stelle.
```

### Er entwickelt ruhig den Springer nach f3
Dann rochierst du, bringst den Läufer nach g4 und spielst ...e5.

```brett
züge: 1.e4 g6 2.d4 Bg7 3.Nc3 d6 4.Nf3 Nf6 5.Be2 O-O 6.O-O Bg4 7.Be3 Nc6 8.Qd2 e5
pfeile: [%cal Gg4f3,Gc6d4,Ge5d4]
text: Der Läufer greift den Springer an, der d4 deckt. Bauer und Springer greifen d4 direkt an.
```

### Er stellt den Läufer nach c4
Steht auch ein Springer auf c3, schlägst du nach der Rochade auf e4. Du bekommst die Figur mit einer Gabel zurück.

```brett
züge: 1.e4 g6 2.Nf3 Bg7 3.d4 d6 4.Nc3 Nf6 5.Bc4 O-O 6.O-O Nxe4 7.Nxe4 d5
pfeile: [%cal Gd5c4,Gd5e4]
text: Der Bauer d5 greift Läufer und Springer zugleich an. Eine der beiden Figuren holst du dir.
```

### Er spielt c4
Dann hat er drei Bauern in der Mitte. Du spielst wie im Königsindischen ...e5, und nach d5 greifst du am Königsflügel an.

```brett
züge: 1.e4 g6 2.d4 Bg7 3.c4 d6 4.Nc3 Nf6 5.Nf3 O-O 6.Be2 e5 7.O-O Nc6 8.d5 Ne7
pfeile: [%cal Gf6d7] [%csl Yf5]
text: Weiß hat die Mitte geschlossen. Der Springer geht nach d7, damit dein f-Bauer nach f5 kann.
```

## Bauernstruktur und Hebel
Nach ...c6 und ...e5 steht deine Mitte fest. Tauscht Weiß auf e5, stehen sich nur noch die e-Bauern gegenüber.

```brett
züge: 1.e4 g6 2.d4 Bg7 3.Nc3 d6 4.Nf3 c6 5.Be2 Nd7 6.O-O e5 7.Re1 Ngf6 8.dxe5 dxe5
pfeile: [%csl Yd5,Ye5]
text: c6 hält den Springer c3 von d5 fern. e5 sichert deinen Anteil an der Mitte.
```

## Was Weiß will
Er will seine Bauern weiterschieben, bevor du sie angreifst.

```brett
züge: 1.e4 g6 2.d4 Bg7 3.Nc3 d6 4.f4 a6 5.Nf3 b5 6.Bd3 Bb7 7.O-O Nd7
pfeile: [%cal Re4e5,Rf4f5]
text: e5 nimmt deinem Springer das Feld f6. Später will Weiß mit f5 deine Königsstellung öffnen.
```

## Stärken
Deine Läufer können beide auf die Mitte zielen, während deine Bauern kaum Angriffspunkte bieten.

```brett
züge: 1.e4 g6 2.d4 Bg7 3.Nc3 d6 4.f4 a6 5.Nf3 b5 6.Bd3 Bb7
pfeile: [%cal Gb7e4,Gg7d4]
text: Der eine Läufer schaut auf e4, der andere auf d4. Weiß muss beide Bauern gedeckt halten.
```

## Schwächen
Weiß hat mehr Platz. Wartest du zu lange mit dem Hebel, stehen sich deine Figuren im Weg.

```brett
züge: 1.e4 g6 2.d4 Bg7 3.Nc3 d6 4.f4 Nf6 5.Nf3 O-O 6.Bd3
pfeile: [%cal Gc7c5] [%csl Yd4,Ye4,Yf4]
text: Weiß besetzt d4, e4 und f4. Mit c5 brichst du diese Front auf, bevor sie vorrückt.
```

## Langfristige Chancen
Je mehr Bauern aus der Mitte verschwinden, desto weiter reicht dein Läufer auf g7.

```brett
züge: 1.e4 g6 2.d4 Bg7 3.Nc3 d6 4.Be3 a6 5.Qd2 b5 6.f3 Nd7 7.Bd3 Bb7 8.Nge2 c5 9.dxc5 dxc5
pfeile: [%cal Gg7c3] [%csl Yb2]
text: d4 ist weg. Der Läufer drückt auf den Springer c3, dahinter liegt b2.
```

## Risiken
Früh angegriffen wird meist f7, denn dieses Feld deckt nur dein König.
### Der Springer auf d7 kommt zu früh
Steht der weiße Läufer auf c4, verstellt der Springer auf d7 deinem Läufer c8 den Blick auf e6. Stell lieber den anderen Springer nach f6.

```brett
züge: 1.e4 g6 2.d4 Bg7 3.Nf3 d6 4.Bc4 Nd7 5.Bxf7+ Kxf7 6.Ng5+
pfeile: [%cal Rg5f7,Rg5e6]
text: Weicht dein König zurück, geht der Springer nach e6 und greift deine Dame an. Sie hat kein Feld mehr.
```

### Das schnelle Matt auf f7
Kommen Läufer und Dame zusammen, hilft ...e6 sofort. Danach schlägst du mit ...d5 zu.

```brett
züge: 1.e4 g6 2.Bc4 Bg7 3.Qf3
pfeile: [%cal Rf3f7,Rc4f7,Ge7e6]
text: Dame und Läufer drohen Matt auf f7. e6 sperrt den Läufer aus.
```

## Praxis statt Engine
Stockfish gibt Weiß etwa +0,4 bis +0,9. Dafür kannst du fast alles mit demselben Anfang beantworten, auch wenn Weiß mit dem d-Bauern beginnt.

```brett
züge: 1.d4 g6 2.Bf4 Bg7 3.e3 d6 4.Nf3 Nf6 5.Bd3 O-O 6.c3 Nbd7 7.Nbd2 e5
pfeile: [%cal Ge5f4,Ge5d4]
text: Gegen den Läufer auf f4 kommt e5 mit doppelter Wirkung: Der Bauer greift f4 und d4 an.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 g6 2.d4 Lg7 3.Sc3 d6 4.Le3 a6 5.Dd2 b5 6.f3 Sd7 7.Ld3 Lb7 8.Sge2 c5: **9.d5?** Antwort: **9...c4** (+2,7 für dich, Häufigkeit etwa 33 %). Der Läufer d3 hat kein Rückzugsfeld.
- Nach 1.e4 g6 2.d4 Lg7 3.Sc3 d6 4.f4 Sf6 5.Sf3 0-0 6.Ld3 Sa6 7.0-0 c5: **8.Le3?** Antwort: **8...Sg4 9.Ld2 cxd4** (+1,9 für dich, Häufigkeit etwa 11 %). Du öffnest das Zentrum mit Angriff auf den Sc3.
