> Ein Springer für einen Bauern: Du opferst auf f7, jagst den König heraus und spielst auf Angriff, bevor Schwarz sich sortiert.

## Die Idee
Das Alien Gambit von Witty Alien ist eine Waffe gegen die Caro-Kann-Verteidigung. Nach 4...Sf6 5.Sg5 h6 6.Sxf7 Kxf7 hast du für den Springer nur einen Bauern bekommen, aber der schwarze König steht auf f7 und kann nicht mehr rochieren. Im Martian Gambit (4...Lf5 5.Sg5 Lg6 6.S1f3 h6 7.Se6) ist die Idee dieselbe, nur gegen e6. Objektiv sind beide Gambits nicht korrekt. Sie sind eine Waffe für schnelle Partien.

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Ng5 h6 6.Nxf7 Kxf7
pfeile: [%cal Gf1c4,Gg1f3] [%csl Yf7]
text: Lc4+ und Sf3 mit der Idee Se5+ richten sich gegen den König auf f7. Dh5+ geht nicht, denn der Sf6 schlägt dort die Dame.
```

## Bauernhebel
- **c2-c4 und d4-d5**: öffnen Linien gegen e6 und den König.
- **h2-h4-h5**: im Martian Gambit gegen den Läufer g6.
- Schwarz befreit sich mit **...c5** oder **...e5**, um selbst Linien zu öffnen und Figuren zu tauschen.

## Wichtige Felder
- **f7 und e6**: Hier wird der schwarze König angegriffen.
- **e5**: Von hier gibt dein Springer Schach, wenn der König auf f7 steht.
- **Diagonale a2-g8**: Lc4 auf dieser Diagonale ist deine wichtigste Figur.

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng5 Bg6 6.N1f3 h6 7.Ne6
pfeile: [%cal Ge6d8,Ge6f8,Ge6g7] [%csl Ye6]
text: Martian Gambit: 7.Se6 greift Dame und Läufer f8 an. Nach ...fxe6 steht der König offen.
```

## So bestrafst du Fehler
- **7...Lg4?** 8.Se5+ gewinnt die Figur zurück.
- **7...Dd5??** 8.Lc4 fesselt die Dame an den König. Nach 8...Dxc4 gewinnt die Gabel 9.Se5+ die Dame.
- **5...g6 6.Lc4 Lh6??** 7.Lxf7+! Der König darf nicht schlagen, weil dein Sg5 den Läufer deckt. Nach 7...Kf8 ist 8.Se6+ stark, denn 8...Kxf7 9.Sxd8+ kostet die Dame.
- **Martian 8...Lh5??** 9.Dxh5+ g6 10.Dxg6 matt.

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Ng5 h6 6.Nxf7 Kxf7 7.Nf3 Qd5 8.Bc4
pfeile: [%cal Gc4d5,Gf3e5]
text: Die Dame d5 ist an den König gefesselt. Schlägt sie auf c4, folgt die Gabel 9.Se5+.
```

## Stärken
- Schockwert: Kaum ein Caro-Kann-Spieler hat das vorbereitet.
- Klare Angriffsziele, wenige Varianten zu lernen.
- Sehr gefährlich in Blitz und Bullet.

## Schwächen
- Objektiv steht Schwarz klar besser: Du hast für den Springer nur einen Bauern.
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
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Sg5 h6 6.Sxf7 Kxf7 7.Sf3 c5 8.Lc4+: **8...Le6?** Antwort: **9.Se5+ Ke8 10.Lxe6** (+7,7 für dich, Häufigkeit etwa 40 %). Das Schach vertreibt den König von der Deckung des Läufers.
- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Sg5 h6 6.Sxf7 Kxf7 7.Sf3 Lf5 8.Lc4+: **8...Le6?** Antwort: **9.Se5+ Ke8 10.Lxe6** (+8,9 für dich, Häufigkeit etwa 31 %). Das Schach vertreibt den König von der Deckung des Läufers.
- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Sg5 h6 6.Sxf7 Kxf7 7.Sf3 e6 8.Se5+: **8...Ke7?** Antwort: **9.Sg6+ Ke8 10.Sxh8** (+6,0 für dich, Häufigkeit etwa 22 %). Gabel auf König und Turm.
