> Bau mit e4 und d4 das Zentrum, stell Le3 und Dd2 auf und tausche den Läufer g7 mit Lh6.

## Die Idee
Schwarz lässt dir das Zentrum und will es später angreifen. Du spielst Sc3, Le3, Dd2 und rochierst lang. Danach gehen die Bauern am Königsflügel nach vorn. Die Alternative ist 4.f4 mit noch mehr Raum.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Be3 Bg7 5.Qd2 O-O 6.O-O-O Nc6 7.f3 a6 8.h4
pfeile: [%cal Gh4h5,Ge3h6,Rb7b5]
text: h5 und Lh6 gegen den König, Schwarz sucht ...b5.
```

## Bauernhebel
- **h4-h5**: öffnet die h-Linie für Turm und Dame.
- **d4-d5**: verjagt den Springer von c6.
- **e4-e5**: nach f4 greift er den Springer auf f6 an.
- Schwarz spielt **...e5** oder **...c5** gegen dein Zentrum.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.f4 Bg7 5.Nf3 O-O 6.Bd3 Na6 7.O-O c5 8.d5
pfeile: [%cal Ge4e5,Ra6c7,Rb7b5]
text: Mit f4 und d5 hast du Raum, e5 ist dein Durchbruch.
```

## Wichtige Felder
- **h6**: hier tauschst du den Verteidiger g7.
- **d5**: dein vorgeschobener Bauer nimmt Schwarz Platz.
- **f7**: Angriffspunkt nach einem frühen ...Sd7.

```brett
züge: 1.e4 g6 2.d4 Bg7 3.Nf3 d6 4.Bc4 Nd7
pfeile: [%cal Gc4f7,Gf3g5] [%csl Ye6]
text: 4...Sd7 ist ein Fehler: Lxf7+, Sg5+ und Se6 fangen die Dame.
```

## Stärken
- Klarer Aufbau gegen fast alles.
- Mehr Raum und ein leicht spielbarer Angriff.

## Schwächen
- Das breite Zentrum braucht Deckung.
- Nach 0-0-0 kann ...b5 gefährlich werden.

## Langfristige Chancen
- Mattangriff auf der h-Linie.
- Raumvorteil auch im Mittelspiel ohne Angriff.

## Risiken
- Nach 4.f4 c5 ist dein Vorteil nur klein.
- Zu frühes Vorrücken lässt Felder hinter den Bauern zurück.

## Praxis statt Engine
Stockfish gibt dir rund +0,7. Praktisch zählt der Plan mit Le3, Dd2, Lh6 und h4. Ohne Angriff kontert Schwarz deine Mitte mit ...c5 oder ...e5.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 d6 2.d4 Sf6 3.Sc3 g6 4.f4 Lg7 5.Sf3 c5 6.Lb5+ Ld7 7.e5: **7...dxe5?** Antwort: **8.dxe5 Sg4 9.h3** (+2,6 für dich, Häufigkeit etwa 56 %). Der Springer muss an den Rand.
- Nach 1.e4 d6 2.d4 Sd7 3.Sc3 e5 4.f4 Sgf6 5.Sf3 exd4 6.Dxd4 d5 7.Sxd5 Lc5 8.Sxf6+: **8...Sxf6?** Antwort: **9.Dxc5** (+7,3 für dich, Häufigkeit etwa 19 %). Der Läufer c5 hatte nur den Springer d7 als Deckung.
- Nach 1.e4 g6 2.d4 Lg7 3.Sf3 d6 4.Lc4: **4...Lg4?** Antwort: **5.Lxf7+ Kxf7 6.Sg5+ Ke8 7.Dxg4** (+3,8 für dich, Häufigkeit etwa 15 %). Das Abzugsmotiv gewinnt den Läufer g4 zurück.
- Nach 1.e4 d6 2.d4 Sf6 3.Sc3 g6 4.Le3 Lg7 5.Dd2 0-0 6.0-0-0: **6...e5?** Antwort: **7.dxe5** (+3,7 für dich, Häufigkeit etwa 13 %). Auf 7...dxe5 gewinnt 8.Dxd8 Txd8 9.Txd8+ den Turm.
