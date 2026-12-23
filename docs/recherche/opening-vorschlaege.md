# Opening-Recherche: neue Openings und Variationen

Stand 22.12.2026. **Umgesetzt am 23.12.2026:** Schritte 1 bis 4, dazu 7 Openings aus der Sicht der anderen Farbe (Tasks Y1–Y4). Die Zahlen unten beschreiben den Stand vor dem Ausbau; die Schritte 5 bis 7 sind noch offen (Y5).

- Alle 1.062 Linien mit Zügen: [opening-vorschlaege-linien.md](opening-vorschlaege-linien.md)
- Dieselben Daten zum Einlesen, Züge in SAN: [opening-vorschlaege.json](opening-vorschlaege.json)

## Das Wichtigste

- **Der App fehlen vor allem Antworten, nicht Openings.** Sie hat 51 Openings mit 555 Variationen. Trotzdem bleiben in den ersten vier Zügen 273 häufige Gegnerzüge ohne Antwort (häufig heißt: in mindestens 15 von 1.000 Partien). Beispiele: 2.Sf3 gegen Französisch kommt in 176 von 1.000 Partien vor, 2.Sf3 gegen Caro-Kann in 171, 1...e6 gegen 1.e4 in 98.
- **Vorschlag:** 74 neue Openings mit 629 Linien und 433 Linien für die 51 vorhandenen Openings. Danach ist keiner dieser Gegnerzüge mehr offen.
- **Empfehlung:** Schritte 1 bis 4 aus der Tabelle umsetzen. Das sind 25 neue Openings und 387 Linien. Damit ist der größte Teil der Abdeckung erreicht: Schwarz steigt von 30 auf 62 %, Weiß mit 1.e4 von 33 auf 58 %, Weiß mit 1.d4 von 26 auf 47 %. Schritt 5 schließt danach die übrigen Lücken, Opening für Opening.
- **Fallen:** 114 Linien enthalten eine Falle oder einen groben Fehler, den man bestrafen lernt. Die häufigsten stehen [weiter unten](#die-häufigsten-fallen).

## Empfohlene Reihenfolge

Die Prozentwerte sagen, in wie vielen echten Partien man nach dem vierten Gegnerzug noch eine gelernte Antwort hat. Gerechnet ist mit den jeweils am besten abgedeckten eigenen Zügen. Jede Zeile baut auf der vorigen auf.

| Schritt | Umfang | Schwarz | Weiß mit 1.e4 | Weiß mit 1.d4 | Häufige Gegnerzüge ohne Antwort |
|---|---|---:|---:|---:|---:|
| Heute | 51 Openings, 555 Variationen | 30 % | 33 % | 26 % | 273 |
| 1. Häufigste Ergänzungen (ab 30 von 1.000) | 137 Linien in 34 vorhandenen Openings | 44 % | 37 % | 36 % | 166 |
| 2. Pflicht A: Schwarz nach 1.e4 e5 | 9 neue Openings, 88 Linien | 55 % | 37 % | 36 % | 158 |
| 3. Pflicht B: Weiß mit 1.e4 | 8 neue Openings, 83 Linien | 55 % | 58 % | 39 % | 150 |
| 4. Pflicht C und D: 1.d4 und andere erste Züge | 8 neue Openings, 79 Linien | 62 % | 58 % | 47 % | 136 |
| 5. Übrige Ergänzungen | 296 Linien in 51 vorhandenen Openings | 66 % | 64 % | 52 % | 6 |
| 6. Kür: beliebte Systeme zum Selberwählen | 32 neue Openings, 271 Linien | 68 % | 65 % | 56 % | 1 |
| 7. Nische: seltene Systeme | 17 neue Openings, 108 Linien | 68 % | 66 % | 58 % | 0 |

Schritt 1 lohnt sich zuerst, weil er Openings repariert, die heute schon gelernt werden. So viele Partien nach 1.e4 sind mit Schwarz bis zum vierten weißen Zug abgedeckt, je nach erstem Zug:

| Erster Zug | Heute | Nach Schritt 1 | Mit allen Ergänzungen und Pflicht |
|---|---:|---:|---:|
| 1...e5 | 30 % | 45 % | 78 % |
| 1...c6 | 24 % | 49 % | 60 % |
| 1...e6 | 24 % | 55 % | 62 % |
| 1...c5 | 33 % | 38 % | 45 % |
| 1...d5 | 17 % | 61 % | 63 % |
| 1...d6 | 30 % | 45 % | 58 % |
| 1...Sf6 | 15 % | 53 % | 63 % |
| 1...g6 | 15 % | 31 % | 40 % |
| 1...Sc6 | 22 % | 33 % | 43 % |
| 1...b6 | 17 % | 35 % | 49 % |

## So liest man die Tabellen

- **Lichess, chess.com:** So oft bekommt man die Stellung in 1.000 eigenen Partien mit dieser Farbe. Eigene Züge zählen als gespielt; bei „Französisch, Vorstoßvariante“ spielt man also 1.e4. Lichess: 2,2 Mio. Partien, Elo 1000–2199. chess.com: Stichprobe mit 21.000 Partien, „–“ heißt zu wenig Daten.
- **Punkte:** Punktquote des Lernenden in den Lichess-Partien. Im Durchschnitt holt Weiß 52 %, Schwarz 48 %. Ein * heißt: weniger als 1.000 Partien, also nur ein Anhaltspunkt.
- **Stockfish:** Bewertung der Ausgangsstellung in Bauern aus Sicht des Lernenden (Tiefe 20). Schwarz steht normal bei −0,2 bis −0,5. Ab etwa −1 ist ein Opening objektiv schlecht und lebt von Fallen.
- **Linien:** Anzahl der Variationen, in Klammern davon Fallen.

## Pflicht: Der Gegner entscheidet, ob es vorkommt

### A. Schwarz nach 1.e4 e5

9 Openings, 88 Linien. Heute gibt es nach 1.e4 e5 nur Russisch, Philidor, Elefantengambit und das Zweispringerspiel. Gegen Spanisch, Königsgambit, Wiener Partie und Läuferspiel gibt es keine einzige Linie.

| Opening | Worum es geht | Lichess | chess.com | Linien |
|---|---|---:|---:|---:|
| [Italian Game: Giuoco Piano](opening-vorschlaege-linien.md#neu-italian-black) | **Italienisch mit Schwarz.** 3...Lc5 mit Antworten auf c3, d3, Evans-Gambit und 4.Lxf7+. | 161 | 115 | 12 (1) |
| [Scotch Game](opening-vorschlaege-linien.md#neu-scotch-black) | **Schottisch mit Schwarz.** 3...exd4 mit ...Sf6 oder ...Df6, dazu Antworten auf Schottisches und Göring-Gambit. | 79 | 60 | 11 (2) |
| [Ruy Lopez: Morphy Defense](opening-vorschlaege-linien.md#neu-ruy-lopez-black) | **Spanisch mit Schwarz.** 3...a6: geschlossen, Abtausch, frühes d3 und Marshall-Angriff. | 76 | 37 | 16 (2) |
| [Bishop's Opening and quiet 2.d3](opening-vorschlaege-linien.md#neu-bishops-opening-black) | **Läuferspiel und 2.d3 mit Schwarz.** ...Sf6, ...c6 und ...d5 mit Tempo auf den Läufer. | 66 | 72 | 8 |
| [Four Knights Game](opening-vorschlaege-linien.md#neu-four-knights-black) | **Vierspringer mit Schwarz.** Gabeltrick ...Sxe4, ...Sd4 gegen Lb5 und Antwort auf 4.d4. | 44 | 72 | 8 |
| [Vienna Game](opening-vorschlaege-linien.md#neu-vienna-black) | **Wiener Partie mit Schwarz.** 2...Sf6 und ...d5 entschärfen das Wiener Gambit. | 42 | 55 | 9 (2) |
| [Center Game and Danish Gambit](opening-vorschlaege-linien.md#neu-center-danish-black) | **Mittelgambit und Dänisch mit Schwarz.** Die Dame mit ...Sc6 jagen, das Dänische Gambit mit ...d5 kontern. | 40 | 57 | 7 (1) |
| [King's Gambit](opening-vorschlaege-linien.md#neu-kings-gambit-black) | **Königsgambit mit Schwarz.** Bauer nehmen, dann ...d5 und schnell entwickeln. | 36 | 10 | 8 (2) |
| [King's Pawn Game: Wayward Queen Attack](opening-vorschlaege-linien.md#neu-early-queen-black) | **Gegen frühe Damenzüge.** Schäfermatt mit 2.Dh5 und 2.Df3 abwehren und Tempo gewinnen. | 29 | 127 | 9 (2) |

### B. Weiß mit 1.e4

8 Openings, 83 Linien. Heute hat Weiß auf Französisch, Philidor, Russisch und 1...g6 keine Antwort. Gegen Caro-Kann gibt es nur das Alien-Gambit, gegen Sizilianisch nur Alapin, Smith-Morra und die Geschlossene Variante.

| Opening | Worum es geht | Lichess | chess.com | Linien |
|---|---|---:|---:|---:|
| [Sicilian Defense: Open](opening-vorschlaege-linien.md#neu-sicilian-open) | **Offener Sizilianer.** 2.Sf3 und 3.d4 öffnen das Zentrum, danach je nach Aufbau ein fester Angriffsplan. | 160 | 54 | 13 (2) |
| [French Defense: Advance Variation](opening-vorschlaege-linien.md#neu-french-advance) | **Französisch, Vorstoßvariante.** 3.e5 nimmt Raum und sperrt den schwarzen Damenläufer ein. | 98 | 59 | 10 (1) |
| [Caro-Kann Defense: Advance Variation](opening-vorschlaege-linien.md#neu-caro-kann-advance) | **Caro-Kann, Vorstoßvariante.** 3.e5 nimmt Raum; gegen 3...Lf5 ruhig mit Sf3 oder scharf mit h4, gegen 3...c5 den Bauern nehmen. | 81 | 46 | 12 (4) |
| [Pirc and Modern Defense: 150 Attack](opening-vorschlaege-linien.md#neu-pirc-modern-white) | **Pirc und Modern, 150-Angriff.** Le3, Dd2, lange Rochade und h4-h5 gegen das Fianchetto. Heute schon: 5 Linien in Pirc Defense. | 68 | 58 | 10 (1) |
| [Philidor Defense](opening-vorschlaege-linien.md#neu-philidor-white) | **Philidor.** 3.d4 greift das Zentrum sofort an, viele Motive auf f7 und b7. | 63 | 71 | 10 (2) |
| [Petrov's Defense](opening-vorschlaege-linien.md#neu-petrov-white) | **Russisch (Petrow).** 3.Sxe5 mit klarer Antwort auf Stafford-, Damiano- und Hauptvariante. | 41 | 72 | 10 (4) |
| [King's Knight Opening: Damiano, Elephant, Latvian](opening-vorschlaege-linien.md#neu-kings-knight-sidelines) | **Seltene Antworten auf 2.Sf3.** Strafzüge gegen 2...Lc5, 2...d5, 2...Df6, 2...f6 und 2...f5. | 39 | 94 | 11 (5) |
| [King's Pawn: 1...b6, 1...Nc6, 1...a6](opening-vorschlaege-linien.md#neu-e4-sidelines-white) | **1...b6, 1...Sc6, 1...a6.** Zentrum besetzen und schnell entwickeln. | 36 | 43 | 7 |

### C. Schwarz gegen 1.d4 und andere erste Züge

5 Openings, 56 Linien. Nach 1.d4 d5 zieht nur ein Drittel der Hobbyspieler 2.c4, der Rest spielt Londoner System, 2.Sf3, 2.e3 oder 2.Sc3. Heute gibt es keine Linie gegen 1.c4, 1.Sf3 und 1.d4 d5 2.Lf4.

| Opening | Worum es geht | Lichess | chess.com | Linien |
|---|---|---:|---:|---:|
| [Queen's Pawn Game: Colle, Torre, Trompowsky, Veresov](opening-vorschlaege-linien.md#neu-d4-systems-black) | **Gegen Damenbauernspiele.** Ein Aufbau gegen Colle, Trompowsky, Veresov, Blackmar-Diemer und 2.e3. | 69 | 73 | 11 |
| [Flank Openings: Bird, Larsen, Polish, Grob](opening-vorschlaege-linien.md#neu-flank-black) | **Gegen seltene erste Züge.** 1.e3, 1.g3, 1.f4, 1.b3, 1.b4, 1.g4: Zentrum nehmen, Mattmotive kennen. | 67 | 101 | 15 (3) |
| [London System](opening-vorschlaege-linien.md#neu-london-black) | **Gegen das Londoner System.** Früh ...c5 und ...Db6 mit Druck auf b2. | 65 | 41 | 11 (1) |
| [Réti Opening and King's Indian Attack](opening-vorschlaege-linien.md#neu-reti-black) | **Réti mit Schwarz.** ...d5 und ...Sf6, gegen den Königsindischen Angriff ...c6 mit ...Lg4. | 31 | 33 | 9 |
| [English Opening](opening-vorschlaege-linien.md#neu-english-black) | **Englisch mit Schwarz.** 1...e5, ...Sf6 und ...d5: umgekehrtes Sizilianisch. | 29 | 13 | 10 |

### D. Weiß mit 1.d4

3 Openings, 23 Linien. Heute hat Weiß keine Antwort auf 1...e5, 1...g6, 1...c6, 1...d6, 1...c5 und 1...b6.

| Opening | Worum es geht | Lichess | chess.com | Linien |
|---|---|---:|---:|---:|
| [Queen's Pawn: 1...d6, 1...c6, 1...g6, 1...b6](opening-vorschlaege-linien.md#neu-d4-sidelines-white) | **1.d4 gegen 1...c6, 1...d6, 1...g6, 1...b6, 1...Sc6.** Mit 2.c4 breit ins Zentrum, meist Übergang in bekannte Stellungen. | 145 | 178 | 9 |
| [Englund Gambit](opening-vorschlaege-linien.md#neu-englund-gambit-white) | **Gegen das Englund-Gambit.** Bauer nehmen, die Falle auf b2 und c1 kennen, Vorteil behalten. | 67 | 110 | 6 (1) |
| [Benoni Defense and Benko Gambit](opening-vorschlaege-linien.md#neu-benoni-white) | **Gegen Benoni und Wolga-Gambit.** d5 nimmt Raum; im Wolga-Gambit den Bauern behalten. | 50 | 24 | 8 |

## Ergänzungen zu vorhandenen Openings

433 Linien, sortiert nach der häufigsten Lücke. „Häufig“ zählt die Linien ab 30 von 1.000 Partien, das ist Schritt 1. 13 Linien stehen zusätzlich in einem neuen Opening und entfallen hier, wenn das kommt.

| Opening | Farbe | Linien | Häufig | Die häufigsten neuen Antworten (je 1.000 Partien) |
|---|---|---:|---:|---|
| [Alekhine's Defense](opening-vorschlaege-linien.md#erg-alekhine-b) | Schwarz | 9 | 5 | 2.Sc3 d5 (208) · 3.e5 Sfd7 (88) · 4.d4 d6 (65) |
| [French Defense](opening-vorschlaege-linien.md#erg-french-b) | Schwarz | 7 | 3 | 2.Sf3 d5 (176) · 3.e5 c5 (39) · 2.Sc3 d5 (38) |
| [Pirc Defense](opening-vorschlaege-linien.md#erg-pirc-b) | Schwarz | 9 | 3 | 2.Sf3 Sf6 (173) · 2.Lc4 Sf6 (44) · 4.Lc4 Lg7 (30) |
| [Caro-Kann Defense](opening-vorschlaege-linien.md#erg-caro-kann-b) | Schwarz | 8 | 3 | 2.Sf3 d5 (171) · 2.Lc4 d5 (44) · 3.e5 Lg4 (35) |
| [Owen's Defense](opening-vorschlaege-linien.md#erg-owen-b) | Schwarz | 11 | 4 | 2.Sf3 Lb7 (170) · 2.Lc4 Lb7 (58) · 3.d5 e6 (50) |
| [Scandinavian Defense](opening-vorschlaege-linien.md#erg-scandinavian-b) | Schwarz | 20 | 15 | 3.Sc3 Sxd5 (158) · 3...Dd6 4.Sf3 Sf6 (138) · 4.Sf3 Sf6 (131) |
| [Modern Defense](opening-vorschlaege-linien.md#erg-modern-defense-b) | Schwarz | 13 | 7 | 1.e4 g6 2.Sf3 Lg7 (156) · 2.Lc4 Lg7 (54) · 2.Lf4 Lg7 (47) |
| [Scotch Game](opening-vorschlaege-linien.md#erg-scotch-w) | Weiß | 13 | 5 | 4...dxc3 5.Sxc3 (149) · 4...Sxd4 5.Dxd4 (92) · 4...Lc5 5.c3 (45) |
| [Bishop's Opening](opening-vorschlaege-linien.md#erg-bishops-opening-w) | Weiß | 11 | 5 | 2...Sc6 3.Sf3 (144) · 3...Lc5 4.Sf3 (47) · 3...Lc5 4.d3 (45) |
| [Réti Opening](opening-vorschlaege-linien.md#erg-reti-w) | Weiß | 13 | 8 | 1...Sf6 2.c4 (132) · 1...Sc6 2.c4 (94) · 1...c5 2.c4 (86) |
| [London System](opening-vorschlaege-linien.md#erg-london-w) | Weiß | 12 | 6 | 2...Sc6 3.e3 (112) · 1...e6 2.Lf4 (92) · 2...e6 3.e3 (78) |
| [English Opening](opening-vorschlaege-linien.md#erg-english-w) | Weiß | 19 | 8 | 1...e6 2.Sc3 (102) · 1...d5 2.cxd5 (84) · 1...g6 2.Sc3 (55) |
| [Colle System](opening-vorschlaege-linien.md#erg-colle-w) | Weiß | 11 | 5 | 2...Sc6 3.Lf4 (101) · 1...e6 2.Sf3 (92) · 2...Lf5 3.Lf4 (49) |
| [Bird's Opening](opening-vorschlaege-linien.md#erg-bird-w) | Weiß | 14 | 11 | 2...Sc6 3.e3 (95) · 1...c5 2.Sf3 (90) · 1...Sc6 2.Sf3 (52) |
| [Philidor Defense](opening-vorschlaege-linien.md#erg-philidor-b) | Schwarz | 9 | 4 | 4.dxe5 Sxe4 (79) · 3.Sc3 Sf6 (46) · 4.d4 exd4 (41) |
| [Nimzo-Larsen Attack](opening-vorschlaege-linien.md#erg-larsen-w) | Weiß | 12 | 5 | 2...Sc6 3.Sf3 (70) · 2...g6 3.e3 (40) · 2...d5 3.e3 (39) |
| [Queen's Gambit](opening-vorschlaege-linien.md#erg-queens-gambit-w) | Weiß | 13 | 1 | 2...Sf6 3.Sc3 (69) · 3...Sf6 4.Lxc4 (26) · 3...e6 4.Lxc4 (23) |
| [Ruy Lopez](opening-vorschlaege-linien.md#erg-ruy-lopez-w) | Weiß | 13 | 2 | 3...d6 4.d4 (66) · 3...Lc5 4.0-0 (35) · 4...b5 5.Lb3 (18) |
| [Sicilian Defense](opening-vorschlaege-linien.md#erg-sicilian-b) | Schwarz | 13 | 7 | 2.Lc4 e6 (65) · 2...Sc6 3.Lc4 e6 (63) · 2...d6 3.Lc4 e6 (60) |
| [Four Knights Game](opening-vorschlaege-linien.md#erg-four-knights-w) | Weiß | 14 | 4 | 4...Lc5 5.d3 (59) · 5...Sxd4 6.Dxd4 (38) · 4...d6 5.d4 (35) |
| [King's Gambit](opening-vorschlaege-linien.md#erg-kings-gambit-w) | Weiß | 15 | 3 | 2...d6 3.d3 (58) · 3...d6 4.Lc4 (37) · Muzio-Gambit 4.Lc4 g4 5.0-0 (32) |
| [Center Game](opening-vorschlaege-linien.md#erg-center-game-w) | Weiß | 5 | 1 | 4...d6 5.Sc3 (56) · 3...d6 4.Sc3 (15) · 5...Lxd2+ 6.Sxd2 (12) |
| [Elephant Gambit](opening-vorschlaege-linien.md#erg-elephant-gambit-b) | Schwarz | 10 | 5 | 4.Sd4 Dxd5 (56) · 4.d3 Se7 (48) · 4.Lc4 Se7 (42) |
| [Nimzowitsch Defense](opening-vorschlaege-linien.md#erg-nimzowitsch-defense-b) | Schwarz | 12 | 5 | 3.Lc4 Sf6 (54) · 2.Lc4 e6 (51) · 4.Sf3 Sg6 (34) |
| [Dutch Defense](opening-vorschlaege-linien.md#erg-dutch-b) | Schwarz | 3 | 1 | 2.Lf4 Sf6 (46) · 2.e3 Sf6 (21) · 4.Lg5 Lb4 (17) |
| [Vienna Gambit](opening-vorschlaege-linien.md#erg-vienna-gambit-w) | Weiß | 6 | 1 | 2...d6 3.Lc4 (46) · 4...Lb4 5.Se2 (18) · 2...Lb4 3.Lc4 (17) |
| [King's Indian Defense](opening-vorschlaege-linien.md#erg-kings-indian-b) | Schwarz | 4 | 1 | 2.Lf4 g6 (45) · 2.Sc3 d5 (25) · 2.e3 g6 (17) |
| [Slav Defense](opening-vorschlaege-linien.md#erg-slav-b) | Schwarz | 2 | 1 | 3.Sc3 Sf6 (45) · 3.e3 Sf6 (8) |
| [Sicilian Defense: Alapin Variation](opening-vorschlaege-linien.md#erg-sicilian-alapin-w) | Weiß | 4 | 1 | 2...Sc6 3.d4 cxd4 4.cxd4 (45) · 2...d6 3.d4 cxd4 4.cxd4 (19) · 2...e6 3.d4 cxd4 4.cxd4 (13) |
| [Italian Game](opening-vorschlaege-linien.md#erg-italian-w) | Weiß | 7 | 1 | 3...h6 4.d4 (40) · 4...d6 5.d4 (26) · 5...Lc5 6.d4 (25) |
| [Blackmar-Diemer Gambit](opening-vorschlaege-linien.md#erg-blackmar-diemer-w) | Weiß | 7 | 3 | 3...f5 4.f3 (37) · 3...Lf5 4.g4 (36) · 6...Lh5 7.g4 (30) |
| [Danish Gambit](opening-vorschlaege-linien.md#erg-danish-gambit-w) | Weiß | 7 | 1 | 3...Sc6 4.cxd4 (30) · 4...Sc6 5.Sf3 (24) · 4...Sf6 5.Sxc3 (16) |
| [Petrov's Defense](opening-vorschlaege-linien.md#erg-petrov-b) | Schwarz | 3 | 1 | Murey 3.d4 Sxe4 4.Ld3 Sc6 (30) · 3.d3 Sc6 (26) · Marshall-Falle 9...f5 10.Te1? Lxh2+ (8) |
| [Trompowsky Attack](opening-vorschlaege-linien.md#erg-trompowsky-w) | Weiß | 7 | 1 | 3...Le7 4.e5 (30) · 3...Le7 4.e3 (19) · 2...h6 3.Lxf6 (13) |
| [Englund Gambit](opening-vorschlaege-linien.md#erg-englund-gambit-b) | Schwarz | 7 | – | 2.d5 Sf6 (26) · 3.Lf4 d6 (16) · 2.e3 exd4 (15) |
| [Closed Sicilian](opening-vorschlaege-linien.md#erg-closed-sicilian-w) | Weiß | 6 | – | 3...e6 4.Sf3 (24) · 2...g6 3.f4 (10) · 3...a6 4.Lg2 (9) |
| [Smith-Morra Gambit](opening-vorschlaege-linien.md#erg-smith-morra-w) | Weiß | 6 | – | 4...e6 5.Sf3 (21) · 3...Sc6 4.cxd4 (10) · 6...Sf6 7.e5 Sxe5? 8.Sxe5 (3) |
| [Ponziani Opening](opening-vorschlaege-linien.md#erg-ponziani-w) | Weiß | 13 | – | 6...Le6? 7.d4 (18) · 5...Sg4 6.cxd4 (18) · 4...exd4 5.cxd4 (16) |
| [Two Knights Defense](opening-vorschlaege-linien.md#erg-two-knights-b) | Schwarz | 9 | – | 6.Kxf2 Sxe4+ 7.Kg1 Dh4 (15) · 4.0-0 Sxe4 (14) · 5.0-0 d6 (12) |
| [Queen's Gambit Declined](opening-vorschlaege-linien.md#erg-queens-gambit-declined-b) | Schwarz | 9 | – | 3.Sf3 Sf6 (15) · 5.Lg5 0-0 (5) · 5.Sf3 Le7 (4) |
| [Catalan Opening](opening-vorschlaege-linien.md#erg-catalan-w) | Weiß | 6 | – | 2...d6 3.Sc3 (12) · 3...c5 4.d5 (7) · 4...c6 5.Sf3 (6) |
| [Albin Countergambit](opening-vorschlaege-linien.md#erg-albin-b) | Schwarz | 3 | – | 3.cxd5 Dxd5 (11) · 7.e3? Sb4 (8) · 5.e3 Lb4+ (7) |
| [Scandinavian Defense](opening-vorschlaege-linien.md#erg-scandinavian-white-w) | Weiß | 5 | – | 4...c6 5.Sf3 (11) · 3...De6+ 4.Le2 (8) · 3...De5+ 4.Le2 (7) |
| [Benko Gambit](opening-vorschlaege-linien.md#erg-benko-b) | Schwarz | 3 | – | 4.b3 bxc4 (11) · 4.Sc3 b4 (5) · 4.e3 bxc4 (5) |
| [Nimzo-Indian Defense](opening-vorschlaege-linien.md#erg-nimzo-indian-b) | Schwarz | 6 | – | 4.Ld2 0-0 (9) · 5.e3 0-0 (4) · 5.Lxf6 Dxf6 (4) |
| [Grünfeld Defense](opening-vorschlaege-linien.md#erg-gruenfeld-b) | Schwarz | 4 | – | 4.Lg5 Se4 (9) · 4.e3 Lg7 (7) · 5.Lg5 Se4 (4) |
| [Budapest Gambit](opening-vorschlaege-linien.md#erg-budapest-b) | Schwarz | 8 | – | 6.Sc3 Sgxe5 (8) · 6.Dd5 De7 (6) · 4.Sc3 Sxc3 (5) |
| [Caro-Kann Defense: Alien Gambit](opening-vorschlaege-linien.md#erg-alien-gambit-w) | Weiß | 3 | – | 5...e6 6.S1f3 (7) · 5...h6 6.S5f3 (6) · 4...Sd7 5.Sf3 (5) |
| [Tarrasch Defense](opening-vorschlaege-linien.md#erg-tarrasch-b) | Schwarz | 4 | – | 5.dxc5 d4 (6) · 4.dxc5 d4 (5) · 5.Lg5 cxd4 (4) |
| [Modern Benoni](opening-vorschlaege-linien.md#erg-benoni-b) | Schwarz | 4 | – | 7.Ld3 Lg7 (6) · 6.Lg5 g6 (5) · 7.h3 Lg7 (4) |
| [Queen's Indian Defense](opening-vorschlaege-linien.md#erg-queens-indian-b) | Schwarz | 1 | – | 4.Lg5 Lb7 (2) |

## Kür: beliebte Systeme zum Selberwählen

Diese Openings wählt man selbst. Sie bringen Abwechslung, Angriff und Fallen, aber kaum mehr Abdeckung. Für den Anfang bieten sich an: Fried Liver, Wiener Partie, Schottisches Gambit und Grand-Prix-Angriff mit Weiß, Stafford-Gambit, Shilling und Rousseau, Portugiesisches Gambit und Drachen mit Schwarz. Sie kommen oft aufs Brett, punkten überdurchschnittlich oder stecken voller Fallen. Im Trend liegen laut chesscodex.org (2016 bis 2025) Caro-Kann, Stafford-Gambit, Rousseau-Gambit, Jobava-London, Londoner System und Englund-Gambit.

**Mit Weiß** (15 Openings, 135 Linien)

| Opening | Worum es geht | Lichess | chess.com | Punkte | Stockfish | Linien |
|---|---|---:|---:|---:|---:|---:|
| [Queen's Pawn Game: Jobava London System](opening-vorschlaege-linien.md#neu-jobava-london) | **Jobava-London.** Sc3 und Lf4 mit Sb5: schärfer als das normale Londoner System. | 633 | 535 | 52 % | 0,0 bis +0,1 | 10 (2) |
| [Vienna Game](opening-vorschlaege-linien.md#neu-vienna-game) | **Wiener Partie mit 3.Lc4.** Lc4, d3 und f4: Angriff ohne Bauernopfer, dazu Dg4- und Dh5-Fallen. Heute schon: 2 Linien in Vienna Gambit. | 427 | 544 | 53 % | +0,1 | 13 (4) |
| [King's Indian Attack](opening-vorschlaege-linien.md#neu-kings-indian-attack) | **Königsindischer Angriff.** Immer derselbe Aufbau: Sf3, g3, Lg2, d3, Sbd2, dann e4-e5. | 364 | 341 | 51 % | 0,0 bis +0,2 | 12 |
| [Scotch Game: Scotch Gambit](opening-vorschlaege-linien.md#neu-scotch-gambit) | **Schottisches Gambit.** 4.Lc4 statt zurücknehmen: Entwicklung gegen Bauer. Heute schon: 1 Linie in Scotch Game. | 214 | 159 | 56 % | +0,2 | 11 (2) |
| [Sicilian Defense: Grand Prix Attack](opening-vorschlaege-linien.md#neu-sicilian-grand-prix) | **Grand-Prix-Angriff.** Sc3, f4 und Lb5 oder Lc4: Königsangriff gegen Sizilianisch. Heute schon: 2 Linien in Closed Sicilian. | 160 | 54 | 50 % | +0,3 | 8 |
| [Sicilian Defense: Rossolimo and Moscow](opening-vorschlaege-linien.md#neu-sicilian-rossolimo) | **Rossolimo und Moskauer Variante.** Lb5 gegen 2...Sc6 und 2...d6: wenig Theorie, klare Pläne. | 116 | 32 | 53 % | +0,2 bis +0,3 | 9 |
| [Italian Game: Fried Liver Attack](opening-vorschlaege-linien.md#neu-fried-liver) | **Fried Liver (Fegatello).** 4.Sg5 und Opfer auf f7: der König bleibt in der Mitte. Heute schon: 3 Linien in Italian Game. | 94 | 116 | 55 % | +0,2 | 10 (2) |
| [Italian Game: Evans Gambit](opening-vorschlaege-linien.md#neu-evans-gambit) | **Evans-Gambit.** 4.b4 gibt einen Bauern für c3, d4 und Tempo. Heute schon: 2 Linien in Italian Game. | 87 | 60 | 55 % | −0,1 | 9 (1) |
| [Scandinavian Defense: Tennison Gambit](opening-vorschlaege-linien.md#neu-tennison-gambit) | **Tennison-Gambit.** 2.Sf3 gegen Skandinavisch, bekannt durch die „Interkontinentalrakete“. | 85 | 87 | 51 % | −1,0 | 8 (2) |
| [Caro-Kann Defense: Fantasy Variation](opening-vorschlaege-linien.md#neu-caro-kann-fantasy) | **Caro-Kann, Fantasievariante.** 3.f3 hält das Zentrum und öffnet später die f-Linie. | 81 | 46 | 54 % | +0,2 | 7 (1) |
| [Caro-Kann Defense: Two Knights Attack](opening-vorschlaege-linien.md#neu-caro-kann-two-knights) | **Caro-Kann, Zweispringer.** 2.Sf3 und 3.Sc3: schnell entwickeln, Fallen auf d6 und h7. | 81 | 48 | 50 % | +0,3 | 7 (2) |
| [King's Indian Defense: Sämisch Variation](opening-vorschlaege-linien.md#neu-kings-indian-saemisch) | **Königsindisch, Sämisch.** f3, Le3, Dd2: festes Zentrum, dann Bauernsturm. | 32 | – | 53 %* | +0,2 | 7 |
| [Nimzo-Indian Defense: Classical Variation](opening-vorschlaege-linien.md#neu-nimzo-indian-white) | **Nimzo-Indisch, 4.Dc2.** Läuferpaar ohne Doppelbauern. | 30 | – | 51 %* | +0,2 | 7 |
| [Dutch Defense: Hopton Attack](opening-vorschlaege-linien.md#neu-dutch-white) | **Gegen Holländisch, 2.Lg5.** Stört die Entwicklung, dazu zwei Mattfallen auf der Diagonale h5-e8. | 21 | 18 | 64 %* | +0,6 | 9 (2) |
| [Alekhine's Defense](opening-vorschlaege-linien.md#neu-alekhine-white) | **Gegen Aljechin.** 2.e5 und 3.d4: Raum behalten, ruhig entwickeln. | 14 | 33 | 51 % | +0,5 | 8 |

**Mit Schwarz** (17 Openings, 136 Linien)

| Opening | Worum es geht | Lichess | chess.com | Punkte | Stockfish | Linien |
|---|---|---:|---:|---:|---:|---:|
| [Hippopotamus Defense](opening-vorschlaege-linien.md#neu-hippopotamus) | **Nilpferd (Hippopotamus).** Ein Aufbau gegen alles: ...g6, ...b6, ...d6, ...e6, dann der passende Hebel. Heute schon: 1 Linie in Modern Defense. | 354 | 220 | 48 % | −0,8 bis −0,7 | 4 |
| [Scandinavian Defense: Portuguese and Icelandic Gambit](opening-vorschlaege-linien.md#neu-scandinavian-gambits) | **Portugiesisches und Isländisches Gambit.** ...Lg4 oder ...e6 im Skandinavischen: Bauer für Entwicklung. Heute schon: 1 Linie in Scandinavian Defense. | 165 | 42 | 54 % | −0,8 bis −0,6 | 9 (3) |
| [Italian Game: Blackburne-Shilling and Rousseau Gambit](opening-vorschlaege-linien.md#neu-shilling-rousseau) | **Shilling und Rousseau.** Zwei freche Antworten auf 3.Lc4: 3...Sd4 und 3...f5. | 161 | 115 | 53 % | −1,2 | 9 (3) |
| [Sicilian Defense: Taimanov and Kan](opening-vorschlaege-linien.md#neu-sicilian-taimanov) | **Taimanow und Kan.** ...e6 mit ...Sc6 oder ...a6: flexibel, wenig Zwangstheorie. | 132 | – | 51 % | −0,4 | 11 (1) |
| [Sicilian Defense: Dragon Variation](opening-vorschlaege-linien.md#neu-sicilian-dragon) | **Drachen.** ...g6 und ...Lg7: Wettlauf gegen den Jugoslawischen Angriff. Heute schon: 1 Linie in Sicilian Defense. | 117 | – | 53 % | −0,5 | 7 |
| [Petrov's Defense: Stafford Gambit](opening-vorschlaege-linien.md#neu-stafford-gambit) | **Stafford-Gambit.** 3...Sc6 im Russischen: Bauer gegen viele Fallen. | 114 | 97 | 52 % | −1,7 | 12 (4) |
| [Sicilian Defense: Accelerated Dragon](opening-vorschlaege-linien.md#neu-sicilian-accelerated-dragon) | **Beschleunigter Drache.** ...g6 vor ...d6: spart ein Tempo für ...d5. | 114 | – | 49 % | −0,5 | 8 |
| [Sicilian Defense: Sveshnikov and Kalashnikov](opening-vorschlaege-linien.md#neu-sicilian-sveshnikov) | **Sweschnikow und Kalaschnikow.** ...e5 vertreibt den Springer: aktive Figuren für das Feld d5. Heute schon: 1 Linie in Sicilian Defense. | 114 | – | 49 % | −0,5 bis −0,3 | 10 |
| [Caro-Kann Defense: Advance, Botvinnik-Carls Defense](opening-vorschlaege-linien.md#neu-caro-kann-botvinnik-carls) | **Caro-Kann, 3.e5 c5.** Zentrum sofort angreifen statt 3...Lf5. | 112 | 83 | 52 % | −0,3 | 7 |
| [Queen's Gambit Accepted](opening-vorschlaege-linien.md#neu-qga-black) | **Angenommenes Damengambit.** 2...dxc4 und Gegenstoß ...e5: Bauer zurück, freies Spiel. | 85 | 26 | 44 % | −0,3 | 8 |
| [Queen's Gambit: Chigorin Defense](opening-vorschlaege-linien.md#neu-chigorin) | **Tschigorin-Verteidigung.** 2...Sc6 gegen das Damengambit: Figurendruck statt Bauernkette. | 85 | 26 | 44 % | −0,5 | 7 |
| [Ruy Lopez: Berlin Defense](opening-vorschlaege-linien.md#neu-ruy-lopez-berlin) | **Spanisch, Berliner Verteidigung.** 3...Sf6: sehr solide, dazu Mortimer- und Angelruten-Falle. | 76 | 37 | 46 % | −0,3 | 10 (2) |
| [French Defense: Winawer Variation](opening-vorschlaege-linien.md#neu-french-winawer) | **Französisch, Winawer.** 3...Lb4: Doppelbauer gegen Läuferpaar, scharfes Spiel. Heute schon: 1 Linie in French Defense. | 55 | 29 | 49 % | −0,7 | 8 |
| [Semi-Slav Defense](opening-vorschlaege-linien.md#neu-semi-slav) | **Halbslawisch.** ...c6 und ...e6: Meraner, Anti-Moskauer und Noteboom-Stellungen. Heute schon: 5 Linien in Slav Defense. | 49 | 8 | 47 % | −0,4 bis −0,2 | 9 |
| [Caro-Kann Defense: Tartakower Variation](opening-vorschlaege-linien.md#neu-caro-kann-tartakower) | **Caro-Kann, Tartakower.** 5...exf6: einfache Entwicklung, offene e-Linie, leicht zu lernen. | 26 | – | 50 % | −0,3 | 6 |
| [Bogo-Indian Defense](opening-vorschlaege-linien.md#neu-bogo-indian) | **Bogo-Indisch.** 3...Lb4+ gegen 3.Sf3, ergänzt Nimzo-Indisch. | 19 | – | 46 %* | −0,4 | 6 |
| [Ponziani Opening](opening-vorschlaege-linien.md#neu-ponziani-black) | **Ponziani mit Schwarz.** 3...Sf6 und das Gegenopfer 5...Lc5. | 15 | 14 | 47 % | +0,2 | 5 |

## Nische: seltene Systeme

Nur bei Interesse. Einige sind objektiv schlecht und gehören wie heute schon Englund- und Alien-Gambit als riskant gekennzeichnet.

**Mit Weiß** (12 Openings, 75 Linien)

| Opening | Worum es geht | Lichess | chess.com | Punkte | Stockfish | Linien |
|---|---|---:|---:|---:|---:|---:|
| [Torre Attack](opening-vorschlaege-linien.md#neu-torre-attack) | **Torre-Angriff.** Sf3 und Lg5: Systemeröffnung wie London, nur mit Fesselung. Heute schon: 2 Linien in Trompowsky Attack. | 227 | 117 | 53 % | 0,0 bis +0,1 | 11 |
| [Queen's Pawn Game: Veresov Attack](opening-vorschlaege-linien.md#neu-veresov) | **Veresov-Angriff.** Sc3 und Lg5, danach f3 oder e4. | 206 | 198 | 49 % | −0,2 | 10 (2) |
| [Sicilian Defense: Wing Gambit](opening-vorschlaege-linien.md#neu-sicilian-wing-gambit) | **Sizilianisch, Flügelgambit.** 2.b4 lenkt den c-Bauern ab. | 160 | 54 | 50 % | −0,3 | 5 |
| [Four Knights Game: Halloween Gambit](opening-vorschlaege-linien.md#neu-halloween-gambit) | **Halloween-Gambit.** 4.Sxe5 opfert einen Springer für das Zentrum. | 142 | 147 | 54 %* | −1,8 | 7 (2) |
| [Caro-Kann Defense: Panov Attack](opening-vorschlaege-linien.md#neu-caro-kann-panov) | **Caro-Kann, Panow-Angriff.** Offene Linien und oft ein Isolani auf d4. | 79 | 43 | 53 % | +0,3 | 5 |
| [French Defense: Tarrasch Variation](opening-vorschlaege-linien.md#neu-french-tarrasch) | **Französisch, Tarrasch-Variante.** 3.Sd2 vermeidet die Fesselung durch ...Lb4. | 67 | 23 | 54 % | +0,2 | 6 |
| [Budapest Gambit](opening-vorschlaege-linien.md#neu-budapest-white) | **Gegen das Budapester Gambit.** 4.Lf4 behält den Bauern oder das Läuferpaar. | 13 | – | 51 % | +0,6 | 5 (1) |
| [Grünfeld Defense: Exchange Variation](opening-vorschlaege-linien.md#neu-gruenfeld-white) | **Grünfeld-Indisch, Abtausch.** Großes Zentrum mit Lc4 und Se2. | 11 | – | 46 %* | +0,3 | 5 |
| [Petrov's Defense: Cochrane Gambit](opening-vorschlaege-linien.md#neu-cochrane-gambit) | **Cochrane-Gambit.** 4.Sxf7 gegen Russisch: Springer für zwei Bauern und Angriff. | 10 | 10 | 48 %* | −0,8 | 6 (1) |
| [Polish Opening](opening-vorschlaege-linien.md#neu-sokolsky) | **Orang-Utan (Sokolsky).** 1.b4: Raum am Damenflügel, Läufer auf b2. | 1.000 | 1.000 | 54 % | −0,3 | 6 (1) |
| [Van Geet Opening](opening-vorschlaege-linien.md#neu-van-geet) | **Van-Geet-Eröffnung.** 1.Sc3: flexibel, oft Übergang in Wiener oder Französisch. | 1.000 | 1.000 | 51 % | −0,1 | 5 |
| [Grob Opening](opening-vorschlaege-linien.md#neu-grob) | **Grob.** 1.g4: Überraschung, objektiv schlecht. | 1.000 | 1.000 | 51 % | −1,2 | 4 |

**Mit Schwarz** (5 Openings, 33 Linien)

| Opening | Worum es geht | Lichess | chess.com | Punkte | Stockfish | Linien |
|---|---|---:|---:|---:|---:|---:|
| [Latvian Gambit](opening-vorschlaege-linien.md#neu-latvian-gambit) | **Lettisches Gambit.** 2...f5: wild und objektiv riskant. | 387 | 320 | 49 % | −1,6 | 10 (1) |
| [Old Indian Defense](opening-vorschlaege-linien.md#neu-old-indian) | **Altindisch.** ...d6 und ...e5 ohne Fianchetto. | 94 | 24 | 48 % | −0,5 | 4 |
| [English Defense](opening-vorschlaege-linien.md#neu-english-defense) | **Englische Verteidigung.** 1...e6 und 2...b6 gegen 1.d4: Druck auf e4. | 76 | 24 | 50 % | −0,8 | 8 |
| [Ruy Lopez: Schliemann Defense](opening-vorschlaege-linien.md#neu-ruy-lopez-schliemann) | **Spanisch, Schliemann.** 3...f5: scharfer Gegenschlag. | 76 | 37 | 53 % | −0,4 | 5 (1) |
| [Queen's Gambit Declined: Ragozin Defense](opening-vorschlaege-linien.md#neu-ragozin) | **Ragosin-Verteidigung.** Mischung aus Damengambit und Nimzo-Indisch. | 14 | – | 43 % | −0,2 | 6 |

## Die häufigsten Fallen

Nur Fallen mit mindestens 100 Lichess-Partien, in die mindestens jeder fünfte Gegner läuft. „Fallen rein“: Anteil der Gegner, die in dieser Stellung den Fehler machen. „Je 1.000“: So oft klappt es in eigenen Partien, wenn man das Opening spielt. „Vorteil“: Bewertung am Ende der Linie in Bauern.

| Züge bis zur Strafe | Opening | Fallen rein | Je 1.000 | Vorteil |
|---|---|---:|---:|---:|
| 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sd4 4.Sxe5? Dg5 | Italian Game: Blackburne-Shilling and Rousseau Gambit (Schwarz) | 25 % | 39 | +1,7 |
| 1.b4 e5 2.Lb2 Sc6 3.b5 Sd4 4.e3 Sxb5? 5.Lxb5 | Polish Opening (Weiß) | 46 % | 26 | +5,5 |
| 1.e4 e5 2.Sf3 Sc6 3.Sc3 Lc5 4.Sxe5 Sxe5 5.d4 Lxd4? 6.Dxd4 | Four Knights Game (Weiß) | 53 % | 21 | +3,0 |
| 1.e4 e5 2.Sc3 Sc6 3.Lc4 Lc5 4.Dg4 Df6? 5.Sd5 | Vienna Game (Weiß) | 42 % | 18 | +1,8 |
| 1.d4 d5 2.c4 Lf5 3.cxd5 Dxd5? 4.Sc3 | Queen's Gambit (Weiß) | 71 % | 13 | +2,5 |
| 1.e4 e5 2.Lc4 Lc5 3.Sf3 Sf6? 4.Sxe5 | Bishop's Opening (Weiß) | 24 % | 12 | +1,9 |
| 1.e4 e5 2.d4 exd4 3.Dxd4 Sc6 4.De3 b6 5.Sc3 Lc5 6.Dg3 g6? 7.Sd5 | Center Game (Weiß) | 41 % | 12 | +3,0 |
| 1.e4 c6 2.Sf3 d5 3.Sc3 dxe4 4.Sxe4 Lf5? 5.Sg3 | Caro-Kann Defense: Two Knights Attack (Weiß) | 27 % | 11 | +1,9 |
| 1.e4 e5 2.d4 Sc6 3.d5 Sd4? 4.c3 | Center Game (Weiß) | 23 % | 11 | +5,4 |
| 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.Sc3 Lc5 6.Lc4? Sg4 | Petrov's Defense: Stafford Gambit (Schwarz) | 34 % | 10 | +3,0 |
| 1.e4 e5 2.f4 exf4 3.Sf3 d5 4.e5? g5 | King's Gambit (Schwarz) | 29 % | 9 | +3,6 |
| 1.e4 e5 2.d4 f6 3.dxe5 fxe5? 4.Dh5+ | Danish Gambit (Weiß) | 87 % | 9 | +6,9 |
| 1.e4 d5 2.Sf3 dxe4 3.Sg5 Sf6 4.d3 exd3 5.Lxd3 h6? 6.Sxf7 | Scandinavian Defense: Tennison Gambit (Weiß) | 31 % | 8 | +3,7 |
| 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.c3 Sf6 5.d4 exd4 6.cxd4 Lb4+ 7.Sc3 Sxe4 8.0-0 Sxc3 9.bxc3 Lxc3? 10.Db3 | Italian Game (Weiß) | 79 % | 8 | +6,0 |
| 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Sxd4 Sxd4 5.Dxd4 Sf6 6.e5 De7? 7.Le3 | Scotch Game (Weiß) | 31 % | 6 | +3,5 |
| 1.e4 e5 2.Sf3 Sc6 3.Lc4 f5 4.exf5 e4 5.De2 De7 6.Sg1 Sf6 7.d3? Sd4 | Italian Game: Blackburne-Shilling and Rousseau Gambit (Schwarz) | 44 % | 6 | +5,0 |
| 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 Lc5 5.Sxf7 Lxf2+ 6.Kxf2 Sxe4+ 7.Ke1? Dh4+ | Two Knights Defense (Schwarz) | 32 % | 5 | +7,8 |
| 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.d4 exd4 5.Sxd4 Lc5 6.Le3 0-0? 7.Sxc6 | Four Knights Game (Weiß) | 25 % | 5 | +6,9 |
| 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.e5 Se4 6.d3? Lc5 | Petrov's Defense: Stafford Gambit (Schwarz) | 26 % | 4 | +6,0 |
| 1.e4 e5 2.d4 d5 3.dxe5 d4? 4.f4 | Danish Gambit (Weiß) | 29 % | 4 | +2,7 |
| 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Sf6 5.e5 Sg4 6.0-0 Sgxe5? 7.Sxe5 | Scotch Game: Scotch Gambit (Weiß) | 31 % | 3 | +4,0 |
| 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 Sc6 5.Sf3 Lg4 6.c3 Sxe5? 7.Sxe5 | Caro-Kann Defense: Advance Variation (Weiß) | 26 % | 3 | +6,8 |
| 1.d4 d5 2.Sc3 Sc6 3.Lf4 Sf6 4.Sb5 e5 5.Lxe5 Sxe5 6.dxe5 Se4 7.Dxd5 Dxd5? 8.Sxc7+ | Queen's Pawn Game: Jobava London System (Weiß) | 80 % | 3 | +4,9 |
| 1.e4 e5 2.Sf3 f6 3.Sxe5 fxe5? 4.Dh5+ | King's Knight Opening: Damiano, Elephant, Latvian (Weiß) | 75 % | 3 | +4,7 |
| 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Sxc3 Sc6 5.Sf3 g6 6.Lc4 Lg7 7.0-0 e6? 8.Sb5 | Smith-Morra Gambit (Weiß) | 39 % | 3 | +2,3 |
| 1.e4 e5 2.Sf3 Lc5 3.Sxe5 Dh4? 4.d4 | King's Knight Opening: Damiano, Elephant, Latvian (Weiß) | 22 % | 2 | +4,9 |
| 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sxd5 6.Sxf7 Kxf7 7.Df3+ Ke8 8.Lxd5 Sd4? 9.Df7# | Italian Game: Fried Liver Attack (Weiß) | 28 % | 2 | Matt |
| 1.d4 e5 2.dxe5 Sc6 3.Sf3 De7 4.Lf4 Db4+ 5.Dd2 Dxb2 6.Dc3? Lb4 | Englund Gambit (Schwarz) | 71 % | 2 | +8,2 |
| 1.d4 d5 2.Sc3 c5 3.Lf4 Sc6 4.e3 Sf6? 5.Sb5 | Queen's Pawn Game: Veresov Attack (Weiß) | 36 % | 2 | +1,5 |
| 1.d4 Sf6 2.Lf4 c5 3.Sf3 cxd4 4.Sxd4? e5 | London System (Schwarz) | 57 % | 2 | +5,5 |
| 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Sxc3 g6 5.Sf3 Lg7 6.Lc4 e6? 7.Sb5 | Smith-Morra Gambit (Weiß) | 29 % | 2 | +2,2 |

Auch dabei, aber seltener oder mit wenig Daten: Arche-Noah-Falle, Mortimer-Falle, Tarrasch-Falle und Angelrute (Spanisch), Magnus-Smith- und Sibirische Falle (Sizilianisch), Seekadettenmatt (Philidor), Würzburger Falle (Wiener Gambit), Halosar-Falle (Blackmar-Diemer), Kieninger-Falle (Budapester Gambit), Marshall-Falle (Russisch), From-Gambit-Matt, Narrenmatt.

## Auffälligkeiten im Bestand

- **Scandinavian Defense, 3...Dd6 5...a6:** Stockfish sieht Weiß danach mit +1,1 vorn, nach 5...c6 oder 5...g6 nur mit +0,7 und +0,6. 5...c6 gibt es schon als zweite Variation und verdient den Vorrang.
- **Scandinavian Defense ist auf 1.e4 d5 2.exd5 Dxd5 3.Sc3 Da5 4.d4 ausgelegt.** Hobbyspieler ziehen im vierten Zug häufig Sf3, Lc4 oder d3. Deshalb hat dieses Opening die meisten Ergänzungen.
- **Réti, Bird, Larsen und English** decken je nur wenige schwarze Antworten ab. Réti kennt zum Beispiel nur 1...d5.

## Abgleich mit Lernseiten

Verglichen sind die Stellungen, die jede Seite als eigenes Opening, Gambit oder eigene Falle führt. Von 113 Stellungen, die mindestens zwei Quellen nennen, kennt die App heute 77, mit den Vorschlägen 103. Der Rest sind vor allem seltene Gambits.

| Quelle | Stellungen | Heute in der App | Mit Vorschlägen |
|---|---:|---:|---:|
| chessjournal.com | 95 | 69 % | 87 % |
| thechesswebsite.com | 82 | 63 % | 84 % |
| chessfox.com | 45 | 89 % | 98 % |
| 365chess.com | 41 | 90 % | 100 % |
| houseofstaunton.com | 35 | 91 % | 94 % |
| simplifychess.com | 30 | 97 % | 100 % |
| Wikibooks, Chess Opening Theory | 23 | 96 % | 100 % |
| Kurse: Chessly, ChessMood, Modern Chess | 72 | 86 % | 96 % |
| chess.com, Artikel und Listen | 38 | 66 % | 92 % |

Alle sieben Lernseiten führen Caro-Kann, Französisch, Sizilianisch, Skandinavisch, Damengambit und Königsgambit. Anfängern empfehlen sie am häufigsten Londoner System, Italienisch, Schottisch, Französisch, Caro-Kann und Skandinavisch. Die meisten Kurse gibt es zu Sizilianisch (16), Caro-Kann (11) und Spanisch (6).

## Geprüft und nicht aufgenommen

- **Tschechisches Benoni** (1.d4 Sf6 2.c4 c5 3.d5 e5): Weiß steht mit +1,2 klar besser.
- **Blumenfeld-Gambit:** 17 von 2,45 Mio. Partien.
- **Monticelli-, Rubinstein- und Fajarowicz-Falle:** Entweder springt zu wenig heraus oder die eigenen Züge davor sind zu schlecht.
- **Sehr seltene Gambits:** Belgrader (139 Partien), Calabreser (589), Omega (913) und Halász (947), jeweils von 2,45 Mio.

## Quellen, Methode und Grenzen

- **Lichess:** offene Datenbank (CC0), Partien vom November 2026. 3,85 Mio. gelesen, 2,45 Mio. mit Blitz, Rapid und Klassik ausgewertet. Die Häufigkeiten beruhen auf den 2,2 Mio. davon mit Elo 1000–2199.
- **chess.com:** 21.000 Partien von 621 zufällig gewählten Spielern aus 23 Ländern über die offizielle öffentliche Schnittstelle. Die Stichprobe ist klein und enthält eher Anfänger.
- **Lernseiten:** Von chessjournal.com wurde eine Auswahl von rund 47 Artikeln gelesen, bei thechesswebsite.com fehlen die Seiten nur für Mitglieder. Nennt eine Seite bloß den Namen eines Openings, zählt die übliche Zugfolge.
- **Nicht lesbar:** Die Opening-Seiten und der Explorer von chess.com, lichess.org/opening, chessgames.com und chessdoctrine.com sperren automatische Zugriffe. Diese Sperren wurden nicht umgangen. Die Kursliste von Chessable war nicht auslesbar.
- **Linien:** 93 Linien sind von Hand aus der Theorie zusammengestellt, 969 erzeugt. Jede häufige Abweichung des Gegners bekommt eine Linie, danach spielt er den jeweils häufigsten Zug. Der eigene Zug ist der beliebteste starker Spieler (ab 1800 Elo), wenn er höchstens 0,35 Bauern schlechter ist als der beste, sonst der beste Zug von Stockfish.
- **Geprüft:** Alle Linien sind regelkonform. Jede Stellung ist mit Stockfish bewertet (Tiefe 14), Endstellungen und auffällige Züge genauer (Tiefe 18). Schlechter als −0,8 enden nur Linien in Gambits und bewusst riskanten Systemen (Traxler, Grob, Nilpferd, Englische Verteidigung). Sie sind in der JSON-Datei als `riskant` markiert.
- **Noch offen:** Titel sind Arbeitstitel. Intro, „warum“ und Pläne fehlen. `uv run trainer validate` läuft erst, wenn Linien nach `content/` kommen.

## Vor dem Umsetzen zu entscheiden

1. **Welche Schritte?** Vorschlag: 1 bis 4, danach Kür nach Geschmack.
2. **Farben trennen?** Vorschlag: eigenes Opening je Farbe, wie heute bei Scandinavian und Alien-Gambit. Dann steht zum Beispiel Spanisch zweimal in der Liste, einmal für Weiß und einmal für Schwarz.
3. **Vorhandene Gruppen verschieben?** Zu 13 neuen Openings gibt es schon einzelne Linien in anderen Openings (steht jeweils unter „Heute schon“). Vorschlag: ins neue Opening verschieben, damit nichts doppelt gelernt wird.
