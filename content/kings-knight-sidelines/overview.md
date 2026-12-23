> Schwarz greift früh zu Nebenwegen: Nimm das Angebot an, entwickle schnell und zeig die Lücken am König.

## Die Idee
Nach 1.e4 e5 2.Sf3 weicht Schwarz oft von 2...Sc6 ab. Gegen 2...f6, 2...d5 und 2...f5 schlägst du einen Bauern und bekommst klaren Vorteil. Gegen ruhigere Züge wie 2...Ld6 entwickelst du dich mit Lc4 und d4.

```brett
züge: 1.e4 e5 2.Nf3 f6 3.Nxe5
pfeile: [%cal Gd1h5,Rf6e5] [%csl Yh5]
text: Nimmt Schwarz mit 3...fxe5, folgt 4.Dh5+. Besser ist 3...De7.
```

## Bauernhebel
- **d2-d4**: baut das Zentrum, auch gegen den Läufer c5.
- **d2-d3**: greift den vorgerückten Bauern e4 an.
- **h2-h4**: Nach 2...f6 3.Sxe5 fxe5 4.Dh5+ Ke7 landet der König oft auf g6. Dort jagst du ihn mit h4 weiter.

```brett
züge: 1.e4 e5 2.Nf3 d5 3.exd5 e4 4.Qe2
pfeile: [%cal Gd2d3,Ge2e4] [%csl Ye4]
text: Mit De2 und d3 holst du den Bauern e4 und bleibst vorn.
```

## Wichtige Felder
- **f7**: dein Läufer auf c4 zielt darauf.
- **h5**: hier gibt die Dame Schach gegen 2...f6.
- **e5**: Vorposten deines Springers gegen 2...f5.

```brett
züge: 1.e4 e5 2.Nf3 f5 3.Nxe5 Nf6 4.Bc4
pfeile: [%cal Gc4f7,Gd2d4] [%csl Yf7]
text: Lettisches Gambit: Der Läufer zielt auf f7, d4 stützt den Springer.
```

## Stärken
- Oft hast du früh einen Mehrbauern oder mehr.
- Der schwarze König bleibt lange in der Mitte.

## Schwächen
- Deine Dame oder dein Springer stehen früh vorn und werden angegriffen.
- Nach 2...Ld6 ist dein Vorteil klein.

## Langfristige Chancen
- Das Läuferpaar, wenn Schwarz bei 2...d5 auf c3 tauscht.
- Ein Bauer mehr im Endspiel nach Abtausch.

## Risiken
- Nach Turmgewinn die Dame zurückholen, bevor du weiter schlägst.
- Gegen 3...De7 nicht Dh5+ geben, sondern 4.Sf3.

## Praxis statt Engine
Viele Nebenzüge kosten Schwarz laut Stockfish sofort einen Bauern oder mehr. Der Vorteil kommt aber nur, wenn du die Antwort kennst. Sonst reicht es, e5 und f7 anzugreifen.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 f5 3.Sxe5: **3...fxe4?** Antwort: **4.Dh5+ g6 5.Sxg6 hxg6 6.Dxh8** (+4,4 für dich, Häufigkeit etwa 44 %). Auf 5...hxg6 fällt mit 6.Dxh8 der Turm.
- Nach 1.e4 e5 2.Sf3 f6 3.Sxe5 De7 4.Sf3 Dxe4+ 5.Le2 Sc6 6.0-0 d5 7.d4 Lf5 8.Ld3 Dg4 9.h3: **9...Dg6?** Antwort: **10.Sh4 Lxd3 11.Te1+** (+6,4 für dich, Häufigkeit etwa 64 %). Die Dame ist angegriffen und verliert die Deckung ihrer Figuren.
- Nach 1.e4 e5 2.Sf3 f5 3.Sxe5 Sf6 4.Lc4 d5 5.exd5: **5...Sxd5?** Antwort: **6.Dh5+ g6 7.Sxg6** (+7,0 für dich, Häufigkeit etwa 65 %). Auf 7...hxg6 fällt mit 8.Dxh8 der Turm.
- Nach 1.e4 e5 2.Sf3 f6 3.Sxe5 fxe5 4.Dh5+ Ke7 5.Dxe5+ Kf7 6.Lc4+: **6...Kg6?** Antwort: **7.Df5+ Kh6 8.h4** (Matt, Häufigkeit etwa 66 %). Der König läuft in ein Mattnetz.
