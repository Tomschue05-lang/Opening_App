> Erst aufbauen, dann angreifen: ...Sf6, ...g6, ...Lg7, und der weiße Aufbau wählt deinen Hebel.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Nf3 Bg7
pfeile: [%cal Ge7e5,Gc7c5] [%csl Yd4]
text: Springer und Läufer stehen. Mit e5 oder c5 greifst du jetzt d4 an.
```

## Die Idee
Du überlässt Weiß e4 und d4, um sein Zentrum später anzugreifen. Dein Läufer auf g7 wartet darauf, dass die Diagonale aufgeht.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Nf3 Bg7
pfeile: [%cal Gf6e4] [%csl Yd4,Ye4]
text: Weiß hat die Mitte: d4 und e4 sind deine Ziele. Der Springer greift e4 schon an.
```

## Schritt 1: Aufbau
Der Springer greift von f6 aus e4 an, dann folgen g6 und der Läufer nach g7. Gegen ruhige Aufstellungen rochierst du gleich.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Nf3 Bg7 5.Be2 O-O 6.O-O
pfeile: [%cal Gc8g4,Ge7e5] [%csl Yd4]
text: Der Läufer geht nach g4 und greift den Springer an, der d4 deckt. Danach kommt e5.
```

## Schritt 2: ...Lg4, ...Sc6, ...e5
Erst bekommt d4 Druck, dann folgt der Hebel. So muss sich Weiß entscheiden.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Nf3 Bg7 5.Be2 O-O 6.O-O Bg4 7.Be3 Nc6 8.Qd2
pfeile: [%cal Ge7e5,Gc6d4]
text: Jetzt kommt e5. Bauer und Springer treffen d4 gemeinsam.
```

## Was wäre, wenn Weiß f4 spielt?
f4 stützt e5, deshalb wäre ...e5 zu früh. Du schlägst mit ...c5 gegen d4.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.f4 Bg7 5.Nf3 O-O 6.Be2
pfeile: [%cal Gc7c5,Rf4e5] [%csl Yd4]
text: c5 greift d4 an. Auf e5 würde Weiß einfach mit dem f-Bauern schlagen.
```

## Was wäre, wenn Weiß Lh6 plant?
Du lässt den König noch in der Mitte und spielst ...c6 und ...b5. Der Läufer auf h6 trifft dann keinen rochierten König.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Be3 c6 5.Qd2 b5
pfeile: [%cal Gb5b4,Re3h6] [%csl Ye4]
text: b4 vertreibt den Springer, der e4 deckt. Der Läufer auf h6 trifft keinen rochierten König.
```

## Was wäre, wenn Weiß früh abweicht?
Spielt Weiß f3 oder stellt Läufer oder Springer vor die Dame, ist d4 schwächer gedeckt. Dann kommt sofort ...e5.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Bd3
pfeile: [%cal Ge7e5] [%csl Yd4]
text: Der Läufer steht der Dame im Weg, sie deckt d4 nicht mehr. Also kommt e5.
```

## Welcher Plan wann?
Der Aufbau von Weiß sagt dir, wo du spielst.
### Er spielt h3
Dann spielst du am Damenflügel, denn dein Läufer darf nicht nach g4.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Nf3 Bg7 5.h3 O-O 6.Be3
pfeile: [%cal Ga7a6,Gb7b5]
text: a6 bereitet b5 vor. Danach rollen deine Bauern gegen den Springer c3.
```

### Er spielt g3
Dann nimmst du dir die Mitte mit e5.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.g3 Bg7 5.Bg2 O-O 6.Nge2 e5 7.O-O c6 8.a4 a5 9.h3 Na6
pfeile: [%cal Ge5d4,Ga6b4]
text: e5 drückt auf d4. Der Springer bekommt dank a5 den sicheren Platz b4.
```

### Er schließt mit d5
Dann greifst du die Spitze seiner Kette an.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Nf3 Bg7 5.Be2 O-O 6.O-O Bg4 7.Be3 Nc6 8.d5 Bxf3 9.Bxf3 Ne5 10.Be2 c6
pfeile: [%cal Gc6d5,Ge5c4]
text: c6 greift d5 an. Der Springer auf e5 hat dahinter das Feld c4 im Blick.
```

## Struktur und Hebel
...e5 und ...c5 greifen d4 an, ...b5 und ...b4 treffen den Sc3. Zieht Weiß d5, greifst du die Spitze an.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.f4 Bg7 5.Nf3 O-O 6.Be2 c5 7.d5
pfeile: [%cal Ge7e6] [%csl Yd5]
text: e6 greift d5 an und öffnet die e-Linie.
```

## Was der Gegner will
Weiß will e5, f5 oder mit dem Läufer auf h6 und dem h-Bauern deinen König angreifen. Antworte in der Mitte.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.f4 Bg7 5.Nf3 O-O
pfeile: [%cal Re4e5,Rf4f5] [%csl Yf6]
text: Weiß will nach e5 oder f5. Greift e5 deinen Springer f6 an, tauschst du zuerst.
```

## Stärken
Geht die Mitte auf, stehen deine Figuren sofort gut.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Nf3 Bg7 5.Be2 O-O 6.O-O Bg4 7.Be3 Nc6 8.Qd2 e5 9.dxe5 dxe5 10.Qxd8 Raxd8 11.Rfd1 Bxf3 12.Bxf3 Nd4
pfeile: [%cal Gd4c2,Gd4f3]
text: Der Springer auf d4 greift c2 und den Läufer f3 an.
```

## Schwächen
Weiß hat am Anfang mehr Raum.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Nf3 Bg7 5.Be2 O-O 6.O-O
pfeile: [%cal Ge7e5,Gc7c5] [%csl Yd4]
text: Greifst du d4 nicht bald mit e5 oder c5 an, stehst du eng.
```

## Langfristige Chancen
Rückt Weiß zu weit vor, werden seine Bauern schwach.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.f4 Bg7 5.Nf3 O-O 6.e5 dxe5 7.fxe5 Nd5 8.Nxd5 Qxd5 9.Be3 c5 10.dxc5 Qe4
pfeile: [%cal Gg7e5,Ge4e5]
text: Dame und Läufer greifen den vorgerückten Bauern e5 an.
```

## Risiken
Weiß will die h-Linie öffnen. Antworte in der Mitte, nicht am Rand.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.f4 Bg7 5.Nf3 O-O 6.e5 Nfd7 7.h4 c5 8.h5
pfeile: [%cal Rh5g6,Gc5d4] [%csl Yh1]
text: Der h-Bauer greift g6 an, dahinter wartet der Turm h1. Du schlägst sofort auf d4 zurück.
```

## Praxis statt Engine
Objektiv steht Weiß etwas besser. Dafür spielst du gegen alles denselben Aufbau und kennst die Pläne besser als viele Gegner.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.f4 Bg7
pfeile: [%cal Ge8g8] [%csl Yd6,Yf6,Yg6,Yg7]
text: Das spielst du fast immer: d6, Springer f6, g6, Läufer g7. Dann geht der König nach g8.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 d6 2.d4 Sf6 3.Sc3 g6 4.Lc4 Lg7 5.De2 Sc6 6.e5 Sxd4: **7.Dd3?** Antwort: **7...dxe5** (+6,6 für dich, Häufigkeit etwa 58 %). Du hast jetzt zwei Bauern mehr.
- Nach 1.e4 d6 2.d4 Sf6 3.Sc3 g6 4.Le3 c6 5.Dd2 b5 6.Lh6 b4: **7.Lxf8?** Antwort: **7...bxc3 8.bxc3 Kxf8** (+5,0 für dich, Häufigkeit etwa 38 %). Der Zwischenzug gewinnt eine Figur.
- Nach 1.e4 d6 2.d4 Sf6 3.Sc3 g6 4.Le3 c6 5.Dd2 b5 6.Lh6 b4 7.Sd1 Sxe4: **8.Dxb4?** Antwort: **8...Lxh6** (+8,3 für dich, Häufigkeit etwa 33 %). Die Dame hat die Deckung von h6 aufgegeben.
- Nach 1.e4 d6 2.d4 Sf6 3.Sc3 g6 4.Le3 c6 5.Dd2 b5 6.Lh6 Lxh6 7.Dxh6 b4: **8.Dg7?** Antwort: **8...Tg8 9.Dh6 bxc3** (+7,5 für dich, Häufigkeit etwa 17 %). Der Springer c3 fällt.
