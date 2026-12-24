> Du lässt d4 liegen, hältst die Mitte zu und greifst am Königsflügel an. Schwarz läuft am Damenflügel.

## 1. Du verzichtest auf d4
2.Sc3 statt 2.Sf3: Kein Tausch, keine offene c-Linie. Dafür darf Schwarz das Feld d4 behalten.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.d3 d6
pfeile: [%cal Rc6d4,Rg7d4,Gg2e4]
text: Schwarz bewacht d4. Dein Lg2 und d3 halten e4 fest.
```

## 2. Dein Hebel heißt f4
Die Mitte ist zu, also kannst du ohne Risiko am Flügel vorgehen. Ziel sind f5 oder g4.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.d3 d6 6.f4 e6 7.Nf3 Nge7 8.O-O O-O
pfeile: [%cal Gf4f5,Gg3g4]
text: Turm und Springer stehen hinter dem f-Bauern.
```

## 3. Der andere Plan: Lh6
Mit Le3 und Dd2 tauschst du den Lg7, den besten Verteidiger des Königs.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.d3 d6 6.Be3 Nf6 7.Qd2 O-O
pfeile: [%cal Ge3h6,Rf6g4]
text: Lh6 droht den Tausch. ...Sg4 ist die Antwort, auf die du achtest.
```

## Was wäre, wenn du lang rochierst?
Schwarz stürmt am Damenflügel. Genau dorthin läuft dein König.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.d3 d6 6.Be3 Nf6 7.Qd2 O-O 8.Nge2 Rb8 9.O-O-O Ng4
pfeile: [%cal Rg4e3,Rg4f2,Rb7b5]
text: ...Sg4 greift Le3 und f2 an, dazu kommt ...b5. Rochiere kurz.
```

## Was wäre, wenn du doch d4 spielst?
Im dritten Zug verlierst du einen Bauern, weil deine Dame nicht zurücknehmen darf.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.d4 cxd4
pfeile: [%cal Rd4c3,Rc6d4]
text: Auf Dxd4 folgt ...Sxd4.
```

## Grand-Prix: f4 ohne g3
Gegen ...d6 oder mit 3.f4 geht der Läufer nach c4 und zielt auf f7. Später öffnet f5 die Linien.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.f4 g6 4.Nf3 Bg7 5.Bc4 e6 6.f5
pfeile: [%cal Gc4f7,Gf5e6,Rd7d5]
text: Das Bauernopfer kommt, bevor ...d5 deinen Läufer jagt.
```

## Wenn Schwarz die Mitte öffnet
Gegen 2...e6 tauschst du auf d5. Der Bauer wird zum Ziel und dein Lg2 bekommt Luft.

```brett
züge: 1.e4 c5 2.Nc3 e6 3.g3 d5 4.exd5 exd5 5.Bg2 d4 6.Nce2 Nc6 7.d3
pfeile: [%cal Ge2d4,Gc2c3]
text: d4 ist weit vorgerückt. c3 greift ihn an.
```

## Wenn Schwarz e4 sofort angreift
Gegen 2...Sf6 jagst du den Springer mit e5 und öffnest danach mit d4.

```brett
züge: 1.e4 c5 2.Nc3 Nf6 3.e5 Ng8 4.d4
pfeile: [%cal Gd4c5,Ge5f6]
text: Schwarz hat zwei Züge verloren, du bist vorn.
```

## Welcher Plan wann?
- Schwarz baut mit ...g6 oder ...e5 auf: d3, Lg2, dann f4 oder Lh6.
- Schwarz spielt ...d6 und wartet: f4, Sf3, Lc4, Dame nach h4.
- Schwarz öffnet früh (...d5, ...Sf6): Nimm die Einladung an und rechne in der Mitte.
- Schwarz vergisst c5 (2...Sc6, ...e6, ...Lg7): Nimm den Bauern.

## Was der Gegner will
...Tb8 und ...b5-b4 vertreiben deinen Sc3. Ein Springer auf d4 und der Lg7 stören deinen Aufbau.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.d3 d6 6.Be3 Nf6 7.Qd2 O-O 8.Nge2 Rb8 9.O-O b5
pfeile: [%cal Rb5b4,Gh2h3,Gf2f4]
text: Ein Wettlauf an zwei Flügeln. h3 hält ...Sg4 ab, dann kommt f4.
```

## Stärken
- Solide, flexibel, wenig Theorie.
- Schwarz hat weniger Gegenspiel als in offenen Sizilianern.

## Schwächen
- Schwarz kann mit ...b5 und ...Sd4 am Damenflügel kontern.
- Ohne klaren Plan wirkt die Stellung passiv.

## Langfristige Chancen
- Der Bauernsturm mit f4, g4 und f5 gibt dir einen Angriff, den du in Ruhe vorbereiten kannst.

## Risiken
- Schwarz ist am Damenflügel oft schneller: Nach ...b5-b4 muss dein Sc3 weichen.
- Ein Springer auf d4 stört deinen ganzen Aufbau.

## Praxis statt Engine
Stockfish sieht nur Gleichstand (0,0 bis +0,1). Dafür brauchst du kaum Theorie und hast einen klaren Plan: g3, Lg2, d3, f4, Sf3, dann Königsangriff.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.Sc3 d6 3.f4 Sc6 4.Sf3 g6 5.Lc4 Lg7 6.0-0: **6...Lg4?** Antwort: **7.Lxf7+ Kxf7 8.Sg5+ Ke8 9.Dxg4** (+2,6 für dich, Häufigkeit etwa 18 %). Das Abzugsmotiv gewinnt den Läufer g4 zurück.
