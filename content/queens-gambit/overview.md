> c4 greift d5 an, und Schwarz muss wählen: nehmen oder stützen. Jede Wahl gibt etwas her, darauf baust du deinen Plan.

```brett
züge: 1.d4 d5 2.c4
pfeile: [%cal Gc4d5,Rd5c4,Re7e6]
text: c4 greift d5 an. Schwarz nimmt auf c4 oder stützt den Bauern, etwa mit e6.
```

## 1. Die Frage an Schwarz
Kein echtes Gambit: Den Bauern c4 bekommst du fast immer zurück.

```brett
züge: 1.d4 d5 2.c4
pfeile: [%cal Gc4d5,Rd5c4]
text: Schwarz muss sich entscheiden: auf c4 nehmen oder d5 stützen.
```

## 2. Schwarz nimmt
Dann fehlt ihm der Bauer in der Mitte. Du besetzt sie mit e4.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.e4
pfeile: [%cal Gf1c4] [%csl Yd4,Ye4]
text: Zwei Mittelbauern auf d4 und e4. Der Läufer holt c4 zurück.
```

### Was wäre, wenn Schwarz den Bauern festhält?
Dann verliert er mehr, als er gewonnen hat.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.e3 b5 4.a4 c6 5.axb5 cxb5 6.Qf3
pfeile: [%cal Gf3a8]
text: Die Dame greift den Turm auf a8 an: Der Bauer b5 war zu teuer.
```

## 3. Schwarz stützt mit ...e6
d5 steht fest, aber der Lc8 ist eingesperrt. Du tauschst auf d5 und fesselst.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5 5.Bg5
pfeile: [%cal Gg5f6] [%csl Yd5]
text: Der Läufer fesselt den Springer f6 an die Dame. Damit verliert d5 einen Verteidiger.
```

## 4. Schwarz stützt mit ...c6
Der Lc8 bleibt frei, dafür fehlt dem Springer c6. Du drückst weiter auf d5.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3
pfeile: [%cal Gc3d5,Gc4d5,Ga2a4]
text: Bauer und Springer drücken auf d5. Nimmt Schwarz auf c4, stoppt a4 seinen b-Bauern.
```

## Welcher Plan wann?: Minderheitsangriff
Steht d5 mit c6 fest, greifst du mit b4-b5 an. Zwei Bauern schaffen eine Schwäche.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5 5.Bg5 c6 6.e3 Be7 7.Bd3 Nbd7 8.Qc2 O-O 9.Nf3 Re8 10.O-O Nf8 11.Rab1
pfeile: [%cal Gb2b4] [%csl Yb5,Yc6]
text: b5 trifft c6.
```

## Welcher Plan wann?: e4 im Zentrum
Geht dein Königsspringer nach e2, bleibt der f-Bauer frei. Dann kommt f3 und e4.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5 5.Bg5 Be7 6.e3 O-O 7.Bd3 Nbd7 8.Nge2 Re8 9.O-O c6 10.Qc2 Nf8 11.f3
pfeile: [%cal Ge3e4] [%csl Yd5]
text: e4 bricht d5 auf.
```

## Der einzelne Bauer d5
Spielt Schwarz ...c5, bleibt d5 oft allein. Stell eine Figur davor und greif ihn an.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 c5 4.cxd5 exd5 5.Nf3 Nc6 6.g3 Nf6 7.Bg2 Be7 8.O-O O-O 9.Bg5 cxd4 10.Nxd4
pfeile: [%cal Gg2d5] [%csl Yd4]
text: Der Springer auf d4 versperrt dem Bauern den Weg, der Läufer greift d5 an.
```

### Was wäre, wenn du d5 zu früh schlägst?
Geht der Springer nach d7, sieht d5 ungedeckt aus. Die Fesselung täuscht.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5 5.Bg5 Nbd7 6.Nxd5 Nxd5 7.Bxd8 Bb4+
pfeile: [%cal Rb4e1]
text: Schach gegen den König: Du musst die Dame dazwischenstellen und hast am Ende eine Figur weniger.
```

## Was Schwarz will
Er will die Enge loswerden: mit ...c5, ...e5 oder durch Figurentausch.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 Nbd7
pfeile: [%cal Rc7c5,Re6e5]
text: Diese beiden Hebel behältst du im Blick.
```

## Stärken
Früher oder später bekommst du oft beide Mittelbauern.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 dxc4 5.a4 Bf5 6.e3 e6 7.Bxc4 Bb4 8.O-O O-O 9.Qe2 Nbd7 10.e4
pfeile: [%csl Yd4,Ye4]
text: Auch gegen Slawisch steht am Ende das Zentrum mit d4 und e4.
```

## Schwächen
Nimmt Schwarz auf c4, gewinnt er danach Zeit gegen deinen Läufer.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.Nf3 Nf6 4.e3 e6 5.Bxc4 c5 6.O-O a6 7.Qe2 b5
pfeile: [%cal Rb5c4]
text: b5 jagt den Läufer c4, und Schwarz hat Platz am Damenflügel.
```

## Langfristige Chancen
Ein einzelner Bauer auf d5 bleibt bis ins Endspiel ein Ziel.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 c5 4.cxd5 exd5 5.Nf3 Nc6 6.g3 Nf6 7.Bg2 Be7 8.O-O O-O 9.Bg5 cxd4 10.Nxd4 h6 11.Be3
pfeile: [%cal Gg2d5,Gc3d5]
text: Läufer und Springer greifen d5 an. Schwarz muss ihn mit Figuren decken.
```

## Risiken
Ein Gegengambit solltest du kennen: Schwarz opfert e5 und wartet auf einen natürlichen Fehler.

```brett
züge: 1.d4 d5 2.c4 e5 3.dxe5 d4 4.e3 Bb4+ 5.Bd2 dxe3 6.Bxb4 exf2+ 7.Ke2 fxg1=N+
pfeile: [%cal Rg1e2]
text: Der Bauer wird zum Springer und gibt dem König Schach. Spiel im vierten Zug den Springer nach f3 statt e3.
```

## Praxis statt Engine
Dein Vorteil ist klein, aber er bleibt. Schnelle Siege gibt es nur, wenn Schwarz den Bauern c4 festhalten will.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.e3 b5 4.a4
pfeile: [%cal Ga4b5,Rb5c4]
text: Schwarz deckt c4 mit b5. Dein a-Bauer greift diese Stütze sofort an.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 d5 2.c4 dxc4 3.e4 Sf6 4.e5: **4...Se4?** Antwort: **5.f3 Sc5 6.dxc5** (+4,0 für dich, Häufigkeit etwa 18 %). Der Springer hat kein sicheres Feld.
- Nach 1.d4 d5 2.c4 c6 3.Sf3 Sf6 4.Sc3 dxc4 5.a4 Lf5 6.e3 e6 7.Lxc4 Lb4 8.0-0 0-0 9.De2 Sbd7 10.e4: **10...Lxc3?** Antwort: **11.exf5 Lb4 12.fxe6** (+5,7 für dich, Häufigkeit etwa 25 %). Der Bauer greift d7 und f7 an.
- Nach 1.d4 d5 2.c4 Lf5 3.cxd5 Lxb1 4.Da4+ c6 5.dxc6: **5...bxc6?** Antwort: **6.Txb1** (+4,6 für dich, Häufigkeit etwa 17 %). Du hast eine Figur mehr.
- Nach 1.d4 d5 2.c4 dxc4 3.e4 e5 4.Sf3 exd4 5.Lxc4 Lb4+ 6.Sbd2: **6...Lg4?** Antwort: **7.Da4+ Sc6 8.Se5** (+2,8 für dich, Häufigkeit etwa 21 %). Der Springer greift c6 und g4 an.
