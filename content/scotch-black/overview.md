> Nach dem Tausch auf d4 steht der weiße Bauer e4 allein. Du greifst ihn mit ...Sf6 an und willst ihn mit ...d5 auflösen. Dann hast du freies Spiel.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6
pfeile: [%cal Gf6e4,Gd7d5]
text: Der Springer greift e4 an. Mit d5 löst du den Bauern später auf.
```

## 1. Die Mitte ist offen, e4 ist das Ziel
Du nimmst auf d4, der weiße Springer nimmt zurück. Damit fehlt Weiß der d-Bauer, der e4 stützen könnte.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4
pfeile: [%cal Gg8f6] [%csl Ye4]
text: Der Bauer e4 hat gerade keinen Schutz. Mit dem Springer auf f6 greifst du ihn sofort an.
```

### Was wäre, wenn du auf d4 die Springer tauschst?
Dann hilfst du Weiß: Seine Dame steht mitten auf dem Brett und wird kaum noch vertrieben.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nxd4 5.Qxd4
pfeile: [%cal Rd4g7] [%csl Yc6]
text: Die Dame drückt auf g7. Auf c6 fehlt dir der Springer, der sie angreifen könnte.
```

## 2. Weiß tauscht, du bekommst ...d5
Weil e4 hängt, tauscht Weiß oft auf c6. Nimm mit dem b-Bauern zur Mitte hin zurück.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nxc6 bxc6
pfeile: [%cal Gd7d5] [%csl Yc6]
text: Der Bauer auf c6 stützt jetzt den Vorstoß d5. Der Doppelbauer ist dafür ein kleiner Preis.
```

### Was wäre, wenn du mit dem d-Bauern nimmst?
Dann tauscht Weiß die Damen, und deine Rochade ist weg.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nxc6 dxc6 6.Qxd8+
pfeile: [%cal Ge8d8] [%csl Ye4]
text: Dein König muss auf d8 nehmen. Für den Angriff auf e4 mit ...d5 fehlt dir jetzt der Bauer.
```

### Weiß deckt e4 mit dem Läufer
Dann kommt ...d5 sofort.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nxc6 bxc6 6.Bd3 d5
pfeile: [%cal Gd5e4,Gc6d5]
text: d5 greift e4 an. Schlägt Weiß auf d5, nimmst du mit dem Bauern c6 zurück, und der Doppelbauer ist verschwunden.
```

## 3. Weiß weicht mit e5 aus
Rückt der Bauer vor, greift er deinen Springer an. Zieh nicht gleich weg, sondern stell die Dame vor den König.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nxc6 bxc6 6.e5 Qe7
pfeile: [%cal Re5f6,Ge7e5]
text: Deine Dame fesselt den Bauern e5 an den König e1. Er darf den Springer f6 nicht schlagen.
```

## 4. Weiß deckt mit dem Springer
Steht er auf c3, greifst du nicht den Bauern an, sondern seinen Verteidiger.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nc3 Bb4
pfeile: [%cal Gb4c3,Gf6e4]
text: Der Läufer fesselt den Springer c3 an den König. Damit ist e4 wieder ungedeckt.
```

### Was wäre, wenn Weiß jetzt den Läufer nach d3 stellt?
Er deckt e4, versperrt aber seiner Dame den Weg. Du gewinnst eine Figur.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nc3 Bb4 6.Bd3
pfeile: [%cal Gc6d4] [%csl Yd3]
text: Dein Springer schlägt auf d4. Der Läufer auf d3 steht der Dame im Weg, sie kann nicht zurücknehmen.
```

## 5. Die zweite Waffe: ...Df6
Statt e4 kannst du auch den Springer d4 angreifen. Tauscht Weiß dann auf c6, nimmst du hier mit dem d-Bauern: Deine Dame steht nicht mehr auf d8 und kann dort nicht getauscht werden.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Qf6 5.Be3 Bc5
pfeile: [%cal Gc5d4,Gf6d4,Gc6d4]
text: Dame, Läufer und Springer greifen d4 an. Weiß stützt ihn meist mit c3 und nimmt damit seinem Springer b1 das Feld.
```

## Welcher Plan wann?
Schau, ob Weiß auf d4 zurücknimmt. Tut er es nicht, will er schnell angreifen, und du antwortest mit ...d5.
### Er nimmt, tauscht und spielt e5
Dann bleibt dein Springer auf d5 stehen, auch wenn c4 ihn angreift.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nxc6 bxc6 6.e5 Qe7 7.Qe2 Nd5 8.c4 Ba6
pfeile: [%cal Ga6c4] [%csl Yd5]
text: Der Läufer a6 fesselt den Bauern c4 an die Dame e2. Darum darf er den Springer auf d5 nicht schlagen.
```

### Er stellt den Läufer nach c4
Dann greifst du mit ...Sf6 trotzdem e4 an. Auf e5 antwortest du mit einem Gegenangriff.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4 Nf6 5.e5 d5
pfeile: [%cal Re5f6,Gd5c4]
text: e5 greift den Springer f6 an, d5 greift den Läufer c4 an. Nimmt Weiß, nimmst du auch.
```

### Er opfert mit c3 einen Bauern
Du musst ihn nicht nehmen. Mit ...d5 bekommt Weiß keine offenen Linien für seinen Angriff.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.c3 d5 5.exd5 Qxd5 6.cxd4 Bg4
pfeile: [%cal Gg4f3,Gd5d4]
text: Der Bauer d4 steht allein. Deine Dame greift ihn an, der Läufer fesselt seinen Verteidiger f3.
```

## Bauernstruktur und Hebel
Ist ...d5 geglückt und getauscht, hast du die Bauern der Mitte. Dein nächster Hebel ist ...c5.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nxc6 bxc6 6.Bd3 d5 7.exd5 cxd5 8.O-O Be7 9.Re1 O-O
pfeile: [%cal Gc7c5] [%csl Yd5]
text: Der Bauer auf d5 hält die Mitte, c5 nimmt noch mehr Raum. Weiß hat dort keinen Bauern mehr.
```

## Was Weiß will
Er will e5 im richtigen Moment, um deinen Springer vor der Rochade zu vertreiben.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nxc6 bxc6 6.Bd3 d5 7.e5
pfeile: [%cal Re5f6,Gf6g4]
text: e5 greift den Springer an. Geh nach vorn: Von g4 aus greift er e5 und f2 an.
```

## Stärken
Deine Figuren kommen ohne Umwege auf aktive Felder.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nxc6 bxc6 6.Bd3 d5 7.e5 Ng4 8.O-O Bc5
pfeile: [%cal Gc5f2,Gg4f2,Gg4e5]
text: Läufer und Springer greifen f2 an, der Springer dazu e5. Weiß muss sich schon verteidigen.
```

## Schwächen
Gegen e5 stehst du eine Weile unbequem, weil die Dame deinem Läufer den Weg versperrt.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nxc6 bxc6 6.e5 Qe7 7.Qe2 Nd5
pfeile: [%cal Gg7g6] [%csl Ye7,Yf8]
text: Wegen der Dame auf e7 kommt der Läufer f8 nicht heraus. Spiele später g6 und stell ihn nach g7.
```

## Langfristige Chancen
Mit dem Tausch auf c6 hat Weiß dir eine Linie geöffnet. Sie bleibt dir bis ins Endspiel.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nc3 Bb4 6.Nxc6 bxc6 7.Bd3 d5 8.exd5 cxd5 9.O-O O-O 10.Bg5 c6 11.Qf3 Rb8
pfeile: [%cal Gb8b2]
text: Dein b-Bauer ist weg. Sobald der Läufer b4 zieht, drückt der Turm auf den Bauern b2.
```

## Risiken
Weiß kann früh auf f7 opfern. Nimm an, aber lauf nach dem Läuferschach nicht zurück, sondern spiel ...d5.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Ng5 h6 5.Nxf7 Kxf7 6.Bc4+ Ke8 7.Qh5+
pfeile: [%cal Rh5e8,Rc4f7]
text: So nicht: Dame und Läufer jagen den König e8, und f7 ist auch kein Fluchtfeld. Weiß setzt bald matt.
```

## Praxis statt Engine
Stockfish sieht fast Gleichstand (etwa +0,2 für Weiß). In der offenen Stellung gewinnt, wer Drohungen sieht.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Qf6 5.Nf3 Bb4+ 6.c3 Bc5 7.Bd3 Ne5 8.Nxe5 Qxf2#
pfeile: [%cal Gf2e1,Gc5f2]
text: Weiß nahm achtlos den Springer auf e5. Deine Dame setzt den König e1 matt, der Läufer c5 deckt sie auf f2.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.c3 d5: **5.cxd4?** Antwort: **5...dxe4** (+2,3 für dich, Häufigkeit etwa 53 %). Der Bauer greift den Springer f3 an.
- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Sxd4 Df6 5.Sf3 Lb4+ 6.c3 Lc5 7.Ld3 Se5: **8.Lg5?** Antwort: **8...Sxf3+ 9.Dxf3 Dxg5** (+6,9 für dich, Häufigkeit etwa 29 %). Der Läufer g5 verliert seine Deckung.
- Nach 1.e4 e5 2.d4 exd4 3.Sf3 Sc6 4.Lc4 Sf6 5.e5 d5: **6.exf6?** Antwort: **6...dxc4** (+3,3 für dich, Häufigkeit etwa 20 %). Du hast die Figur zurück und einen Bauern mehr.
- Nach 1.e4 e5 2.d4 exd4 3.Sf3 Sc6 4.Lc4 Sf6 5.e5 d5 6.Lb5 Se4 7.Sxd4 Ld7 8.Lxc6 bxc6: **9.f3?** Antwort: **9...Dh4+ 10.g3 Sxg3** (+7,2 für dich, Häufigkeit etwa 16 %). Auf 11.hxg3 folgt 11...Dxh1+.
