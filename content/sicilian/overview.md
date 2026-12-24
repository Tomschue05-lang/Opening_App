> Dein c-Bauer kämpft um d4: Kommt Weiß dorthin, tauschst du und spielst auf der c-Linie. Kommt er nicht, gehört d4 dir.

## Der Tausch um d4
Du gibst einen Flügelbauern für einen Mittelbauern. Danach hast du zwei Mittelbauern gegen einen und die halb offene c-Linie.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4
pfeile: [%cal Ga8c8] [%csl Gd6,Ge7]
text: Nach dem Tausch: d- und e-Bauer gegen einen e-Bauern.
seite: schwarz
```

## Erst b5 sichern
...a6 nimmt den weißen Figuren das Feld b5. Danach gehen ...e5 und ...b5 ohne Störung.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6
pfeile: [%cal Ga6b5,Gb7b5,Ge7e5]
text: Najdorf: ein kleiner Zug, der zwei Pläne vorbereitet.
seite: schwarz
```

### Was wäre, wenn du ...e5 sofort spielst?
Dann kommt 6.Lb5+ und du verlierst Zeit, während d5 schwach bleibt.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 e5 6.Bb5+
pfeile: [%cal Rb5e8] [%csl Yd5]
text: Ohne ...a6 nutzt Weiß das Feld b5.
seite: schwarz
```

## Der Preis von ...e5
Du jagst den Springer und nimmst Raum, aber d5 wird zum Loch. Bewache es mit ...Le6 und ...Sf6.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3 e5 7.Nb3 Be6
pfeile: [%cal Ge6d5,Gf6d5] [%csl Yd5]
text: Läufer und Springer halten d5.
seite: schwarz
```

### Was wäre, wenn du zu früh ...d5 spielst?
Dein König steht noch in der Mitte, und Weiß ist nach dem Abtausch besser entwickelt.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3 e5 7.Nb3 Be6 8.f3 d5 9.exd5
pfeile: [%cal Rd5e6,Rc3d5]
text: Erst rochieren, dann ...d5.
seite: schwarz
```

## Der Hebel ...b5
...b5 nimmt Raum, ...b4 verjagt den Sc3. Damit verlieren e4 und d5 einen Verteidiger.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3 e5 7.Nb3 Be6 8.f3 Be7 9.Qd2 O-O 10.O-O-O Nbd7 11.g4 b5 12.g5
pfeile: [%cal Gb5b4,Rg5f6] [%csl Yc3]
text: Weiß jagt f6, du antwortest zuerst mit ...b4.
seite: schwarz
```

## Die c-Linie
Seit ...cxd4 zielt dein Turm von c8 auf c3 und c2. Gegen die lange Rochade ist das sehr stark.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.Bc4 Bd7 10.O-O-O Rc8
pfeile: [%cal Gc8c3,Gg7c3]
text: Drache: Turm und Läufer treffen sich auf c3.
seite: schwarz
```

## Wenn Weiß d4 liegen lässt
Bei 2.Sc3, f4 oder g3 besetzt du d4 selbst, mit Springer oder Bauern.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.f4 g6 4.Nf3 Bg7 5.Bb5
pfeile: [%cal Gc6d4,Gg7d4] [%csl Yd4]
text: Das freie Feld d4 gehört dir.
seite: schwarz
```

## Wenn Weiß c3 spielt
Gegen die Alapin schlägst du sofort mit ...d5. Der Sb1 kann nicht mehr nach c3, deine Dame steht sicher.

```brett
züge: 1.e4 c5 2.c3 d5 3.exd5 Qxd5
pfeile: [%cal Gd5d4] [%csl Yc3]
text: Die Dame steht zentral und wird nicht gejagt.
seite: schwarz
```

## Welcher Plan wann?
- **Weiß rochiert lang** (Englischer Angriff, Drache): sofort angreifen mit ...b5 oder auf der c-Linie.
- **Weiß rochiert kurz** (6.Le2): ...e5, ...Le6, ...Tc8 und d5 im Blick.
- **Weiß spielt Lc4:** ...e6 sperrt ihn, dann ...b5.
- **Weiß spielt kein d4:** Figuren nach d4, oder ...d5 vorbereiten.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Bc4 e6 7.Bb3 b5
pfeile: [%cal Gb5b4,Gc8b7,Rb3e6]
text: Gegen den Lc4: erst zumachen, dann Raum holen.
seite: schwarz
```

## Was Weiß will
Er entwickelt schneller und greift am Königsflügel an, oft mit f4-f5 oder g4-g5. Auf d5 will er einen Springer festsetzen.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3 e5 7.Nb3 Be6 8.f3 Be7
pfeile: [%cal Rg2g4,Rd1d2,Rc3d5]
text: Weiß plant Dd2, lange Rochade und g4.
seite: schwarz
```

## Stärken
- Statistisch die erfolgreichste Antwort auf 1.e4 für Schwarz.
- Unausgeglichene Stellungen mit echten Gewinnchancen.
- Klare Pläne: c-Linie, Damenflügel und ...d5.

## Schwächen
- Viel Theorie, besonders im Najdorf.
- Weiß hat Initiative, Fehler im Eröffnungsstadium werden hart bestraft.
- Nach ...e5 ist d5 ein dauerhaftes Loch, d6 kann rückständig werden.

## Risiken
- Bei entgegengesetzten Rochaden zählt jedes Tempo: wer zuerst angreift, gewinnt.
- Achte auf Opfer auf e6, d5 und b5 (Sd5, Sf5, Lxb5).
- Gegen Anti-Sizilianer (Alapin, Morra, Grand Prix, Geschlossen) brauchst du eigene Pläne.

## Praxis statt Engine
Stockfish gibt Weiß rund +0,3. Du spielst dafür auf Gewinn, denn die Stellung ist nicht symmetrisch. Unter 1800 Elo triffst du öfter auf Nebenwege als auf Offenes Sizilianisch.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.Sc3 Sc6 3.f4 g6 4.Sf3 Lg7 5.Lb5 Sd4 6.0-0 a6: **7.La4?** Antwort: **7...b5 8.Lb3 c4** (+5,7 für dich, Häufigkeit etwa 16 %). Die Bauern fangen den Läufer.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Le3 Lg7 7.f3 0-0 8.Dd2 Sc6 9.Lc4 Ld7 10.0-0-0 Tc8: **11.g4?** Antwort: **11...Sxd4** (+5,7 für dich, Häufigkeit etwa 14 %). Nach 12.Lxd4 schlägt der Turm auf c4.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 a6 6.Lg5 e6 7.f4 Le7 8.Df3 Dc7 9.0-0-0 Sbd7 10.g4 b5: **11.e5?** Antwort: **11...Lb7** (+4,6 für dich, Häufigkeit etwa 14 %). Der Läufer greift die Dame an, dahinter steht der Turm h1.
- Nach 1.e4 c5 2.Sf3 d6 3.Lb5+ Ld7 4.Lxd7+ Dxd7 5.c4 Sc6 6.Sc3 Sf6 7.d4 cxd4 8.Sxd4 g6 9.f3 Lg7: **10.0-0?** Antwort: **10...Sxe4** (+2,4 für dich, Häufigkeit etwa 13 %). Nach dem Abzug ist der Sd4 zweimal angegriffen.
