> Aktives Spiel mit Springer auf f6: Du greifst e4 an, statt nur e5 zu decken.

## Die Idee
Nach 3.Lc4 Sf6 greifst du e4 an. Weiß hat die Wahl zwischen ruhigem 4.d3, scharfem 4.Sg5 und 4.d4. Gegen 4.Sg5 schlägst du mit ...d5 im Zentrum zurück.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6
pfeile: [%cal Gf6e4,Gc6e5] [%csl Ye4]
seite: schwarz
text: Zweispringerspiel: Druck auf e4, e5 gedeckt.
```

## Bauernhebel
- **...d5**: gegen 4.Sg5 und 4.d4 das wichtigste Gegenmittel.
- **...exd4**: wenn Weiß d4 spielt, holst du dir einen Bauern.
- **...d6**: in ruhigen Linien stützt es e5.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Na5
pfeile: [%cal Ga5c4,Rg5f7] [%csl Yf7]
seite: schwarz
text: Gegen 4.Sg5 spielst du erst ...d5, dann jagt dein Springer den Läufer c4.
```

## Wichtige Felder
- **e4**: Ziel deines Sf6 in den ruhigen Linien.
- **d5**: Zentrumspunkt gegen 4.Sg5 und 4.d4.
- **f7**: dein schwächster Punkt, achte auf Sg5 und Lc4.

## Stärken
- Aktives Spiel mit Gegenangriffschancen.
- Gegen Sg5 hast du eine klare Antwort.

## Schwächen
- Gegen Fried-Liver und Sg5 musst du genau ziehen.
- Weiß kann mit 4.d3 ein ruhiges Spiel erzwingen.

## Langfristige Chancen
- Mit ...d5 öffnest du das Spiel und holst Bauern, wenn Weiß zu hastig spielt.
- Nach 4.Sg5 d5 5.exd5 Sa5 gibst du einen Bauern, bekommst aber schnelle Entwicklung und jagst die weißen Figuren.

## Risiken
- Fried-Liver-Opfer auf f7 nach ...Sxd5.
- Zu früher Bauerngewinn kostet Entwicklung.

## Praxis statt Engine
Stockfish sieht fast Gleichstand (+0,1). Nach 4.Sg5 ist 5...Sa5 der sichere Weg. 5...Sxd5 und der Traxler 4...Lc5 sind objektiv schlechter, aber voller Fallen.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.d4 exd4 5.0-0 Sxe4 6.Te1 d5 7.Lxd5 Dxd5 8.Sc3 Da5 9.Sxe4 Le6: **10.Sxd4?** Antwort: **10...Sxd4** (+4,3 für dich, Häufigkeit etwa 35 %). Auf 11.Dxd4 folgt 11...Dxe1#.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sa5 6.Lb5+ c6 7.dxc6 bxc6 8.Ld3 Sd5: **9.Df3?** Antwort: **9...Dxg5** (+5,5 für dich, Häufigkeit etwa 16 %). Der Springer auf g5 hing.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.d4 exd4 5.0-0 Lc5 6.e5 d5 7.exf6 dxc4 8.Te1+ Le6 9.Sg5 Dd5 10.Sc3 Df5: **11.Sb5?** Antwort: **11...0-0-0** (+5,7 für dich, Häufigkeit etwa 17 %). Dein König verlässt mit der Rochade die e-Linie.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sxd5 6.Sxf7 Kxf7 7.Df3+ Ke6 8.Sc3 Sb4 9.0-0 c6 10.d4 Df6: **11.Dxf6+?** Antwort: **11...gxf6** (+4,5 für dich, Häufigkeit etwa 18 %). Ohne Damen ist der weiße Angriff vorbei.
