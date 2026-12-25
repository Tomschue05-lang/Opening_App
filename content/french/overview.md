> ...e6 stützt ...d5. Schiebt Weiß vor, greifst du seine Kette an: unten mit ...c5, oben mit ...f6. Der Preis ist dein Lc8.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5
pfeile: [%cal Gc7c5,Gf7f6] [%csl Yd4,Ye5]
text: c5 greift d4 an, f6 kommt später gegen e5.
```

## 1. Erst stützen, dann fragen
Weil e6 schon steht, kann d5 den Bauern e4 angreifen. Weiß muss schieben, tauschen oder decken.

```brett
züge: 1.e4 e6 2.d4 d5
pfeile: [%cal Ge6d5,Gd5e4]
seite: schwarz
text: e6 deckt d5, d5 fragt e4.
```

## 2. Die Kette an der Basis
Nach e5 stehen d4 und e5 als Kette. d4 trägt e5, also zielst du auf d4.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6
pfeile: [%cal Gc5d4,Gc6d4] [%csl Yb6]
text: Bauer und Springer greifen d4 an. Die Dame auf b6 wartet dahinter.
```

## 3. Dann die Spitze
Ist d4 gebunden, schlägst du mit ...f6 gegen e5. Nach der Rochade öffnet sich dabei die f-Linie.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Nf6 4.e5 Nfd7 5.Nce2 c5 6.c3 Nc6 7.f4 Qb6 8.Nf3
pfeile: [%cal Gf7f6] [%csl Ye5]
text: f6 greift die Spitze e5 an.
```

## Was wäre, wenn du d4 sofort nimmst?
Steht Weiß' Läufer auf d3, wartet ein Schach auf b5. Erst ...Ld7, dann schlagen.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.Bd3 cxd4 7.cxd4
pfeile: [%cal Gc8d7,Rd3b5] [%csl Yd4]
text: Der Läufer nach d7 nimmt Weiß das Schach auf b5. Erst danach schlägst du auf d4.
```

## Was wäre, wenn Weiß tauscht?
Nach dem Tausch auf d5 gibt es keine Kette. Dafür ist dein Lc8 frei, und du entwickelst einfach aktiv.

```brett
züge: 1.e4 e6 2.d4 d5 3.exd5 exd5
pfeile: [%cal Gc8f5,Gf8d6]
text: Beide Läufer haben freie Bahn: einer nach f5, der andere nach d6.
```

## Was wäre, wenn Weiß nur d3 spielt?
Weiß will später am Königsflügel angreifen. Du bist am Damenflügel schneller.

```brett
züge: 1.e4 e6 2.d3 d5 3.Nd2 c5 4.Ngf3 Nc6 5.g3 Nf6 6.Bg2 Be7 7.O-O O-O 8.Re1
pfeile: [%cal Gb7b5]
seite: schwarz
text: Der Wettlauf beginnt mit ...b5.
```

## Welcher Plan wann?
Entscheidend ist, wie Weiß im dritten Zug e4 schützt.
### Er stellt den Springer nach c3
Dann kannst du e4 sofort weiter angreifen.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3
pfeile: [%cal Gg8f6,Gf8b4]
text: Zwei gute Wege: Der Springer auf f6 greift e4 an, der Läufer auf b4 fesselt den Verteidiger.
```

### Er stellt den Springer nach d2
Dann geht es sofort gegen d4.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nd2
pfeile: [%cal Gc7c5] [%csl Yd4]
text: Der Springer steht der Dame im Weg, sie deckt d4 nicht mehr. Darum kommt c5.
```

### Du willst es ruhig
Dann tauschst du auf e4 und greifst d4 später an.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nd7 5.Nf3 Ngf6 6.Nxf6+ Nxf6 7.Bd3 c5
pfeile: [%cal Gc5d4]
text: Die Mitte ist offen, und c5 trifft wieder d4.
```

## Was der Gegner will
Weiß nutzt seinen Raum für f4-f5 und den Angriff auf deinen König. Deine Hebel kommen ihm zuvor.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Nf6 4.e5 Nfd7 5.f4 c5 6.Nf3 Nc6 7.Be3
pfeile: [%cal Rf4f5,Gc5d4]
text: Weiß will nach f5. Du schlägst vorher auf d4.
```

## Stärken
Im Vorstoß weiß jede deiner Figuren, wohin sie will.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.Be2 cxd4 7.cxd4 Nh6 8.Nc3 Nf5
pfeile: [%cal Gf5d4,Gb6d4,Gc6d4]
text: Zwei Springer und die Dame greifen d4 an.
```

## Schwächen
Der Preis für die feste Mitte ist dein Damenläufer.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5
pfeile: [%csl Yc8,Yd5,Ye6]
text: Die eigenen Bauern auf d5 und e6 sperren den Läufer c8 ein.
```

## Langfristige Chancen
Löst du die Kette auf, wird aus Enge plötzlich Angriff.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Nf6 4.Bg5 Be7 5.e5 Nfd7 6.Bxe7 Qxe7 7.f4 O-O 8.Nf3 c5 9.dxc5 Nc6 10.Bd3 f6
pfeile: [%cal Gf6e5] [%csl Yf8]
text: f6 greift e5 an. Danach steht dein Turm f8 auf einer offenen Linie.
```

## Risiken
Der Bauer e5 vertreibt deinen Springer, und dein König verliert seinen Schutz.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Nf6 4.Bg5 Be7 5.e5 Nfd7 6.Bxe7 Qxe7 7.f4 O-O 8.Nf3 c5 9.dxc5 Nc6 10.Bd3
pfeile: [%cal Rd3h7,Rf3g5]
text: Der Läufer zielt auf h7, der Springer will nach g5. Schlag schnell mit f6 dagegen.
```

## Praxis statt Engine
Weiß steht etwas besser. Dafür kennst du deine Pläne immer: c5, Druck auf d4, später f6.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3
pfeile: [%cal Gc5d4,Gc6d4,Gd8b6]
text: Bauer und Springer greifen d4 an. Die Dame kommt über b6 dazu.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.e5 c5 5.a3 Lxc3+ 6.bxc3 Se7 7.Dg4 Dc7 8.Dxg7 Tg8 9.Dxh7 cxd4: **10.cxd4?** Antwort: **10...Dc3+** (+6,3 für dich, Häufigkeit etwa 52 %). Doppelangriff auf König und Turm a1.
- Nach 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Sc6 5.Sf3 Db6 6.Le2 cxd4 7.cxd4 Sh6 8.Sc3 Sf5 9.Sa4 Da5+ 10.Ld2 Lb4: **11.0-0?** Antwort: **11...Lxd2 12.Sxd2 Sfxd4** (+3,7 für dich, Häufigkeit etwa 37 %). Der Springer f3 musste zurückschlagen und deckt d4 nicht mehr.
- Nach 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Sc6 5.Sf3 Db6 6.Ld3 cxd4 7.cxd4 Ld7: **8.Le3?** Antwort: **8...Dxb2** (+4,1 für dich, Häufigkeit etwa 15 %). Der Läufer deckt b2 nicht mehr.
