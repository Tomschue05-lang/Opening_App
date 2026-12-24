> Vier Springer stehen gespiegelt, e4 und e5 sind gedeckt. Du bist am Zug: Brich die Symmetrie, bevor Schwarz es tut.

## 1. Die Symmetrie
Beide Mittelbauern sind gedeckt. Dein Vorteil ist der Anzug: Du wählst, wo der Kampf beginnt.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6
pfeile: [%cal Gc3e4,Rc6e5,Gf1b5,Gd2d4]
text: Zwei Hauptwege: Lb5 greift den Verteidiger von e5 an, d4 öffnet die Mitte.
```

## Was wäre, wenn du sofort auf e5 nimmst?
Dann gibst du einen Springer für einen Bauern. Das ist das Halloween-Gambit: viel Raum, objektiv zu wenig.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Nxe5 Nxe5 5.d4
pfeile: [%cal Gd4e5,Re5g6]
text: Der Springer weicht aus, und dir fehlt eine Figur für einen Bauern.
```

## 2. Spanisch: erst sichern, dann d4
Lb5, 0-0, d3 und Lg5: Du fesselst den Sf6. Danach stützen c3 und Te1 den Vorstoß d4.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5 Bb4 5.O-O O-O 6.d3 d6 7.Bg5 Bxc3 8.bxc3 Qe7 9.Re1 Nd8 10.d4
pfeile: [%cal Gd4e5,Gg5f6,Rd8e6]
text: Die Mitte gehört dir. Schwarz will mit ...Se6 deinen Läufer und d4 angreifen.
```

## Was wäre, wenn Schwarz mit ...h6 fragt?
Solange sein Läufer noch auf b4 steht, ist das ein Fehler: Du schlägst auf f6.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5 Bb4 5.O-O O-O 6.d3 d6 7.Bg5 h6 8.Bxf6 gxf6
pfeile: [%cal Gc3d5,Gb5c6] [%csl Yf6,Yf5]
text: Auf ...Dxf6 hätte Sd5 gegabelt. So bleibt der Königsflügel zerrissen.
```

## 3. Schottisch: offene Mitte
Nach 4.d4 bekommst du freie Figuren. Gegen ...Lb4 tauschst du auf c6 und deckst e4 mit Ld3.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.d4 exd4 5.Nxd4 Bb4 6.Nxc6 bxc6 7.Bd3 d5 8.exd5 cxd5 9.O-O O-O 10.Bg5 c6
pfeile: [%cal Gg5f6,Rc6d5]
text: Lg5 fesselt den Sf6, und Schwarz muss d5 hüten.
```

## 4. Rubinstein: der Gegenangriff
Auf 4...Sd4 ist e5 ohne Verteidiger. Du weichst mit La4 aus oder tauschst auf d4.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5 Nd4 5.Nxd4 exd4 6.e5
pfeile: [%cal Ge5f6,Rd4c3]
text: Beide Springer hängen. Weiter geht es mit ...dxc3 7.exf6.
```

## Was wäre, wenn du dort 7.dxc3 spielst?
Dann entkommt der Sf6, und dein Läufer gerät in Not.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5 Nd4 5.Nxd4 exd4 6.e5 dxc3 7.dxc3 Ne4
pfeile: [%cal Rc7c6,Re4c3]
text: Nach ...c6 ist der Lb5 kaum zu retten. Nimm zuerst 7.exf6.
```

## 5. 4.Lc4 und der Gabeltrick
Schwarz opfert kurz auf e4 und holt die Figur mit ...d5 zurück. Du stellst dich mit Ld3 darauf ein.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bc4 Nxe4 5.Nxe4 d5 6.Bd3
pfeile: [%cal Rd5e4,Gd3e4]
text: Nach ...dxe4 7.Lxe4 steht dein Läufer zentral, das Material ist gleich.
```

## Welcher Plan wann?
- **...Lb4 (Doppelspanisch):** 0-0, d3, Lg5, später d4.
- **...d6:** sofort d4, der Sc6 ist gefesselt.
- **...Lc5:** 0-0, Lxc6 und d3.
- **...Sd4:** La4 behalten oder auf d4 tauschen und e5 spielen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5 d6 5.d4
pfeile: [%cal Gd4e5,Gb5c6]
text: Gegen ...d6 zählt Tempo: e5 wird angegriffen, sein Helfer c6 ist gefesselt.
```

## Bauernstruktur und Hebel
Tausche auf c6 geben Schwarz Doppelbauern. Dein Hebel bleibt d2-d4, mit ...d5 wehrt sich Schwarz.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5 d6 5.d4 exd4 6.Nxd4 Bd7 7.Bxc6 bxc6
pfeile: [%cal Gd4f5] [%csl Ya7,Yc6,Yc7]
text: a7 steht allein, die c-Bauern stehen doppelt: Das sind deine Ziele.
```

## Was der Gegner will
Schwarz spiegelt dich, bis er selbst zuschlagen kann: mit ...d5, ...Sd4 oder dem Tausch auf c3.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.d3 d5
pfeile: [%cal Rd5e4]
text: Zu zahm: Spielst du nur 4.d3, nimmt sich Schwarz mit ...d5 die Mitte.
```

## Stärken
- Natürliche Entwicklung, wenig Theorie nötig.
- Doppelbauern für Schwarz in Schottisch und Nimzowitsch.
- Tauscht Schwarz mit ...Lxc3, bekommst du das Läuferpaar.

## Schwächen
- Die Stellung ist symmetrisch, der Vorteil ist klein.
- Das Remis ist oft nah, wenn Schwarz solide spielt.
- Rubinstein (4...Sd4) verlangt genaues Wissen.

## Langfristige Chancen
- Hat Schwarz Doppelbauern auf der c-Linie, ist deine Bauernstruktur im Endspiel oft etwas besser.

## Risiken
- Die Stellung ist symmetrisch: Ohne Plan wird es schnell remis.
- Nach 4.Lc4 kann Schwarz 4...Sxe4 spielen: Auf 5.Sxe4 greift die Gabel ...d5 Läufer und Springer an.

## Praxis statt Engine
Die Engine sieht fast Gleichstand (+0,1). Auf 500 bis 1800 Elo entscheidet aber nicht dieser kleine Wert, sondern wer die Gabel auf d5 und die Fesselung mit Lg5 kennt. Deine einfachen Pläne sind Te1, h3 und Sd5.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lb5 Sd4 5.La4 Lc5 6.Sxe5 0-0 7.Sd3 Lb6 8.e5: **8...Te8?** Antwort: **9.0-0** (+3,0 für dich, Häufigkeit etwa 48 %). Der König verlässt die e-Linie, jetzt ist der Sf6 wirklich angegriffen.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lb5 Lb4 5.0-0 0-0 6.Lxc6 dxc6 7.Sxe5 Te8 8.Sd3: **8...Sxe4?** Antwort: **9.Sxb4** (+5,8 für dich, Häufigkeit etwa 16 %). Der Läufer b4 war angegriffen, auf 9...Sxc3 schlägst du zurück.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lb5 Sd4 5.La4 c6 6.Sxe5 d6 7.Sf3: **7...b5?** Antwort: **8.Sxd4** (+2,6 für dich, Häufigkeit etwa 19 %). Du tauschst zuerst den Springer und behältst den Mehrbauern.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.d4 exd4 5.Sxd4 Lb4 6.Sxc6 bxc6 7.Ld3 d5 8.exd5 cxd5 9.0-0 0-0 10.Lg5 c6 11.Df3: **11...Lg4?** Antwort: **12.Lxf6 Lxf3 13.Lxd8** (+6,0 für dich, Häufigkeit etwa 16 %). Beide Damen fallen, dir bleibt eine Figur mehr.
