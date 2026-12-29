> ...c6 und ...e6 machen d5 fest. Dafür wartet der Läufer c8. Schlägst du im richtigen Moment auf c4, kommt er mit ...b5 und ...c5 über b7 stark ins Spiel.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6 5.e3 Nbd7 6.Bd3 dxc4 7.Bxc4 b5 8.Bd3 Bb7
pfeile: [%cal Ga7a6,Gc6c5] [%csl Yb7]
text: Auf b7 steht der Läufer noch hinter c6. Erst sichert a6 den Bauern b5, dann öffnet c5 die Diagonale.
```

## 1. Mach d5 fest
Weiß greift d5 mit c4 und dem Springer c3 an. Du antwortest mit zwei Bauern.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6
pfeile: [%cal Gc6d5,Ge6d5]
text: Zwei Bauern stützen d5. Egal wer dort schlägt, du kannst mit einem Bauern zurücknehmen.
```

### Warum sperrst du den Läufer c8 ein?
Weil er hier einen anderen Weg nimmt als im normalen Slawisch.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6 5.e3 Nbd7
pfeile: [%csl Yc8,Yb7]
text: Der Bauer e6 versperrt dem Läufer c8 den Weg. Sein Feld wird b7, sobald dein b-Bauer gezogen hat.
```

## 2. Schlag erst, wenn der Läufer gezogen hat
d5 steht fest, also kannst du abwarten. Zieht der weiße Läufer nach d3, nimmst du auf c4.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6 5.e3 Nbd7 6.Bd3 dxc4
pfeile: [%cal Rd3c4]
text: Der Läufer muss gleich noch einmal ziehen, um c4 zu holen. So gewinnst du einen Zug.
```

### Was wäre, wenn du einen Zug früher nimmst?
Dann schenkst du Weiß genau diesen Zug.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6 5.e3 dxc4 6.Bxc4
pfeile: [%csl Yf1,Yc4]
text: Der Läufer kommt in einem Zug von f1 nach c4. Weiß ist schneller fertig als nötig.
```

## 3. Vertreibe ihn mit ...b5
Der Läufer steht auf c4, und c6 stützt schon b5. Darum gewinnst du den nächsten Zug.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6 5.e3 Nbd7 6.Bd3 dxc4 7.Bxc4 b5
pfeile: [%cal Gb5c4,Gc6b5]
text: b5 greift den Läufer an, c6 deckt den Bauern. Zugleich wird b7 frei.
```

## 4. Befreie dich mit ...c5
Steht der Läufer auf b7 und dein Bauer auf a6, ist alles bereit. Jetzt räumst du mit ...c5 die Diagonale und greifst d4 an.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6 5.e3 Nbd7 6.Bd3 dxc4 7.Bxc4 b5 8.Bd3 Bb7 9.O-O a6 10.e4 c5
pfeile: [%cal Gc5d4,Gb7e4]
text: Der Bauer greift d4 an. Weil er c6 verlassen hat, sieht dein Läufer bis nach e4.
```

### Was wäre, wenn du dir Zeit lässt?
Dann schiebt Weiß nach e5 und erdrückt dich.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6 5.e3 Nbd7 6.Bd3 dxc4 7.Bxc4 b5 8.Bd3 Bb7 9.O-O a6 10.e4 Be7 11.e5
pfeile: [%cal Re5f6] [%csl Yb7]
text: Der Bauer vertreibt deinen Springer f6. Der Läufer auf b7 bleibt hinter c6 eingesperrt.
```

### Was wäre, wenn du ...a6 auslässt?
Dann hängt b5, sobald der Bauer c6 vorzieht.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6 5.e3 Nbd7 6.Bd3 dxc4 7.Bxc4 b5 8.Bd3 Bb7 9.O-O c5
pfeile: [%cal Rd3b5,Rc3b5]
text: Läufer und Springer greifen b5 an, und kein Bauer deckt ihn mehr. Darum kommt a6 zuerst.
```

## Welcher Plan wann?
Schau, ob Weiß c4 noch decken kann. Steht sein Läufer nicht bereit, nimmst du den Bauern.
### Er wartet mit der Dame auf c2
Dann entwickelst du dich, rochierst und befreist dich mit ...e5 statt ...c5.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6 5.e3 Nbd7 6.Qc2 Bd6 7.Bd3 O-O 8.O-O dxc4 9.Bxc4 b5 10.Be2 Bb7 11.e4 e5
pfeile: [%cal Ge5d4] [%csl Yd6,Yd7]
text: Läufer d6 und Springer d7 stützen e5. Der Bauer greift d4 an.
```

### Er stellt den Läufer nach g5 und zieht ihn nach h4
Dann nimmst du c4 und behältst den Bauern.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6 5.Bg5 h6 6.Bh4 dxc4 7.e4 g5 8.Bg3 b5
pfeile: [%cal Gb5c4] [%csl Yg3]
text: g5 hat den Läufer nach g3 vertrieben. In dieser Zeit deckt b5 deinen Mehrbauern c4.
```

### Er schlägt auf f6
Dann hast du das Läuferpaar und öffnest die Stellung mit ...e5.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6 5.Bg5 h6 6.Bxf6 Qxf6 7.e3 Nd7 8.Bd3 dxc4 9.Bxc4 g6 10.O-O Bg7
pfeile: [%cal Ge6e5] [%csl Yg7]
text: e5 greift die Mitte an. Je offener sie wird, desto stärker wirkt dein Läufer auf g7.
```

### Er opfert mit e4 einen Bauern
Das geht, solange dein Springer noch nicht auf f6 steht. Du nimmst an, gibst auf b4 Schach und schlägst dann auf d4.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nc3 e6 4.e4 dxe4 5.Nxe4 Bb4+ 6.Bd2 Qxd4
pfeile: [%cal Gd4e4,Gd4b2]
text: Deine Dame greift den Springer e4 und den Bauern b2 an. Weiß bekommt dafür Entwicklung.
```

## Bauernstruktur und Hebel
Deine Hebel sind ...c5 und ...e5. Tauscht Weiß früh auf d5, brauchst du beide nicht so dringend.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nc3 e6 4.cxd5 exd5 5.Nf3 Bf5
pfeile: [%csl Ye6,Yf5]
text: Nach dem Tausch ist e6 leer. Dein Läufer kam sofort nach f5 und ist nicht mehr eingesperrt.
```

## Was Weiß will
Er will e4 und dann e5 spielen. Schlag auf c4 oder e4, bevor der Bauer weiterläuft.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6 5.e3 Nbd7 6.Bd3 Bd6 7.e4 O-O 8.e5
pfeile: [%cal Re5d6,Re5f6]
text: Hier hast du zu lange gewartet. Der Bauer greift Läufer und Springer zugleich an, du verlierst eine Figur.
```

## Stärken
Viele natürliche weiße Züge geben c4 einfach her.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6 5.Bf4 dxc4 6.e3 b5 7.a4 Bb4
pfeile: [%cal Gb4c3,Gb5c4]
text: Dein Läufer fesselt den Springer c3, der b5 nicht mehr schlagen darf. Damit hält b5 den Bauern c4.
```

## Schwächen
Hältst du c4 mit ...g5 und ...b5, fehlt deinem König ein sicherer Platz.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6 5.Bg5 h6 6.Bh4 dxc4 7.e4 g5 8.Bg3 b5 9.Be2 Bb7 10.O-O Nbd7
pfeile: [%csl Ye8,Yg5]
text: Der König steht noch auf e8. Nach dem Vorstoß g5 ist die kurze Rochade riskant.
```

## Langfristige Chancen
Schlägst du auf c4, bevor du den Königsspringer entwickelst, bekommst du oft zwei verbundene Freibauern.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nc3 e6 4.Nf3 dxc4 5.a4 Bb4 6.e3 b5 7.Bd2 a5 8.axb5 Bxc3 9.Bxc3 cxb5 10.b3 Bb7 11.bxc4 b4 12.Bb2 Nf6
pfeile: [%cal Ga5a4,Gb4b3]
text: Weiß hat die Mitte. Deine beiden Bauern laufen über a4 und b3 vor, kein weißer Bauer hält sie auf.
```

## Risiken
In dieser Freibauern-Variante zählt die Reihenfolge: erst auf c3 tauschen, dann auf b5 nehmen.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nc3 e6 4.Nf3 dxc4 5.a4 Bb4 6.e3 b5 7.Bd2 a5 8.axb5 cxb5 9.Nxb5
pfeile: [%cal Rd2b4] [%csl Yb5]
text: Hier hast du zuerst auf b5 genommen. Der Springer schlägt den Bauern, und der Läufer d2 greift b4 an.
```

## Praxis statt Engine
In der Hauptvariante steht Weiß kaum besser, etwa 0,1 bis 0,3. Entscheidend ist, wer seine Pläne kennt.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6 5.e3 Nbd7 6.Bd3 dxc4 7.Bxc4 b5 8.Bd3 Bb7 9.O-O a6 10.e4 c5 11.d5 Qc7 12.dxe6 fxe6
pfeile: [%cal Gc5c4] [%csl Yd3]
text: Dein nächster Vorstoß nach c4 greift den Läufer d3 an. Am Damenflügel bist du schneller.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 d5 2.c4 c6 3.Sc3 e6 4.e4 dxe4 5.f3 Lb4 6.fxe4 Dh4+: **7.g3?** Antwort: **7...Dxe4+** (+3,9 für dich, Häufigkeit etwa 62 %). Die Dame greift König und Turm h1 an.
- Nach 1.d4 d5 2.c4 c6 3.Sf3 Sf6 4.Sc3 e6 5.Lf4 dxc4 6.e4 b5 7.e5 Sd5: **8.Sxd5?** Antwort: **8...exd5** (+2,4 für dich, Häufigkeit etwa 52 %). Dein Mehrbauer steht fest, der Läufer c8 ist frei.
- Nach 1.d4 d5 2.c4 c6 3.Sf3 Sf6 4.Sc3 e6 5.e3 Sbd7 6.Ld3 dxc4 7.Lxc4 b5 8.Ld3 Lb7 9.0-0 a6 10.e4 c5 11.e5 cxd4: **12.exf6?** Antwort: **12...dxc3** (+1,1 für dich, Häufigkeit etwa 50 %). Deine Läufer bekommen offene Linien.
- Nach 1.d4 d5 2.c4 c6 3.Sf3 Sf6 4.Sc3 e6 5.Lf4 dxc4 6.e3 b5 7.a4 Lb4: **8.axb5?** Antwort: **8...cxb5** (+1,5 für dich, Häufigkeit etwa 49 %). Der gefesselte Springer kann b5 nicht nehmen.
- Nach 1.d4 d5 2.c4 c6 3.Sf3 Sf6 4.Sc3 e6 5.Lg5 h6 6.Lh4 dxc4 7.e4 g5 8.Lg3 b5 9.e5 Sd5: **10.Sxd5?** Antwort: **10...cxd5** (+2,7 für dich, Häufigkeit etwa 33 %). Deine Kette steht, der Mehrbauer bleibt.
- Nach 1.d4 d5 2.c4 c6 3.Sf3 Sf6 4.Sc3 e6 5.Lg5 h6 6.Lxf6 Dxf6 7.e4 dxe4 8.Sxe4 Lb4+: **9.Sfd2?** Antwort: **9...Dxd4** (+2,1 für dich, Häufigkeit etwa 31 %). Der Springer hat d4 verlassen.
- Nach 1.d4 d5 2.c4 c6 3.Sf3 Sf6 4.Sc3 e6 5.e4 dxe4: **6.Sxe4?** Antwort: **6...Sxe4** (+4,8 für dich, Häufigkeit etwa 23 %). Der Springer e4 war ungedeckt.
- Nach 1.d4 d5 2.c4 c6 3.Sf3 Sf6 4.Sc3 e6 5.Lg5 h6 6.Lh4 dxc4 7.e4 g5 8.Lg3 b5: **9.Le5?** Antwort: **9...Sbd7** (+1,4 für dich, Häufigkeit etwa 12 %). Weiß muss tauschen und gibt das Läuferpaar.
- Nach 1.d4 d5 2.c4 c6 3.Sf3 Sf6 4.Sc3 e6 5.e3 Sbd7 6.c5 e5: **7.Ld3?** Antwort: **7...e4** (+4,2 für dich, Häufigkeit etwa 9 %). Der Bauer gabelt Läufer und Springer.
- Nach 1.d4 d5 2.c4 c6 3.Sf3 Sf6 4.Sc3 e6 5.Lg5 h6 6.Lh4 dxc4 7.e4 g5: **8.Sxg5?** Antwort: **8...hxg5** (+2,6 für dich, Häufigkeit etwa 9 %). Nach 9.Lxg5 Le7 bleibt die Mehrfigur.
- Nach 1.d4 d5 2.c4 c6 3.Sc3 e6 4.e4 dxe4 5.Sxe4 Lb4+ 6.Ld2 Dxd4 7.Lxb4 Dxe4+ 8.Le2 Sa6: **9.Sf3?** Antwort: **9...Sxb4** (+4,8 für dich, Häufigkeit etwa 9 %). Danach droht die Gabel auf c2.
- Nach 1.d4 d5 2.c4 c6 3.Sc3 e6 4.e4 dxe4 5.Sxe4 Lb4+ 6.Ld2 Dxd4 7.Lxb4 Dxe4+ 8.Le2 Sa6: **9.Dd6?** Antwort: **9...Sxb4** (+2,1 für dich, Häufigkeit etwa 9 %). Ohne seinen Läufer hat Weiß keinen Angriff.
