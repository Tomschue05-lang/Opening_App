> Ein Springer für einen Bauern: Du opferst auf f7, jagst den König heraus und spielst auf Angriff, bevor Schwarz sich sortiert.

## Die Idee
Das Alien Gambit von Witty Alien ist eine Waffe gegen die Caro-Kann-Verteidigung. Nach 4...Sf6 5.Sg5 h6 6.Sxf7 Kxf7 hast du für den Springer nur einen Bauern bekommen, aber der schwarze König steht auf f7 und kann nicht mehr rochieren. Im Martian Gambit (4...Lf5 5.Sg5 Lg6 6.S1f3 h6 7.Se6) ist die Idee dieselbe, nur gegen e6. Objektiv sind beide Gambits nicht korrekt. Sie sind eine Waffe für schnelle Partien.

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Ng5 h6 6.Nxf7 Kxf7
pfeile: [%cal Gf1c4,Gg1f3,Gd1h5] [%csl Yf7]
text: Nach dem Opfer: Lc4+, Sf3 und Dh5 oder Df3 richten sich gegen den König auf f7.
```

## Bauernhebel
- **c2-c4 und d4-d5**: öffnen Linien gegen e6 und den König.
- **h2-h4-h5**: im Martian Gambit gegen den Läufer g6.
- Schwarz befreit sich mit **...c5** oder **...e5**, um selbst Linien zu öffnen und Figuren zu tauschen.

## Wichtige Felder
- **f7 und e6**: Hier wird der schwarze König angegriffen.
- **e5**: Für deinen Springer Se5+ mit Schach.
- **Diagonale a2-g8**: Lc4 auf dieser Diagonale ist deine wichtigste Figur.

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng5 Bg6 6.N1f3 h6 7.Ne6
pfeile: [%cal Ge6d8,Ge6f8,Ge6g7] [%csl Ye6]
text: Martian Gambit: 7.Se6 greift Dame und Läufer f8 an. Nach ...fxe6 steht der König offen.
```

## So bestrafst du Fehler
- **7...Lg4?** 8.Se5+ gewinnt die Figur zurück.
- **7...Dd5??** 8.Lc4 fesselt die Dame an den König.
- **5...g6 6.Lc4 Lh6??** 7.Lxf7+! Nimmt der König, folgt Se6+.
- **Martian 8...Lh5??** 9.Dxh5+ g6 10.Dxg6 matt.

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Ng5 h6 6.Nxf7 Kxf7 7.Nf3 Qd5 8.Bc4
pfeile: [%cal Gc4f7]
text: Fesselung: Die Dame d5 kann nicht weg.
```

## Stärken
- Schockwert: Kaum ein Caro-Kann-Spieler hat das vorbereitet.
- Klare Angriffsziele, wenige Varianten zu lernen.
- Sehr gefährlich in Blitz und Bullet.

## Schwächen
- Objektiv steht Schwarz besser: Du bist eine Figur gegen Bauern zurück.
- Kennt Schwarz die Verteidigung (...e6, ...Ld6, ...Te8, König nach g8), verpufft der Angriff.
- Jeder Damentausch hilft Schwarz.

## Langfristige Chancen
- Bleibt der schwarze König in der Mitte, kommen Te1 und Se5 mit vernichtendem Angriff.
- Gelingt der Angriff, gewinnst du die Figur mit Zinsen zurück: Schachs auf e5 und c4 kosten Schwarz oft die Dame oder einen Turm.

## Risiken
- Ohne Angriff ist das Endspiel verloren.
- Kein Damentausch, keine Pausen: Jeder ruhige Zug gibt Schwarz Zeit zum Konsolidieren.
- Spiele das Gambit nicht in langen Partien gegen starke Gegner.

## Praxis statt Engine
Ehrlich: Das Opfer 6.Sxf7 ist objektiv schlecht, Stockfish sieht dich rund zwei Bauern hinten. In Blitz und Schnellschach unter etwa 1600 Elo ist der offene König trotzdem schwer zu verteidigen. In langen Partien nimm eine solide Variante.

## Fallen zum Bestrafen
Züge, die naheliegen und verlieren (mit Stockfish geprüft):

- Nach 1.e4 c6 2.d4 d5 3.Sc3: **3...f6?** Antwort: **4.exd5 cxd5 5.Dh5+ g6 6.Dxd5** (+2,9 für dich).
- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Lf5 5.Sg5: **5...c5?** Antwort: **6.Df3 Sh6 7.Sxf7 Sxf7 8.Dxf5** (+2,0 für dich).
- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Sg5 h6 6.Sxf7: **6...Da5+?** Antwort: **7.Ld2 Dd5 8.Sxh8 Lf5 9.Le2** (+8,3 für dich).
