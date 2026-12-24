> Erst der Läufer, dann e3 und c3: Die Pyramide hält die Mitte, dein Springer landet auf e5.

## Der rote Faden
Der Damenläufer muss vor e3 raus, sonst bleibt er eingesperrt. Auf f4 schielt er auf c7 und bewacht e5.

```brett
züge: 1.d4 d5 2.Bf4 Nf6 3.e3
pfeile: [%cal Gf4c7,Gf4e5]
text: Läufer draußen, jetzt darf e3.
```

## Die Pyramide c3-d4-e3
c3 und e3 halten d4. Mit fester Mitte findet dein Springer auf e5 Halt.

```brett
züge: 1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2
pfeile: [%cal Gc3d4,Ge3d4,Gf3e5]
text: Die Mitte steht, e5 ist dein Ziel.
```

## Angriff am Königsflügel
Ld3 zielt nach h7, dann folgen Se5 und f4 oder Df3. Der zweite Weg ist der Bruch e3-e4.

```brett
züge: 1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 Bd6 5.Bg3 O-O 6.Nbd2 c5 7.c3 Nc6 8.Bd3
pfeile: [%cal Gd3h7,Gf3e5,Ge3e4]
text: Erst Se5, e4 erst, wenn alles steht.
```

## Wann c3, wann c4?
Gegen ...c5 und ...Db6 brauchst du c3. Fehlt ...c5, drückst du oft mit c4 selbst gegen d5.

```brett
züge: 1.d4 e6 2.Bf4 d5 3.e3 Bd6 4.Bg3 Bxg3 5.hxg3 Nf6 6.Nd2 Nc6 7.Ngf3 Qe7 8.c4
pfeile: [%cal Gc4d5,Gh1h7]
text: c4 gegen d5, der Turm wirkt auf h7.
```

## Was, wenn ...Db6?
Dein Läufer deckt b2 nicht mehr. Mit Db3 bietest du den Damentausch an.

```brett
züge: 1.d4 d5 2.Bf4 Nf6 3.e3 c5 4.c3 Qb6 5.Qb3
pfeile: [%cal Rb6b2,Gb3b6]
text: Dame gegen Dame, b2 ist gedeckt.
```

## Was, wenn ...g6?
Auf d3 prallt der Läufer gegen g6, also geht er nach e2. h3 gibt dem Lf4 das Feld h2, Raum holst du am Damenflügel.

```brett
züge: 1.d4 Nf6 2.Bf4 g6 3.Nf3 Bg7 4.e3 O-O 5.h3 d6 6.Be2
pfeile: [%cal Gf4h2,Ga2a4]
text: Rückzugsfeld h2, Plan am Damenflügel.
```

## Was, wenn du e4 zu früh spielst?
Ohne Vorbereitung verlierst du Material. e4 kommt erst, wenn Figuren es stützen.

```brett
züge: 1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 Bd6 5.Bg3 O-O 6.Nbd2 c5 7.c3 Nc6 8.e4 Bxg3 9.hxg3 dxe4
pfeile: [%cal Re4f3]
text: Der Sf3 ist angegriffen.
```

## Welcher Plan wann?
- **...e6 und ...Ld6:** Lg3, h-Linie, Se5 oder c4.
- **...c5 und ...Db6:** c3, b2 schützen, dann e5 und e4.
- **...Lf5:** Läufer tauschen oder c4 gegen d5.
- **...g6:** Le2, h3, Raum am Damenflügel.
- **...b6 und ...f5:** Ld3 und um e4 kämpfen.

## Was der Gegner will
Er tauscht deinen Lf4 mit ...Ld6 oder ...Sh5. Oder er sprengt die Mitte mit ...c5 oder ...e5.

```brett
züge: 1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 Bd6
pfeile: [%cal Rd6f4,Re6e5]
text: Lg3 weicht aus und bleibt auf der Diagonale.
```

## Stärken
- Wenig Theorie, immer ähnliche Stellungen.
- Solide Stellung ohne frühe Schwächen.

## Schwächen
- Wenig Druck, Schwarz gleicht leicht aus.
- Schwarz kann deinen Läufer f4 mit ...Ld6 oder ...Sh5 abtauschen.

## Langfristige Chancen
- Du spielst den Zentrumsstoß e4 oder greifst mit Se5, Df3 und dem Ld3 den König an.

## Risiken
- Zu passives Spiel lässt ...c5 und ...Db6 stark wirken. Achte auf b2.

## Praxis statt Engine
Stockfish sieht nach 2.Lf4 fast Gleichstand (+0,1). Praktisch kennst du deinen Plan aber besser als viele Gegner: erst d4, Lf4, e3, Sf3, c3, Sbd2, Ld3 und 0-0, dann Se5 oder e4.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 d5 2.Lf4 Sf6 3.e3 e6 4.Sf3 Ld6 5.Lg3 0-0 6.Sbd2 Sbd7 7.c3 b6 8.Ld3 Lb7 9.De2: **9...c5?** Antwort: **10.Lxd6** (+7,6 für dich, Häufigkeit etwa 21 %). ...c5 lässt den Läufer d6 ungedeckt.
