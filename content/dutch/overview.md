> Halte e4 mit ...f5 und ...Sf6, wähle deine Bauernmauer und greife am Königsflügel an.

## 1. Das Feld e4
Weiß will mit e4 die Mitte besetzen. Dein f-Bauer und dein Springer verbieten das.

```brett
züge: 1.d4 f5 2.Nc3 Nf6
pfeile: [%cal Gf5e4,Gf6e4,Rc3e4] [%csl Ye4]
seite: schwarz
text: Zwei Wächter halten e4, Weiß kommt vorerst nicht dorthin.
```

## 2. Der Preis
...f5 öffnet die Diagonalen zu deinem König. Darum zählt Entwicklung vor Bauernzügen.

```brett
züge: 1.d4 f5 2.Bg5 Nf6 3.Bxf6 exf6
pfeile: [%cal Gf6e5] [%csl Re6,Rg6]
seite: schwarz
text: Nimm zur Mitte: f6 deckt e5, und dein König bleibt geschützt.
```

## 3. Leningrad: erst ...d6, dann ...e5
Der Läufer g7 und die Dame auf e8 bereiten den Hebel vor.

```brett
züge: 1.d4 f5 2.g3 Nf6 3.Bg2 g6 4.Nf3 Bg7 5.O-O O-O 6.c4 d6 7.b3 Qe8
pfeile: [%cal Ge7e5,Ge8e7]
seite: schwarz
text: Die Dame stützt ...e5 und verlässt die d-Linie.
```

### Was wäre, wenn du ...e5 zu früh ziehst?
Dann fehlt dem Bauern die Stütze.

```brett
züge: 1.d4 f5 2.g3 Nf6 3.Bg2 g6 4.Nf3 Bg7 5.O-O O-O 6.c4 d6 7.Nc3 e5 8.dxe5 dxe5 9.Nxe5
pfeile: [%csl Ye5]
seite: schwarz
text: Gegen 7.Sc3 verliert der frühe Hebel einen Bauern.
```

## 4. Stonewall: die Mauer
f5, e6 und d5 halten e4 fest. Kein Bauer deckt mehr e5, das übernimmt dein Ld6.

```brett
züge: 1.d4 f5 2.g3 Nf6 3.Bg2 e6 4.Nf3 d5 5.O-O Bd6 6.c4 c6
pfeile: [%cal Gd6e5,Gf6e4] [%csl Ye5]
seite: schwarz
text: Der Springer will nach e4, der Läufer hütet e5.
```

### Was wäre, wenn du zu früh auf e5 tauschst?
Steht dein Springer noch auf f6, folgt eine Bauerngabel.

```brett
züge: 1.d4 f5 2.g3 Nf6 3.Bg2 e6 4.Nf3 d5 5.O-O Bd6 6.b3 O-O 7.Bb2 c6 8.Ne5 Nbd7 9.Nd2 Qe8 10.c4 Nxe5 11.dxe5
pfeile: [%cal Re5f6,Re5d6]
seite: schwarz
text: dxe5 greift Sf6 und Ld6 zugleich an. Erst ...Se4, dann tauschen.
```

## 5. Klassisch: die Dame wandert
...e6, ...Le7 und ...d6 halten alles offen. Die Dame geht über e8 nach h5.

```brett
züge: 1.d4 f5 2.Nf3 Nf6 3.g3 e6 4.Bg2 Be7 5.O-O O-O 6.c4 d6 7.Nc3 Qe8 8.Qc2 Qh5
pfeile: [%cal Gh5h2,Gb8c6]
seite: schwarz
text: Von h5 drückt die Dame auf h2, der Damenspringer kommt nach.
```

## Welcher Plan wann?
- Fianchettiert Weiß mit g3, passen Leningrad, Stonewall oder Klassisch.
- Gegen 2.Lg5, 2.Sc3 und den Londoner Läufer baust du ruhig mit ...Sf6 auf.
- Gegen 2.e4 nimmst du den Bauern und suchst den Damentausch.

## Bauernhebel
- **...e5**: dein Ziel in Leningrad und Klassisch.
- **...c6**: stützt d5 oder nagt an d5.
- **...c5**: greift d4 an, etwa im Nimzo-Holländisch.

## Was der Gegner will
Weiß will e4 durchsetzen oder das Feld e5 besetzen. Gefährlich für dich sind die Diagonalen a2-g8 und h5-e8.

```brett
züge: 1.d4 f5 2.c4 Nf6 3.g3 e6 4.Bg2 Be7 5.Nc3 O-O 6.Nf3 d6 7.O-O Qe8 8.Re1
pfeile: [%cal Re2e4] [%csl Ye4]
seite: schwarz
text: Weiß droht e4. Deine Dame geht nach h5. Nach e4 tauschst du dort.
```

## Stärken und Schwächen
- Stark: aktives Spiel und Gewinnchancen.
- Schwach: die Diagonale a2-g8 und das Feld e6.

## Langfristige Chancen
- Der Vorstoß ...e5 gibt deinen Figuren Raum für den Königsangriff.
- Die halboffene f-Linie bleibt dir nach ...fxe4 erhalten.

## Risiken
- Das Feld e6 und die Diagonale h5-e8 sind geschwächt, achte auf frühe Schachs.
- Kommt Weiß zu e4, steht dein König unsicher.

## Praxis statt Engine
Die Engine gibt Weiß rund +0,5, denn ...f5 schwächt deinen König. Auf 500 bis 1800 Elo ist dein Plan aber leicht zu spielen: ...Sf6, ...e6, ...Le7, ...0-0, ...d6 und dann die Dame über e8 nach h5.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 f5 2.e4 fxe4: **3.Dh5+?** Antwort: **3...g6 4.Dh4** (+0,7 für dich, Häufigkeit etwa 31 %). Die weiße Dame verliert Zeit, du behältst den Bauern.
