> Statt e5 zu decken, greifst du e4 an. Nimmst du den Bauern, kehrt dein Springer mit Tempo nach d6 zurück. Dann schließt der Läufer auf e7 die e-Linie, und du stehst fest.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 5.Re1 Nd6
pfeile: [%cal Gd6b5,Gf8e7]
text: Der Springer greift den Läufer b5 an. Danach stellt sich dein Läufer auf e7 vor den König.
```

## 1. Gegenangriff statt Verteidigung
Weiß greift den Springer c6 an, den Verteidiger von e5. Noch droht nichts, also greifst du selbst an.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6
pfeile: [%cal Rb5c6,Gf6e4]
text: Der Läufer drückt auf c6. Dein Springer greift dafür e4 an, und dieser Bauer ist ungedeckt.
```

### Was wäre, wenn Weiß tauscht und e5 nimmt?
Dann holst du den Bauern mit der Dame zurück, weil e4 immer noch ungedeckt ist.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.Bxc6 dxc6 5.Nxe5 Qd4
pfeile: [%cal Gd4e5,Gd4e4]
text: Die Dame greift den Springer e5 und den Bauern e4 zugleich an.
```

## 2. Nehmen und zurückkehren
Rochiert Weiß, nimmst du e4. Du willst den Bauern nicht behalten, sondern bekommst dafür einfache, sichere Figuren.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4
pfeile: [%cal Rf1e1,Ge4d6]
text: Der Turm greift bald von e1 an. Dein Springer weicht dann nach d6 aus und greift dabei den Läufer b5 an.
```

### Was wäre, wenn du gierig auf d4 nimmst?
Dann öffnest du die e-Linie, während dein König noch auf ihr steht.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 5.d4 exd4 6.Re1
pfeile: [%cal Re1e4] [%csl Ye8]
text: Der Turm greift den Springer e4 an. Wegen des Königs auf e8 darf der Springer nicht weg.
```

## 3. Die e-Linie schließen
Nach dem Turmzug fällt e5, und die Linie zu deinem König ist fast offen. Darum stellst du zuerst den Läufer nach e7.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 5.Re1 Nd6 6.Nxe5 Be7
pfeile: [%cal Ge8g8] [%csl Ye7]
text: Der Läufer auf e7 schützt deinen König vor dem Turm e1. Als Nächstes rochierst du.
```

### Was wäre, wenn du zuerst den Läufer b5 nimmst?
Dann kostet dich ein Abzugsschach die Dame.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 5.Re1 Nd6 6.Nxe5 Nxb5 7.Nxc6+
pfeile: [%cal Re1e8,Rc6d8]
text: Der Springer zieht weg, und der Turm gibt Schach. Zugleich greift der Springer von c6 deine Dame an.
```

## 4. Die Berliner Mauer
Spielt Weiß d4 und tauscht, verschwinden die Damen. Du darfst nicht mehr rochieren, aber ohne Damen ist dein König kaum anzugreifen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 5.d4 Nd6 6.Bxc6 dxc6 7.dxe5 Nf5 8.Qxd8+ Kxd8
pfeile: [%cal Gd8e8] [%csl Yf5]
text: Der König geht nach e8 und macht die d-Linie frei. Der Springer auf f5 bremst die weißen Bauern.
```

### Was wäre, wenn Weiß g4 spielt?
Der Bauer vertreibt deinen Springer, wird aber selbst zum Ziel. ...h5 ist die richtige Antwort.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 5.d4 Nd6 6.Bxc6 dxc6 7.dxe5 Nf5 8.Qxd8+ Kxd8 9.h3 Ke8 10.g4 Ne7 11.Nc3 h5
pfeile: [%cal Gh5g4,Ge7d5]
text: h5 greift g4 an. Der Springer e7 bekommt mit d5 ein starkes Feld in der Mitte.
```

## Welcher Plan wann?
Schau, was Weiß mit seinem Bauern e4 macht.
### Er deckt ihn mit d3
Dann gibt es nichts zu holen. Du entwickelst den Läufer nach c5, rochierst und bereitest ...d5 vor.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.d3 Bc5 5.O-O d6 6.c3 O-O 7.h3 a6 8.Ba4 Ba7 9.Re1 b5 10.Bc2 d5
pfeile: [%cal Gd5e4,Ga7f2]
text: Dein König steht sicher, jetzt greift d5 den Bauern e4 an. Der Läufer zielt von a7 auf f2.
```

### Er deckt ihn mit dem Springer c3
Dann springst du sofort nach d4.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.Nc3 Nd4
pfeile: [%cal Gd4b5,Gd4f3]
text: Der Springer greift den Läufer b5 an und bietet auf f3 den Tausch an.
```

### Er spielt sofort d4
Dann tauschst du auf d4 und stellst den Läufer nach e7. Auf e5 springt dein Springer nach e4.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.d4 exd4 5.O-O Be7 6.e5 Ne4
pfeile: [%csl Ye4,Ye7]
text: Der Springer steht auf e4 in der Mitte. Der Läufer auf e7 hält hinter ihm die e-Linie geschlossen.
```

### Er lässt dir den Läufer b5
Nach d4 und dem Schlagen auf e5 nimmst du ihn. Dein Springer steht dort unsicher, also gibst du ihn für schnelle Entwicklung zurück.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 5.d4 Nd6 6.dxe5 Nxb5 7.a4
pfeile: [%cal Ra4b5,Gd7d6]
text: a4 greift den Springer b5 an. Rette ihn nicht, sondern greife mit d6 den Bauern e5 an und entwickle dich.
```

## Bauernstruktur und Hebel
Auf c6 schlägst du meist mit dem d-Bauern zurück. So sind deine Läufer frei, und ...c5 wird zum Hebel.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 5.Bxc6 dxc6 6.Nxe5 Be7 7.d4 O-O 8.Nc3 Nxc3 9.bxc3 c5
pfeile: [%cal Gc5d4]
text: c5 greift den Bauern d4 an, die Stütze des Springers e5.
```

## Was Weiß will
In der Mauer hat er am Königsflügel vier Bauern gegen drei. Er will sie vorrücken und einen Freibauern bilden.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 5.d4 Nd6 6.Bxc6 dxc6 7.dxe5 Nf5 8.Qxd8+ Kxd8 9.h3 Ke8 10.g4
pfeile: [%cal Rg4f5] [%csl Ye5,Yf2]
text: g4 vertreibt den Springer f5. Danach soll der Bauer f2 vorgehen und e5 unterstützen.
```

## Stärken
Nach dem Turmzug nach e1 bekommst du eine Stellung ohne jede Schwäche.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 5.Re1 Nd6 6.Nxe5 Be7 7.Bf1 Nxe5 8.Rxe5 O-O 9.d4 Bf6 10.Re1 Re8
pfeile: [%cal Ge8e1,Gf6d4]
text: Dein Turm steht dem auf e1 gleichwertig gegenüber. Der Läufer f6 greift d4 an.
```

## Schwächen
In der Mauer steht dein König zwischen den Türmen. Es dauert, bis sie zusammenspielen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 5.d4 Nd6 6.Bxc6 dxc6 7.dxe5 Nf5 8.Qxd8+ Kxd8 9.Rd1+ Ke8
pfeile: [%csl Ya8,Ye8,Yh8]
text: Der König auf e8 trennt die Türme auf a8 und h8. Weiß hat seinen Turm schon auf d1.
```

## Langfristige Chancen
In der Mauer behältst du beide Läufer. Öffnet sich die Stellung, werden sie stärker als ein Läufer und ein Springer.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 5.d4 Nd6 6.Bxc6 dxc6 7.dxe5 Nf5 8.Qxd8+ Kxd8 9.Nc3 Ke8 10.h3 h5 11.Bf4 Be7 12.Rad1 Be6
pfeile: [%cal Ge6a2] [%csl Ye6,Ye7]
text: Deine Läufer auf e6 und e7 decken beide Farben. Der auf e6 zielt schon auf a2.
```

## Risiken
Auch der Läufer auf e7 braucht Schutz. Kommt die weiße Dame nach e2, deckst du ihn erst mit dem Springer von f5 aus und rochierst dann.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 5.Re1 Nd6 6.Bxc6 dxc6 7.Nxe5 Be7 8.Qe2 O-O 9.Nxc6
pfeile: [%cal Rc6e7,Re2e7]
text: Springer und Dame greifen e7 an. Schlägst du auf c6, nimmt die Dame e7, und du hast einen Bauern verloren.
```

## Praxis statt Engine
Stockfish sieht fast überall Ausgleich, etwa +0,1 für Weiß. Deine Gegner scheitern oft daran, dass sie e5 zu früh nehmen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 5.Qe2 Nd6 6.Nxe5 Nd4
pfeile: [%cal Gd4e2,Gd4b5]
text: Der Springer d4 greift die Dame e2 und den Läufer b5 zugleich an.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.d3 Lc5 5.Lxc6 dxc6: **6.Sxe5?** Antwort: **6...Dd4** (+4,4 für dich, Häufigkeit etwa 56 %). Die Dame greift f2 und e5 zugleich an.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.d3 Lc5 5.Sxe5 Sxe5 6.d4 c6: **7.dxe5?** Antwort: **7...Sxe4** (+2,3 für dich, Häufigkeit etwa 31 %). Der Lb5 hängt, und auf f2 droht ein Schach.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.0-0 Sxe4 5.De2 Sd6: **6.Sxe5?** Antwort: **6...Sd4** (+1,2 für dich, Häufigkeit etwa 41 %). Dame und Läufer sind angegriffen.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.0-0 Sxe4 5.De2 Sd6 6.Sxe5 Sd4: **7.Sc6+?** Antwort: **7...Sxe2+** (+7,5 für dich, Häufigkeit etwa 28 %). Du nimmst die Dame mit Schach.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.0-0 Sxe4 5.Sc3 Sxc3: **6.dxc3?** Antwort: **6...d6** (+1,6 für dich, Häufigkeit etwa 74 %). Du behältst den Mehrbauern.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.0-0 Sxe4 5.d4 Sd6 6.dxe5 Sxb5: **7.Te1?** Antwort: **7...a5** (+2,3 für dich, Häufigkeit etwa 18 %). Dein Springer hat jetzt das Feld a7.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.0-0 Sxe4 5.d4 Sd6 6.Te1 Sxb5 7.Sxe5 Le7: **8.Sxc6?** Antwort: **8...dxc6** (+4,6 für dich, Häufigkeit etwa 32 %). Die e-Linie ist zu, du hast eine Figur mehr.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.Sc3 Sd4 5.Sxd4 exd4 6.e5 dxc3 7.exf6 Dxf6 8.dxc3 De5+: **9.Le3?** Antwort: **9...Dxb5** (+5,0 für dich, Häufigkeit etwa 33 %). Der Lb5 war ungedeckt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.Sc3 Sd4 5.Lc4 Lc5 6.Sxe5 De7: **7.Lxf7+?** Antwort: **7...Kf8** (+1,4 für dich, Häufigkeit etwa 26 %). Läufer und Springer hängen.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.d4 exd4 5.Sxd4 Sxe4: **6.Sxc6?** Antwort: **6...dxc6** (+1,5 für dich, Häufigkeit etwa 30 %). Der Lb5 hängt, und der Mehrbauer bleibt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.d4 exd4 5.Sxd4 Sxe4 6.Sxc6 dxc6: **7.Lc4?** Antwort: **7...Dxd1+** (+6,7 für dich, Häufigkeit etwa 8 %). Danach schlägt dein Springer auf f2 und greift König und Turm an.
