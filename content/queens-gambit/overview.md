> c4 greift d5 an, und Schwarz muss wählen: nehmen oder stützen. Jede Wahl gibt etwas her, darauf baust du deinen Plan.

## 1. Die Frage an Schwarz
Kein echtes Gambit: Den Bauern c4 bekommst du fast immer zurück.

```brett
züge: 1.d4 d5 2.c4
pfeile: [%cal Gc4d5] [%csl Yd5]
text: Nehmen, mit ...e6 stützen oder mit ...c6 stützen?
```

## 2. Schwarz nimmt
Dann fehlt ihm der Bauer in der Mitte. Du besetzt sie mit e4.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.e4
pfeile: [%cal Gf1c4] [%csl Gd4,Ge4]
text: Zwei Mittelbauern, und der Lf1 holt c4 zurück.
```

### Was wäre, wenn Schwarz den Bauern festhält?
Dann verliert er mehr, als er gewonnen hat.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.e3 b5 4.a4 c6 5.axb5 cxb5 6.Qf3
pfeile: [%cal Gf3a8]
text: Df3 greift den Turm auf a8 an: Der Bauer b5 war zu teuer.
```

## 3. Schwarz stützt mit ...e6
d5 steht fest, aber der Lc8 ist eingesperrt. Du tauschst auf d5 und fesselst.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5 5.Bg5
pfeile: [%cal Gg5f6,Gg5d8] [%csl Yd5]
text: Feste Struktur, halboffene c-Linie, der Sf6 ist gefesselt.
```

## 4. Schwarz stützt mit ...c6
Der Lc8 bleibt frei, dafür fehlt dem Springer c6. Du drückst weiter auf d5.

```brett
züge: 1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3
pfeile: [%cal Gc3d5,Gc4d5] [%csl Yc6]
text: Nimmt Schwarz jetzt auf c4, verhindert a4 das ...b5.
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
pfeile: [%cal Gg2d5] [%csl Yd5]
text: Sd4 blockiert, Lg2 drückt.
```

### Was wäre, wenn du d5 zu früh schlägst?
Nach 5...Sbd7 sieht d5 ungedeckt aus. Die Fesselung täuscht.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5 5.Bg5 Nbd7 6.Nxd5 Nxd5 7.Bxd8 Bb4+
pfeile: [%cal Rb4e1]
text: Du musst die Dame zurückgeben und hast eine Figur weniger.
```

## Was Schwarz will
Er will die Enge loswerden: mit ...c5, ...e5 oder durch Figurentausch.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 Nbd7
pfeile: [%cal Rc7c5,Re6e5]
text: Diese beiden Hebel behältst du im Blick.
```

## Stärken
- Solide und strategisch: wenig Risiko, langfristiger Druck.
- Gute Figurenfelder ohne frühe Schwächen.
- Mehrere klare Pläne je nach Struktur (Minderheitsangriff, e4, Angriff am Königsflügel).

## Schwächen
- Es gibt nur wenige Fallen. Du gewinnst durch Verständnis, nicht durch Tricks.
- Gegen Slawisch und die Tarrasch-Verteidigung bekommt Schwarz aktives Spiel.
- Albin- und Tschigorin-Gegengambit erfordern konkrete Kenntnisse.

## Langfristige Chancen
- Minderheitsangriff: Schwacher Bauer auf c6 oder ein Loch auf c5 für deinen Springer.
- Isolani-Stellungen (Tarrasch): Blockiere den Bauern d5 mit einer Figur auf d4 und tausche Figuren, dann wird er schwach.
- Gegen das angenommene Gambit: Mehr Raum im Zentrum und ein Läufer auf c4.

## Risiken
- Nach 2...dxc4 nicht stur den Bauern zurückholen: Entwicklung und e4 sind wichtiger.
- Im Albin-Gegengambit droht die Lasker-Falle (Unterverwandlung in einen Springer).
- Spielst du zu passiv, befreit sich Schwarz mit ...c5 oder ...e5 und gleicht aus.

## Praxis statt Engine
Stockfish gibt dir rund +0,2, Weiß gewinnt in Meisterpartien 31 %, Schwarz 18 %. Der Druck auf d5 wirkt langfristig. Schnelle Siege gibt es nur, wenn Schwarz den Bauern c4 festhält.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 d5 2.c4 dxc4 3.e4 Sf6 4.e5: **4...Se4?** Antwort: **5.f3 Sc5 6.dxc5** (+4,0 für dich, Häufigkeit etwa 18 %). Der Springer hat kein sicheres Feld.
- Nach 1.d4 d5 2.c4 c6 3.Sf3 Sf6 4.Sc3 dxc4 5.a4 Lf5 6.e3 e6 7.Lxc4 Lb4 8.0-0 0-0 9.De2 Sbd7 10.e4: **10...Lxc3?** Antwort: **11.exf5 Lb4 12.fxe6** (+5,7 für dich, Häufigkeit etwa 25 %). Der Bauer greift d7 und f7 an.
- Nach 1.d4 d5 2.c4 Lf5 3.cxd5 Lxb1 4.Da4+ c6 5.dxc6: **5...bxc6?** Antwort: **6.Txb1** (+4,6 für dich, Häufigkeit etwa 17 %). Du hast eine Figur mehr.
- Nach 1.d4 d5 2.c4 dxc4 3.e4 e5 4.Sf3 exd4 5.Lxc4 Lb4+ 6.Sbd2: **6...Lg4?** Antwort: **7.Da4+ Sc6 8.Se5** (+2,8 für dich, Häufigkeit etwa 21 %). Der Springer greift c6 und g4 an.
