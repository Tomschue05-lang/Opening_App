> Weiß greift den Verteidiger von e5 an, aber die Drohung wirkt erst, wenn e4 gedeckt ist. Bis dahin entwickelst du dich. Dann vertreibst du den Läufer mit ...b5 und schlägst mit ...d5 zu.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O
pfeile: [%cal Gc6e5,Gd7d5]
text: Der Springer c6 deckt e5 wieder in Ruhe, denn b5 hat den Läufer vertrieben. Als Nächstes willst du d5.
```

## 1. Eine Drohung, die noch keine ist
Weiß will auf c6 tauschen und danach e5 schlagen. Noch geht das nicht, weil sein Bauer e4 ungedeckt ist.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5
pfeile: [%cal Rb5c6,Rf3e5]
text: Der Läufer greift den Springer c6 an. Fällt der, steht e5 ohne Schutz da.
```

### Was wäre, wenn Weiß sofort nimmt?
Dann holt deine Dame den Bauern zurück.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Bxc6 dxc6 5.Nxe5 Qd4
pfeile: [%cal Gd4e5,Gd4e4]
text: Die Dame greift den Springer e5 und den Bauern e4 zugleich an. Beides kann Weiß nicht retten.
```

## 2. Den Läufer fragen
Weil noch nichts droht, hast du Zeit für ...a6. Weiß muss jetzt tauschen oder zurückweichen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4
pfeile: [%cal Gb7b5,Gg8f6]
text: Dank a6 kannst du den Läufer jederzeit mit b5 vertreiben. Vorher kommt der Springer nach f6 und greift e4 an.
```

### Was wäre, wenn Weiß e4 ungedeckt lässt?
Dann nimmst du den Bauern. Der Turm greift deinen Springer zwar an, aber er kommt rechtzeitig weg.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.c3 Nxe4 7.Re1 Nc5 8.Bc2 e4
pfeile: [%cal Ge4f3]
text: Dein Springer ging über e4 nach c5. Jetzt greift der Bauer e4 den Springer f3 an, und Weiß muss reagieren.
```

## 3. ...b5 genau im richtigen Moment
Mit dem Turm auf e1 ist e4 gedeckt. Jetzt droht der Tausch auf c6 wirklich, darum spielst du ...b5.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1
pfeile: [%cal Re1e4,Ra4c6,Gb7b5]
text: Der Turm deckt e4, also kann der Läufer auf c6 tauschen. Mit b5 kommst du ihm zuvor.
```

### Was wäre, wenn du stattdessen rochierst?
Dann verlierst du e5, und der alte Trick mit der Dame auf d4 bringt den Bauern nicht zurück.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 O-O 7.Bxc6 dxc6 8.Nxe5
pfeile: [%cal Re1e4] [%csl Ye5]
text: Der Springer hat auf e5 einen Bauern gewonnen, und der Turm hält e4 fest.
```

## 4. Der Schlag mit ...d5
e5 ist gedeckt und dein König steht sicher. Spielt Weiß jetzt c3, nimmt er seinem Springer das Feld, und du öffnest die Mitte.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O 8.c3 d5
pfeile: [%cal Gd5e4] [%csl Yb1,Yc1]
text: Der Bauer d5 greift e4 an. Die Figuren auf b1 und c1 stehen noch zu Hause, darum lohnt sich das Bauernopfer.
```

### Was wäre, wenn du im Angriff auf g3 opferst?
Dann verpufft der Angriff. Richtig ist die Dame nach h3, danach kommt der Läufer nach g4.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O 8.c3 d5 9.exd5 Nxd5 10.Nxe5 Nxe5 11.Rxe5 c6 12.d4 Bd6 13.Re1 Qh4 14.g3 Bxg3
pfeile: [%cal Rh2g3]
text: Der Bauer h2 schlägt den Läufer und greift dabei deine Dame an. Du hast eine Figur zu wenig.
```

## Welcher Plan wann?
Schau, was Weiß mit seinem Läufer und mit e4 macht.
### Er bremst ...d5 mit a4 oder h3
Dann baust du ruhig mit ...d6 auf und greifst den Läufer b3 an.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O 8.a4 Bb7 9.d3 d6 10.Nbd2
pfeile: [%cal Gc6a5,Gc7c5]
text: Der Springer greift von a5 den Läufer b3 an. Er macht außerdem den Weg für c5 frei.
```

### Er deckt e4 früh mit d3
Dann drückt kein Turm auf der e-Linie. Dein Läufer darf nach c5 statt nach e7.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.d3 b5 6.Bb3 Bc5
pfeile: [%cal Gc5f2]
text: Von c5 aus zielt der Läufer auf f2, den schwächsten Punkt bei Weiß.
```

### Er tauscht auf c6
Dann schlägst du mit dem d-Bauern zurück. Das öffnet deinem Läufer c8 sofort den Weg.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Bxc6 dxc6 5.O-O Bg4
pfeile: [%cal Gg4f3]
text: Der Läufer fesselt den Springer f3 an die Dame. So verliert e5 seinen Angreifer.
```

### Er spielt d4, bevor der Läufer sicher steht
Nach ...d6 kann das den Läufer kosten. Diese Falle heißt Arche Noah.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 d6 5.d4 b5 6.Bb3 Nxd4 7.Nxd4 exd4 8.Qxd4 c5
pfeile: [%cal Gc5d4,Gc5c4]
text: c5 greift die Dame auf d4 an. Weicht sie aus, sperrt c4 den Läufer b3 ein.
```

## Bauernstruktur und Hebel
Nach dem Tausch auf c6 hast du Doppelbauern, aber freie Läufer. ...f6 sichert e5 dann mit einem Bauern.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Bxc6 dxc6 5.Nc3 f6
pfeile: [%cal Gf6e5,Gc8e6]
text: f6 deckt e5 fest. Der Läufer c8 hat freie Bahn, zum Beispiel nach e6.
```

## Was Weiß will
Er bereitet mit c3 den Vorstoß d4 vor, um e5 anzugreifen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.d3 b5 7.Bb3 O-O 8.c3
pfeile: [%cal Rd3d4,Gd7d6]
text: c3 stützt den Vorstoß nach d4. Mit d6 gibst du e5 vorher einen festen Halt.
```

## Stärken
Stellst du deinen Läufer nach e6, muss Weiß seinen stärksten Läufer oft tauschen. Der Doppelbauer danach hilft dir sogar.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.d3 b5 7.Bb3 O-O 8.c3 d6 9.h3 Be6 10.Bxe6 fxe6
pfeile: [%csl Yd5,Yf5]
text: Der Bauer e6 nimmt den weißen Springern die Felder d5 und f5.
```

## Schwächen
...b5 gewinnt Raum, gibt Weiß aber einen Angriffspunkt. Er greift ihn mit a4 an.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O 8.a4 Bb7
pfeile: [%cal Ra4b5,Gb7a8]
text: a4 greift b5 an. Dein Läufer auf b7 deckt a8, falls sich die a-Linie öffnet.
```

## Langfristige Chancen
Nach dem Tausch auf c6 behältst du beide Läufer. Je offener die Stellung wird, desto stärker werden sie.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Bxc6 dxc6 5.d4 exd4 6.Qxd4 Qxd4 7.Nxd4 Bc5 8.Be3 Nf6 9.f3 Bd7
pfeile: [%csl Yc5,Yd7]
text: Deine Läufer auf c5 und d7 decken Felder beider Farben. Weiß fehlt der Läufer für die weißen Felder.
```

## Risiken
Tausche nach dem Abtausch auf c6 nicht alle Figuren. Das reine Bauernendspiel ist gut für Weiß.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Bxc6 dxc6 5.d4 exd4 6.Qxd4 Qxd4 7.Nxd4
pfeile: [%csl Ye4,Yf2,Yg2,Yh2,Yc6,Yc7]
text: Weiß hat auf e4, f2, g2 und h2 vier Bauern gegen drei. Deine Doppelbauern auf c6 und c7 bilden kaum einen Freibauern.
```

## Praxis statt Engine
Stockfish gibt Weiß nur etwa +0,3. Viele Gegner greifen gierig zu, zum Beispiel beim Läufer auf g4, den du mit ...h5 deckst.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Bxc6 dxc6 5.O-O Bg4 6.h3 h5 7.hxg4 hxg4 8.Nxe5 Qh4
pfeile: [%cal Gh4h1,Gh8h4]
text: Weiß hat den Läufer genommen und damit die h-Linie geöffnet. Deine Dame droht Matt auf h1, der Turm h8 deckt sie.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.Lxc6 dxc6 5.0-0 Lg4 6.h3 h5 7.hxg4 hxg4: **8.Sh2?** Antwort: **8...Dh4** (+7,5 für dich, Häufigkeit etwa 37 %). Es droht Matt auf h2.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.Lxc6 dxc6 5.0-0 Lg4 6.h3 h5 7.d3 Df6: **8.Lg5?** Antwort: **8...Lxf3** (+6,1 für dich, Häufigkeit etwa 31 %). Schlägt die weiße Dame zurück, nimmst du den Läufer auf g5.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.Lxc6 dxc6 5.Sxe5 Dd4: **6.Sxf7?** Antwort: **6...Dxe4+ 7.De2 Dxe2+ 8.Kxe2 Kxf7** (+5,2 für dich, Häufigkeit etwa 12 %). Du tauschst die Damen und gewinnst den Springer.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.La4 Sf6 5.0-0 Le7 6.Te1 b5 7.Lb3 0-0 8.c3 d5 9.exd5 Sxd5 10.Sxe5 Sxe5 11.Txe5 c6 12.d4 Ld6 13.Te1 Dh4 14.g3 Dh3 15.Le3 Lg4: **16.Dd2?** Antwort: **16...Lf3** (Matt, Häufigkeit etwa 31 %). Das Matt auf g2 ist nicht mehr zu verhindern.
