> Du greifst e4 an und willst die Mitte mit ...d5 öffnen. Jeder weiße Plan stellt dir dieselbe Frage: Geht ...d5 sofort, oder musst du es erst vorbereiten?

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6
pfeile: [%cal Gf6e4,Gd7d5]
text: Der Springer greift e4 an. Mit d5 triffst du später den Läufer c4 und den Bauern e4.
```

## 1. Weiß greift f7 an
Dein Springer auf f6 versperrt deiner Dame den Blick auf g5. Darum kann der weiße Springer dorthin, und du musst die Diagonale des Läufers sperren.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5
pfeile: [%cal Rg5f7,Rc4f7,Gd7d5]
text: Springer und Läufer zielen beide auf f7. Der Bauer auf d5 stellt sich dem Läufer in den Weg.
```

### Was wäre, wenn du den Springer mit ...h6 vertreibst?
Er geht nicht zurück, sondern schlägt auf f7.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 h6 5.Nxf7
pfeile: [%cal Rf7d8,Rf7h8]
text: Der Springer greift Dame und Turm an. Dein König darf ihn nicht nehmen, weil der Läufer c4 ihn deckt.
```

## 2. Den Läufer weiter jagen
Weiß nimmt auf d5 und greift deinen Springer c6 an. Er weicht mit Tempo nach a5 aus.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Na5
pfeile: [%cal Ga5c4] [%csl Yd5]
text: Der Springer greift den Läufer c4 an. Auf d5 steht ein weißer Bauer und versperrt ihm weiter den Weg nach f7.
```

### Was wäre, wenn du auf d5 zurücknimmst?
Dann opfert Weiß auf f7 und zieht deinen König in die Mitte. Das hältst du nur mit genauen Zügen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7 Kxf7 7.Qf3+ Ke6
pfeile: [%cal Rf3d5,Rc4d5,Ge6d5]
text: Dame und Läufer greifen den Springer d5 an. Dein König muss ihn von e6 aus selbst decken.
```

## 3. Ein Bauer gegen Tempo
Auf das Schach gibst du mit ...c6 einen Bauern. Dafür müssen Läufer und Springer mehrmals ziehen, während du dich entwickelst.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Na5 6.Bb5+ c6
pfeile: [%cal Gc6b5] [%csl Yd5]
text: c6 greift den Läufer b5 an und löst den Bauern d5 auf. Schlägt Weiß, nimmst du mit dem b-Bauern zurück.
```

### So bekommst du das Tempo zurück
Jede weiße Figur, die vorn steht, wird zum Ziel.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Na5 6.Bb5+ c6 7.dxc6 bxc6 8.Bd3 Nd5
pfeile: [%cal Gd8g5] [%csl Yd5]
text: Der Springer hat f6 geräumt und steht stark auf d5. Dadurch greift deine Dame den Springer g5 an.
```

## 4. Weiß öffnet die Mitte
Nach d4 schlägst du und nimmst auch e4. Dein Springer wird auf der e-Linie gefesselt, doch wieder löst ...d5 das Problem.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d4 exd4 5.O-O Nxe4 6.Re1 d5
pfeile: [%cal Re1e4,Gd5e4,Gd5c4]
text: Der Turm greift den Springer e4 an. Der Bauer d5 deckt ihn und greift zugleich den Läufer c4 an.
```

### Was wäre, wenn du erst den Läufer nach e7 stellst?
Dann kommt ...d5 einen Zug zu spät.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d4 exd4 5.O-O Nxe4 6.Re1 Be7 7.Rxe4 d5
pfeile: [%cal Re4e7,Gd5e4]
text: d5 greift den Turm e4 an, aber er schlägt mit Schach auf e7. Weiß bekommt zwei Figuren für den Turm.
```

## Welcher Plan wann?
Schau, ob Weiß e4 deckt. Davon hängt ab, wann ...d5 kommt.
### Er deckt e4 mit d3
Dann greift er noch nichts an, und du hast Zeit. Sichere e5 mit ...d6 und rochiere.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d3 Bc5 5.c3 d6
pfeile: [%cal Gd6e5,Gc5f2]
text: d6 deckt e5 fest. Der Läufer c5 zielt auf f2.
```

### Was wäre, wenn du dort zu früh ...d5 spielst?
Nach dem Tausch auf d5 ist e5 nur einmal gedeckt.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d3 Be7 5.O-O O-O 6.Re1 d5 7.exd5 Nxd5
pfeile: [%cal Rf3e5,Re1e5,Gc6e5]
text: Springer und Turm greifen e5 an, nur der Springer c6 deckt ihn. Du verlierst den Bauern.
```

### Er deckt e4 mit dem Springer c3
Dann nimmst du trotzdem auf e4, denn ...d5 gewinnt die Figur zurück.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Nc3 Nxe4 5.Nxe4 d5
pfeile: [%cal Gd5c4,Gd5e4]
text: Der Bauer d5 greift Läufer und Springer zugleich an. Einen von beiden bekommst du.
```

### Er greift mit e5 deinen Springer an
Ziehe nicht weg. Greife mit ...d5 seinen Läufer an, dann tauscht ihr die Figuren.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d4 exd4 5.O-O Bc5 6.e5 d5
pfeile: [%cal Re5f6,Gd5c4]
text: e5 greift den Springer f6 an, d5 greift den Läufer c4 an. Nimmt Weiß, nimmst du auch.
```

## Bauernstruktur und Hebel
Greift Weiß mit dem Springer auf g5 an, hast du für den Bauern eine bewegliche Mitte. ...f5 stützt den Vorstoß nach e4.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Na5 6.Bb5+ c6 7.dxc6 bxc6 8.Bd3 Nd5 9.Nf3 Bd6 10.O-O O-O 11.Re1 f5
pfeile: [%cal Ge5e4] [%csl Yf5]
text: Der Bauer auf f5 stützt e4. Rückt der e-Bauer dorthin, greift er Läufer und Springer an.
```

## Was Weiß will
Im ruhigen Spiel bereitet er mit c3 und dem Turm auf e1 den Vorstoß d4 vor.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d3 Bc5 5.c3 d6 6.O-O O-O 7.Re1
pfeile: [%cal Rd3d4] [%csl Yc3,Ye1]
text: c3 stützt den Vorstoß nach d4, der Turm auf e1 deckt e4. Dein Bauer d6 hält dagegen.
```

## Stärken
Deine Figuren finden schnell gute Felder, weil ...d5 ihnen Linien öffnet.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d4 exd4 5.O-O Nxe4 6.Re1 d5 7.Bxd5 Qxd5 8.Nc3 Qa5 9.Nxe4 Be6 10.Neg5 O-O-O
pfeile: [%cal Gd8d4] [%csl Ye6]
text: Nach der langen Rochade deckt der Turm d8 den Bauern d4, der Weiß einengt. Auch der Läufer steht auf e6 schon im Spiel.
```

## Schwächen
Gibst du mit ...c6 den Bauern, bleiben am Damenflügel zwei schwache Bauern zurück.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Na5 6.Bb5+ c6 7.dxc6 bxc6
pfeile: [%csl Ya7,Yc6]
text: Die Bauern a7 und c6 haben keinen Nachbarn, der sie decken kann. Ohne Aktivität werden sie zum Ziel.
```

## Langfristige Chancen
Im ruhigen Aufbau kannst du mit ...c5 Raum nehmen. Dann wird der Vorstoß d4 für Weiß schwieriger.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d3 Be7 5.O-O O-O 6.Re1 d6 7.a4 Na5 8.Ba2 c5 9.c3 Nc6 10.Na3 h6
pfeile: [%csl Yc5,Ye5,Yd4]
text: Die Bauern c5 und e5 bewachen beide das Feld d4.
```

## Risiken
Der Traxler lässt f7 absichtlich stehen, um f2 anzugreifen. Findet Weiß die richtigen Züge, fehlt dir ein Bauer.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 Bc5 5.Bxf7+ Ke7
pfeile: [%cal Gc5f2] [%csl Ye7]
text: Dein Läufer zielt auf f2. Dafür steht der König auf e7 und darf nicht mehr rochieren.
```

## Praxis statt Engine
Stockfish gibt Weiß nur etwa +0,2. Nach dem Angriff auf f7 nehmen manche Gegner aber mit dem Läufer auf d5 statt mit dem Bauern.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.Bxd5 Nxd5 6.exd5
pfeile: [%cal Gd8g5]
text: Mit dem Tausch ist f6 frei geworden. Deine Dame schlägt den ungedeckten Springer g5.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.d4 exd4 5.0-0 Sxe4 6.Te1 d5 7.Lxd5 Dxd5 8.Sc3 Da5 9.Sxe4 Le6: **10.Sxd4?** Antwort: **10...Sxd4** (+4,3 für dich, Häufigkeit etwa 35 %). Nimmt die weiße Dame auf d4 zurück, setzt deine Dame auf e1 matt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sa5 6.Lb5+ c6 7.dxc6 bxc6 8.Ld3 Sd5: **9.Df3?** Antwort: **9...Dxg5** (+5,5 für dich, Häufigkeit etwa 16 %). Der Springer auf g5 hing.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.d4 exd4 5.0-0 Lc5 6.e5 d5 7.exf6 dxc4 8.Te1+ Le6 9.Sg5 Dd5 10.Sc3 Df5: **11.Sb5?** Antwort: **11...0-0-0** (+4,3 für dich, Häufigkeit etwa 17 %). Dein König verlässt mit der Rochade die e-Linie.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sxd5 6.Sxf7 Kxf7 7.Df3+ Ke6 8.Sc3 Sb4 9.0-0 c6 10.d4 Df6: **11.Dxf6+?** Antwort: **11...gxf6** (+3,5 für dich, Häufigkeit etwa 18 %). Ohne Damen ist der weiße Angriff vorbei.
