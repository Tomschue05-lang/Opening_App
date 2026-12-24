> ...c6 stützt ...d5, der Damenläufer kommt möglichst vor ...e6 heraus, dann kommt der Hebel gegen d4.

## Der rote Faden
Du greifst e4 mit ...d5 an und hast den Bauern gedeckt. Danach bleibt dein Damenläufer frei, anders als im Französischen.

```brett
züge: 1.e4 c6 2.d4 d5
pfeile: [%cal Gd5e4,Gc6d5]
seite: schwarz
text: c6 deckt d5, und der Lc8 hat noch seinen Weg.
```

## Schritt 1: Läufer vor ...e6
Nach 3.Sc3 dxe4 4.Sxe4 kommt ...Lf5 mit Angriff auf den Springer. Nach ...e6 wäre der Läufer eingesperrt.

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5
pfeile: [%cal Gf5e4,Rh2h4] [%csl Yf5]
seite: schwarz
text: Weiß jagt den Läufer bald mit h4. Halte ihm h7 frei.
```

## Schritt 2: Der Hebel ...c5
Steht der Läufer draußen, stützt ...e6 d5. Dann greift ...c5 die Basis d4 an, im Vorstoß sofort.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2
pfeile: [%cal Gc6c5] [%csl Yd4]
seite: schwarz
text: d4 stützt e5: Fällt d4, wackelt die ganze Kette.
```

## Was, wenn du ...e6 zu früh spielst?
Nach 4.h4 e6?? folgen g4, f3 und h5, und dein Läufer hat kein Feld mehr. Spiel zuerst ...h5.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.h4 e6 5.g4 Be4 6.f3 Bg6 7.h5
pfeile: [%cal Rh5g6] [%csl Rg6]
seite: schwarz
text: Der Läufer ist gefangen.
```

## Was, wenn Weiß am Flügel stürmt?
Nach 5.g4 antwortest du mit ...Lg6 und dann ...c5 gegen die Mitte. Gegen h4 hilft ...h5.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nc3 e6 5.g4 Bg6 6.Nge2
pfeile: [%cal Gc6c5]
seite: schwarz
text: Ein Flügelangriff verträgt keinen Schlag in der Mitte.
```

## Wann gilt die Ausnahme?
Im Panow, in der Fantasy und bei Karpow (4...Sd7) kommt ...e6 zuerst. Dafür entwickelt sich der Königsläufer aktiv, etwa nach b4 oder d6.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Nf6 5.Nc3 e6 6.Nf3 Bb4
pfeile: [%cal Gb4c3,Gf6d5]
seite: schwarz
text: Der Lb4 fesselt den Angreifer von d5.
```

## Welcher Plan wann?
- **e5 im Vorstoß:** ...c5 gegen d4, bei 4.Le3 auch ...f6 gegen e5.
- **Tausch auf d5:** c-Linie, Springer nach c6 und f6, später ...b5-b4.
- **Weiß weicht ab:** ...d5 spielen und prüfen, ob e4 gedeckt ist.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.Bd3 Nc6 5.c3 Nf6 6.Bf4 Bg4 7.Qb3 Qd7 8.Nd2 e6 9.Ngf3 Bxf3 10.Nxf3 Bd6 11.Bxd6 Qxd6 12.O-O O-O
pfeile: [%cal Gb7b5,Gf6e4,Gc6a5]
seite: schwarz
text: Abtausch: ...b5-b4 greift die weißen Bauern am Damenflügel an.
```

## Was der Gegner will
Weiß jagt deinen Lf5 mit g4 oder h4, nimmt mit e5 Raum oder opfert auf e6. Rette zuerst den Läufer.

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng3 Bg6 6.h4
pfeile: [%cal Rh4h5,Gh7h6] [%csl Yh7]
seite: schwarz
text: ...h6 schafft das Fluchtfeld h7.
```

## Langfristige Chancen
- Wenig Schwächen, gute Endspiele.
- Nach dem Tausch auf e4 hast du am Königsflügel vier Bauern gegen drei.

## Risiken
- Wer nur abwartet, lässt Weiß ungestört angreifen: Spiel rechtzeitig ...c5.
- Nach 4...Sd7 5.De2 ist 5...Sgf6?? 6.Sd6 matt, denn dein e-Bauer darf nicht schlagen: Hinter ihm steht der König, vor ihm auf der e-Linie die De2. Spiel zuerst ...Sdf6 oder ...e6.
- Achte auf Opfer auf e6 und f7.

## Praxis statt Engine
Caro-Kann ist solide: Weiß hat selten mehr als +0,3. Auf 500–1800 Elo gewinnst du über die bessere Struktur, nicht über Angriff.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Lf5 5.Sg5 Lg6 6.S1f3 h6 7.Se6 fxe6 8.Se5 Lf5: **9.Dh5+?** Antwort: **9...g6** (+5,3 für dich, Häufigkeit etwa 76 %). Auf 10.Sxg6 greift 10...Sf6 die Dame an, und Weiß fehlt eine Figur.
- Nach 1.e4 c6 2.d4 d5 3.e5 Lf5 4.g4 Ld7 5.c4 e6 6.Sc3 c5 7.cxd5 exd5: **8.Sxd5?** Antwort: **8...Lc6 9.Sf4 Lxh1** (+3,5 für dich, Häufigkeit etwa 59 %). Der Läufer greift Springer und Turm h1 an.
- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Lf5 5.Sc5 b6: **6.Sb7?** Antwort: **6...Dd7** (+5,6 für dich, Häufigkeit etwa 19 %). Der Springer kommt aus b7 nicht mehr heraus.
- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Lf5 5.Sg5 Lg6 6.S1f3 h6 7.Se6 fxe6 8.Se5 Lf5 9.g4 Lh7: **10.Df3?** Antwort: **10...Sf6** (+5,0 für dich, Häufigkeit etwa 55 %). Der Springer unterbricht die Diagonale nach f7.
