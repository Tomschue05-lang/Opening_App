# Alle vorgeschlagenen Linien

Gehört zu [opening-vorschlaege.md](opening-vorschlaege.md). Dieselben Daten zum Einlesen, mit Zügen in SAN: [opening-vorschlaege.json](opening-vorschlaege.json).

- **je 1.000**: So oft kommt die Abzweigung in 1.000 eigenen Partien mit dieser Farbe vor (Lichess, Elo 1000–2199). Eigene Züge zählen als gespielt. Bei „Hauptlinie“ steht die Häufigkeit des ganzen Openings. „< 11“ heißt: höchstens 11, für den genauen Wert gibt es zu wenig Partien.
- **Stockfish**: Bewertung am Ende der Linie in Bauern, aus Sicht des Lernenden.
- **Falle**: Der Gegner macht einen groben Fehler. Die Prozentzahl sagt, wie viele Gegner ihn in dieser Stellung wirklich machen. Ohne Zahl gibt es weniger als 30 Partien.
- **→ weiter wie**: Ab hier geht es in eine vorhandene oder ebenfalls vorgeschlagene Linie über.
- **auch in**: Die Linie steht zusätzlich im genannten neuen Opening. Kommt das, entfällt sie hier.
- Die Titel sind Arbeitstitel. Intro, „warum“ und Pläne fehlen noch.

## Pflicht: Antworten auf das, was der Gegner spielt

<a id="neu-italian-black"></a>
<details>
<summary><b>Italian Game: Giuoco Piano</b> (Italienisch mit Schwarz), Schwarz: 12 Linien</summary>

3...Lc5 mit Antworten auf c3, d3, Evans-Gambit und 4.Lxf7+.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 4.c3 Sf6: Greco-Gambit, Hauptvariante | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.c3 Sf6 5.d4 exd4 6.cxd4 Lb4+ 7.Sc3 Sxe4 8.0-0 Lxc3 9.bxc3 d5 10.Ld3 0-0 | 161 | +0,5 |
| 4.0-0 Sf6 | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.0-0 Sf6 5.d3 d6 6.h3 h6 7.c3 0-0 8.Te1 a6 | 36 | −0,1 |
| 4.d3 Sf6 (Übergang) | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.d3 Sf6 → weiter wie Two Knights Defense, „4.d3 Lc5: Hauptlinie“ | 35 | −0,1 |
| 9.d5 Lf6: Møller-Angriff | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.c3 Sf6 5.d4 exd4 6.cxd4 Lb4+ 7.Sc3 Sxe4 8.0-0 Lxc3 9.d5 Lf6 10.Te1 Se7 11.Txe4 d6 | 24 | +0,4 |
| 4.Sc3 Sf6: ruhiger Italiener | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.Sc3 Sf6 5.d3 d6 6.Lg5 h6 7.Lh4 g5 8.Lg3 Lg4 | 20 | +0,4 |
| 5.d3 d6: Giuoco Pianissimo | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.c3 Sf6 5.d3 d6 6.0-0 Lg4 7.h3 Lh5 8.Lg5 h6 | 13 | 0,0 |
| 4.b4 Lxb4: Anderssen-Verteidigung | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 La5 6.d4 exd4 7.0-0 Sf6 8.e5 d5 9.exf6 dxc4 | 9 | +0,8 |
| 7.Ld2 Lxd2+: Greco-Gambit | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.c3 Sf6 5.d4 exd4 6.cxd4 Lb4+ 7.Ld2 Lxd2+ 8.Sbxd2 d5 9.exd5 Sxd5 10.0-0 0-0 | 7 | −0,1 |
| 5.c3 Sxe4: Albin-Gambit | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.0-0 Sf6 5.c3 Sxe4 6.d4 d5 7.Ld3 exd4 8.cxd4 Lb6 | 6 | +1,0 |
| 5.0-0 d6: Giuoco Pianissimo | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.Sc3 Sf6 5.0-0 d6 6.d3 Lg4 7.h3 Lh5 8.Lg5 Lxf3 | 6 | −0,6 |
| 6.e5 d5: Anderssen-Variante | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.c3 Sf6 5.d4 exd4 6.e5 d5 7.Lb5 Se4 8.cxd4 Lb4+ 9.Ld2 Sxd2 10.Sbxd2 0-0 | 5 | −0,2 |
| Jerome-Gambit 4.Lxf7+?: Figur behalten (Falle, 1 %) | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.Lxf7+ Kxf7 5.Sxe5+ Sxe5 6.Dh5+ Sg6 7.Dxc5 d6 | 1 | +2,2 |

</details>

<a id="neu-scotch-black"></a>
<details>
<summary><b>Scotch Game</b> (Schottisch mit Schwarz), Schwarz: 11 Linien</summary>

3...exd4 mit ...Sf6 oder ...Df6, dazu Antworten auf Schottisches und Göring-Gambit.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 3...exd4 4.Sxd4 Sf6: Mieses | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Sxd4 Sf6 5.Sxc6 bxc6 6.e5 De7 7.De2 Sd5 8.c4 La6 9.b3 g6 10.Lb2 Lg7 | 79 | 0,0 |
| 5.Sxc6 dxc6 | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Sxd4 Df6 5.Sxc6 dxc6 6.Sc3 Lc5 7.De2 Se7 8.Le3 La3 | 22 | −0,4 |
| 4.Lc4 Sf6: Max-Lange-Angriff | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Sf6 5.e5 d5 6.Lb5 Se4 7.Sxd4 Ld7 8.Lxc6 bxc6 9.0-0 Lc5 10.Le3 Lb6 | 18 | −0,1 |
| 5.Le3 Lc5 | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Sxd4 Df6 5.Le3 Lc5 6.c3 Sge7 7.Lc4 0-0 8.0-0 Se5 | 16 | −0,3 |
| 5.Sc3 Lb4: Schmidt-Variante | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Sxd4 Sf6 5.Sc3 Lb4 6.Sxc6 bxc6 7.Ld3 d5 8.exd5 cxd5 9.0-0 0-0 10.Lg5 c6 | 14 | −0,1 |
| 5.Sxf7? Kxf7 (Falle, 99 %) | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Sg5 h6 5.Sxf7 Kxf7 6.Lc4+ d5 7.Lxd5+ Le6 8.Dh5+ g6 9.Lxe6+ Kxe6 10.Dxg6+ Df6 | 8 | +3,2 |
| 6.Ld3 d5: Schmidt-Variante | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Sxd4 Sf6 5.Sxc6 bxc6 6.Ld3 d5 7.e5 Sg4 8.0-0 Lc5 | 7 | +0,4 |
| 4.c3 d5: Göring-Gambit abgelehnt | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.c3 d5 5.exd5 Dxd5 6.cxd4 Lg4 7.Le2 0-0-0 8.Sc3 Lb4 | 5 | −0,6 |
| 5.0-0 Sxe4: Anderssen-Angriff | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Sf6 5.0-0 Sxe4 6.Te1 d5 7.Lxd5 Dxd5 8.Sc3 Dh5 9.Sxe4 Le6 10.Lg5 Ld6 | 4 | 0,0 |
| 7.exd5 cxd5: Schmidt-Variante | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Sxd4 Sf6 5.Sxc6 bxc6 6.Ld3 d5 7.exd5 cxd5 8.0-0 Le7 9.Te1 0-0 | 3 | 0,0 |
| 4...Df6 5.Sf3? 8.Sxe5?? Matt auf f2 (Falle) | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Sxd4 Df6 5.Sf3 Lb4+ 6.c3 Lc5 7.Ld3 Se5 8.Sxe5 Dxf2# | < 3 | Matt |

</details>

<a id="neu-ruy-lopez-black"></a>
<details>
<summary><b>Ruy Lopez: Morphy Defense</b> (Spanisch mit Schwarz), Schwarz: 16 Linien</summary>

3...a6: geschlossen, Abtausch, frühes d3 und Marshall-Angriff.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 8.c3 d5: Bauer für Königsangriff | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.La4 Sf6 5.0-0 Le7 6.Te1 b5 7.Lb3 0-0 8.c3 d5 9.exd5 Sxd5 10.Sxe5 Sxe5 11.Txe5 c6 12.d4 Ld6 13.Te1 Dh4 14.g3 Dh3 15.Le3 Lg4 16.Dd3 Tae8 | 76 | −0,2 |
| 4.Lxc6 dxc6: Abtausch | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.Lxc6 dxc6 5.Sxe5 Dd4 6.Sf3 Dxe4+ 7.De2 Dxe2+ 8.Kxe2 Lg4 9.Te1 0-0-0 10.Kf1 Lxf3 11.gxf3 Ld6 | 30 | +1,2 |
| 5.d3 b5: Anderssen-Variante | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.La4 Sf6 5.d3 b5 6.Lb3 Lc5 7.0-0 d6 8.h3 h6 9.a4 Sa5 | 12 | −0,3 |
| 5.0-0 Lg4: Alapin-Gambit | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.Lxc6 dxc6 5.0-0 Lg4 6.h3 h5 7.d3 Df6 8.Sbd2 Se7 9.Te1 Sg6 | 9 | 0,0 |
| Arche Noah: Läufer b3 gefangen (Falle, 62 %) | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.La4 d6 5.d4 b5 6.Lb3 Sxd4 7.Sxd4 exd4 8.Dxd4 c5 9.Dd5 Le6 10.Dc6+ Ld7 11.Dd5 c4 | 5 | +4,0 |
| 7.c3 d6: Anderssen-Variante | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.La4 Sf6 5.d3 b5 6.Lb3 Lc5 7.c3 d6 8.h3 h6 9.a4 b4 | 4 | 0,0 |
| 5.d3 Ld6: Abtausch | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.Lxc6 dxc6 5.d3 Ld6 6.Sc3 Sf6 7.Lg5 h6 8.Le3 Le6 9.De2 De7 | 4 | +0,3 |
| 5.d4 exd4: Abtausch | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.Lxc6 dxc6 5.d4 exd4 6.Dxd4 Dxd4 7.Sxd4 Lc5 8.Le3 Sf6 9.f3 Ld7 | 3 | −0,3 |
| 5.Sc3 b5: Tarrasch-Variante | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.La4 Sf6 5.Sc3 b5 6.Lb3 Le7 7.d3 0-0 8.Ld2 Tb8 9.0-0 Lc5 | 3 | −0,2 |
| 6.c3 Sxe4: Geschlossen | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.La4 Sf6 5.0-0 Le7 6.c3 Sxe4 7.Te1 Sc5 8.Lc2 e4 9.b4 Se6 | 3 | +0,4 |
| 8.a4 Lb7 9.axb5: Anti-Marshall | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.La4 Sf6 5.0-0 Le7 6.Te1 b5 7.Lb3 0-0 8.a4 Lb7 9.axb5 axb5 | 3 | 0,0 |
| 8.a4 Lb7: Anti-Marshall | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.La4 Sf6 5.0-0 Le7 6.Te1 b5 7.Lb3 0-0 8.a4 Lb7 9.d3 d6 10.Sbd2 Sa5 11.La2 c5 | 3 | −0,2 |
| 5.Sc3 f6: Keres-Variante | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.Lxc6 dxc6 5.Sc3 f6 6.d4 exd4 7.Dxd4 Dxd4 8.Sxd4 Ld7 9.h4 0-0-0 | 3 | 0,0 |
| 6.d3 b5: Martinez-Variante | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.La4 Sf6 5.0-0 Le7 6.d3 b5 7.Lb3 0-0 8.c3 d6 9.h3 Le6 | 2 | −0,2 |
| 8.h3 Lb7: Anti-Marshall mit h3 | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.La4 Sf6 5.0-0 Le7 6.Te1 b5 7.Lb3 0-0 8.h3 Lb7 9.d3 d6 10.a3 Dd7 | 2 | −0,2 |
| Abtausch 5...Lg4 6.h3 h5: Angelrute (Falle) | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.Lxc6 dxc6 5.0-0 Lg4 6.h3 h5 7.hxg4 hxg4 8.Sxe5 Dh4 9.f4 g3 | < 1 | Matt |

</details>

<a id="neu-d4-systems-black"></a>
<details>
<summary><b>Queen's Pawn Game: Colle, Torre, Trompowsky, Veresov</b> (Gegen Damenbauernspiele), Schwarz: 11 Linien</summary>

Ein Aufbau gegen Colle, Trompowsky, Veresov, Blackmar-Diemer und 2.e3.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2.Sc3 d5 (Übergang) | 1.d4 Sf6 2.Sc3 d5 → weiter wie Queen's Pawn Game: Colle, Torre, Trompowsky, Veresov | 25 | 0,0 |
| 2.Sc3 Sf6: Veresov und Jobava | 1.d4 d5 2.Sc3 Sf6 3.Lf4 e6 4.e3 Ld6 5.Sf3 Lxf4 6.exf4 0-0 7.Ld3 Sbd7 | 22 | −0,2 |
| 3.e3 e6: Colle-System | 1.d4 d5 2.Sf3 Sf6 3.e3 e6 4.Ld3 c5 5.c3 Sc6 6.Sbd2 Ld6 7.0-0 0-0 | 12 | −0,1 |
| 1...Sf6 2.Lg5 e6: Trompowsky | 1.d4 Sf6 2.Lg5 e6 3.e4 h6 4.Lxf6 Dxf6 5.e5 Dd8 6.Sf3 Le7 7.Ld3 d5 | 10 | −0,2 |
| 2.e4 dxe4: Blackmar-Diemer-Gambit | 1.d4 d5 2.e4 dxe4 3.Sc3 Sf6 4.f3 exf3 5.Sxf3 g6 6.Lc4 Lg7 7.0-0 0-0 8.Kh1 a6 | 8 | +0,9 |
| 3.Lg5 d5: Torre-Angriff | 1.d4 Sf6 2.Sf3 e6 3.Lg5 d5 4.e3 Le7 5.Ld3 0-0 6.0-0 b6 7.c4 dxc4 | 6 | −0,2 |
| 3.Ld3 e6: Stonewall | 1.d4 d5 2.e3 Sf6 3.Ld3 e6 4.Sd2 c5 5.c3 Sc6 6.f4 Le7 7.Sgf3 Dc7 | 6 | 0,0 |
| 1...d5 2.Lg5 Sf6: Pseudo-Trompowsky | 1.d4 d5 2.Lg5 Sf6 3.Lxf6 exf6 4.e3 Ld6 5.c4 dxc4 6.Lxc4 0-0 7.Sc3 De7 | 4 | −0,1 |
| 3.c4 e6: Dreispringer | 1.d4 d5 2.e3 Sf6 3.c4 e6 4.Sf3 Le7 5.Sc3 0-0 6.Ld3 b6 7.0-0 c5 | 4 | −0,1 |
| 5.b3 Sc6 | 1.d4 d5 2.Sf3 Sf6 3.e3 e6 4.Ld3 c5 5.b3 Sc6 6.Lb2 Le7 7.dxc5 Lxc5 | 2 | −0,3 |
| 3.e3 e6 | 1.d4 d5 2.Lg5 Sf6 3.e3 e6 4.Ld3 Le7 5.Sd2 0-0 6.c3 c5 7.Sgf3 Sc6 | 1 | −0,3 |

</details>

<a id="neu-flank-black"></a>
<details>
<summary><b>Flank Openings: Bird, Larsen, Polish, Grob</b> (Gegen seltene erste Züge), Schwarz: 15 Linien</summary>

1.e3, 1.g3, 1.f4, 1.b3, 1.b4, 1.g4: Zentrum nehmen, Mattmotive kennen.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 1.e3 d5: Van-’t-Kruijs | 1.e3 d5 2.d4 Sf6 3.Sf3 e6 4.Ld3 c5 5.c3 Sc6 6.Sbd2 Ld6 7.0-0 0-0 | 15 | −0,1 |
| 1.g3 d5 | 1.g3 d5 2.Lg2 e5 3.d3 Sf6 4.Sf3 Sc6 5.0-0 Ld6 6.Sbd2 0-0 7.e4 dxe4 | 11 | +0,2 |
| 1.f4 e5: From-Gambit | 1.f4 e5 2.fxe5 d6 3.exd6 Lxd6 4.Sf3 Lg4 5.e4 f5 6.e5 Lxe5 7.d4 Ld6 | 11 | −0,3 |
| 1.b3 e5: Larsen | 1.b3 e5 2.Lb2 Sc6 3.e3 Sf6 4.Lb5 d6 5.Lxc6+ bxc6 6.Sf3 a5 7.Sc3 Sd5 | 10 | +0,3 |
| 1.d3 d5 | 1.d3 d5 2.e4 dxe4 3.dxe4 Dxd1+ 4.Kxd1 Sc6 5.Sc3 Sf6 6.Sf3 Lg4 7.Le3 0-0-0+ | 5 | +0,1 |
| 1.b4 e5: Orang-Utan | 1.b4 e5 2.Lb2 Lxb4 3.Lxe5 Sf6 4.Sf3 Sc6 5.Lb2 d5 6.e3 Lg4 7.h3 Le6 | 5 | +0,1 |
| 1.Sc3 d5: Van Geet | 1.Sc3 d5 2.d4 Sf6 3.Lf4 e6 4.e3 Ld6 5.Sf3 Lxf4 6.exf4 0-0 7.Ld3 Sbd7 | 4 | −0,2 |
| 1.g4 d5: Grob | 1.g4 d5 2.Lg2 Lxg4 3.c4 c6 4.cxd5 cxd5 5.Db3 Sf6 6.Dxb7 Sbd7 7.Sc3 Tb8 | 3 | +1,8 |
| 3.Sf3 dxe5: From-Gambit | 1.f4 e5 2.fxe5 d6 3.Sf3 dxe5 4.Sxe5 Ld6 5.Sf3 Lg4 6.e4 f5 7.e5 Lxe5 | 2 | −0,2 |
| 2.b3 e5 | 1.e3 d5 2.b3 e5 3.Lb2 Sc6 4.Lb5 Ld6 5.f4 f6 6.fxe5 fxe5 7.Lxc6+ bxc6 | 2 | +1,9 |
| 1.c3 d5 | 1.c3 d5 2.d4 Sf6 3.Sf3 Lf5 4.Lg5 e6 5.Sh4 Lxb1 6.Txb1 Sbd7 7.e3 h6 | 2 | −0,1 |
| 1.f3 d5 | 1.f3 d5 2.e4 dxe4 3.fxe4 e5 4.Sf3 Lc5 5.Lc4 Sf6 6.d3 Sc6 7.c3 a6 | < 1 | −0,1 |
| From-Gambit 4.Sf3 g5 5.h3?? Lg3 matt (Falle, 5 %) | 1.f4 e5 2.fxe5 d6 3.exd6 Lxd6 4.Sf3 g5 5.h3 Lg3# | < 1 | Matt |
| From-Gambit 4.Sc3? Dh4+: Damenopfer mit Matt (Falle, 1 %) | 1.f4 e5 2.fxe5 d6 3.exd6 Lxd6 4.Sc3 Dh4+ 5.g3 Dxg3+ 6.hxg3 Lxg3# | < 1 | Matt |
| 2.g4?? Dh4 matt (Falle, 7 %) | 1.f3 e5 2.g4 Dh4# | < 1 | Matt |

</details>

<a id="neu-bishops-opening-black"></a>
<details>
<summary><b>Bishop's Opening and quiet 2.d3</b> (Läuferspiel und 2.d3 mit Schwarz), Schwarz: 8 Linien</summary>

...Sf6, ...c6 und ...d5 mit Tempo auf den Läufer.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 2...Sf6 3.d3 c6: Paulsen-Verteidigung | 1.e4 e5 2.Lc4 Sf6 3.d3 c6 4.Sf3 d5 5.exd5 cxd5 6.Lb3 Sc6 7.0-0 Le6 8.Te1 Ld6 | 66 | +0,1 |
| Hauptlinie 2...Sc6 3.Sf3 Sf6 (Übergang) | 1.e4 e5 2.d3 Sc6 3.Sf3 Sf6 → weiter wie Petrov's Defense | 16 | +0,1 |
| 3.Sf3 Sxe4: Italienischer Vierspringer | 1.e4 e5 2.Lc4 Sf6 3.Sf3 Sxe4 4.Sxe5 d5 5.Lb3 Dg5 6.d4 Dxg2 7.Df3 Dxf3 8.Sxf3 Lg4 | 15 | +1,8 |
| 3.Sc3 Sxe4: Frankenstein-Dracula | 1.e4 e5 2.Lc4 Sf6 3.Sc3 Sxe4 4.Sxe4 d5 5.Lxd5 Dxd5 6.d3 Sc6 7.Sf3 Lf5 8.De2 0-0-0 | 13 | +1,5 |
| 4.Lg5 d5: Paulsen-Verteidigung | 1.e4 e5 2.Lc4 Sf6 3.d3 c6 4.Lg5 d5 5.exd5 cxd5 6.Lb3 Le7 7.Sc3 d4 8.Lxf6 gxf6 | 6 | +0,3 |
| 3.Df3 Sc6: Berliner Verteidigung | 1.e4 e5 2.Lc4 Sf6 3.Df3 Sc6 4.c3 Le7 5.d3 0-0 6.Lg5 d5 7.Lxf6 dxc4 8.Lxe7 Sxe7 | 5 | +0,8 |
| 3.d4 exd4: Keidansky-Gambit | 1.e4 e5 2.Lc4 Sf6 3.d4 exd4 4.Sf3 Sxe4 5.Dxd4 Sf6 6.Sc3 Le7 7.Lg5 c6 8.0-0-0 d5 | 5 | 0,0 |
| 4.Lxf7+ Kxf7: Frankenstein-Dracula | 1.e4 e5 2.Lc4 Sf6 3.Sc3 Sxe4 4.Lxf7+ Kxf7 5.Sxe4 d5 6.Df3+ Kg8 7.Sg3 Sc6 8.Dh5 g6 | 4 | +1,2 |

</details>

<a id="neu-london-black"></a>
<details>
<summary><b>London System</b> (Gegen das Londoner System), Schwarz: 11 Linien</summary>

Früh ...c5 und ...Db6 mit Druck auf b2.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 1...d5 2.Lf4 c5 | 1.d4 d5 2.Lf4 c5 3.e3 Sc6 4.c3 Sf6 5.Sf3 Db6 6.Db3 c4 7.Dxb6 axb6 8.Sbd2 b5 | 55 | +0,5 |
| 1...Sf6 2.Lf4 c5 | 1.d4 Sf6 2.Lf4 c5 3.e3 Db6 4.b3 cxd4 5.exd4 Sc6 6.Sf3 d6 7.Lc4 e5 8.dxe5 dxe5 | 45 | −0,7 |
| 3.Lf4 c5 (Übergang) | 1.d4 d5 2.Sf3 Sf6 3.Lf4 c5 4.e3 Sc6 5.c3 Db6 → weiter wie London System | 11 | +0,1 |
| 4.Sc3 e6 | 1.d4 Sf6 2.Lf4 c5 3.e3 Db6 4.Sc3 e6 5.Sf3 a6 6.dxc5 Lxc5 | 8 | 0,0 |
| 3.c3 cxd4 | 1.d4 Sf6 2.Lf4 c5 3.c3 cxd4 4.cxd4 Db6 5.b3 Sc6 6.Sf3 Se4 7.Sbd2 e5 8.Sxe5 Lb4 | 7 | +0,9 |
| 3.d5 d6 | 1.d4 Sf6 2.Lf4 c5 3.d5 d6 4.c4 g6 5.Sc3 e5 6.dxe6 Lxe6 7.e4 Db6 8.Dd2 Lg7 | 5 | −0,3 |
| 3.dxc5 Sc6: Steinitz-Gegengambit | 1.d4 d5 2.Lf4 c5 3.dxc5 Sc6 4.e3 e5 5.Lg3 Lxc5 6.Lb5 Se7 7.c4 Lb4+ 8.Sc3 d4 | 4 | +1,8 |
| 5.Sd2 Db6 | 1.d4 d5 2.Lf4 c5 3.e3 Sc6 4.c3 Sf6 5.Sd2 Db6 6.Db3 c4 7.Dc2 g6 8.e4 Sxe4 | 4 | −0,4 |
| 3.dxc5 Da5+ | 1.d4 Sf6 2.Lf4 c5 3.dxc5 Da5+ 4.Sc3 Dxc5 5.e3 Sc6 6.Sf3 Da5 7.Sd2 d5 8.Lb5 e6 | 4 | 0,0 |
| 5.Ld3 Db6 | 1.d4 d5 2.Lf4 c5 3.e3 Sc6 4.c3 Sf6 5.Ld3 Db6 6.b3 g6 7.h3 Lg7 8.Sf3 Se4 | 3 | +0,3 |
| 4.Sxd4? e5 (Falle, 57 %) | 1.d4 Sf6 2.Lf4 c5 3.Sf3 cxd4 4.Sxd4 e5 5.Lxe5 Da5+ 6.Sc3 Dxe5 7.e3 Sc6 8.a3 Sxd4 | 2 | +5,5 |

</details>

<a id="neu-four-knights-black"></a>
<details>
<summary><b>Four Knights Game</b> (Vierspringer mit Schwarz), Schwarz: 8 Linien</summary>

Gabeltrick ...Sxe4, ...Sd4 gegen Lb5 und Antwort auf 4.d4.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 4.Lc4 Sxe4: Zweispringerspiel | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lc4 Sxe4 5.Sxe4 d5 6.Lxd5 Dxd5 7.Sc3 Dd6 8.0-0 Lg4 | 44 | +1,3 |
| 4.d4 exd4: Schottisch | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.d4 exd4 5.Sxd4 Lb4 6.Sxc6 bxc6 7.Ld3 d5 8.exd5 cxd5 9.0-0 0-0 10.Lg5 c6 | 10 | −0,1 |
| 4.Lb5 Sd4: Rubinstein angenommen | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lb5 Sd4 5.Sxd4 exd4 6.Se2 c6 7.La4 Sxe4 8.Sxd4 Df6 | 10 | +0,7 |
| 5.Lxf7+ Kxf7: Noa-Gambit | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lc4 Sxe4 5.Lxf7+ Kxf7 6.Sxe4 d5 7.Seg5+ Kg8 8.d3 h6 9.Sh3 Lg4 10.Shg1 e4 | 4 | +4,9 |
| 4.d3 Lc5 | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.d3 Lc5 5.Lg5 h6 6.Lh4 g5 7.Lg3 d6 8.Sa4 De7 | 3 | +0,1 |
| 5.Sxe5 De7: Rubinstein-Variante | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lb5 Sd4 5.Sxe5 De7 6.Sf3 Sxb5 7.Sxb5 Dxe4+ 8.De2 Dxe2+ | 2 | +0,2 |
| 6.Ld3 dxe4: Zweispringerspiel | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lc4 Sxe4 5.Sxe4 d5 6.Ld3 dxe4 7.Lxe4 Ld6 8.0-0 0-0 9.d3 Lg4 | 2 | +0,2 |
| 7.d3 Lf5: Zweispringerspiel | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lc4 Sxe4 5.Sxe4 d5 6.Lxd5 Dxd5 7.d3 Lf5 8.De2 0-0-0 | 2 | +1,6 |

</details>

<a id="neu-vienna-black"></a>
<details>
<summary><b>Vienna Game</b> (Wiener Partie mit Schwarz), Schwarz: 9 Linien</summary>

2...Sf6 und ...d5 entschärfen das Wiener Gambit.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 2...Sf6 3.Sf3 Sc6: ruhiger Italiener | 1.e4 e5 2.Sc3 Sf6 3.Sf3 Sc6 4.Lc4 Lc5 5.d3 d6 6.Lg5 h6 7.Lh4 g5 8.Lg3 Lg4 | 42 | +0,4 |
| 3.f4 d5: Paulsen-Angriff | 1.e4 e5 2.Sc3 Sf6 3.f4 d5 4.fxe5 Sxe4 5.Df3 Sc6 6.Lb5 Sxc3 7.dxc3 Dh4+ 8.g3 De4+ | 13 | +0,2 |
| 3.Lc4 Sc6: Wiener Hybrid | 1.e4 e5 2.Sc3 Sf6 3.Lc4 Sc6 4.d3 Lc5 5.f4 d6 6.Sf3 Lg4 7.Sa4 Lb6 8.h3 Lxf3 | 7 | −0,5 |
| 4.d4 exd4: Schottisch | 1.e4 e5 2.Sc3 Sf6 3.Sf3 Sc6 4.d4 exd4 5.Sxd4 Lb4 6.Sxc6 bxc6 7.Ld3 d5 8.exd5 cxd5 9.0-0 0-0 10.Lg5 c6 | 3 | −0,1 |
| 4.Lb5 Lc5: Spanischer Vierspringer, Klassisch | 1.e4 e5 2.Sc3 Sf6 3.Sf3 Sc6 4.Lb5 Lc5 5.Lxc6 dxc6 6.Sxe5 Lxf2+ 7.Kxf2 Dd4+ 8.Ke1 Dxe5 | 3 | +0,1 |
| 3.d3 d5: Falkbeer-Variante | 1.e4 e5 2.Sc3 Sf6 3.d3 d5 4.exd5 Sxd5 5.Sxd5 Dxd5 6.Sf3 Sc6 7.Le2 Lf5 8.0-0 0-0-0 | 3 | +0,6 |
| 5.Sf3 Lc5: Wiener Gambit, Hauptvariante | 1.e4 e5 2.Sc3 Sf6 3.f4 d5 4.fxe5 Sxe4 5.Sf3 Lc5 6.d4 Lb4 7.Ld2 Lxc3 8.bxc3 c5 | 3 | −0,5 |
| 5.Df3 Sc6 6.Sxe4? Sd4 (Falle, 23 %) | 1.e4 e5 2.Sc3 Sf6 3.f4 d5 4.fxe5 Sxe4 5.Df3 Sc6 6.Sxe4 Sd4 7.Dd3 dxe4 8.Dxe4 Lf5 | 1 | +5,2 |
| 6.Lc4? Sc6 (Falle, 26 %) | 1.e4 e5 2.Sc3 Sf6 3.f4 d5 4.fxe5 Sxe4 5.Sxe4 dxe4 6.Lc4 Sc6 7.d4 Dxd4 8.Dxd4 Sxd4 | < 1 | +2,8 |

</details>

<a id="neu-center-danish-black"></a>
<details>
<summary><b>Center Game and Danish Gambit</b> (Mittelgambit und Dänisch mit Schwarz), Schwarz: 7 Linien</summary>

Die Dame mit ...Sc6 jagen, das Dänische Gambit mit ...d5 kontern.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 2...exd4 3.Dxd4 Sc6: Berger-Variante | 1.e4 e5 2.d4 exd4 3.Dxd4 Sc6 4.De3 Sf6 5.Sc3 Lb4 6.Ld2 0-0 7.0-0-0 Te8 8.Lc4 d6 | 40 | +0,4 |
| 3.c3 d5: Sörensen-Verteidigung | 1.e4 e5 2.d4 exd4 3.c3 d5 4.exd5 Dxd5 5.cxd4 Sc6 6.Sf3 Lg4 7.Le2 0-0-0 8.Sc3 Dd7 | 13 | −0,1 |
| 3.Sf3 Sc6: Klassisch | 1.e4 e5 2.d4 exd4 3.Sf3 Sc6 4.Sxd4 Lc5 5.Sxc6 bxc6 6.Sc3 Sf6 7.Ld3 0-0 8.0-0 Te8 | 8 | −0,2 |
| 4.Dxd4 Sf6: Sörensen-Verteidigung | 1.e4 e5 2.d4 exd4 3.c3 d5 4.Dxd4 Sf6 5.e5 Se4 6.Le3 Lc5 7.Dd3 Sc6 8.Sf3 De7 | 3 | +0,4 |
| 4.e5 dxc3: Sörensen-Verteidigung | 1.e4 e5 2.d4 exd4 3.c3 d5 4.e5 dxc3 5.Sxc3 c6 6.Sf3 Se7 7.Ld3 Sg6 8.0-0 Le7 | 3 | +1,1 |
| 4.Lc4 Sf6: Max-Lange-Angriff | 1.e4 e5 2.d4 exd4 3.Sf3 Sc6 4.Lc4 Sf6 5.e5 d5 6.Lb5 Se4 7.Sxd4 Ld7 8.Lxc6 bxc6 9.0-0 Lc5 10.Le3 Lb6 | 2 | −0,1 |
| 7.Sf3? Lxc3 (Falle, 24 %) | 1.e4 e5 2.d4 exd4 3.Dxd4 Sc6 4.Dd1 Sf6 5.Sc3 Lb4 6.Ld2 0-0 7.Sf3 Lxc3 8.Lxc3 Sxe4 | < 1 | +1,8 |

</details>

<a id="neu-kings-gambit-black"></a>
<details>
<summary><b>King's Gambit</b> (Königsgambit mit Schwarz), Schwarz: 8 Linien</summary>

Bauer nehmen, dann ...d5 und schnell entwickeln.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 2...exf4 3.Sf3 d5: Moderne Verteidigung (Abbazia) | 1.e4 e5 2.f4 exf4 3.Sf3 d5 4.exd5 Sf6 5.c4 c6 6.dxc6 Sxc6 7.d4 Lb4+ 8.Sc3 0-0 | 36 | +0,7 |
| 4.e5? g5 5.d4 (Falle, 29 %) | 1.e4 e5 2.f4 exf4 3.Sf3 d5 4.e5 g5 5.d4 g4 6.Sg1 Dh4+ 7.Ke2 Lh6 8.Sc3 Sc6 | 9 | +3,6 |
| 4.e5? g5 5.h4 (Falle, 29 %) | 1.e4 e5 2.f4 exf4 3.Sf3 d5 4.e5 g5 5.h4 g4 6.Sd4 Le7 7.De2 Lxh4+ 8.Kd1 h5 | 9 | +3,1 |
| 5.d4 Sxd5: Moderne Verteidigung (Abbazia) | 1.e4 e5 2.f4 exf4 3.Sf3 d5 4.exd5 Sf6 5.d4 Sxd5 6.Lc4 Le6 7.De2 Le7 8.0-0 0-0 | 4 | +0,5 |
| 5.Lc4 Sxd5: Moderne Verteidigung (Abbazia) | 1.e4 e5 2.f4 exf4 3.Sf3 d5 4.exd5 Sf6 5.Lc4 Sxd5 6.0-0 Le7 7.d4 c6 8.Sc3 0-0 | 3 | −0,2 |
| 5.Sc3 Sxd5: Moderne Verteidigung (Abbazia) | 1.e4 e5 2.f4 exf4 3.Sf3 d5 4.exd5 Sf6 5.Sc3 Sxd5 6.Lc4 Sxc3 7.bxc3 De7+ 8.Le2 Sc6 | 3 | +0,4 |
| 6.d4 Lb4+: Moderne Verteidigung (Abbazia) | 1.e4 e5 2.f4 exf4 3.Sf3 d5 4.exd5 Sf6 5.c4 c6 6.d4 Lb4+ 7.Sc3 cxd5 8.Le2 Le6 | 3 | 0,0 |
| 3.Lc4 Sf6: Bogoljubow | 1.e4 e5 2.f4 exf4 3.Lc4 Sf6 4.Sc3 c6 5.d4 d5 6.exd5 cxd5 7.Lb5+ Sc6 8.Lxf4 Ld6 | 2 | +0,2 |

</details>

<a id="neu-reti-black"></a>
<details>
<summary><b>Réti Opening and King's Indian Attack</b> (Réti mit Schwarz), Schwarz: 9 Linien</summary>

...d5 und ...Sf6, gegen den Königsindischen Angriff ...c6 mit ...Lg4.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 1...d5 2.d4 Sf6: Colle-System | 1.Sf3 d5 2.d4 Sf6 3.e3 e6 4.Ld3 c5 5.c3 Sc6 6.Sbd2 Ld6 7.0-0 0-0 8.dxc5 Lxc5 | 31 | −0,2 |
| 2.g3 Sf6: Jugoslawische Variante | 1.Sf3 d5 2.g3 Sf6 3.Lg2 c6 4.0-0 Lg4 5.d3 e6 6.c4 dxc4 7.dxc4 Dxd1 8.Txd1 Sbd7 | 6 | −0,1 |
| 2.c4 e6 | 1.Sf3 d5 2.c4 e6 3.cxd5 exd5 4.d4 Sf6 5.Sc3 c6 6.Lg5 Le7 7.e3 0-0 8.Ld3 h6 | 5 | −0,4 |
| 2.e4 dxe4: Tennison-Gambit | 1.Sf3 d5 2.e4 dxe4 3.Sg5 e5 4.Sxe4 f5 5.Sg3 Le6 6.Lb5+ c6 7.La4 Sa6 8.0-0 Df6 | 3 | +0,9 |
| 3.Lf4 e6: mit ...e6 | 1.Sf3 d5 2.d4 Sf6 3.Lf4 e6 4.e3 Ld6 5.Lg3 0-0 6.Ld3 c5 7.c3 b6 8.Sbd2 Lb7 | 3 | −0,1 |
| 2.e3 Sf6 | 1.Sf3 d5 2.e3 Sf6 3.c4 c6 4.Sc3 Lg4 5.Le2 e6 6.cxd5 exd5 7.h3 Lxf3 8.Lxf3 Ld6 | 2 | −0,1 |
| 3.c4 e6: Makogonow-Abtausch (schon in Queen's Gambit Declined) | 1.Sf3 d5 2.d4 Sf6 3.c4 e6 4.Sc3 Le7 5.Lg5 0-0 6.e3 h6 7.Lh4 b6 8.cxd5 Sxd5 | 2 | −0,1 |
| 2.b3 Sf6: Klassisch | 1.Sf3 d5 2.b3 Sf6 3.Lb2 c5 4.e3 Sc6 5.Lb5 Lg4 6.Lxc6+ bxc6 7.d3 Lh5 8.h3 Sd7 | 1 | −0,1 |
| 2.d3 Sf6: Altindischer Aufbau | 1.Sf3 d5 2.d3 Sf6 3.g3 c5 4.c4 g6 5.Da4+ Ld7 6.Db3 dxc4 7.Dxc4 Sc6 8.Lg2 Tc8 | 1 | 0,0 |

</details>

<a id="neu-english-black"></a>
<details>
<summary><b>English Opening</b> (Englisch mit Schwarz), Schwarz: 10 Linien</summary>

1...e5, ...Sf6 und ...d5: umgekehrtes Sizilianisch.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 1...e5 2.Sc3 Sf6: mit ...Sb6 | 1.c4 e5 2.Sc3 Sf6 3.g3 d5 4.cxd5 Sxd5 5.Lg2 Sb6 6.Sf3 Sc6 7.0-0 Le7 8.d3 0-0 | 29 | −0,2 |
| 3.Sf3 Sc6: Vierspringer, Fianchetto | 1.c4 e5 2.Sc3 Sf6 3.Sf3 Sc6 4.g3 d5 5.cxd5 Sxd5 6.Lg2 Sxc3 7.bxc3 Ld6 8.0-0 0-0 | 4 | −0,2 |
| 2.e3 Sf6 | 1.c4 e5 2.e3 Sf6 3.Sc3 Lb4 4.Sge2 0-0 5.a3 Le7 6.d4 exd4 7.Dxd4 Sa6 8.Sg3 Sc5 | 2 | −0,1 |
| 3.e4 Lc5: Zweispringer | 1.c4 e5 2.Sc3 Sf6 3.e4 Lc5 4.d3 d6 5.Le2 Sc6 6.Sf3 a5 7.0-0 0-0 8.h3 h6 | 2 | 0,0 |
| 3.d3 Lb4: Zweispringer | 1.c4 e5 2.Sc3 Sf6 3.d3 Lb4 4.Ld2 0-0 5.a3 Lxc3 6.Lxc3 d6 7.e3 c5 8.Sf3 Te8 | 2 | −0,2 |
| 6.e3 Sc6: umgekehrter Drache | 1.c4 e5 2.Sc3 Sf6 3.g3 d5 4.cxd5 Sxd5 5.Lg2 Sb6 6.e3 Sc6 7.Sf3 Dd3 8.Lf1 Dg6 | 1 | +0,5 |
| 2.d3 Sf6 | 1.c4 e5 2.d3 Sf6 3.Sf3 Sc6 4.g3 Lc5 5.Lg2 d5 6.cxd5 Sxd5 7.0-0 0-0 8.Sxe5 Sxe5 | < 1 | 0,0 |
| 4.e3 Lb4: ruhig | 1.c4 e5 2.Sc3 Sf6 3.Sf3 Sc6 4.e3 Lb4 5.Dc2 0-0 6.Sd5 Sxd5 7.cxd5 Se7 8.a3 Ld6 | < 1 | −0,5 |
| 4.Lg2 d4: umgekehrter Drache | 1.c4 e5 2.Sc3 Sf6 3.g3 d5 4.Lg2 d4 5.Se4 Sxe4 6.Lxe4 a5 7.d3 Le7 8.Lg2 Sc6 | < 1 | +0,7 |
| 2.d4 exd4 | 1.c4 e5 2.d4 exd4 3.Dxd4 Sc6 4.Dd1 Sf6 5.Sc3 Lb4 6.Ld2 0-0 7.Sf3 Te8 8.e3 a5 | < 1 | +0,1 |

</details>

<a id="neu-early-queen-black"></a>
<details>
<summary><b>King's Pawn Game: Wayward Queen Attack</b> (Gegen frühe Damenzüge), Schwarz: 9 Linien</summary>

Schäfermatt mit 2.Dh5 und 2.Df3 abwehren und Tempo gewinnen.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2.Dh5 Sc6 | 1.e4 e5 2.Dh5 Sc6 3.Lc4 g6 4.Df3 Sf6 5.c3 Lg7 6.d3 0-0 7.Lg5 d6 8.h3 Sa5 | 10 | +0,7 |
| 2.Df3 Sc6 | 1.e4 e5 2.Df3 Sc6 3.Lc4 Sf6 4.c3 Le7 5.d3 0-0 6.Lg5 d5 7.Lxf6 dxc4 8.Lxe7 Sxe7 | 6 | +0,8 |
| 3.c3 Sf6 | 1.e4 e5 2.Df3 Sc6 3.c3 Sf6 4.d3 Le7 5.Le2 d5 6.De3 g5 7.Ld1 Le6 8.La4 Dd6 | 2 | +1,6 |
| 5.d3 Sd4 | 1.e4 e5 2.Dh5 Sc6 3.Lc4 g6 4.Df3 Sf6 5.d3 Sd4 6.Dd1 b5 7.c3 bxc4 8.cxd4 exd4 | 2 | +1,2 |
| 5.Se2 Lg7 | 1.e4 e5 2.Dh5 Sc6 3.Lc4 g6 4.Df3 Sf6 5.Se2 Lg7 6.d3 0-0 7.Sbc3 d6 8.h3 Sa5 | 1 | +0,3 |
| 5.Sc3 Sd4 | 1.e4 e5 2.Dh5 Sc6 3.Lc4 g6 4.Df3 Sf6 5.Sc3 Sd4 6.Dd1 Lg7 7.d3 c6 8.a4 d5 | < 1 | +0,9 |
| 4.d3 Sd4 | 1.e4 e5 2.Df3 Sc6 3.Lc4 Sf6 4.d3 Sd4 5.Dd1 d5 6.exd5 b5 7.Lb3 a5 8.c3 Sxb3 | < 1 | +1,3 |
| 4.Df3? Sd4 (Falle, 46 %) | 1.e4 e5 2.Dh5 Sc6 3.Lb5 Sf6 4.Df3 Sd4 5.Dd3 c6 6.Lc4 d5 7.Lb3 Sxe4 8.Se2 Df6 | < 1 | +6,2 |
| 5.Db3? Sd4 6.Lxf7+ Ke7: Dame gejagt (Falle, 4 %) | 1.e4 e5 2.Dh5 Sc6 3.Lc4 g6 4.Df3 Sf6 5.Db3 Sd4 6.Lxf7+ Ke7 7.Dc4 b5 | < 1 | +5,1 |

</details>

<a id="neu-sicilian-open"></a>
<details>
<summary><b>Sicilian Defense: Open</b> (Offener Sizilianer), Weiß: 13 Linien</summary>

2.Sf3 und 3.d4 öffnen das Zentrum, danach je nach Aufbau ein fester Angriffsplan.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 2...Sc6 3.d4: Sweschnikow | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 e5 5.Sb5 d6 6.S1c3 a6 7.Sa3 b5 8.Sd5 Sf6 9.Lg5 Le7 10.Lxf6 Lxf6 11.c3 | 160 | +0,2 |
| 2...d6 3.d4: Najdorf, Englischer Angriff | 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 a6 6.Le3 e5 7.Sb3 Le6 8.f3 Le7 9.Dd2 0-0 10.0-0-0 Sbd7 11.g4 | 44 | +0,4 |
| 2...e6 3.d4: Vierspringer, Abtausch | 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 Sc6 5.Sc3 Sf6 6.Sxc6 bxc6 7.e5 Sd5 8.Se4 Dc7 9.f4 Db6 10.c4 Se3 11.Dd3 | 28 | +0,6 |
| 4...g6 5.c4: Maróczy-Bindung | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.c4 Lg7 6.Le3 Sf6 7.Sc3 0-0 8.Le2 d6 9.0-0 Ld7 10.Dd2 | 16 | +0,6 |
| 4...Sf6 5.Sc3: Sweschnikow | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 e5 6.Sdb5 d6 7.Lg5 a6 8.Sa3 b5 9.Sd5 Le7 10.Lxf6 Lxf6 11.c3 0-0 12.Sc2 | 12 | +0,3 |
| 2...g6 3.d4: Hyperbeschleunigter Drache | 1.e4 c5 2.Sf3 g6 3.d4 cxd4 4.Sxd4 Lg7 5.Sc3 Sc6 6.Le3 Sf6 7.f3 0-0 8.Dd2 d5 9.0-0-0 dxe4 10.Sxc6 | 8 | −0,3 |
| 4...a6 5.Ld3: Kan-Variante, Moderne Variante | 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 a6 5.Ld3 Dc7 6.0-0 Sf6 7.De2 d6 8.f4 Sbd7 9.c4 | 7 | +0,8 |
| 5...g6 6.Le3: Jugoslawischer Angriff, Alte Variante | 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Le3 Lg7 7.f3 0-0 8.Dd2 Sc6 9.Lc4 Ld7 10.0-0-0 Tc8 11.Lb3 | 7 | +0,3 |
| 4...d6 5.Sc3: Richter-Rauser-Variante, Klassisch | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 d6 5.Sc3 Sf6 6.Lg5 e6 7.Dd2 Le7 8.0-0-0 a6 9.Sxc6 | 6 | +0,3 |
| 4...Sxd4 5.Dxd4: Offen | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sxd4 5.Dxd4 e6 6.Sc3 Sf6 7.e5 Sg8 8.Lf4 Se7 9.0-0-0 | 5 | +2,2 |
| 6.g4: Keres-Angriff | 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 e6 6.g4 h6 7.h4 Sc6 8.Tg1 h5 9.gxh5 Sxh5 10.Lg5 | 1 | +1,2 |
| Magnus-Smith-Falle 6.Lc4 g6? 7.Sxc6 | 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 Sc6 6.Lc4 g6 7.Sxc6 bxc6 8.e5 dxe5 9.Lxf7+ Kxf7 10.Dxd8 | < 1 | +6,4 |
| Beschleunigter Drache: 8...Sa5? 9.e5 (Falle, 5 %) | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.Lc4 0-0 8.Lb3 Sa5 9.e5 Se8 10.Lxf7+ Kxf7 11.Se6 | < 1 | +5,3 |

</details>

<a id="neu-d4-sidelines-white"></a>
<details>
<summary><b>Queen's Pawn: 1...d6, 1...c6, 1...g6, 1...b6</b> (1.d4 gegen 1...c6, 1...d6, 1...g6, 1...b6, 1...Sc6), Weiß: 9 Linien</summary>

Mit 2.c4 breit ins Zentrum, meist Übergang in bekannte Stellungen.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2...d5 3.Sc3: Botwinnik-Variante | 1.d4 c6 2.c4 d5 3.Sc3 Sf6 4.Sf3 e6 5.Lg5 Le7 6.e3 0-0 7.Ld3 Sbd7 8.0-0 | 40 | +0,4 |
| 2...Sf6 3.Sc3: Aronin-Taimanow-Verteidigung | 1.d4 d6 2.c4 Sf6 3.Sc3 g6 4.e4 Lg7 5.Sf3 0-0 6.Le2 e5 7.0-0 Sc6 8.d5 | 36 | +0,7 |
| 2...Lb7 3.Sc3 | 1.d4 b6 2.c4 Lb7 3.Sc3 e6 4.e4 Lb4 5.Ld3 Sf6 6.De2 Lxc3+ 7.bxc3 | 18 | +1,4 |
| 2...e5 3.d5: Litauische Variante | 1.d4 Sc6 2.c4 e5 3.d5 Sce7 4.e4 Sg6 5.Sc3 Lc5 6.Sf3 Sf6 7.Ld3 | 9 | +0,2 |
| 3...e6 4.e4 | 1.d4 g6 2.c4 Lg7 3.Sc3 e6 4.e4 Se7 5.Sf3 0-0 6.Ld3 | 6 | +0,7 |
| 2...e5 3.dxe5 | 1.d4 d6 2.c4 e5 3.dxe5 dxe5 4.Dxd8+ Kxd8 5.Sc3 Le6 6.e4 c6 7.Le3 | 4 | −0,2 |
| 4...Lf5 5.cxd5: Dreispringer | 1.d4 c6 2.c4 d5 3.Sc3 Sf6 4.Sf3 Lf5 5.cxd5 cxd5 6.Db3 Db6 7.Dxb6 | 4 | +0,7 |
| 3...Lf5 4.cxd5 | 1.d4 c6 2.c4 d5 3.Sc3 Lf5 4.cxd5 cxd5 5.Db3 e6 6.Dxb7 Sd7 7.Lf4 | 4 | +1,4 |
| 2...d5 3.Sc3: Tschigorin-Verteidigung | 1.d4 Sc6 2.c4 d5 3.Sc3 dxc4 4.d5 Se5 5.f4 Sg6 6.e4 e6 7.Lxc4 exd5 8.Lxd5 | 2 | +1,0 |

</details>

<a id="neu-french-advance"></a>
<details>
<summary><b>French Defense: Advance Variation</b> (Französisch, Vorstoßvariante), Weiß: 10 Linien</summary>

3.e5 nimmt Raum und sperrt den schwarzen Damenläufer ein.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 2...d5 3.e5: Vorstoß, Hauptvariante | 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Sc6 5.Sf3 Db6 6.a3 cxd4 7.cxd4 Sge7 8.Sc3 Sf5 9.Sa4 Dc7 10.Le2 | 98 | +0,5 |
| 5...Ld7 6.Le2: Euwe-Variante | 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Sc6 5.Sf3 Ld7 6.Le2 Db6 7.0-0 cxd4 8.cxd4 Sge7 9.Sa3 | 7 | +0,2 |
| 2...c5 3.d5: Franko-Benoni | 1.e4 e6 2.d4 c5 3.d5 exd5 4.exd5 d6 5.c4 Sf6 6.Sc3 Le7 7.Sf3 Lf5 8.Sh4 | 6 | +1,0 |
| 7.cxd4 Ld7 8.0-0: Bauer für Angriff | 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Sc6 5.Sf3 Db6 6.Ld3 cxd4 7.cxd4 Ld7 8.0-0 Sxd4 9.Sxd4 Dxd4 10.Sc3 a6 11.De2 Se7 12.Kh1 | 6 | −0,8 |
| 4...cxd4 5.cxd4: Vorstoß | 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 cxd4 5.cxd4 Sc6 6.Sf3 Sge7 7.Sc3 Sf5 8.Lb5 | 6 | +0,4 |
| 3...Sc6 4.c3: Vorstoß | 1.e4 e6 2.d4 d5 3.e5 Sc6 4.c3 Sge7 5.Sf3 Sg6 6.h4 f6 7.h5 Sge7 8.Sa3 | 5 | +2,0 |
| 2...d6 3.Sc3 | 1.e4 e6 2.d4 d6 3.Sc3 c6 4.Sf3 Sf6 5.Ld2 Sbd7 6.e5 dxe5 7.dxe5 Sd5 8.Se4 | 5 | +0,7 |
| 2...b6 3.Sc3 | 1.e4 e6 2.d4 b6 3.Sc3 Lb7 4.Sf3 Lb4 5.Ld3 Sf6 6.De2 d5 7.e5 Se4 8.Ld2 Sxd2 9.Sxd2 | 4 | −0,3 |
| 2...c6 3.Sf3 | 1.e4 e6 2.d4 c6 3.Sf3 d5 4.e5 c5 5.c3 Sc6 6.Ld3 Sge7 7.0-0 cxd4 8.cxd4 | 4 | +0,4 |
| 7...Sxd4? 9.Lb5+ gewinnt die Dame (Falle, 8 %) | 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Sc6 5.Sf3 Db6 6.Ld3 cxd4 7.cxd4 Sxd4 8.Sxd4 Dxd4 9.Lb5+ | < 1 | +7,5 |

</details>

<a id="neu-caro-kann-advance"></a>
<details>
<summary><b>Caro-Kann Defense: Advance Variation</b> (Caro-Kann, Vorstoßvariante), Weiß: 12 Linien</summary>

3.e5 nimmt Raum; gegen 3...Lf5 ruhig mit Sf3 oder scharf mit h4, gegen 3...c5 den Bauern nehmen.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 3...Lf5 4.Sf3: Short-System | 1.e4 c6 2.d4 d5 3.e5 Lf5 4.Sf3 e6 5.Le2 c5 6.Le3 Sc6 7.dxc5 Sge7 8.Sc3 | 81 | +0,9 |
| 4.h4 h5 5.c4: Tal-Variante | 1.e4 c6 2.d4 d5 3.e5 Lf5 4.h4 h5 5.c4 e6 6.Sc3 Le7 7.Sf3 | 48 | +0,1 |
| 5...Sd7 6.0-0: Short-System | 1.e4 c6 2.d4 d5 3.e5 Lf5 4.Sf3 e6 5.Le2 Sd7 6.0-0 c5 7.c4 Se7 8.Sc3 | 9 | +1,0 |
| 7...Sxe5? 8.Da4+ (Falle) | 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 Sc6 5.Sf3 Lg4 6.c3 e6 7.Le3 Sxe5 8.Da4+ | < 7 | +5,2 |
| 4...e6 5.Le3: Botwinnik-Carls-Verteidigung | 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 e6 5.Le3 Sd7 6.Lb5 Dc7 7.b4 Dxe5 8.Sd2 | 7 | +0,6 |
| 4.h4 e6? 5.g4: Läufer gefangen (Falle, 14 %) | 1.e4 c6 2.d4 d5 3.e5 Lf5 4.h4 e6 5.g4 Le4 6.f3 Lg6 7.h5 | 6 | +4,4 |
| 6...Db6 7.c4: Short-System | 1.e4 c6 2.d4 d5 3.e5 Lf5 4.Sf3 e6 5.Le2 c5 6.Le3 Db6 7.c4 Dxb2 8.Sbd2 | 5 | +0,5 |
| 6...cxd4 7.Sxd4: Short-System | 1.e4 c6 2.d4 d5 3.e5 Lf5 4.Sf3 e6 5.Le2 c5 6.Le3 cxd4 7.Sxd4 Lg6 8.0-0 | 5 | +1,1 |
| 3...e6 4.Sf3 | 1.e4 c6 2.d4 d5 3.e5 e6 4.Sf3 c5 5.c3 Sc6 6.Ld3 Sge7 7.0-0 cxd4 8.cxd4 | 5 | +0,4 |
| 5...h6 6.0-0: Short-System | 1.e4 c6 2.d4 d5 3.e5 Lf5 4.Sf3 e6 5.Le2 h6 6.0-0 Sd7 7.Sbd2 Se7 8.c3 | 4 | +0,5 |
| 7...Lxd3? 8.Dxd3 (Falle, 51 %) | 1.e4 c6 2.d4 d5 3.e5 Lf5 4.h4 h6 5.g4 Lh7 6.e6 fxe6 7.Ld3 Lxd3 8.Dxd3 | 4 | +2,4 |
| 6...Sxe5? 7.Sxe5 (Falle, 26 %) | 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 Sc6 5.Sf3 Lg4 6.c3 Sxe5 7.Sxe5 Ld7 8.Sxd7 | 3 | +6,8 |

</details>

<a id="neu-pirc-modern-white"></a>
<details>
<summary><b>Pirc and Modern Defense: 150 Attack</b> (Pirc und Modern, 150-Angriff), Weiß: 10 Linien</summary>

Le3, Dd2, lange Rochade und h4-h5 gegen das Fianchetto.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2...Sf6 3.Sc3 | 1.e4 d6 2.d4 Sf6 3.Sc3 g6 4.Le3 Lg7 5.Dd2 0-0 6.0-0-0 Sc6 7.f3 a6 8.h4 | 40 | +1,4 |
| 3...d6 4.Le3 (Übergang) | 1.e4 g6 2.d4 Lg7 3.Sc3 d6 4.Le3 Sf6 5.Dd2 → weiter wie Pirc Defense, „Bestrafe die frühe Rochade“ | 11 | +0,6 |
| 5...0-0 6.Ld3 Sa6: Raum und Königsangriff | 1.e4 d6 2.d4 Sf6 3.Sc3 g6 4.f4 Lg7 5.Sf3 0-0 6.Ld3 Sa6 7.0-0 c5 8.d5 Tb8 9.Kh1 Sc7 10.a4 | 8 | +0,8 |
| 3...e6 4.Le3 | 1.e4 g6 2.d4 Lg7 3.Sc3 e6 4.Le3 Se7 5.Dd2 0-0 6.0-0-0 d5 7.h4 dxe4 8.h5 | 4 | +2,3 |
| 3...c6 4.Sf3 | 1.e4 d6 2.d4 Sf6 3.Sc3 c6 4.Sf3 Da5 5.Ld3 e5 6.0-0 Le7 7.Se2 exd4 8.Sexd4 | 3 | +0,7 |
| 2...e5 3.dxe5: Maróczy-Verteidigung | 1.e4 d6 2.d4 e5 3.dxe5 dxe5 4.Dxd8+ Kxd8 5.Sf3 f6 6.Lc4 c6 7.Le3 Sd7 8.Le6 | 3 | +0,1 |
| 2...e6 3.Sc3 | 1.e4 d6 2.d4 e6 3.Sc3 c6 4.Sf3 Sf6 5.Ld2 Sbd7 6.e5 dxe5 7.dxe5 Sd5 8.Se4 | 3 | +0,7 |
| 2...Sd7 3.Sc3: Anti-Philidor | 1.e4 d6 2.d4 Sd7 3.Sc3 e5 4.f4 Sgf6 5.Sf3 exd4 6.Dxd4 d5 7.Sxd5 Lc5 8.Sxf6+ | 2 | +1,4 |
| 5...c5 6.Lb5+ Ld7 7.e5: scharfer Vorstoß | 1.e4 d6 2.d4 Sf6 3.Sc3 g6 4.f4 Lg7 5.Sf3 c5 6.Lb5+ Ld7 7.e5 Sg4 8.Lxd7+ Dxd7 9.d5 dxe5 10.h3 | < 1 | +0,3 |
| 4...Sd7? 5.Lxf7+: Dame in der Falle | 1.e4 g6 2.d4 Lg7 3.Sf3 d6 4.Lc4 Sd7 5.Lxf7+ Kxf7 6.Sg5+ Ke8 7.Se6 | < 1 | +6,3 |

</details>

<a id="neu-englund-gambit-white"></a>
<details>
<summary><b>Englund Gambit</b> (Gegen das Englund-Gambit), Weiß: 6 Linien</summary>

Bauer nehmen, die Falle auf b2 und c1 kennen, Vorteil behalten.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 2...Sc6 3.Sf3: Hauptvariante | 1.d4 e5 2.dxe5 Sc6 3.Sf3 De7 4.Lf4 Db4+ 5.Ld2 Dxb2 6.Sc3 Lb4 7.Tb1 Da3 8.Tb3 Da5 9.a3 Lxc3 10.Lxc3 | 67 | +2,1 |
| 2...d6 3.exd6: Hartlaub-Charlick-Gambit | 1.d4 e5 2.dxe5 d6 3.exd6 Lxd6 4.Sf3 Sc6 5.Sc3 Lg4 6.Lg5 f6 7.Lh4 De7 8.Sd4 | 20 | +0,8 |
| 2...Lc5 3.Sf3 | 1.d4 e5 2.dxe5 Lc5 3.Sf3 d6 4.Lg5 Se7 5.exd6 f6 6.Lf4 Sbc6 7.Sc3 cxd6 8.e3 | 9 | +1,9 |
| 2...f6 3.exf6: Soller-Gambit | 1.d4 e5 2.dxe5 f6 3.exf6 Sxf6 4.Sf3 Lc5 5.Lf4 d5 6.e3 Sc6 7.Le2 0-0 8.0-0 | 6 | +1,6 |
| 4...Sf6 5.Lg5: Hartlaub-Charlick-Gambit | 1.d4 e5 2.dxe5 d6 3.exd6 Lxd6 4.Sf3 Sf6 5.Lg5 0-0 6.e3 h6 7.Lh4 De7 8.Sc3 | 5 | +0,9 |
| 8...Da3? 9.Sdb5 (Falle, 86 %) | 1.d4 e5 2.dxe5 Sc6 3.Sf3 De7 4.Lf4 Db4+ 5.Ld2 Dxb2 6.Sc3 Sb4 7.Sd4 c5 8.Tb1 Da3 9.Sdb5 Da5 10.Sd5 | 2 | +5,5 |

</details>

<a id="neu-philidor-white"></a>
<details>
<summary><b>Philidor Defense</b> (Philidor), Weiß: 10 Linien</summary>

3.d4 greift das Zentrum sofort an, viele Motive auf f7 und b7.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 3...exd4 4.Sxd4: Abtausch | 1.e4 e5 2.Sf3 d6 3.d4 exd4 4.Sxd4 Sf6 5.Sc3 Le7 6.Lc4 0-0 7.0-0 a6 8.a4 c5 9.Sf3 | 63 | +0,5 |
| 3.d4 Lg4: Morphys Opernpartie bis Matt (Musterpartie) | 1.e4 e5 2.Sf3 d6 3.d4 Lg4 4.dxe5 Lxf3 5.Dxf3 dxe5 6.Lc4 Sf6 7.Db3 De7 8.Sc3 c6 9.Lg5 b5 10.Sxb5 cxb5 11.Lxb5+ Sbd7 12.0-0-0 Td8 13.Txd7 Txd7 14.Td1 De6 15.Lxd7+ Sxd7 16.Db8+ Sxb8 17.Td8# | 63 | Matt |
| 3...Lg4 4.dxe5 | 1.e4 e5 2.Sf3 d6 3.d4 Lg4 4.dxe5 Lxf3 5.Dxf3 dxe5 6.Lc4 Sf6 7.Db3 De7 8.Dxb7 | 11 | +3,1 |
| 3...Sc6 4.d5 | 1.e4 e5 2.Sf3 d6 3.d4 Sc6 4.d5 Sce7 5.c4 Sf6 6.Sc3 Lg4 7.h3 Ld7 8.Db3 | 5 | +1,0 |
| 4...c5 5.Sf3: Abtausch | 1.e4 e5 2.Sf3 d6 3.d4 exd4 4.Sxd4 c5 5.Sf3 Sc6 6.Sc3 Sf6 7.Lc4 Le7 8.0-0 | 5 | +0,5 |
| 4...Sc6 5.Sc3: Abtausch | 1.e4 e5 2.Sf3 d6 3.d4 exd4 4.Sxd4 Sc6 5.Sc3 Sxd4 6.Dxd4 Sf6 7.Lg5 Le7 8.0-0-0 0-0 9.e5 dxe5 10.Dxe5 | 3 | +0,7 |
| 3...f6 4.Lc4 | 1.e4 e5 2.Sf3 d6 3.d4 f6 4.Lc4 Lg4 5.h3 Lh5 6.g4 Lg6 7.Sc3 Sd7 8.Le3 | 3 | +2,2 |
| 3...Sd7 4.Lc4: Hanham-Variante | 1.e4 e5 2.Sf3 d6 3.d4 Sd7 4.Lc4 c6 5.dxe5 dxe5 6.0-0 Le7 7.Sc3 a5 8.Sg5 | 3 | +0,8 |
| 3...Sd7 4.Lc4 Le7? 6.Dd5 (Falle, 21 %) | 1.e4 e5 2.Sf3 d6 3.d4 Sd7 4.Lc4 Le7 5.dxe5 dxe5 6.Dd5 Sh6 7.Lxh6 | < 1 | +5,9 |
| 3.Lc4 Lg4 4.Sc3 g6 5.Sxe5 Lxd1?? Seekadettenmatt (Falle) | 1.e4 e5 2.Sf3 d6 3.Lc4 Lg4 4.Sc3 g6 5.Sxe5 Lxd1 6.Lxf7+ Ke7 7.Sd5# | < 1 | Matt |

</details>

<a id="neu-benoni-white"></a>
<details>
<summary><b>Benoni Defense and Benko Gambit</b> (Gegen Benoni und Wolga-Gambit), Weiß: 8 Linien</summary>

d5 nimmt Raum; im Wolga-Gambit den Bauern behalten.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2...d6 3.e4 | 1.d4 c5 2.d5 d6 3.e4 Sf6 4.Sc3 g6 5.f4 Lg7 6.Lb5+ Ld7 7.e5 Sg8 8.Sf3 | 33 | +0,7 |
| 3...b5 4.cxb5 | 1.d4 Sf6 2.c4 c5 3.d5 b5 4.cxb5 a6 5.bxa6 Lxa6 6.Sc3 d6 7.e4 Lxf1 8.Kxf1 g6 9.g3 Lg7 10.Kg2 | 16 | +0,8 |
| 2...e6 3.c4: Taimanow-Variante | 1.d4 c5 2.d5 e6 3.c4 exd5 4.cxd5 d6 5.Sc3 Sf6 6.e4 g6 7.f4 Lg7 8.Lb5+ Sfd7 9.a4 | 8 | +1,0 |
| 2...e5 3.e4: Halb-Benoni | 1.d4 c5 2.d5 e5 3.e4 d6 4.Sc3 f5 5.Lb5+ Ld7 6.exf5 Lxb5 7.Sxb5 Dd7 8.c4 | 3 | +2,8 |
| 3...e6 4.c4 | 1.d4 c5 2.d5 d6 3.e4 e6 4.c4 exd5 5.exd5 Sf6 6.Sc3 Le7 7.Sf3 Lf5 8.Sh4 | 3 | +1,0 |
| 3...d6 4.Sc3: Hromádka-System | 1.d4 Sf6 2.c4 c5 3.d5 d6 4.Sc3 g6 5.e4 Lg7 6.Ld3 0-0 7.h3 e6 8.Sf3 | 2 | +0,9 |
| Taimanov-Angriff 8.Lb5+ Sfd7 9.a4 | 1.d4 Sf6 2.c4 c5 3.d5 e6 4.Sc3 exd5 5.cxd5 d6 6.e4 g6 7.f4 Lg7 8.Lb5+ Sfd7 9.a4 0-0 10.Sf3 a6 11.Le2 | 1 | +1,2 |
| Wolga-Gambit angenommen: Königsmarsch nach g2 | 1.d4 Sf6 2.c4 c5 3.d5 b5 4.cxb5 a6 5.bxa6 g6 6.Sc3 Lxa6 7.e4 Lxf1 8.Kxf1 d6 9.Sf3 Lg7 10.g3 0-0 11.Kg2 | < 1 | +0,8 |

</details>

<a id="neu-petrov-white"></a>
<details>
<summary><b>Petrov's Defense</b> (Russisch (Petrow)), Weiß: 10 Linien</summary>

3.Sxe5 mit klarer Antwort auf Stafford-, Damiano- und Hauptvariante.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 3...Sc6 4.Sxc6: Stafford angenommen | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.d3 Lc5 6.Le2 h5 7.c3 Sg4 8.d4 Lb6 9.h3 Sf6 10.Lg5 | 41 | +3,8 |
| 3...d6 4.Sf3: Nimzowitsch-Angriff | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sf3 Sxe4 5.Sc3 Sxc3 6.dxc3 Le7 7.Le3 0-0 8.Dd2 Sc6 9.0-0-0 | 10 | +0,3 |
| 3...Sxe4 4.De2: Cholmow-Gambit | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sxe4 4.De2 De7 5.Dxe4 d6 6.d4 dxe5 7.dxe5 Sc6 8.Lb5 Ld7 9.Sc3 | 8 | +0,6 |
| 4...d5 5.d3: Damiano-Variante | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sxe4 4.De2 d5 5.d3 De7 6.dxe4 Dxe5 7.exd5 Dxe2+ 8.Lxe2 Lf5 9.Lf4 | 3 | +1,9 |
| 3...Lc5? 4.d4 (Falle, 6 %) | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Lc5 4.d4 Lb6 5.Sc3 0-0 6.Le3 La5 7.Ld3 d5 8.exd5 | 2 | +1,7 |
| 7...Lb6 8.Sd2: Stafford angenommen | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.d3 Lc5 6.Le2 h5 7.c3 Lb6 8.Sd2 | 2 | +2,6 |
| 5...Sf6 6.d4: Nimzowitsch-Angriff | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sf3 Sxe4 5.Sc3 Sf6 6.d4 d5 7.Ld3 Sc6 8.0-0 | 1 | +0,4 |
| 7...Sc6? 8.d5 (Falle, 41 %) | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 De7 4.d4 d6 5.Sf3 Sxe4 6.Le2 Lg4 7.0-0 Sc6 8.d5 | < 1 | +5,2 |
| 3...Sxe4 4.De2 Sf6?? 5.Sc6+ gewinnt die Dame (Falle, 6 %) | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sxe4 4.De2 Sf6 5.Sc6+ | < 1 | +7,1 |
| 5.Sc3 Lf5? 6.De2: Figur gewonnen (Falle, 1 %) | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sf3 Sxe4 5.Sc3 Lf5 6.De2 De7 7.Sd5 Dd7 8.d3 | < 1 | +6,6 |

</details>

<a id="neu-kings-knight-sidelines"></a>
<details>
<summary><b>King's Knight Opening: Damiano, Elephant, Latvian</b> (Seltene Antworten auf 2.Sf3), Weiß: 11 Linien</summary>

Strafzüge gegen 2...Lc5, 2...d5, 2...Df6, 2...f6 und 2...f5.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2...d5 3.exd5: Paulsen-Gegengambit | 1.e4 e5 2.Sf3 d5 3.exd5 e4 4.De2 Sf6 5.d3 Dxd5 6.Sc3 Lb4 7.Sd2 Lxc3 8.bxc3 | 10 | +0,8 |
| 2...Df6 3.Lc4 | 1.e4 e5 2.Sf3 Df6 3.Lc4 Lc5 4.Sc3 c6 5.0-0 d6 6.h3 Se7 7.Se2 Le6 8.Lxe6 | 8 | +0,9 |
| Damiano 3...fxe5? 4.Dh5+ g6: Turm weg (Falle, 75 %) | 1.e4 e5 2.Sf3 f6 3.Sxe5 fxe5 4.Dh5+ g6 5.Dxe5+ De7 6.Dxh8 Dxe4+ 7.Kd1 d5 8.f3 | 3 | +4,7 |
| Damiano 4...Ke7: Königsjagd (Falle, 75 %) | 1.e4 e5 2.Sf3 f6 3.Sxe5 fxe5 4.Dh5+ Ke7 5.Dxe5+ Kf7 6.Lc4+ d5 7.Lxd5+ Kg6 8.h4 h5 9.Lxb7 | 3 | +4,5 |
| 3...Dh4? 4.d4 (Falle, 22 %) | 1.e4 e5 2.Sf3 Lc5 3.Sxe5 Dh4 4.d4 Dxe4+ 5.Le3 Lb6 6.Sd2 Dh4 7.Lc4 Sh6 8.Sdf3 | 2 | +4,9 |
| 3...Dxd5 4.Sc3 | 1.e4 e5 2.Sf3 d5 3.exd5 Dxd5 4.Sc3 De6 5.Le2 e4 6.Sg5 De5 7.Sgxe4 Sc6 8.0-0 | 2 | +2,3 |
| 3...d6 4.Sf3 | 1.e4 e5 2.Sf3 Lc5 3.Sxe5 d6 4.Sf3 Lg4 5.d4 Lb6 6.Le2 Sf6 7.h3 Lh5 8.Lg5 | 2 | +2,0 |
| 3...Sf6 4.d4 | 1.e4 e5 2.Sf3 Lc5 3.Sxe5 Sf6 4.d4 Lb6 5.Sc3 0-0 6.Le3 La5 7.Ld3 d5 8.exd5 | 2 | +1,7 |
| 2...Ld6 3.Lc4 | 1.e4 e5 2.Sf3 Ld6 3.Lc4 Sf6 4.d3 0-0 5.Sc3 c6 6.d4 exd4 7.Dxd4 Le7 8.a4 | 2 | +0,6 |
| 4...d5? 5.exd5 (Falle, 52 %) | 1.e4 e5 2.Sf3 f5 3.Sxe5 Sf6 4.Lc4 d5 5.exd5 Ld6 6.d4 0-0 7.0-0 Sbd7 8.f4 | < 1 | +4,1 |
| 2...Df6 3.Lc4 Dg6 4.0-0 Dxe4? 5.Lxf7+ (Falle, Greco) | 1.e4 e5 2.Sf3 Df6 3.Lc4 Dg6 4.0-0 Dxe4 5.Lxf7+ Kxf7 6.Sg5+ | < 1 | +6,9 |

</details>

<a id="neu-e4-sidelines-white"></a>
<details>
<summary><b>King's Pawn: 1...b6, 1...Nc6, 1...a6</b> (1...b6, 1...Sc6, 1...a6), Weiß: 7 Linien</summary>

Zentrum besetzen und schnell entwickeln.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2...Lb7 3.Ld3 | 1.e4 b6 2.d4 Lb7 3.Ld3 e6 4.Sf3 Sf6 5.e5 Sd5 6.c4 Sb4 7.Le2 S4c6 8.0-0 | 18 | +1,4 |
| 2...e5 3.d5: Linksspringer-Variante | 1.e4 Sc6 2.d4 e5 3.d5 Sce7 4.c4 Sg6 5.Sc3 Lc5 6.Sf3 Sf6 7.Ld3 a6 8.Tb1 | 15 | +0,3 |
| 2...d5 3.e5: Vorstoß | 1.e4 Sc6 2.d4 d5 3.e5 Lf5 4.c3 e6 5.Ld3 Lxd3 6.Dxd3 Sge7 7.Se2 a5 8.Sd2 | 5 | +0,6 |
| 3...g6 4.Sf3 | 1.e4 b6 2.d4 Lb7 3.Ld3 g6 4.Sf3 Lg7 5.0-0 e6 6.c3 d6 7.a4 a6 8.Te1 | 3 | +0,8 |
| 2...b5 3.Sf3: Polnische Variante | 1.e4 a6 2.d4 b5 3.Sf3 Lb7 4.Ld3 e6 5.0-0 Sf6 6.e5 Sd5 7.a4 Le7 8.Te1 | 3 | +1,1 |
| 3...Sf6 4.De2 | 1.e4 b6 2.d4 Lb7 3.Ld3 Sf6 4.De2 e6 5.Sf3 d5 6.e5 Se4 7.0-0 c5 8.c4 | 3 | +1,5 |
| 2...e6 3.Sf3 | 1.e4 Sc6 2.d4 e6 3.Sf3 d5 4.e5 f6 5.Ld3 fxe5 6.Sxe5 Sxe5 7.dxe5 Dh4 8.0-0 | 2 | +0,8 |

</details>

## Ergänzungen zu vorhandenen Openings

<a id="erg-albin-b"></a>
<details>
<summary><b>Albin Countergambit</b>, Schwarz: 3 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 3.cxd5 Dxd5: Albin-Gegengambit | 1.d4 d5 2.c4 e5 3.cxd5 Dxd5 4.Sc3 Dxd4 5.Dxd4 exd4 6.Sb5 Lb4+ 7.Ld2 Lxd2+ 8.Kxd2 Sa6 | 11 | +0,2 |
| 7.e3? Sb4 (Falle, 36 %) | 1.d4 d5 2.c4 e5 3.Sc3 exd4 4.Dxd4 Sc6 5.Dxd5 Le6 6.Dxd8+ Txd8 7.e3 Sb4 | < 9 | +3,3 |
| 5.e3 Lb4+: Albin-Gegengambit, Normalvariante | 1.d4 d5 2.c4 e5 3.dxe5 d4 4.Sf3 Sc6 5.e3 Lb4+ 6.Ld2 dxe3 7.fxe3 Lg4 8.Le2 Lxf3 9.Lxf3 Dh4+ | 7 | −0,5 |

</details>

<a id="erg-alekhine-b"></a>
<details>
<summary><b>Alekhine's Defense</b>, Schwarz: 9 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2.Sc3 d5 (Übergang) | 1.e4 Sf6 2.Sc3 d5 3.exd5 Sxd5 → weiter wie Scandinavian Defense | 208 | −0,3 |
| 3.e5 Sfd7 (Übergang) | 1.e4 Sf6 2.Sc3 d5 3.e5 Sfd7 4.d4 e6 → weiter wie French Defense, „4.e5 Sfd7 5.f4 (Steinitz)“ | 88 | −0,3 |
| 4.d4 d6 (Übergang) | 1.e4 Sf6 2.e5 Sd5 3.c4 Sb6 4.d4 d6 → weiter wie Alekhine's Defense, „5.f4: Vierbauernangriff“ | 65 | −0,7 |
| 2.d3 e5 (Übergang) | 1.e4 Sf6 2.d3 e5 3.Sf3 Sc6 → weiter wie Petrov's Defense | 37 | 0,0 |
| 2.Sf3 Sxe4: Lemberger-Gambit | 1.e4 Sf6 2.Sf3 Sxe4 3.Lc4 d5 4.Lb3 Lg4 5.d3 Sc5 6.h3 Lh5 | 36 | +2,1 |
| 3.Sf3 d6: Normalvariante | 1.e4 Sf6 2.e5 Sd5 3.Sf3 d6 4.exd6 cxd6 5.d4 g6 6.c4 Sc7 7.Sc3 Lg7 | 25 | −0,5 |
| 3.Lc4 Sb6: Normalvariante | 1.e4 Sf6 2.e5 Sd5 3.Lc4 Sb6 4.Lb3 d6 5.exd6 cxd6 6.Sf3 Sc6 7.d4 d5 | 22 | 0,0 |
| 4.exd6 cxd6 (Übergang) | 1.e4 Sf6 2.e5 Sd5 3.d4 d6 4.exd6 cxd6 5.Sf3 g6 → weiter wie Alekhine's Defense | 17 | −0,5 |
| 4.f4 dxe5 | 1.e4 Sf6 2.e5 Sd5 3.d4 d6 4.f4 dxe5 5.fxe5 Lf5 6.Sf3 e6 7.Ld3 Lxd3 | 15 | −0,1 |

</details>

<a id="erg-benko-b"></a>
<details>
<summary><b>Benko Gambit</b>, Schwarz: 3 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 4.b3 bxc4 | 1.d4 Sf6 2.c4 c5 3.d5 b5 4.b3 bxc4 5.bxc4 g6 6.Lb2 Lg7 7.Sd2 0-0 | 11 | +0,3 |
| 4.Sc3 b4 | 1.d4 Sf6 2.c4 c5 3.d5 b5 4.Sc3 b4 5.Sb1 d6 6.b3 g6 7.g3 Lg7 | 5 | +0,3 |
| 4.e3 bxc4 | 1.d4 Sf6 2.c4 c5 3.d5 b5 4.e3 bxc4 5.Lxc4 d6 6.Sc3 g6 7.e4 Lg7 | 5 | −0,2 |

</details>

<a id="erg-budapest-b"></a>
<details>
<summary><b>Budapest Gambit</b>, Schwarz: 8 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 6.Sc3 Sgxe5: Adler-Variante | 1.d4 Sf6 2.c4 e5 3.dxe5 Sg4 4.Sf3 Lc5 5.e3 Sc6 6.Sc3 Sgxe5 7.Le2 0-0 | 8 | −0,5 |
| 6.Dd5 De7: Adler-Variante | 1.d4 Sf6 2.c4 e5 3.dxe5 Sg4 4.Sf3 Lc5 5.e3 Sc6 6.Dd5 De7 7.Sc3 Sgxe5 | 6 | −0,5 |
| 4.Sc3 Sxc3: Fajarowicz-Verteidigung | 1.d4 Sf6 2.c4 e5 3.dxe5 Se4 4.Sc3 Sxc3 5.bxc3 d6 6.Sf3 Sc6 7.Lg5 Dd7 | 5 | −0,3 |
| 4.Dd4 Lb4+: Fajarowicz-Verteidigung | 1.d4 Sf6 2.c4 e5 3.dxe5 Se4 4.Dd4 Lb4+ 5.Ld2 Sxd2 6.Sxd2 d6 7.a3 Sc6 | 5 | +0,3 |
| 4.f3? Lb4+ (Falle, 7 %) | 1.d4 Sf6 2.c4 e5 3.dxe5 Se4 4.f3 Lb4+ 5.Sc3 Sxc3 6.Db3 Sxa2+ 7.Kf2 Dh4+ | 4 | +5,5 |
| 6.a3 a5: Adler-Variante | 1.d4 Sf6 2.c4 e5 3.dxe5 Sg4 4.Sf3 Lc5 5.e3 Sc6 6.a3 a5 7.Sc3 Sgxe5 | 4 | −0,8 |
| Kieninger-Falle 7.a3 Sgxe5 8.axb4?? Sd3 matt | 1.d4 Sf6 2.c4 e5 3.dxe5 Sg4 4.Lf4 Sc6 5.Sf3 Lb4+ 6.Sbd2 De7 7.a3 Sgxe5 8.axb4 Sd3# | < 2 | Matt |
| 4.Dd4 d6 7.Sf3? Sxf2: Dame weg (Falle) | 1.d4 Sf6 2.c4 e5 3.dxe5 Sg4 4.Dd4 d6 5.exd6 Sc6 6.Dd1 Lxd6 7.Sf3 Sxf2 8.Kxf2 Lc5+ 9.Dd4 Sxd4 | < 2 | +9,1 |

</details>

<a id="erg-caro-kann-b"></a>
<details>
<summary><b>Caro-Kann Defense</b>, Schwarz: 8 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2.Sf3 d5: Abtausch | 1.e4 c6 2.Sf3 d5 3.exd5 cxd5 4.d4 Sc6 5.Lb5 Lg4 6.0-0 e6 7.h3 Lxf3 8.Dxf3 Sf6 9.Lg5 h6 | 171 | −0,1 |
| 2.Lc4 d5: Hillbilly-Angriff | 1.e4 c6 2.Lc4 d5 3.exd5 cxd5 4.Lb3 Sf6 5.d4 Sc6 6.Sf3 Lg4 7.h3 Lxf3 | 44 | +1,2 |
| 3.e5 Lg4 | 1.e4 c6 2.Sf3 d5 3.e5 Lg4 4.d4 e6 5.Le2 c5 6.c3 Sc6 7.0-0 Sge7 8.Lg5 Lxf3 | 35 | +0,7 |
| 5.Sf3 Sgf6: Karpow-Variante | 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sd7 5.Sf3 Sgf6 6.Ld3 Sxe4 7.Lxe4 Sf6 8.Ld3 Lg4 9.c3 e6 | 29 | −0,2 |
| 4.Ld3 Lxd3: Vorstoß | 1.e4 c6 2.d4 d5 3.e5 Lf5 4.Ld3 Lxd3 5.Dxd3 e6 6.Sf3 c5 7.c3 Sc6 8.0-0 cxd4 | 24 | −0,4 |
| 2.f4 d5 | 1.e4 c6 2.f4 d5 3.e5 Lf5 4.Sf3 e6 5.d4 c5 6.c3 Sc6 7.Lb5 Db6 8.Lxc6+ bxc6 | 24 | +0,8 |
| 3.exd5 cxd5 | 1.e4 c6 2.Sc3 d5 3.exd5 cxd5 4.d4 Sc6 5.Sf3 Lg4 6.Le2 e6 7.0-0 Sf6 8.h3 Lxf3 | 21 | +0,1 |
| 6.Sf3 Sd7 (Übergang) | 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Lf5 5.Sg3 Lg6 6.Sf3 Sd7 7.h4 h6 → weiter wie Caro-Kann Defense, „5.Sg3 Lg6 6.h4: Hauptlinie“ | 16 | −0,3 |

</details>

<a id="erg-dutch-b"></a>
<details>
<summary><b>Dutch Defense</b>, Schwarz: 3 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2.Lf4 Sf6 (Übergang) | 1.d4 f5 2.Lf4 Sf6 3.e3 e6 4.Sf3 Le7 → weiter wie Dutch Defense, „gegen London 2.Sf3 3.Lf4“ | 46 | −0,5 |
| 2.e3 Sf6 | 1.d4 f5 2.e3 Sf6 3.Ld3 g6 4.Sf3 Lg7 5.0-0 0-0 6.b4 d6 7.Lb2 a5 | 21 | −0,5 |
| 4.Lg5 Lb4: Damenspringer-Variante | 1.d4 f5 2.c4 Sf6 3.Sc3 e6 4.Lg5 Lb4 5.e3 Lxc3+ 6.bxc3 0-0 7.Ld3 h6 | 17 | −0,2 |

</details>

<a id="erg-elephant-gambit-b"></a>
<details>
<summary><b>Elephant Gambit</b>, Schwarz: 10 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 4.Sd4 Dxd5: Paulsen-Gegengambit | 1.e4 e5 2.Sf3 d5 3.exd5 e4 4.Sd4 Dxd5 5.c3 Sf6 6.d3 Ld6 7.dxe4 Dxe4+ | 56 | 0,0 |
| 4.d3 Se7: Maróczy-Gambit | 1.e4 e5 2.Sf3 d5 3.exd5 Ld6 4.d3 Se7 5.c4 c6 6.Sc3 0-0 7.dxc6 Sbxc6 | 48 | −0,4 |
| 4.Lc4 Se7: Maróczy-Gambit | 1.e4 e5 2.Sf3 d5 3.exd5 Ld6 4.Lc4 Se7 5.d4 exd4 6.Dxd4 0-0 7.0-0 Sd7 | 42 | −1,0 |
| 4.Sg1 Dxd5: Paulsen-Gegengambit | 1.e4 e5 2.Sf3 d5 3.exd5 e4 4.Sg1 Dxd5 5.Sc3 De5 6.De2 Sf6 7.d3 Lb4 | 40 | 0,0 |
| 5.Sc3 Le7: Paulsen-Gegengambit | 1.e4 e5 2.Sf3 d5 3.exd5 e4 4.De2 Sf6 5.Sc3 Le7 6.Sxe4 Sxd5 7.d4 0-0 | 31 | −0,6 |
| 4.c4 Sf6: Maróczy-Gambit | 1.e4 e5 2.Sf3 d5 3.exd5 Ld6 4.c4 Sf6 5.d4 exd4 6.Dxd4 0-0 7.Le2 Te8 | 24 | −1,0 |
| 3.d3 dxe4 | 1.e4 e5 2.Sf3 d5 3.d3 dxe4 4.dxe4 Dxd1+ 5.Kxd1 Lg4 6.Le2 Sc6 7.h3 0-0-0+ | 20 | +0,1 |
| 5.Sb3 Sf6: Paulsen-Gegengambit | 1.e4 e5 2.Sf3 d5 3.exd5 e4 4.Sd4 Dxd5 5.Sb3 Sf6 6.Sc3 De5 7.Le2 Sc6 | 20 | +0,5 |
| 6.Sc3 Lb4: Paulsen-Gegengambit | 1.e4 e5 2.Sf3 d5 3.exd5 e4 4.De2 Sf6 5.d3 Dxd5 6.Sc3 Lb4 7.Ld2 Lxc3 8.Lxc3 0-0 | 19 | 0,0 |
| 4.Sxf7 Kxf7 | 1.e4 e5 2.Sf3 d5 3.Sxe5 Ld6 4.Sxf7 Kxf7 5.Dh5+ Kf8 6.Dxd5 Sf6 7.Dc4 De7 | 14 | +1,1 |

</details>

<a id="erg-englund-gambit-b"></a>
<details>
<summary><b>Englund Gambit</b>, Schwarz: 7 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2.d5 Sf6 | 1.d4 e5 2.d5 Sf6 3.c4 Lb4+ 4.Ld2 Lxd2+ 5.Sxd2 d6 6.e4 a5 7.Se2 Sfd7 | 26 | +0,1 |
| 3.Lf4 d6 | 1.d4 e5 2.dxe5 Sc6 3.Lf4 d6 4.exd6 Df6 5.Lc1 Lxd6 6.Sc3 Lb4 7.Ld2 Le6 | 16 | 0,0 |
| 2.e3 exd4: Abtausch | 1.d4 e5 2.e3 exd4 3.exd4 d5 4.Sf3 Sf6 5.Ld3 Ld6 6.0-0 0-0 7.Lg5 Lg4 8.Sbd2 Sbd7 9.c3 c6 | 15 | −0,1 |
| 4.Lg5 Db4+ (Übergang) | 1.d4 e5 2.dxe5 Sc6 3.Sf3 De7 4.Lg5 Db4+ 5.Sc3 Dxb2 6.Ld2 Lb4 → weiter wie Englund Gambit, „6.Sc3: Weiß opfert den Turm“ | 14 | −2,4 |
| 3.f4 d6 | 1.d4 e5 2.dxe5 Sc6 3.f4 d6 4.exd6 Lxd6 5.Sf3 Sf6 6.e3 De7 7.Ld3 Lxf4 | 14 | +0,8 |
| 5.Sxe5 Dxe5: Hauptvariante | 1.d4 e5 2.dxe5 Sc6 3.Sf3 De7 4.Sc3 Sxe5 5.Sxe5 Dxe5 6.e4 Lb4 7.Ld2 Lxc3 8.Lxc3 Dxe4+ 9.De2 Dxe2+ | 14 | 0,0 |
| 5.Dd2 Dxb2 6.Dc3?? Lb4: Dame gefesselt (Falle, 71 %) | 1.d4 e5 2.dxe5 Sc6 3.Sf3 De7 4.Lf4 Db4+ 5.Dd2 Dxb2 6.Dc3 Lb4 | 2 | +8,2 |

</details>

<a id="erg-french-b"></a>
<details>
<summary><b>French Defense</b>, Schwarz: 7 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2.Sf3 d5: Abtausch | 1.e4 e6 2.Sf3 d5 3.exd5 exd5 4.d4 Sf6 5.Ld3 Ld6 6.0-0 0-0 7.Lg5 Lg4 8.Sbd2 Sbd7 9.c3 c6 | 176 | −0,1 |
| 3.e5 c5: Nimzowitsch-System | 1.e4 e6 2.Sf3 d5 3.e5 c5 4.d4 cxd4 5.Sxd4 Sc6 6.Sxc6 bxc6 7.Ld3 Se7 | 39 | 0,0 |
| 2.Sc3 d5: Abtausch | 1.e4 e6 2.Sc3 d5 3.exd5 exd5 4.d4 Sf6 5.Sf3 Ld6 6.Lg5 c6 7.Ld3 0-0 8.0-0 Lg4 9.h3 Lh5 | 38 | +0,2 |
| 2.Lc4 d5 | 1.e4 e6 2.Lc4 d5 3.exd5 exd5 4.Lb3 Sf6 5.d4 Ld6 6.Sf3 0-0 7.0-0 Lg4 | 29 | 0,0 |
| 2.f4 d5: La-Bourdonnais-Variante | 1.e4 e6 2.f4 d5 3.e5 c5 4.Sf3 Sc6 5.Lb5 Ld7 6.Lxc6 Lxc6 7.0-0 d4 | 27 | +0,9 |
| 2.e5 c5: Steinitz-Angriff | 1.e4 e6 2.e5 c5 3.Sf3 Sc6 4.Lb5 Sge7 5.0-0 a6 6.Lxc6 Sxc6 | 16 | +0,3 |
| 3.Sc3 Sf6: Zweispringer | 1.e4 e6 2.Sf3 d5 3.Sc3 Sf6 4.e5 Sfd7 5.d4 c5 6.Le3 Sc6 7.Lb5 cxd4 | 14 | +0,6 |

</details>

<a id="erg-gruenfeld-b"></a>
<details>
<summary><b>Grünfeld Defense</b>, Schwarz: 4 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 4.Lg5 Se4: Stockholmer Variante | 1.d4 Sf6 2.c4 g6 3.Sc3 d5 4.Lg5 Se4 5.Sxe4 dxe4 6.e3 Lg7 7.Dc2 c5 | 9 | +0,6 |
| 4.e3 Lg7: Burille-Variante | 1.d4 Sf6 2.c4 g6 3.Sc3 d5 4.e3 Lg7 5.Sf3 0-0 6.Le2 c5 7.0-0 cxd4 | 7 | +0,1 |
| 5.Lg5 Se4: Petrosjan-System | 1.d4 Sf6 2.c4 g6 3.Sc3 d5 4.Sf3 Lg7 5.Lg5 Se4 6.Lh4 Sxc3 7.bxc3 c5 | 4 | −0,2 |
| 5.cxd5 Sxd5 (Übergang) | 1.d4 Sf6 2.c4 g6 3.Sc3 d5 4.Sf3 Lg7 5.cxd5 Sxd5 6.e4 Sxc3 7.bxc3 c5 → weiter wie Grünfeld Defense, „7.Sf3 c5 8.Tb1 0-0 9.Le2“ | 3 | −0,3 |

</details>

<a id="erg-kings-indian-b"></a>
<details>
<summary><b>King's Indian Defense</b>, Schwarz: 4 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2.Lf4 g6 (Übergang) | 1.d4 Sf6 2.Lf4 g6 3.e3 Lg7 4.Sf3 d6 → weiter wie King's Indian Defense, „Londoner System 3.Lf4“ | 45 | −0,1 |
| 2.Sc3 d5 | 1.d4 Sf6 2.Sc3 d5 3.Lf4 e6 4.e3 Ld6 5.Sf3 Lxf4 6.exf4 0-0 7.Ld3 Sbd7 | 25 | −0,2 |
| 2.e3 g6 | 1.d4 Sf6 2.e3 g6 3.Sf3 Lg7 4.Ld3 0-0 5.0-0 d6 6.Sbd2 Sbd7 7.Te1 c5 | 17 | −0,1 |
| 2.Lg5 e6: Trompowsky (auch in Queen's Pawn Game: Colle, Torre, Trompowsky, Veresov) | 1.d4 Sf6 2.Lg5 e6 3.e4 h6 4.Lxf6 Dxf6 5.e5 Dd8 6.Sf3 Le7 7.Ld3 d5 | 10 | −0,2 |

</details>

<a id="erg-benoni-b"></a>
<details>
<summary><b>Modern Benoni</b>, Schwarz: 4 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 7.Ld3 Lg7 | 1.d4 Sf6 2.c4 c5 3.d5 e6 4.Sc3 exd5 5.cxd5 d6 6.e4 g6 7.Ld3 Lg7 8.Sge2 0-0 9.0-0 Te8 | 6 | −0,5 |
| 6.Lg5 g6: Uhlmann-Variante | 1.d4 Sf6 2.c4 c5 3.d5 e6 4.Sc3 exd5 5.cxd5 d6 6.Lg5 g6 7.Sf3 Lg7 | 5 | −0,3 |
| 7.h3 Lg7 (Übergang) | 1.d4 Sf6 2.c4 c5 3.d5 e6 4.Sc3 exd5 5.cxd5 d6 6.e4 g6 7.h3 Lg7 8.Sf3 0-0 → weiter wie Modern Benoni, „7.Sf3 Lg7 8.h3 (Ld3)“ | 4 | −0,7 |
| 7.Lg5 Lg7 | 1.d4 Sf6 2.c4 c5 3.d5 e6 4.Sc3 exd5 5.cxd5 d6 6.e4 g6 7.Lg5 Lg7 8.Ld3 0-0 | 3 | −0,4 |

</details>

<a id="erg-modern-defense-b"></a>
<details>
<summary><b>Modern Defense</b>, Schwarz: 13 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 1.e4 g6 2.Sf3 Lg7 (Übergang) | 1.e4 g6 2.Sf3 Lg7 3.d4 d6 → weiter wie Modern Defense, „3.Sf3 d6 4.Lc4“ | 156 | −0,5 |
| 2.Lc4 Lg7 | 1.e4 g6 2.Lc4 Lg7 3.Df3 e6 4.c3 Se7 5.d4 0-0 6.Lg5 d5 | 54 | +0,7 |
| 2.Lf4 Lg7 (Übergang) | 1.d4 g6 2.Lf4 Lg7 3.e3 d6 4.Sf3 Sf6 → weiter wie King's Indian Defense, „Londoner System 3.Lf4“ | 47 | 0,0 |
| 3.e5 d6 | 1.e4 g6 2.d4 Lg7 3.e5 d6 4.f4 dxe5 5.fxe5 c5 6.c3 cxd4 7.cxd4 Sc6 | 45 | +0,6 |
| 1.e4 g6 2.Sc3 Lg7 (Übergang) | 1.e4 g6 2.Sc3 Lg7 3.Sf3 d6 4.d4 Sf6 → weiter wie Modern Defense, „4.Sf3 Sf6 5.Le2 O-O“ | 43 | −0,5 |
| 1.d4 g6 2.Sf3 Lg7 (Übergang) | 1.d4 g6 2.Sf3 Lg7 3.e3 d6 4.Ld3 Sf6 5.0-0 0-0 → weiter wie King's Indian Defense | 38 | −0,3 |
| 3.Lc4 d6 (Übergang) | 1.e4 g6 2.Sf3 Lg7 3.Lc4 d6 4.d4 Sf6 → weiter wie Modern Defense, „3.Sf3 d6 4.Lc4“ | 38 | −0,5 |
| 2.f4 d5 | 1.e4 g6 2.f4 d5 3.e5 c5 4.Sf3 Lg4 5.Lb5+ Sd7 6.h3 Lxf3 | 29 | +0,2 |
| 3.Le3 d6 (Übergang) | 1.e4 g6 2.d4 Lg7 3.Le3 d6 4.Sc3 a6 → weiter wie Modern Defense, „4.Le3 a6: ...b5-Plan“ | 26 | −0,7 |
| 3.c3 d6 (Übergang) | 1.e4 g6 2.d4 Lg7 3.c3 d6 4.Sf3 Sf6 → weiter wie Modern Defense, „3.Sf3 d6 4.c3“ | 25 | −0,5 |
| 3.f4 d6: Dreibauernangriff | 1.e4 g6 2.d4 Lg7 3.f4 d6 4.Sf3 Sf6 5.Ld3 0-0 6.0-0 Sc6 7.e5 Sd5 8.Le4 dxe5 | 19 | −0,6 |
| 2.e3 Lg7 (Übergang) | 1.d4 g6 2.e3 Lg7 3.Sf3 d6 4.Ld3 Sf6 5.0-0 0-0 → weiter wie King's Indian Defense | 18 | −0,3 |
| 1.d4 g6 2.Sc3 Lg7 (Übergang) | 1.d4 g6 2.Sc3 Lg7 3.e4 d6 → weiter wie Modern Defense, „4.Le3 a6: ...b5-Plan“ | 16 | −0,6 |

</details>

<a id="erg-nimzo-indian-b"></a>
<details>
<summary><b>Nimzo-Indian Defense</b>, Schwarz: 6 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 4.Ld2 0-0 | 1.d4 Sf6 2.c4 e6 3.Sc3 Lb4 4.Ld2 0-0 5.Sf3 d5 6.e3 c5 7.a3 Lxc3 | 9 | −0,2 |
| 5.e3 0-0 (Übergang) | 1.d4 Sf6 2.c4 e6 3.Sc3 Lb4 4.Sf3 c5 5.e3 0-0 6.Ld3 Sc6 7.0-0 d5 → weiter wie Nimzo-Indian Defense, „Rubinstein 4.e3: 5.Ld3 d5“ | 4 | −0,3 |
| 5.Lxf6 Dxf6: Leningrader Variante | 1.d4 Sf6 2.c4 e6 3.Sc3 Lb4 4.Lg5 h6 5.Lxf6 Dxf6 6.e3 0-0 7.Sf3 b6 | 4 | 0,0 |
| 5.e3 Sc6: Berliner Variante | 1.d4 Sf6 2.c4 e6 3.Sc3 Lb4 4.Dc2 c5 5.e3 Sc6 6.Sf3 0-0 7.dxc5 Lxc5 | 4 | −0,3 |
| 5.e4 d5: Klassisch | 1.d4 Sf6 2.c4 e6 3.Sc3 Lb4 4.Dc2 0-0 5.e4 d5 6.e5 Se4 7.Ld3 c5 | 4 | −0,1 |
| 5.Lg5 h6: Noa-Variante | 1.d4 Sf6 2.c4 e6 3.Sc3 Lb4 4.Dc2 d5 5.Lg5 h6 6.Lxf6 Dxf6 7.e3 0-0 | 3 | 0,0 |

</details>

<a id="erg-nimzowitsch-defense-b"></a>
<details>
<summary><b>Nimzowitsch Defense</b>, Schwarz: 12 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 3.Lc4 Sf6: Williams-Variante | 1.e4 Sc6 2.Sf3 d6 3.Lc4 Sf6 4.d3 g6 5.a4 Lg7 6.Sbd2 d5 7.exd5 Sxd5 | 54 | −0,2 |
| 2.Lc4 e6 | 1.e4 Sc6 2.Lc4 e6 3.Sf3 d5 4.exd5 exd5 5.Lb3 Sf6 6.0-0 Ld6 7.Te1+ Le6 | 51 | 0,0 |
| 4.Sf3 Sg6: Linksspringer-Variante | 1.e4 Sc6 2.d4 e5 3.d5 Sce7 4.Sf3 Sg6 5.Sc3 Sf6 6.Lg5 Lb4 7.Dd3 h6 | 34 | −0,3 |
| 3.Sc3 e5: Williams-Variante | 1.e4 Sc6 2.Sf3 d6 3.Sc3 e5 4.Lc4 Le7 5.d3 Sf6 6.h3 0-0 7.0-0 Sa5 | 33 | +0,1 |
| 3.Lb5 Ld7: Williams-Variante | 1.e4 Sc6 2.Sf3 d6 3.Lb5 Ld7 4.d4 a6 5.Ld3 e5 6.d5 Sb4 7.Le2 a5 | 30 | −0,8 |
| 3.Sc3 dxe4: Nimzowitsch-Gambit | 1.e4 Sc6 2.d4 d5 3.Sc3 dxe4 4.d5 Se5 5.Sxe4 Sf6 6.Dd4 Sg6 7.Le3 e5 | 25 | −0,6 |
| 2.f4 e5 | 1.e4 Sc6 2.f4 e5 3.Sf3 d6 4.Lc4 Lg4 5.0-0 exf4 6.d4 Lxf3 | 23 | −0,1 |
| 4.Ld3 Sb4: Williams-Variante | 1.e4 Sc6 2.Sf3 d6 3.d4 Sf6 4.Ld3 Sb4 5.Sc3 Sxd3+ 6.Dxd3 e6 7.Ld2 a6 8.e5 dxe5 | 19 | −0,5 |
| 3.Lc4 Sf6 (Übergang) | 1.e4 Sc6 2.Sc3 e5 3.Lc4 Sf6 → weiter wie Vienna Game | 16 | 0,0 |
| 2.Lb5 e5: Pseudo-Spanisch | 1.e4 Sc6 2.Lb5 e5 3.Lxc6 bxc6 4.Sf3 d6 5.d4 exd4 6.Sxd4 Ld7 7.0-0 Sf6 8.Sc3 Le7 | 16 | −0,3 |
| 2.d3 e5 (Übergang) | 1.e4 Sc6 2.d3 e5 3.Sf3 Sf6 → weiter wie Petrov's Defense | 15 | 0,0 |
| 4.Lb5 e6: Vorstoß | 1.e4 Sc6 2.d4 d5 3.e5 Lf5 4.Lb5 e6 5.Lxc6+ bxc6 6.Sf3 c5 | 14 | 0,0 |

</details>

<a id="erg-owen-b"></a>
<details>
<summary><b>Owen's Defense</b>, Schwarz: 11 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2.Sf3 Lb7 (Übergang) | 1.e4 b6 2.Sf3 Lb7 3.Sc3 e6 4.d4 Lb4 → weiter wie Owen's Defense, „3.Sc3 e6 4.Sf3 Lb4“ | 170 | −0,7 |
| 2.Lc4 Lb7 | 1.e4 b6 2.Lc4 Lb7 3.d3 e6 4.Sf3 Sf6 5.0-0 d5 6.exd5 exd5 | 58 | −0,3 |
| 3.d5 e6 | 1.e4 b6 2.d4 Lb7 3.d5 e6 4.c4 Lb4+ 5.Ld2 De7 6.Se2 exd5 7.exd5 Sf6 | 50 | 0,0 |
| 2.Sc3 Lb7 (Übergang) | 1.e4 b6 2.Sc3 Lb7 3.Sf3 e6 4.d4 Lb4 → weiter wie Owen's Defense, „3.Sc3 e6 4.Sf3 Lb4“ | 48 | −0,7 |
| 4.Sc3 e6 (Übergang) | 1.e4 b6 2.d4 Lb7 3.Ld3 Sf6 4.Sc3 e6 → weiter wie Owen's Defense, „3.Sc3 e6 4.Ld3 Sf6“ | 23 | −0,7 |
| 2.f4 Lb7 | 1.e4 b6 2.f4 Lb7 3.Sc3 e6 4.Sf3 Lb4 5.d3 Sf6 6.a3 Le7 | 22 | −0,3 |
| 4.Lc4 Lb4 | 1.e4 b6 2.Sf3 Lb7 3.Sc3 e6 4.Lc4 Lb4 5.d3 Sf6 6.Ld2 d5 | 20 | +0,1 |
| 3.Lc4 e6 (Übergang) | 1.e4 b6 2.Sf3 Lb7 3.Lc4 e6 4.d3 Sf6 → weiter wie Owen's Defense | 18 | −0,3 |
| 2.d3 Lb7 | 1.e4 b6 2.d3 Lb7 3.Sf3 e6 4.Le2 d5 5.exd5 exd5 6.d4 Sf6 | 16 | −0,2 |
| 3.f3 e6 | 1.e4 b6 2.d4 Lb7 3.f3 e6 4.Ld3 c5 5.Se2 d5 6.exd5 exd5 7.c3 Sc6 | 13 | −0,1 |
| 5.Ld2 Lxc3 | 1.e4 b6 2.d4 Lb7 3.Sc3 e6 4.Sf3 Lb4 5.Ld2 Lxc3 6.Lxc3 Lxe4 7.Ld3 Sf6 | 11 | +1,2 |

</details>

<a id="erg-petrov-b"></a>
<details>
<summary><b>Petrov's Defense</b>, Schwarz: 3 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Murey 3.d4 Sxe4 4.Ld3 Sc6: 5.Lxe4 d5 | 1.e4 e5 2.Sf3 Sf6 3.d4 Sxe4 4.Ld3 Sc6 5.Lxe4 d5 6.Lg5 Dd7 7.Ld3 e4 8.0-0 exd3 | 30 | 0,0 |
| 3.d3 Sc6 | 1.e4 e5 2.Sf3 Sf6 3.d3 Sc6 4.Le2 Lc5 5.0-0 d6 6.Sc3 a6 7.Sd5 Sxd5 | 26 | 0,0 |
| Marshall-Falle 9...f5 10.Te1? Lxh2+ | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sf3 Sxe4 5.d4 d5 6.Ld3 Ld6 7.0-0 0-0 8.c4 Lg4 9.cxd5 f5 10.Te1 Lxh2+ 11.Kxh2 Sxf2 12.De2 Sxd3 13.Dxd3 Lxf3 14.Dxf3 Dh4+ | < 9 | +5,5 |

</details>

<a id="erg-philidor-b"></a>
<details>
<summary><b>Philidor Defense</b>, Schwarz: 9 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 4.dxe5 Sxe4: Nimzowitsch-Variante | 1.e4 e5 2.Sf3 d6 3.d4 Sf6 4.dxe5 Sxe4 5.exd6 Lxd6 6.Ld3 Sc5 7.0-0 0-0 | 79 | −0,1 |
| 3.Sc3 Sf6 | 1.e4 e5 2.Sf3 d6 3.Sc3 Sf6 4.Lc4 Le7 5.d3 0-0 6.Lg5 c6 7.a4 h6 | 46 | +0,1 |
| 4.d4 exd4 | 1.e4 e5 2.Sf3 d6 3.Lc4 Le7 4.d4 exd4 5.Sxd4 Sf6 6.Sc3 0-0 7.0-0 a6 8.a4 c5 9.Sf3 Sc6 | 41 | −0,5 |
| 4.0-0 Sf6 | 1.e4 e5 2.Sf3 d6 3.Lc4 Le7 4.0-0 Sf6 5.d3 0-0 6.h3 c6 7.a4 Te8 | 30 | −0,3 |
| 4.d3 Sf6 | 1.e4 e5 2.Sf3 d6 3.Lc4 Le7 4.d3 Sf6 5.Sc3 0-0 6.Lg5 Lg4 7.h3 Le6 | 28 | −0,2 |
| 4.Sc3 Sf6 (Übergang) | 1.e4 e5 2.Sf3 d6 3.Lc4 Le7 4.Sc3 Sf6 → weiter wie Philidor Defense | 24 | −0,4 |
| 3.h3 Sf6 | 1.e4 e5 2.Sf3 d6 3.h3 Sf6 4.Sc3 Le7 5.Lc4 0-0 6.d3 c6 7.Lg5 h6 | 18 | +0,4 |
| 3.c3 Sf6 | 1.e4 e5 2.Sf3 d6 3.c3 Sf6 4.d4 exd4 5.cxd4 Sxe4 6.Ld3 Sf6 | 16 | +0,3 |
| 5.Ld3 Sc5: Nimzowitsch-Variante | 1.e4 e5 2.Sf3 d6 3.d4 Sf6 4.dxe5 Sxe4 5.Ld3 Sc5 6.0-0 Sxd3 | 15 | −0,1 |

</details>

<a id="erg-pirc-b"></a>
<details>
<summary><b>Pirc Defense</b>, Schwarz: 9 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2.Sf3 Sf6 (Übergang) | 1.e4 d6 2.Sf3 Sf6 3.Sc3 g6 4.d4 Lg7 → weiter wie Modern Defense, „4.Sf3 Sf6 5.Le2 O-O“ | 173 | −0,5 |
| 2.Lc4 Sf6 | 1.e4 d6 2.Lc4 Sf6 3.d3 g6 4.Sf3 Lg7 5.0-0 0-0 6.Sc3 c5 7.Lg5 h6 | 44 | +0,2 |
| 4.Lc4 Lg7 | 1.e4 d6 2.Sf3 Sf6 3.Sc3 g6 4.Lc4 Lg7 5.d3 0-0 6.Lg5 Lg4 7.h3 Lxf3 | 30 | −0,1 |
| 2.f4 Sf6 (Übergang) | 1.e4 d6 2.f4 Sf6 3.Sc3 c5 → weiter wie Pirc Defense, „2.Sc3 Sf6 3.f4“ | 28 | −0,4 |
| 4.d5 c6 | 1.e4 d6 2.d4 Sf6 3.Ld3 e5 4.d5 c6 5.c4 Le7 6.Sc3 0-0 | 20 | −0,6 |
| 3.e5 dxe5 | 1.e4 d6 2.Sf3 Sf6 3.e5 dxe5 4.Sxe5 Sbd7 5.Sxd7 Lxd7 6.Lc4 Lc6 | 19 | +0,3 |
| 3.Lc4 Sxe4 | 1.e4 d6 2.Sf3 Sf6 3.Lc4 Sxe4 4.d3 Sf6 5.Sg5 e6 6.0-0 c5 | 19 | +1,9 |
| 3.d3 g6 | 1.e4 d6 2.Sf3 Sf6 3.d3 g6 4.Le2 Lg7 5.0-0 0-0 6.c3 c5 7.h3 Sc6 | 17 | +0,2 |
| 4.c3 Le7 | 1.e4 d6 2.d4 Sf6 3.Ld3 e5 4.c3 Le7 5.Sf3 Sbd7 6.0-0 0-0 | 17 | −0,6 |

</details>

<a id="erg-queens-gambit-declined-b"></a>
<details>
<summary><b>Queen's Gambit Declined</b>, Schwarz: 9 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 3.Sf3 Sf6 (Übergang) | 1.d4 d5 2.c4 e6 3.Sf3 Sf6 → weiter wie Réti Opening and King's Indian Attack | 15 | −0,1 |
| 5.Lg5 0-0 (Übergang) | 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Le7 5.Lg5 0-0 6.e3 h6 → weiter wie Queen's Gambit Declined, „8.Le2 Lb7 9.Lxf6“ | 5 | −0,2 |
| 5.Sf3 Le7 (Übergang) | 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Lg5 Sbd7 5.Sf3 Le7 6.e3 0-0 → weiter wie Queen's Gambit Declined, „Orthodox 6...Sbd7 7.Tc1 c6“ | 4 | −0,2 |
| 4.Lf4 Ld6: Harrwitz-Angriff | 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Lf4 Ld6 5.Lxd6 Dxd6 6.e3 0-0 7.cxd5 exd5 | 3 | −0,1 |
| 5.cxd5 exd5 (Übergang) | 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Lg5 Sbd7 5.cxd5 exd5 6.e3 c6 7.Ld3 Le7 → weiter wie Queen's Gambit Declined, „Abtausch 4.cxd5 exd5 5.Lg5“ | 3 | −0,3 |
| 5.e3 0-0: Dreispringer | 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Le7 5.e3 0-0 6.Ld3 b6 7.0-0 c5 | 2 | −0,1 |
| 7.Ld3 dxc4: Botwinnik-Variante | 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Lg5 Le7 5.e3 0-0 6.Sf3 Sbd7 7.Ld3 dxc4 | 2 | −0,2 |
| Cambridge Springs 9.Ld3? dxc4 gewinnt eine Figur (Falle) | 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Lg5 Sbd7 5.e3 c6 6.Sf3 Da5 7.Sd2 Lb4 8.Dc2 0-0 9.Ld3 dxc4 10.Lxf6 cxd3 11.Dxd3 Sxf6 | < 1 | +6,3 |
| Elefantenfalle 6.Sxd5? Sxd5 | 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Lg5 Sbd7 5.cxd5 exd5 6.Sxd5 Sxd5 7.Lxd8 Lb4+ 8.Dd2 Lxd2+ 9.Kxd2 Kxd8 | < 1 | +4,3 |

</details>

<a id="erg-queens-indian-b"></a>
<details>
<summary><b>Queen's Indian Defense</b>, Schwarz: 1 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 4.Lg5 Lb7 | 1.d4 Sf6 2.c4 e6 3.Sf3 b6 4.Lg5 Lb7 5.e3 Lb4+ 6.Sbd2 h6 7.Lxf6 Dxf6 | 2 | 0,0 |

</details>

<a id="erg-scandinavian-b"></a>
<details>
<summary><b>Scandinavian Defense</b>, Schwarz: 20 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 3.Sc3 Sxd5: Moderne Variante | 1.e4 d5 2.exd5 Sf6 3.Sc3 Sxd5 4.Sxd5 Dxd5 5.Sf3 Lg4 6.Le2 Sc6 7.0-0 0-0-0 8.d3 e5 9.Le3 f5 | 158 | +0,2 |
| 3...Dd6 4.Sf3 Sf6 (Übergang) | 1.e4 d5 2.exd5 Dxd5 3.Sc3 Dd6 4.Sf3 Sf6 5.d4 c6 → weiter wie Scandinavian Defense, „3...Dd6 5...c6 gegen Se5“ | 138 | −0,6 |
| 4.Sf3 Sf6: Valencia-Variante | 1.e4 d5 2.exd5 Dxd5 3.Sc3 Dd8 4.Sf3 Sf6 5.Lc4 e6 6.0-0 Le7 7.d4 0-0 8.Te1 c5 | 131 | −0,6 |
| 3...Da5 4.Sf3 Sf6 (Übergang) | 1.e4 d5 2.exd5 Dxd5 3.Sc3 Da5 4.Sf3 Sf6 5.d4 c6 → weiter wie Scandinavian Defense, „3...Da5 mit ...Lf5 und ...Lb4“ | 112 | −0,7 |
| 3.c4 c6: Übergang in Panow | 1.e4 d5 2.exd5 Sf6 3.c4 c6 4.dxc6 Sxc6 5.Sf3 e5 6.d3 e4 7.dxe4 Dxd1+ 8.Kxd1 Sxe4 9.Le3 Lf5 | 88 | +0,6 |
| 3.d4 e6 | 1.e4 d5 2.e5 Lf5 3.d4 e6 4.Sf3 c5 5.c3 Sc6 6.Lb5 Db6 7.Lxc6+ Dxc6 | 61 | +0,3 |
| 3.Sf3 Sxd5: Moderne Variante | 1.e4 d5 2.exd5 Sf6 3.Sf3 Sxd5 4.Lc4 Lg4 5.0-0 e6 6.d3 Le7 7.d4 0-0 | 56 | +0,2 |
| 3.Sf3 Lg4 | 1.e4 d5 2.exd5 Dxd5 3.Sf3 Lg4 4.Le2 Sc6 5.0-0 0-0-0 6.Sc3 Dd7 7.d3 e5 | 52 | +0,2 |
| 4.Lc4 Sf6: Valencia-Variante | 1.e4 d5 2.exd5 Dxd5 3.Sc3 Dd8 4.Lc4 Sf6 5.d3 e6 6.Lg5 Le7 7.Sf3 0-0 8.0-0 h6 | 46 | +0,1 |
| 5.Ld2 c6: Mieses | 1.e4 d5 2.exd5 Dxd5 3.Sc3 Da5 4.d4 Sf6 5.Ld2 c6 6.Sf3 Lg4 7.Le2 e6 8.0-0 Dd8 | 42 | −0,3 |
| 3.d4 Sc6 (Übergang) | 1.e4 d5 2.exd5 Dxd5 3.d4 Sc6 → weiter wie Nimzowitsch Defense, „Abtausch 3.exd5“ | 36 | −0,3 |
| 5.Lc4 a6: Gubinski-Melts-Verteidigung | 1.e4 d5 2.exd5 Dxd5 3.Sc3 Dd6 4.Sf3 Sf6 5.Lc4 a6 6.0-0 b5 | 36 | −0,2 |
| 4.Lc4 Sf6: Gubinski-Melts-Verteidigung | 1.e4 d5 2.exd5 Dxd5 3.Sc3 Dd6 4.Lc4 Sf6 5.d3 a6 6.Sf3 Sc6 | 33 | −0,1 |
| 4.c4 Sf6: Marshall-Variante | 1.e4 d5 2.exd5 Sf6 3.d4 Sxd5 4.c4 Sf6 5.Sc3 e5 6.dxe5 Dxd1+ 7.Sxd1 Se4 | 32 | −0,6 |
| 4.Lc4 Sf6: Hauptvariante | 1.e4 d5 2.exd5 Dxd5 3.Sc3 Da5 4.Lc4 Sf6 5.d3 c6 6.Ld2 Dc7 7.Sf3 Lf5 8.0-0 e6 | 31 | −0,5 |
| 4.d3 c6: Hauptvariante | 1.e4 d5 2.exd5 Dxd5 3.Sc3 Da5 4.d3 c6 5.Ld2 Dc7 6.Sf3 Sf6 7.Le2 Lf5 8.0-0 e6 | 24 | −0,3 |
| 4.Lc4 c6: Moderne Variante | 1.e4 d5 2.exd5 Sf6 3.Sc3 Sxd5 4.Lc4 c6 5.Df3 e6 6.Sge2 b5 | 20 | −0,2 |
| 3.Lc4 Sxd5: Moderne Variante | 1.e4 d5 2.exd5 Sf6 3.Lc4 Sxd5 4.Lxd5 Dxd5 5.Sf3 Lg4 6.Sc3 Dh5 | 17 | +1,8 |
| 4.Sf3 Sxc3: Moderne Variante | 1.e4 d5 2.exd5 Sf6 3.Sc3 Sxd5 4.Sf3 Sxc3 5.bxc3 Sc6 6.d4 e5 | 16 | −0,4 |
| 4.b4 Dxb4: Leonhardt-Gambit | 1.e4 d5 2.exd5 Dxd5 3.Sc3 Da5 4.b4 Dxb4 5.Sb5 Da5 6.Lc4 Sf6 7.Sf3 a6 | 16 | +1,6 |

</details>

<a id="erg-sicilian-b"></a>
<details>
<summary><b>Sicilian Defense</b>, Schwarz: 13 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2.Lc4 e6: Bowdler-Angriff | 1.e4 c5 2.Lc4 e6 3.Sf3 a6 4.a4 Sc6 5.c3 d5 6.exd5 exd5 7.La2 De7+ | 65 | +0,5 |
| 2...Sc6 3.Lc4 e6 | 1.e4 c5 2.Sf3 Sc6 3.Lc4 e6 4.0-0 Sf6 5.d3 Le7 6.c3 d5 7.Lb5 Ld7 | 63 | 0,0 |
| 2...d6 3.Lc4 e6 | 1.e4 c5 2.Sf3 d6 3.Lc4 e6 4.0-0 Sf6 5.Te1 Le7 6.c3 0-0 7.d4 Sxe4 | 60 | +0,2 |
| 3.Lb5 g6: Rossolimo-Angriff, Fianchetto | 1.e4 c5 2.Sf3 Sc6 3.Lb5 g6 4.Lxc6 bxc6 5.0-0 Lg7 6.c3 Sf6 7.Te1 0-0 | 42 | −0,2 |
| 3.c3 d5: Barmen-Verteidigung | 1.e4 c5 2.Sf3 Sc6 3.c3 d5 4.exd5 Dxd5 5.d4 Lg4 6.Le2 e6 7.0-0 Sf6 | 36 | −0,1 |
| 3.c3 Sf6: mit ...d6 | 1.e4 c5 2.Sf3 d6 3.c3 Sf6 4.e5 dxe5 5.Sxe5 Sbd7 6.Lb5 a6 7.Lxd7+ Sxd7 | 34 | +0,6 |
| 2.f4 Sc6: McDonnell-Angriff | 1.e4 c5 2.f4 Sc6 3.Sf3 e6 4.c3 d5 5.e5 Sge7 6.d4 Sf5 7.Ld3 Sh4 | 32 | −0,1 |
| 3.Dxd4 Sc6: Smith-Morra-Gambit | 1.e4 c5 2.d4 cxd4 3.Dxd4 Sc6 4.Dd1 Sf6 5.Sc3 d6 6.Sf3 g6 | 19 | 0,0 |
| 3.Sf3 g6 (Übergang) | 1.e4 c5 2.Sc3 Sc6 3.Sf3 g6 4.d4 cxd4 5.Sxd4 Lg7 → weiter wie Sicilian Defense: Accelerated Dragon | 18 | −0,2 |
| 2.d3 Sc6 | 1.e4 c5 2.d3 Sc6 3.Sf3 g6 4.Le2 Lg7 5.0-0 d6 6.c3 e5 | 15 | −0,2 |
| 4.0-0 Lg7: Rossolimo-Angriff, Fianchetto | 1.e4 c5 2.Sf3 Sc6 3.Lb5 g6 4.0-0 Lg7 5.c3 Sf6 6.Te1 0-0 7.d4 cxd4 8.cxd4 d5 | 14 | −0,5 |
| 3.Sc3 a6: Bowdler-Angriff | 1.e4 c5 2.Lc4 e6 3.Sc3 a6 4.a3 b5 5.La2 Lb7 6.d3 Sf6 7.Sge2 Le7 | 14 | +0,4 |
| Sibirische Falle 9.h3?? Sd4: Matt auf h2 | 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Sxc3 Sc6 5.Sf3 e6 6.Lc4 Dc7 7.0-0 Sf6 8.De2 Sg4 9.h3 Sd4 10.Sxd4 Dh2# | < 11 | Matt |

</details>

<a id="erg-slav-b"></a>
<details>
<summary><b>Slav Defense</b>, Schwarz: 2 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 3.Sc3 Sf6 (Übergang) | 1.d4 d5 2.c4 c6 3.Sc3 Sf6 4.Sf3 dxc4 → weiter wie Slav Defense, „5.a4 Lf5 6.Se5“ | 45 | −0,3 |
| 3.e3 Sf6 (Übergang) | 1.d4 d5 2.c4 c6 3.e3 Sf6 4.Sc3 Lf5 5.Sf3 e6 → weiter wie Slav Defense, „4.e3 Lf5 5.Sc3 e6 6.Sh4“ | 8 | −0,3 |

</details>

<a id="erg-tarrasch-b"></a>
<details>
<summary><b>Tarrasch Defense</b>, Schwarz: 4 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 5.dxc5 d4: Tarrasch-Verteidigung | 1.d4 d5 2.c4 e6 3.Sc3 c5 4.cxd5 exd5 5.dxc5 d4 6.Se4 Sc6 7.Sf3 Sf6 | 6 | −0,1 |
| 4.dxc5 d4 | 1.d4 d5 2.c4 e6 3.Sc3 c5 4.dxc5 d4 5.Se4 Sf6 6.Lg5 Sa6 7.Da4+ Ld7 | 5 | +1,3 |
| 5.Lg5 cxd4: Pillsbury-Variante | 1.d4 d5 2.c4 e6 3.Sc3 c5 4.Sf3 Sf6 5.Lg5 cxd4 6.Sxd4 Le7 7.cxd5 Sxd5 | 4 | −0,3 |
| 4.Lf4 cxd4 | 1.d4 d5 2.c4 e6 3.Sc3 c5 4.Lf4 cxd4 5.Sb5 Lb4+ 6.Ld2 Lxd2+ 7.Dxd2 e5 | 2 | +1,4 |

</details>

<a id="erg-two-knights-b"></a>
<details>
<summary><b>Two Knights Defense</b>, Schwarz: 9 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 6.Kxf2 Sxe4+ 7.Kg1 Dh4: Dauerschach oder mehr | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 Lc5 5.Sxf7 Lxf2+ 6.Kxf2 Sxe4+ 7.Kg1 Dh4 8.g3 Sxg3 9.hxg3 Dxg3+ 10.Kf1 Tf8 | 15 | +0,1 |
| 4.0-0 Sxe4: Zweispringerspiel | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.0-0 Sxe4 5.Te1 d5 6.Lb5 Lc5 7.d4 exd4 8.Sxd4 0-0 | 14 | +3,2 |
| 5.0-0 d6: Giuoco Pianissimo, Normalvariante | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.d3 Lc5 5.0-0 d6 6.h3 h6 7.c3 0-0 8.Te1 a6 | 12 | −0,1 |
| 6.Kf1 De7: Angriff trotz Turmverlust | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 Lc5 5.Sxf7 Lxf2+ 6.Kf1 De7 7.Sxh8 d5 8.exd5 Sd4 | 11 | −1,3 |
| 5.c3 0-0: Modernes Läuferspiel | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.d3 Le7 5.c3 0-0 6.0-0 d6 7.h3 Sa5 | 11 | −0,1 |
| 5.Sc3 0-0: Modernes Läuferspiel | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.d3 Le7 5.Sc3 0-0 6.0-0 d6 7.h3 Le6 | 10 | −0,3 |
| 6.Lxd5 Dxd5: Zweispringerspiel | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sc3 Sxe4 5.Sxe4 d5 6.Lxd5 Dxd5 7.Sc3 Dd6 8.0-0 Lg4 | 9 | +1,3 |
| 7.Ke1? Dh4+ (Falle, 32 %) | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 Lc5 5.Sxf7 Lxf2+ 6.Kxf2 Sxe4+ 7.Ke1 Dh4+ 8.g3 Sxg3 9.hxg3 Dxh1+ | 5 | +7,8 |
| 6.Kxf2 Sxe4+ 7.Ke3 Dh4 8.Sxh8? Matt (Falle, 40 %) | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 Lc5 5.Sxf7 Lxf2+ 6.Kxf2 Sxe4+ 7.Ke3 Dh4 8.Sxh8 Df4+ 9.Ke2 Df2+ 10.Kd3 Sb4+ 11.Kxe4 Df4# | 1 | Matt |

</details>

<a id="erg-bird-w"></a>
<details>
<summary><b>Bird's Opening</b>, Weiß: 14 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2...Sc6 3.e3: Holländischer Aufbau | 1.f4 d5 2.Sf3 Sc6 3.e3 Lg4 4.Lb5 e6 5.Lxc6+ bxc6 6.0-0 Ld6 7.h3 | 95 | +0,1 |
| 1...c5 2.Sf3 | 1.f4 c5 2.Sf3 Sc6 3.e3 e6 4.Lb5 Sge7 5.b3 a6 6.Ld3 d5 7.Lb2 | 90 | −0,4 |
| 1...Sc6 2.Sf3 (Übergang) | 1.f4 Sc6 2.Sf3 d5 3.e3 → weiter wie Bird's Opening | 52 | +0,1 |
| 3...Sc6 4.Lb5: Holländischer Aufbau | 1.f4 d5 2.Sf3 c5 3.e3 Sc6 4.Lb5 Ld7 5.b3 a6 6.Lxc6 Lxc6 7.Se5 | 48 | −0,1 |
| 1...c6 2.Sf3 | 1.f4 c6 2.Sf3 d5 3.e3 Lg4 4.Le2 e6 5.0-0 Sf6 6.Sc3 Sbd7 7.d3 | 48 | 0,0 |
| 1...d6 2.Sf3 | 1.f4 d6 2.Sf3 Sf6 3.e3 g6 4.d4 Lg7 5.Ld3 0-0 6.0-0 Lg4 7.h3 | 48 | +0,2 |
| 2...Lf5 3.e3: Holländischer Aufbau | 1.f4 d5 2.Sf3 Lf5 3.e3 e6 4.b3 Ld6 5.Lb2 Sf6 6.Sc3 | 43 | −0,3 |
| 1...g6 2.Sf3 (Übergang) | 1.f4 g6 2.Sf3 Lg7 3.e3 d6 4.d4 Sf6 5.Ld3 → weiter wie Bird's Opening | 40 | −0,2 |
| 2...Lg4 3.e3 (Übergang) | 1.f4 d5 2.Sf3 Lg4 3.e3 Sc6 4.Lb5 → weiter wie Bird's Opening | 31 | +0,1 |
| 1...f5 2.Sf3 | 1.f4 f5 2.Sf3 Sf6 3.g3 g6 4.Lg2 Lg7 5.0-0 0-0 6.d3 d6 7.Sc3 Sc6 8.e4 | 30 | +0,2 |
| 1...b6 2.Sf3 | 1.f4 b6 2.Sf3 Lb7 3.e3 e6 4.b3 Sf6 5.Lb2 c5 6.Le2 | 30 | −0,2 |
| 3...Sf6 4.Lb5: Holländischer Aufbau | 1.f4 d5 2.Sf3 Sc6 3.e3 Sf6 4.Lb5 Ld7 5.b3 a6 6.Lxc6 | 19 | +0,2 |
| 2...Sc6 3.Sf3: Schlechter-Gambit | 1.f4 e5 2.fxe5 Sc6 3.Sf3 d6 4.e4 dxe5 5.Lc4 Lg4 6.d3 | 18 | +0,2 |
| 3...c5 4.b3 | 1.f4 e6 2.Sf3 d5 3.e3 c5 4.b3 Sc6 5.Lb5 Ld7 6.Lb2 | 15 | −0,1 |

</details>

<a id="erg-bishops-opening-w"></a>
<details>
<summary><b>Bishop's Opening</b>, Weiß: 11 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2...Sc6 3.Sf3 (Übergang) | 1.e4 e5 2.Lc4 Sc6 3.Sf3 → weiter wie Italian Game, „Pianissimo: Sbd2-f1-g3“ | 144 | +0,1 |
| 3...Lc5 4.Sf3: Berliner Verteidigung | 1.e4 e5 2.Lc4 Sf6 3.d3 Lc5 4.Sf3 d6 5.h3 0-0 6.Lg5 | 47 | 0,0 |
| 3...Lc5 4.d3: Spielmann-Angriff | 1.e4 e5 2.Lc4 Sf6 3.Sc3 Lc5 4.d3 d6 5.h3 Le6 6.Lxe6 fxe6 7.Sa4 | 45 | +0,2 |
| 2...d6 3.Sf3 | 1.e4 e5 2.Lc4 d6 3.Sf3 h6 4.d4 exd4 5.Sxd4 Sf6 6.Sc3 Le7 7.0-0 0-0 8.Te1 | 45 | +0,5 |
| 3...Sxe4 4.dxe5: Ponziani-Gambit | 1.e4 e5 2.Lc4 Sf6 3.d4 Sxe4 4.dxe5 Lc5 5.Dd5 Lxf2+ 6.Kf1 0-0 7.Dxe4 Lb6 8.Sc3 | 30 | +3,7 |
| 3...Lb4 4.d3: Umgekehrtes Spanisch | 1.e4 e5 2.Lc4 Sf6 3.Sc3 Lb4 4.d3 Lxc3+ 5.bxc3 0-0 6.Sf3 d6 7.h3 | 19 | +0,1 |
| 3...d5 4.exd5 (Übergang) | 1.e4 e5 2.Lc4 Sf6 3.d3 d5 4.exd5 Sxd5 5.Sf3 Sc6 6.0-0 → weiter wie Bishop's Opening, „3.d3 Sc6 4.Sf3 d5“ | 17 | +0,5 |
| 4...Lc5 5.c3 (Übergang) | 1.e4 e5 2.Lc4 Sf6 3.d3 Sc6 4.Sf3 Lc5 5.c3 → weiter wie Italian Game, „Pianissimo: Sbd2-f1-g3“ | 15 | +0,1 |
| 3...h6 4.Sf3: mit ...h6 | 1.e4 e5 2.Lc4 Sf6 3.d3 h6 4.Sf3 Sc6 5.0-0 Lc5 6.c3 d6 7.h3 0-0 8.Te1 | 13 | +0,2 |
| 3...Sf6? 4.Sxe5 (Falle, 24 %) | 1.e4 e5 2.Lc4 Lc5 3.Sf3 Sf6 4.Sxe5 0-0 5.d4 Lb6 6.Sxf7 | 12 | +1,9 |
| 3...d6 4.dxe5: Ponziani-Gambit | 1.e4 e5 2.Lc4 Sf6 3.d4 d6 4.dxe5 dxe5 5.Dxd8+ Kxd8 6.Sf3 | 12 | +1,0 |

</details>

<a id="erg-blackmar-diemer-w"></a>
<details>
<summary><b>Blackmar-Diemer Gambit</b>, Weiß: 7 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 3...f5 4.f3: Niederländische Variante | 1.d4 d5 2.e4 dxe4 3.Sc3 f5 4.f3 exf3 5.Sxf3 Sf6 6.Lc4 e6 7.Lg5 | 37 | +0,8 |
| 3...Lf5 4.g4: Zeller-Verteidigung | 1.d4 d5 2.e4 dxe4 3.Sc3 Lf5 4.g4 Lg6 5.Sge2 Dd7 6.Sf4 e5 7.dxe5 | 36 | −0,1 |
| 6...Lh5 7.g4: Teichmann-Verteidigung | 1.d4 d5 2.e4 dxe4 3.Sc3 Sf6 4.f3 exf3 5.Sxf3 Lg4 6.h3 Lh5 7.g4 Lg6 8.Se5 e6 9.Lg2 | 30 | +0,1 |
| 2...Sf6 3.e5 (Übergang) | 1.d4 d5 2.e4 Sf6 3.e5 Sfd7 4.f4 e6 5.Sf3 c5 6.c3 → weiter wie Caro-Kann Defense: Fantasy Variation | 25 | +0,7 |
| 3...dxe4 4.Sxe4 (Übergang) | 1.e4 e6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 → weiter wie French Defense: Tarrasch Variation | 17 | +0,5 |
| 3...Sc6 4.d5: Nimzowitsch-Gambit | 1.d4 d5 2.e4 dxe4 3.Sc3 Sc6 4.d5 Se5 5.Sxe4 Sf6 6.Dd4 | 15 | +0,3 |
| Halosar-Falle 5.Dxf3 Dxd4 7...Lg4? 8.Sb5 | 1.d4 d5 2.e4 dxe4 3.Sc3 Sf6 4.f3 exf3 5.Dxf3 Dxd4 6.Le3 Db4 7.0-0-0 Lg4 8.Sb5 | < 8 | +4,0 |

</details>

<a id="erg-alien-gambit-w"></a>
<details>
<summary><b>Caro-Kann Defense: Alien Gambit</b>, Weiß: 3 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 5...e6 6.S1f3: Klassisch | 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Lf5 5.Sg5 e6 6.S1f3 h6 7.Sh3 | 7 | −0,4 |
| 5...h6 6.S5f3: Klassisch | 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Lf5 5.Sg5 h6 6.S5f3 e6 7.Ld3 | 6 | −0,1 |
| 4...Sd7 5.Sf3: Kasparow-Angriff | 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sd7 5.Sf3 Sgf6 6.Sg3 e6 7.Ld3 Ld6 8.0-0 | 5 | +0,5 |

</details>

<a id="erg-catalan-w"></a>
<details>
<summary><b>Catalan Opening</b>, Weiß: 6 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2...d6 3.Sc3 (Übergang) | 1.d4 Sf6 2.c4 d6 3.Sc3 g6 4.e4 Lg7 5.f3 → weiter wie King's Indian Defense: Sämisch Variation | 12 | +0,3 |
| 3...c5 4.d5 | 1.d4 Sf6 2.c4 e6 3.g3 c5 4.d5 exd5 5.cxd5 d6 6.Sc3 g6 7.Lg2 | 7 | +0,4 |
| 4...c6 5.Sf3 (Übergang) | 1.d4 Sf6 2.c4 e6 3.g3 d5 4.Lg2 c6 5.Sf3 Le7 6.0-0 0-0 7.Dc2 Sbd7 8.Sbd2 → weiter wie Catalan Opening, „Geschlossen: 6...Sbd7“ | 6 | +0,4 |
| 4...Lb4+ 5.Ld2 (Übergang) | 1.d4 Sf6 2.c4 e6 3.g3 d5 4.Lg2 Lb4+ 5.Ld2 Lxd2+ 6.Dxd2 → weiter wie Catalan Opening, „Schach 3...Lb4+ 4.Ld2 Lxd2+“ | 4 | +0,3 |
| 3...b6 4.Lg2 | 1.d4 Sf6 2.c4 e6 3.g3 b6 4.Lg2 Sc6 5.e4 e5 6.Se2 Lb4+ 7.Ld2 | 3 | +0,5 |
| 4...c5 5.Sf3 (Übergang) | 1.d4 Sf6 2.c4 e6 3.g3 d5 4.Lg2 c5 5.Sf3 Sc6 6.0-0 dxc4 7.Da4 → weiter wie Catalan Opening, „Open Catalan: 5...c5“ | 3 | +0,2 |

</details>

<a id="erg-center-game-w"></a>
<details>
<summary><b>Center Game</b>, Weiß: 5 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 4...d6 5.Sc3: Paulsen-Angriff | 1.e4 e5 2.d4 exd4 3.Dxd4 Sc6 4.De3 d6 5.Sc3 Sf6 6.Ld2 Le7 7.0-0-0 0-0 8.f4 | 56 | +0,2 |
| 3...d6 4.Sc3 | 1.e4 e5 2.d4 exd4 3.Dxd4 d6 4.Sc3 Sc6 5.De3 Sf6 6.Ld2 Le7 7.0-0-0 0-0 8.h3 | 15 | +0,3 |
| 5...Lxd2+ 6.Sxd2: Paulsen-Angriff | 1.e4 e5 2.d4 exd4 3.Dxd4 Sc6 4.De3 Lb4+ 5.Ld2 Lxd2+ 6.Sxd2 d6 7.0-0-0 | 12 | +0,5 |
| 6...g6? 7.Sd5 (Falle, 41 %) | 1.e4 e5 2.d4 exd4 3.Dxd4 Sc6 4.De3 b6 5.Sc3 Lc5 6.Dg3 g6 7.Sd5 | 12 | +3,0 |
| 3...Sd4? 4.c3 (Falle, 23 %) | 1.e4 e5 2.d4 Sc6 3.d5 Sd4 4.c3 Sb5 5.Lxb5 c6 6.dxc6 bxc6 7.Le2 | 11 | +5,4 |

</details>

<a id="erg-closed-sicilian-w"></a>
<details>
<summary><b>Closed Sicilian</b>, Weiß: 6 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 3...e6 4.Sf3: Geschlossen (auch in Sicilian Defense: Grand Prix Attack) | 1.e4 c5 2.Sc3 Sc6 3.f4 e6 4.Sf3 d5 5.Lb5 d4 6.Lxc6+ bxc6 7.Se2 Sf6 8.d3 | 24 | +0,8 |
| 2...g6 3.f4 (Übergang) | 1.e4 c5 2.Sc3 g6 3.f4 Lg7 4.Sf3 Sc6 5.Lc4 → weiter wie Closed Sicilian, „2...Sc6 3.f4“ | 10 | −0,3 |
| 3...a6 4.Lg2: Geschlossen | 1.e4 c5 2.Sc3 e6 3.g3 a6 4.Lg2 Sc6 5.Sge2 Sf6 6.d4 cxd4 7.Sxd4 | 9 | +0,4 |
| 5...e6 6.Le3: Geschlossen | 1.e4 c5 2.Sc3 Sc6 3.g3 g6 4.Lg2 Lg7 5.d3 e6 6.Le3 b6 7.Dd2 | 9 | +0,2 |
| 3...Sf6 4.Sf3: Geschlossen (auch in Sicilian Defense: Grand Prix Attack) | 1.e4 c5 2.Sc3 d6 3.f4 Sf6 4.Sf3 g6 5.Lc4 Lg7 6.0-0 0-0 7.d3 | 7 | +0,1 |
| 5...Sf6 6.f4: Geschlossen | 1.e4 c5 2.Sc3 Sc6 3.g3 g6 4.Lg2 Lg7 5.d3 Sf6 6.f4 0-0 7.a4 | 7 | −0,1 |

</details>

<a id="erg-colle-w"></a>
<details>
<summary><b>Colle System</b>, Weiß: 11 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2...Sc6 3.Lf4 (Übergang) | 1.d4 d5 2.Sf3 Sc6 3.Lf4 Sf6 4.e3 → weiter wie London System | 101 | +0,4 |
| 1...e6 2.Sf3: Colle-System | 1.d4 e6 2.Sf3 d5 3.e3 Sf6 4.Ld3 c5 5.b3 Sc6 6.Lb2 cxd4 7.exd4 Ld6 8.0-0 | 92 | +0,1 |
| 2...Lf5 3.Lf4: Zukertort-Variante | 1.d4 d5 2.Sf3 Lf5 3.Lf4 e6 4.e3 Ld6 5.Lg3 Sf6 6.Ld3 Lg6 7.c4 | 49 | +0,1 |
| 1...g6 2.Sf3: Königsindischer Aufbau | 1.d4 g6 2.Sf3 Lg7 3.e3 d6 4.Ld3 Sf6 5.0-0 0-0 6.Sbd2 Sbd7 7.e4 e5 8.c3 | 43 | +0,2 |
| 2...c6 3.Lf4: Zukertort-Variante | 1.d4 d5 2.Sf3 c6 3.Lf4 Sf6 4.e3 Lg4 5.Le2 e6 6.Sbd2 Ld6 7.Lxd6 | 30 | +0,2 |
| 3...Lf5 4.e3: Tschigorin-Variante | 1.d4 d5 2.Sf3 Sc6 3.Lf4 Lf5 4.e3 e6 5.Ld3 Lxd3 6.Dxd3 Ld6 7.Lg3 | 29 | +0,2 |
| 2...Lg4 3.e3: Anti-Torre | 1.d4 d5 2.Sf3 Lg4 3.e3 e6 4.Le2 Sf6 5.0-0 Ld6 6.c4 | 27 | −0,1 |
| 2...c5 3.e3: Krause-Variante | 1.d4 d5 2.Sf3 c5 3.e3 Sc6 4.c3 Lg4 5.dxc5 Sf6 6.Sbd2 | 24 | +0,6 |
| 3...Sc6 4.Ld3: Colle-System | 1.d4 d5 2.Sf3 Sf6 3.e3 Sc6 4.Ld3 Lg4 5.Sbd2 e6 6.0-0 | 22 | +0,1 |
| 3...c5 4.c3 (Übergang) | 1.d4 d5 2.Sf3 e6 3.e3 c5 4.c3 Sc6 5.Ld3 Sf6 6.Sbd2 → weiter wie Colle System, „Gegen ...e6: ...c5, ...Sc6, ...Ld6“ | 19 | +0,1 |
| 3...Lg4 4.e3 (Übergang) | 1.d4 d5 2.Sf3 Sc6 3.Lf4 Lg4 4.e3 Sf6 5.Le2 → weiter wie London System | 16 | +0,2 |

</details>

<a id="erg-danish-gambit-w"></a>
<details>
<summary><b>Danish Gambit</b>, Weiß: 7 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 3...Sc6 4.cxd4 | 1.e4 e5 2.d4 exd4 3.c3 Sc6 4.cxd4 Lb4+ 5.Sc3 d6 6.d5 | 30 | +1,1 |
| 4...Sc6 5.Sf3 (Übergang) | 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Lc4 Sc6 5.Sf3 cxb2 6.Lxb2 → weiter wie Danish Gambit, „5...Sc6: lange Rochade“ | 24 | −0,4 |
| 4...Sf6 5.Sxc3 | 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Lc4 Sf6 5.Sxc3 Lb4 6.e5 Lxc3+ 7.bxc3 | 16 | +1,6 |
| 2...Sf6 3.dxe5 | 1.e4 e5 2.d4 Sf6 3.dxe5 Sxe4 4.De2 Sc5 5.Le3 Sa4 6.Db5 | 14 | +1,3 |
| 3...fxe5? 4.Dh5+ (Falle, 87 %) | 1.e4 e5 2.d4 f6 3.dxe5 fxe5 4.Dh5+ g6 5.Dxe5+ De7 6.Dxh8 Dxe4+ 7.Le3 | 9 | +6,9 |
| 3...d4? 4.f4 (Falle, 29 %) | 1.e4 e5 2.d4 d5 3.dxe5 d4 4.f4 f6 5.Sf3 Sc6 6.Lb5 | 4 | +2,7 |
| 8...Dc8? 9.Sg5 (Falle) | 1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Lc4 cxb2 5.Lxb2 d6 6.Sf3 Le6 7.Lxe6 fxe6 8.Db3 Dc8 9.Sg5 | < 4 | +2,4 |

</details>

<a id="erg-english-w"></a>
<details>
<summary><b>English Opening</b>, Weiß: 19 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 1...e6 2.Sc3: Reshevsky-Variante | 1.c4 e6 2.Sc3 d5 3.cxd5 exd5 4.d4 Sf6 5.Lg5 Le7 6.e3 0-0 7.Ld3 c6 8.Dc2 h6 9.Lh4 | 102 | +0,1 |
| 1...d5 2.cxd5: Anglo-Scandinavian-Verteidigung | 1.c4 d5 2.cxd5 Dxd5 3.Sc3 Dd8 4.Sf3 Sf6 5.d4 e6 6.e4 Lb4 7.Ld3 Sc6 8.0-0 | 84 | +2,2 |
| 1...g6 2.Sc3: Orthodox, Klassisch | 1.c4 g6 2.Sc3 Lg7 3.d4 d6 4.e4 Sf6 5.Sf3 0-0 6.Le2 e5 7.0-0 Sc6 8.d5 Se7 9.Se1 | 55 | +0,7 |
| 2...Sc6 3.Sc3 (Übergang) | 1.c4 c5 2.Sf3 Sc6 3.Sc3 g6 4.g3 Lg7 5.Lg2 → weiter wie English Opening, „Symmetrisch: Sc3, g3, Lg2“ | 52 | +0,1 |
| 2...Lc5 3.e3: Umgekehrtes Sizilianisch | 1.c4 e5 2.Sc3 Lc5 3.e3 d6 4.d4 exd4 5.exd4 Lb4 6.Da4+ Sc6 7.d5 | 41 | +3,2 |
| 1...d6 2.Sc3 | 1.c4 d6 2.Sc3 Sf6 3.g3 g6 4.Lg2 Lg7 5.e3 0-0 6.Sge2 e5 7.0-0 | 34 | +0,2 |
| 4...Dxd5 5.Sc3: Übergang ins Skandinavische | 1.c4 c6 2.e4 d5 3.exd5 cxd5 4.cxd5 Dxd5 5.Sc3 Dd8 6.d4 Sf6 7.Sf3 Lg4 8.Le2 | 33 | +1,3 |
| 2...d6 3.g3: Umgekehrtes Sizilianisch | 1.c4 e5 2.Sc3 d6 3.g3 Sf6 4.Lg2 Le7 5.e3 0-0 6.Sge2 c6 7.d4 | 30 | +0,5 |
| 3...Sf6 4.Lg2: Reversed Closed Sicilian | 1.c4 e5 2.Sc3 Sc6 3.g3 Sf6 4.Lg2 Lc5 5.e3 d6 6.Sge2 0-0 7.0-0 | 23 | +0,5 |
| 2...Lb4 3.Sd5: Kramnik-Shirov-Gegenangriff | 1.c4 e5 2.Sc3 Lb4 3.Sd5 Lc5 4.b4 Ld4 5.Tb1 c6 6.e3 | 22 | +0,2 |
| 3...d6 4.d4: Zweispringer | 1.c4 e5 2.Sc3 Sf6 3.Sf3 d6 4.d4 exd4 5.Sxd4 Le7 6.g3 | 21 | +0,6 |
| 1...b6 2.Sc3 (Übergang) | 1.c4 b6 2.Sc3 Lb7 3.e4 e6 4.d4 → weiter wie Queen's Pawn: 1...d6, 1...c6, 1...g6, 1...b6 | 20 | +0,6 |
| 2...f5 3.g3: Umgekehrtes Sizilianisch | 1.c4 e5 2.Sc3 f5 3.g3 Sf6 4.Lg2 c6 5.d4 d6 6.e4 | 19 | +0,4 |
| 4...Lc5 5.Lg2: Vierspringer, Fianchetto | 1.c4 e5 2.Sc3 Sf6 3.Sf3 Sc6 4.g3 Lc5 5.Lg2 d6 6.0-0 0-0 7.e3 | 19 | +0,3 |
| 1...f5 2.Sc3: Anglo-Dutch-Verteidigung | 1.c4 f5 2.Sc3 Sf6 3.g3 e6 4.Lg2 Lb4 5.d3 Lxc3+ 6.bxc3 | 19 | +0,3 |
| 3...d5 4.d4 (Übergang) | 1.c4 Sf6 2.Sc3 e6 3.Sf3 d5 4.d4 → weiter wie Queen's Gambit | 18 | +0,2 |
| 2...c6 3.Sf3: Umgekehrtes Sizilianisch | 1.c4 e5 2.Sc3 c6 3.Sf3 d6 4.d4 exd4 5.Sxd4 Sf6 6.e4 | 18 | +0,8 |
| 3...Da5 4.g3: Malvinas-Variante | 1.c4 d5 2.cxd5 Dxd5 3.Sc3 Da5 4.g3 c6 5.Lg2 Sf6 6.Sf3 Lf5 7.Sh4 | 17 | +1,1 |
| 4...d5 5.cxd5: ruhig | 1.c4 e5 2.Sc3 Sf6 3.Sf3 Sc6 4.e3 d5 5.cxd5 Sxd5 6.Lb5 Sxc3 7.bxc3 | 16 | +0,2 |

</details>

<a id="erg-four-knights-w"></a>
<details>
<summary><b>Four Knights Game</b>, Weiß: 14 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 4...Lc5 5.d3: ruhiger Italiener | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lc4 Lc5 5.d3 d6 6.Lg5 h6 7.Lh4 g5 8.Lg3 Lg4 9.h3 | 59 | −0,2 |
| 5...Sxd4 6.Dxd4: Schottisch | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.d4 exd4 5.Sxd4 Sxd4 6.Dxd4 d6 7.Lf4 Le7 8.0-0-0 0-0 9.f3 | 38 | +1,2 |
| 4...d6 5.d4: Spanischer Vierspringer | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lb5 d6 5.d4 exd4 6.Sxd4 Ld7 7.Lxc6 bxc6 8.Df3 | 35 | +0,6 |
| 4...Lc5 5.0-0: Spanischer Vierspringer, Klassisch | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lb5 Lc5 5.0-0 0-0 6.Lxc6 dxc6 7.d3 | 35 | +0,1 |
| 3...d6 4.d4 (Übergang) | 1.e4 e5 2.Sf3 Sc6 3.Sc3 d6 4.d4 exd4 5.Sxd4 → weiter wie Philidor Defense | 25 | +0,6 |
| 3...Lb4 4.Lc4 | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Lb4 4.Lc4 Lxc3 5.dxc3 Sf6 6.Lg5 0-0 7.g4 | 23 | +0,4 |
| 5...Lxd4? 6.Dxd4 (Falle, 53 %) | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Lc5 4.Sxe5 Sxe5 5.d4 Lxd4 6.Dxd4 d6 7.Lf4 Df6 8.Dd2 | 21 | +3,0 |
| 4...Lxf2+ 5.Kxf2 | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Lc5 4.Sxe5 Lxf2+ 5.Kxf2 Sxe5 6.d4 Sg6 7.Lc4 d6 8.Tf1 | 20 | +0,7 |
| 5...0-0 6.Lg5: Italienischer Vierspringer | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lc4 Lc5 5.d3 0-0 6.Lg5 h6 7.Lh4 Le7 8.0-0 | 18 | −0,1 |
| 5...h6 6.Le3: Italienischer Vierspringer | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lc4 Lc5 5.d3 h6 6.Le3 Lxe3 7.fxe3 d6 8.h3 | 14 | −0,1 |
| 4...h6 5.d4 (Übergang) | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lc4 h6 5.d4 exd4 6.Sxd4 Sxd4 7.Dxd4 d6 8.e5 → weiter wie Scotch Game: Scotch Gambit | 13 | +1,2 |
| 4...Lb4 5.d5: Oxford-Gambit | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.d4 Lb4 5.d5 Sd4 6.Sxe5 | 13 | +3,8 |
| 6...0-0? 7.Sxc6 (Falle, 25 %) | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.d4 exd4 5.Sxd4 Lc5 6.Le3 0-0 7.Sxc6 dxc6 8.Lxc5 | 5 | +6,9 |
| 7...Sxe4? 8.Sxd4 (Falle, 21 %) | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lb5 a6 5.Lxc6 dxc6 6.Sxe5 Dd4 7.Sf3 Sxe4 8.Sxd4 | 1 | +7,3 |

</details>

<a id="erg-italian-w"></a>
<details>
<summary><b>Italian Game</b>, Weiß: 7 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 3...h6 4.d4: gegen Fried Liver | 1.e4 e5 2.Sf3 Sc6 3.Lc4 h6 4.d4 exd4 5.Sxd4 Sxd4 6.Dxd4 d6 7.Sc3 Sf6 8.e5 | 40 | +1,2 |
| 4...d6 5.d4: Klassisch | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.c3 d6 5.d4 exd4 6.cxd4 Lb4+ 7.Sc3 Lg4 8.0-0 Sf6 9.Sd5 | 26 | +2,6 |
| 5...Lc5 6.d4: McDonnell-Verteidigung (auch in Italian Game: Evans Gambit) | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 Lc5 6.d4 exd4 7.0-0 dxc3 8.Lxf7+ Kxf7 9.Dd5+ | 25 | +1,3 |
| 4...Lb6 5.a4: Evans-Gambit abgelehnt (auch in Italian Game: Evans Gambit) | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lb6 5.a4 a6 6.c3 d6 7.a5 La7 8.Db3 | 16 | 0,0 |
| 5...0-0 6.0-0 (Übergang) | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.c3 Sf6 5.d3 0-0 6.0-0 d6 7.Te1 → weiter wie Italian Game, „Pianissimo: Sbd2-f1-g3“ | 14 | +0,2 |
| 5...Le7 6.d4: Anderssen-Variante (auch in Italian Game: Evans Gambit) | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 Le7 6.d4 exd4 7.cxd4 d6 8.Db3 | 12 | +0,4 |
| Greco-Falle 7.Sc3 Sxe4 9...Lxc3? 10.Db3 | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.c3 Sf6 5.d4 exd4 6.cxd4 Lb4+ 7.Sc3 Sxe4 8.0-0 Sxc3 9.bxc3 Lxc3 10.Db3 Lxa1 11.Lxf7+ Kf8 12.Lg5 Se7 13.Se5 | 8 | +6,0 |

</details>

<a id="erg-kings-gambit-w"></a>
<details>
<summary><b>King's Gambit</b>, Weiß: 15 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2...d6 3.d3 | 1.e4 e5 2.f4 d6 3.d3 Sc6 4.Sf3 Lg4 5.Le2 Lxf3 6.Lxf3 g6 7.0-0 | 58 | +0,8 |
| 3...d6 4.Lc4 | 1.e4 e5 2.f4 Sc6 3.Sf3 d6 4.Lc4 Lg4 5.c3 Sf6 6.d3 Le7 7.0-0 0-0 8.h3 | 37 | +0,2 |
| Muzio-Gambit 4.Lc4 g4 5.0-0: Figur für Entwicklung | 1.e4 e5 2.f4 exf4 3.Sf3 g5 4.Lc4 g4 5.0-0 gxf3 6.Dxf3 Df6 7.e5 Dxe5 8.d3 Lh6 9.Sc3 | 32 | −2,0 |
| 3...d6 4.Sf3: Greco-Gambit | 1.e4 e5 2.f4 exf4 3.Lc4 d6 4.Sf3 h6 5.d4 g5 6.h4 Lg7 7.Sc3 | 26 | −0,5 |
| Allgaier-Gambit 5.Sg5 h6 6.Sxf7 | 1.e4 e5 2.f4 exf4 3.Sf3 g5 4.h4 g4 5.Sg5 h6 6.Sxf7 Kxf7 7.Lc4+ d5 8.Lxd5+ Kg7 9.d4 | 24 | −2,3 |
| 3...Sc6 4.d4: Maurian-Verteidigung | 1.e4 e5 2.f4 exf4 3.Lc4 Sc6 4.d4 Dh4+ 5.Kf1 d6 6.Sc3 Lg4 7.Dd3 | 23 | −0,9 |
| 3...Sf6 4.Sc3: Bogoljubow-Variante | 1.e4 e5 2.f4 exf4 3.Lc4 Sf6 4.Sc3 Lc5 5.d4 Lb4 6.Se2 d5 7.exd5 | 21 | +0,4 |
| 4...f6? 5.Dh5+ (Falle, 20 %) | 1.e4 e5 2.f4 exf4 3.Lc4 g5 4.h4 f6 5.Dh5+ Ke7 6.Df7+ Kd6 7.hxg5 | < 19 | +7,3 |
| 3...exf4 4.Lxf4 | 1.e4 e5 2.f4 d6 3.d3 exf4 4.Lxf4 Sf6 5.Sf3 Lg4 6.h3 | 16 | +0,6 |
| 3...Le7 4.d4: Läufergambit | 1.e4 e5 2.f4 exf4 3.Lc4 Le7 4.d4 Lh4+ 5.Kf1 d5 6.exd5 | 15 | −0,1 |
| 4...Lh4+ 5.Kf1: Cunningham-Verteidigung | 1.e4 e5 2.f4 exf4 3.Sf3 Le7 4.Lc4 Lh4+ 5.Kf1 d6 6.d4 Lg4 7.Lxf4 Sf6 8.h3 | 14 | +1,1 |
| 3...Lc5 4.Sxe5 | 1.e4 e5 2.f4 Sc6 3.Sf3 Lc5 4.Sxe5 Sf6 5.d3 0-0 6.Sc3 | 13 | +0,7 |
| 3...Lc5 4.d4: Königsspringergambit | 1.e4 e5 2.f4 exf4 3.Sf3 Lc5 4.d4 Lb6 5.Lxf4 d6 6.Lc4 Lg4 7.0-0 Sc6 8.c3 | 11 | +1,3 |
| 3...Dxd5 4.Sc3: Falkbeer-Gegengambit | 1.e4 e5 2.f4 d5 3.exd5 Dxd5 4.Sc3 De6 5.fxe5 Dxe5+ 6.Le2 Lg4 7.d4 Lxe2 8.Sgxe2 | 10 | +1,3 |
| 3...Lc5 4.d4: Läufergambit | 1.e4 e5 2.f4 exf4 3.Lc4 Lc5 4.d4 Lb6 5.Lxf4 d6 6.Sc3 | 10 | +1,0 |

</details>

<a id="erg-london-w"></a>
<details>
<summary><b>London System</b>, Weiß: 12 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2...Sc6 3.e3: Londoner System | 1.d4 d5 2.Lf4 Sc6 3.e3 Sf6 4.Sf3 Lg4 5.Le2 e6 6.h3 Lh5 7.Sbd2 | 112 | +0,3 |
| 1...e6 2.Lf4 | 1.d4 e6 2.Lf4 d5 3.e3 Ld6 4.Lg3 Lxg3 5.hxg3 Sf6 6.Sd2 Sc6 7.Sgf3 De7 8.c4 | 92 | +0,5 |
| 2...e6 3.e3: Londoner System | 1.d4 d5 2.Lf4 e6 3.e3 Ld6 4.Lg3 Lxg3 5.hxg3 Sf6 6.Sd2 Sc6 7.Sgf3 | 78 | +0,6 |
| 2...Lf5 3.e3: Londoner System | 1.d4 d5 2.Lf4 Lf5 3.e3 e6 4.Sf3 Ld6 5.Lg3 Sf6 6.Ld3 Lg6 7.c4 | 70 | +0,1 |
| 1...g6 2.Lf4 | 1.d4 g6 2.Lf4 Lg7 3.e3 d6 4.Sf3 Sf6 5.h3 0-0 6.Le2 Sbd7 7.a4 b6 8.0-0 | 43 | +0,1 |
| 3...Lf5 4.c4: Londoner System | 1.d4 d5 2.Lf4 Sc6 3.e3 Lf5 4.c4 e6 5.Sc3 Lb4 6.Tc1 | 36 | +0,3 |
| 2...c6 3.e3: Londoner System | 1.d4 d5 2.Lf4 c6 3.e3 Lf5 4.Sf3 e6 5.Ld3 Lxd3 6.Dxd3 Sf6 7.0-0 | 21 | +0,1 |
| 2...c5 3.d5: Londoner System | 1.d4 Sf6 2.Lf4 c5 3.d5 d6 4.Sc3 g6 5.e4 Lg7 6.Sf3 | 17 | +0,6 |
| 3...c5 4.c3: Londoner System | 1.d4 d5 2.Lf4 e6 3.e3 c5 4.c3 Sc6 5.Sf3 Db6 6.Db3 Dxb3 7.axb3 | 16 | +0,3 |
| 3...g6 4.Sf3 (Übergang) | 1.d4 Sf6 2.Lf4 d6 3.e3 g6 4.Sf3 Lg7 5.h3 0-0 6.Le2 → weiter wie London System, „Gegen 1...Sf6: ...g6“ | 14 | 0,0 |
| 4...d6 5.h3 (Übergang) | 1.d4 Sf6 2.Lf4 g6 3.Sf3 Lg7 4.e3 d6 5.h3 0-0 6.Le2 → weiter wie London System, „Gegen 1...Sf6: ...g6“ | 12 | 0,0 |
| 3...e6 4.Sf3: Londoner System | 1.d4 d5 2.Lf4 Sc6 3.e3 e6 4.Sf3 Ld6 5.Lg3 Lxg3 6.hxg3 Sf6 7.c3 Ld7 8.c4 | 12 | +0,5 |

</details>

<a id="erg-larsen-w"></a>
<details>
<summary><b>Nimzo-Larsen Attack</b>, Weiß: 12 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2...Sc6 3.Sf3: Klassisch | 1.b3 d5 2.Lb2 Sc6 3.Sf3 Sf6 4.e3 Lg4 5.Le2 Lxf3 6.Lxf3 e5 7.d3 | 70 | +0,3 |
| 2...g6 3.e3: Indischer Aufbau | 1.b3 Sf6 2.Lb2 g6 3.e3 Lg7 4.Sf3 0-0 5.d4 d6 6.Le2 c5 7.c4 | 40 | +0,2 |
| 2...d5 3.e3 (Übergang) | 1.b3 e6 2.Lb2 d5 3.e3 Sf6 4.Sf3 → weiter wie Nimzo-Larsen Attack, „1...d5 2.Lb2 Sf6 3.e3 e6“ | 39 | +0,1 |
| 1...c6 2.Lb2 | 1.b3 c6 2.Lb2 d5 3.e3 Sf6 4.Sf3 Lg4 5.Le2 e6 6.Se5 | 36 | −0,1 |
| 1...d6 2.Lb2 (Übergang) | 1.b3 d6 2.Lb2 e5 3.e3 → weiter wie Nimzo-Larsen Attack, „2...d6 3.e3 Sf6 4.Lb5+“ | 33 | −0,1 |
| 1...b6 2.Lb2: Symmetrisch | 1.b3 b6 2.Lb2 Lb7 3.e3 e6 4.Sf3 Sf6 5.d4 c5 6.Ld3 | 26 | +0,1 |
| 3...Lc5 4.Lb5: Moderne Variante | 1.b3 e5 2.Lb2 Sc6 3.e3 Lc5 4.Lb5 d6 5.d4 exd4 6.exd4 | 24 | +0,5 |
| 2...d4 3.Sf3: Klassisch | 1.b3 d5 2.Lb2 d4 3.Sf3 c5 4.e3 Sc6 5.Lb5 dxe3 6.Lxc6+ | 22 | +1,6 |
| 2...Lf5 3.e3: Klassisch | 1.b3 d5 2.Lb2 Lf5 3.e3 e6 4.Sf3 Sf6 5.Le2 c5 6.0-0 | 21 | 0,0 |
| 2...f6 3.e3: Moderne Variante | 1.b3 e5 2.Lb2 f6 3.e3 d5 4.Sf3 Le6 5.c4 Sc6 6.d4 | 17 | +0,2 |
| 4...d6 5.d4: Moderne Variante | 1.b3 e5 2.Lb2 Sc6 3.e3 Sf6 4.Lb5 d6 5.d4 exd4 6.Lxd4 | 16 | −0,1 |
| 4...Ld7 5.Lxc6: Moderne Variante | 1.b3 e5 2.Lb2 Sc6 3.e3 d5 4.Lb5 Ld7 5.Lxc6 Lxc6 6.Lxe5 f6 7.Lb2 Ld6 8.Dh5+ | 16 | +1,3 |

</details>

<a id="erg-ponziani-w"></a>
<details>
<summary><b>Ponziani Opening</b>, Weiß: 13 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 6...Le6? 7.d4 (Falle) | 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d3 Lc5 5.Le2 d6 6.0-0 Le6 7.d4 | < 19 | +4,1 |
| 5...Sg4 6.cxd4: Jaenisch-Gegenangriff | 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d4 exd4 5.e5 Sg4 6.cxd4 Lb4+ 7.Sc3 0-0 8.h3 Sh6 9.Lxh6 | 18 | +1,9 |
| 4...exd4 5.cxd4 | 1.e4 e5 2.Sf3 Sc6 3.c3 d6 4.d4 exd4 5.cxd4 Lg4 6.Le2 Sf6 7.h3 | 16 | +1,4 |
| 5...De7 6.cxd4: Jaenisch-Gegenangriff | 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d4 exd4 5.e5 De7 6.cxd4 d6 7.Lb5 dxe5 8.Lxc6+ | 15 | +0,2 |
| 4...d6 5.d5: Jaenisch-Gegenangriff | 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d4 d6 5.d5 Se7 6.Ld3 Sg6 7.h3 | 15 | +0,7 |
| 4...d6 5.Le2: Jaenisch-Gegenangriff | 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d3 d6 5.Le2 Le7 6.0-0 d5 7.exd5 | 14 | +0,2 |
| 4...Le7 5.Le2: Jaenisch-Gegenangriff | 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d3 Le7 5.Le2 0-0 6.0-0 d5 7.exd5 | 13 | −0,1 |
| 4...h6 5.Le2: Jaenisch-Gegenangriff | 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d3 h6 5.Le2 Lc5 6.0-0 | 11 | +0,2 |
| 5...Se4 6.cxd4: Jaenisch-Gegenangriff | 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d4 exd4 5.e5 Se4 6.cxd4 d5 7.Sc3 | 11 | +0,2 |
| 5...0-0 6.0-0: Jaenisch-Gegenangriff | 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d3 Lc5 5.Le2 0-0 6.0-0 d5 7.b4 | 11 | −0,1 |
| 5...Ld7? 6.Sxd7 (Falle, 61 %) | 1.e4 e5 2.Sf3 Sc6 3.c3 d5 4.Da4 dxe4 5.Sxe5 Ld7 6.Sxd7 Dxd7 7.Dxe4+ Le7 8.d4 | 7 | +2,5 |
| 6...d6? 7.Lb5+ (Falle, 65 %) | 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d4 Sxe4 5.d5 Se7 6.Sxe5 d6 7.Lb5+ Ld7 8.Lxd7+ Dxd7 9.Sxd7 | 6 | +7,5 |
| 7...0-0? 8.e5 (Falle, 47 %) | 1.e4 e5 2.Sf3 Sc6 3.c3 Lc5 4.d4 exd4 5.cxd4 Lb4+ 6.Sc3 Sf6 7.Ld3 0-0 8.e5 | 5 | +2,7 |

</details>

<a id="erg-queens-gambit-w"></a>
<details>
<summary><b>Queen's Gambit</b>, Weiß: 13 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2...Sf6 3.Sc3 (Übergang) | 1.d4 d5 2.c4 Sf6 3.Sc3 e6 4.cxd5 → weiter wie Queen's Gambit, „Abtausch: Minoritätsangriff“ | 69 | +0,3 |
| 3...Sf6 4.Lxc4 (Übergang) | 1.d4 d5 2.c4 dxc4 3.e3 Sf6 4.Lxc4 e6 5.Sf3 → weiter wie Queen's Gambit, „Angenommen 3.Sf3 Sf6 4.e3“ | 26 | +0,2 |
| 3...e6 4.Lxc4: Saduleto-Variante | 1.d4 d5 2.c4 dxc4 3.e4 e6 4.Lxc4 Lb4+ 5.Sc3 Lxc3+ 6.bxc3 Sf6 7.e5 Sd5 8.Dg4 | 23 | +2,9 |
| Angenommen 3.e3 b5? 6.Df3: Turm a8 hängt (Falle, 20 %) | 1.d4 d5 2.c4 dxc4 3.e3 b5 4.a4 c6 5.axb5 cxb5 6.Df3 | 22 | +4,5 |
| 3...b5 4.a4: Greco-Variante | 1.d4 d5 2.c4 dxc4 3.e4 b5 4.a4 c6 5.axb5 cxb5 6.Sc3 Ld7 7.Sf3 e6 8.Le2 | 21 | +0,4 |
| 4...Lb4 5.Lg5: Ragozin-Verteidigung | 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Lb4 5.Lg5 h6 6.Lxf6 Dxf6 7.e3 | 18 | +0,2 |
| 4...Le7 5.Lg5 (Übergang) | 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Le7 5.Lg5 0-0 6.e3 → weiter wie Queen's Gambit, „Orthodox 4.Lg5 Le7 5.e3“ | 17 | +0,2 |
| 3...e6 4.e3 (Übergang) | 1.d4 d5 2.c4 dxc4 3.Sf3 e6 4.e3 Sf6 5.Lxc4 → weiter wie Queen's Gambit, „Angenommen 3.Sf3 Sf6 4.e3“ | 17 | +0,2 |
| 4...Sxd5 5.e4: Abtausch | 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.cxd5 Sxd5 5.e4 Sxc3 6.bxc3 Le7 7.Sf3 0-0 8.Ld3 | 16 | +0,6 |
| 3...Sc6 4.Sf3: Moderne Verteidigung | 1.d4 d5 2.c4 dxc4 3.e4 Sc6 4.Sf3 Lg4 5.Le3 Lxf3 6.gxf3 e5 7.d5 | 16 | +1,2 |
| 3...e6 4.Lxc4 (Übergang) | 1.d4 d5 2.c4 dxc4 3.e3 e6 4.Lxc4 Sf6 5.Sf3 → weiter wie Queen's Gambit, „Angenommen 3.Sf3 Sf6 4.e3“ | 16 | +0,2 |
| 3...c6 4.Sf3 (Übergang) | 1.d4 d5 2.c4 e6 3.Sc3 c6 4.Sf3 Sf6 5.e3 → weiter wie Queen's Gambit, „Halbslawisch 5.e3“ | 15 | +0,2 |
| 3...Dxd5? 4.Sc3 (Falle, 71 %) | 1.d4 d5 2.c4 Lf5 3.cxd5 Dxd5 4.Sc3 Dd8 5.e4 Lg6 6.Db3 | 13 | +2,5 |

</details>

<a id="erg-ruy-lopez-w"></a>
<details>
<summary><b>Ruy Lopez</b>, Weiß: 13 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 3...d6 4.d4: Steinitz-Verteidigung | 1.e4 e5 2.Sf3 Sc6 3.Lb5 d6 4.d4 exd4 5.Sxd4 Ld7 6.Sc3 Sxd4 7.Lxd7+ Dxd7 8.Dxd4 Sf6 9.Lg5 | 66 | +1,4 |
| 3...Lc5 4.0-0: Klassisch | 1.e4 e5 2.Sf3 Sc6 3.Lb5 Lc5 4.0-0 d6 5.c3 Ld7 6.d4 exd4 7.cxd4 Lb6 8.Sc3 Sge7 9.Lg5 | 35 | +0,6 |
| 4...b5 5.Lb3 (Übergang) | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.La4 b5 5.Lb3 Sf6 6.0-0 Le7 7.Te1 → weiter wie Ruy Lopez, „Tschigorin 9...Sa5“ | 18 | +0,5 |
| 5...Ld6 6.d4: Abtausch | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.Lxc6 dxc6 5.0-0 Ld6 6.d4 exd4 7.Dxd4 f6 8.e5 | 18 | +0,1 |
| 5...Lg4 6.h3: Alapin-Gambit | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.Lxc6 dxc6 5.0-0 Lg4 6.h3 h5 7.d3 Df6 8.Sbd2 Se7 9.Te1 | 16 | +0,1 |
| 4...Lc5 5.c3: Zukertort-Gambit | 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.0-0 Lc5 5.c3 0-0 6.d4 exd4 7.cxd4 Lb6 8.e5 Sd5 9.Lc4 | 16 | +1,9 |
| 3...Sd4 4.Sxd4: Bird-Variante | 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sd4 4.Sxd4 exd4 5.0-0 c6 6.Lc4 b5 7.Lb3 a5 8.a4 | 16 | +1,1 |
| 4...d6 5.c3: Anti-Berliner 4.d3 | 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.d3 d6 5.c3 Le7 6.0-0 0-0 7.Te1 | 12 | +0,3 |
| 5...b5 6.Lb3 (Übergang) | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.La4 Sf6 5.0-0 b5 6.Lb3 → weiter wie Ruy Lopez | 12 | +0,4 |
| 4...bxc6 5.0-0: Lutikow-Variante | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.Lxc6 bxc6 5.0-0 d6 6.d4 exd4 7.Sxd4 | 12 | +0,8 |
| 4...d6 5.Te1: verbesserter Steinitz | 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.0-0 d6 5.Te1 Le7 6.c3 0-0 7.d4 exd4 8.cxd4 | 12 | +0,6 |
| Tarrasch-Falle im Steinitz-System 7...0-0? | 1.e4 e5 2.Sf3 Sc6 3.Lb5 d6 4.d4 Ld7 5.Sc3 Sf6 6.0-0 Le7 7.Te1 0-0 8.Lxc6 Lxc6 9.dxe5 dxe5 10.Dxd8 Taxd8 11.Sxe5 Lxe4 12.Sxe4 Sxe4 13.Sd3 f5 14.f3 Lc5+ 15.Sxc5 Sxc5 16.Lg5 | < 4 | +4,7 |
| Offene Verteidigung 11...Dd7? 12.Sxe6 (Tarrasch-Falle) | 1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.La4 Sf6 5.0-0 Sxe4 6.d4 b5 7.Lb3 d5 8.dxe5 Le6 9.c3 Le7 10.Te1 0-0 11.Sd4 Dd7 12.Sxe6 Dxe6 13.Txe4 | < 2 | +5,3 |

</details>

<a id="erg-reti-w"></a>
<details>
<summary><b>Réti Opening</b>, Weiß: 13 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 1...Sf6 2.c4: King's-Indian-Aufbau | 1.Sf3 Sf6 2.c4 g6 3.g3 Lg7 4.Lg2 0-0 5.0-0 d6 6.Sc3 e5 7.d3 | 132 | +0,2 |
| 1...Sc6 2.c4 (Übergang) | 1.Sf3 Sc6 2.c4 e5 3.Sc3 Sf6 4.g3 → weiter wie English Opening, „Umgekehrtes Sizilianisch: 4.g3“ | 94 | +0,1 |
| 1...c5 2.c4 (Übergang) | 1.Sf3 c5 2.c4 → weiter wie English Opening, „Igel-Aufbau 2.Sf3 Sf6 3.Sc3 e6“ | 86 | +0,3 |
| 1...e6 2.c4 (Übergang) | 1.Sf3 e6 2.c4 d5 3.g3 → weiter wie Réti Opening, „2...e6: Fianchetto mit b3“ | 85 | +0,1 |
| 1...d6 2.c4: Zweispringer | 1.Sf3 d6 2.c4 e5 3.Sc3 Sf6 4.d4 exd4 5.Sxd4 Le7 6.g3 | 58 | +0,6 |
| 1...c6 2.c4 (Übergang) | 1.Sf3 c6 2.c4 d5 3.e3 → weiter wie Réti Opening, „2...c6: Slawischer Aufbau mit b3“ | 47 | +0,2 |
| 1...g6 2.c4: Kingside Fianchetto | 1.Sf3 g6 2.c4 Lg7 3.Sc3 d6 4.g3 Sf6 5.Lg2 0-0 6.0-0 e5 7.d3 | 41 | +0,2 |
| 1...e5 2.Sxe5: The Walrus | 1.Sf3 e5 2.Sxe5 Sc6 3.Sxc6 dxc6 4.d4 Sf6 5.c4 Se4 6.e3 | 38 | +1,1 |
| 2...e6 3.g3 (Übergang) | 1.Sf3 Sf6 2.c4 e6 3.g3 d5 4.Lg2 → weiter wie Réti Opening, „2...e6: Fianchetto mit b3“ | 28 | +0,2 |
| 1...b6 2.c4: Queen's-Indian-Aufbau | 1.Sf3 b6 2.c4 Lb7 3.g3 e6 4.Lg2 Sf6 5.0-0 Le7 6.Sc3 | 25 | +0,3 |
| 3...b5 4.a4: angenommen | 1.Sf3 d5 2.c4 dxc4 3.e3 b5 4.a4 c6 5.axb5 cxb5 6.Sc3 Ld7 7.Se5 | 25 | +1,8 |
| 3...dxe3 4.fxe3: Vorstoß | 1.Sf3 d5 2.c4 d4 3.e3 dxe3 4.fxe3 Sf6 5.d4 Lg4 6.Db3 c5 7.Sc3 | 22 | +0,8 |
| 3...Sc6 4.Lxc4: angenommen | 1.Sf3 d5 2.c4 dxc4 3.e3 Sc6 4.Lxc4 Sf6 5.d4 e6 6.0-0 Ld6 7.e4 | 15 | +0,6 |

</details>

<a id="erg-scandinavian-white-w"></a>
<details>
<summary><b>Scandinavian Defense</b>, Weiß: 5 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 4...c6 5.Sf3 (Übergang) | 1.e4 d5 2.exd5 Dxd5 3.Sc3 Da5 4.d4 c6 5.Sf3 Sf6 6.Lc4 → weiter wie Scandinavian Defense, „3...Da5 mit Lc4 und Ld2“ | 11 | +0,5 |
| 3...De6+ 4.Le2 | 1.e4 d5 2.exd5 Dxd5 3.Sc3 De6+ 4.Le2 Sc6 5.d4 Dg6 6.Sb5 Sb4 7.Sxc7+ | 8 | +3,5 |
| 3...De5+ 4.Le2 | 1.e4 d5 2.exd5 Dxd5 3.Sc3 De5+ 4.Le2 Lg4 5.d4 Lxe2 6.Sgxe2 Da5 7.0-0 Sc6 8.d5 | 7 | +2,3 |
| 4...e6 5.Sf3: Valencia-Variante | 1.e4 d5 2.exd5 Dxd5 3.Sc3 Dd8 4.d4 e6 5.Sf3 Sf6 6.Ld3 Le7 7.0-0 0-0 8.Te1 | 5 | +0,5 |
| 3...Dc6?? 4.Lb5: Dame gefesselt (Falle, 1 %) | 1.e4 d5 2.exd5 Dxd5 3.Sc3 Dc6 4.Lb5 Dxb5 5.Sxb5 | < 1 | +6,7 |

</details>

<a id="erg-scotch-w"></a>
<details>
<summary><b>Scotch Game</b>, Weiß: 13 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 4...dxc3 5.Sxc3: Göring-Gambit, Hauptvariante | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.c3 dxc3 5.Sxc3 Lb4 6.Ld3 Sge7 7.0-0 | 149 | −0,1 |
| 4...Sxd4 5.Dxd4: Lolli-Variante | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Sxd4 Sxd4 5.Dxd4 d6 6.Sc3 Sf6 7.Lg5 Le7 8.0-0-0 0-0 9.e5 | 92 | +0,7 |
| 4...Lc5 5.c3: Haxo-Gambit (auch in Scotch Game: Scotch Gambit) | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Lc5 5.c3 dxc3 6.Lxf7+ Kxf7 7.Dd5+ Ke8 8.Dh5+ g6 9.Dxc5 | 45 | +1,4 |
| 4...h6 5.Sxd4: Schottisches Gambit (auch in Scotch Game: Scotch Gambit) | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 h6 5.Sxd4 Sxd4 6.Dxd4 d6 7.Sc3 Sf6 8.e5 | 38 | +1,2 |
| 5...d6 6.Lc4 (Übergang) | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.c3 dxc3 5.Sxc3 d6 6.Lc4 → weiter wie Danish Gambit, „4...d6: nur ein Bauer“ | 31 | −0,1 |
| 5...bxc6 6.Ld3: Klassisch | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Sxd4 Lc5 5.Sxc6 bxc6 6.Ld3 d6 7.0-0 Sf6 8.Lg5 h6 9.Ld2 | 28 | 0,0 |
| 4...d6 5.Sxd4: Schottisches Gambit (auch in Scotch Game: Scotch Gambit) | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 d6 5.Sxd4 Sxd4 6.Dxd4 Sf6 7.0-0 Le7 8.Sc3 0-0 9.h3 | 26 | +0,4 |
| 5...Sf6 6.e5: Göring-Gambit | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.c3 dxc3 5.Sxc3 Sf6 6.e5 Sg4 7.De2 | 24 | +0,4 |
| 5...Lc5 6.Lc4: Göring-Gambit | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.c3 dxc3 5.Sxc3 Lc5 6.Lc4 d6 7.Db3 De7 8.0-0 | 14 | +1,2 |
| 5...c5 6.De5+: Lolli-Variante | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Sxd4 Sxd4 5.Dxd4 c5 6.De5+ De7 7.Dxe7+ Lxe7 8.Sc3 | 14 | +1,4 |
| 4...Df6 5.Le3 (Übergang) | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Sxd4 Df6 5.Le3 Lc5 6.c3 → weiter wie Scotch Game, „Klassisch 5.Le3 Df6“ | 12 | +0,2 |
| 3...Sf6 4.dxe5 | 1.e4 e5 2.Sf3 Sc6 3.d4 Sf6 4.dxe5 Sxe4 5.Lc4 Lc5 6.Dd5 Lxf2+ 7.Kf1 0-0 8.Dxe4 | 11 | +4,6 |
| 6...De7? 7.Le3 (Falle, 31 %) | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Sxd4 Sxd4 5.Dxd4 Sf6 6.e5 De7 7.Le3 Sg8 8.Sc3 | 6 | +3,5 |

</details>

<a id="erg-sicilian-alapin-w"></a>
<details>
<summary><b>Sicilian Defense: Alapin Variation</b>, Weiß: 4 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2...Sc6 3.d4 cxd4 4.cxd4: Alapin-Variante | 1.e4 c5 2.c3 Sc6 3.d4 cxd4 4.cxd4 d5 5.e5 Lf5 6.Sf3 e6 7.Ld3 Lxd3 8.Dxd3 | 45 | +0,2 |
| 2...d6 3.d4 cxd4 4.cxd4: Alapin-Variante | 1.e4 c5 2.c3 d6 3.d4 cxd4 4.cxd4 Sf6 5.Sc3 g6 6.Sf3 Lg7 7.Lc4 0-0 8.0-0 | 19 | +0,1 |
| 2...e6 3.d4 cxd4 4.cxd4: Alapin-Variante | 1.e4 c5 2.c3 e6 3.d4 cxd4 4.cxd4 d5 5.e5 Sc6 6.Sf3 Sge7 7.Sc3 Sf5 8.Lb5 | 13 | +0,4 |
| 4...e6 5.Sf3 (Übergang) | 1.e4 c5 2.c3 Sc6 3.d4 cxd4 4.cxd4 e6 5.Sf3 d5 6.e5 → weiter wie French Defense: Advance Variation | 12 | +0,5 |

</details>

<a id="erg-smith-morra-w"></a>
<details>
<summary><b>Smith-Morra Gambit</b>, Weiß: 6 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 4...e6 5.Sf3 (Übergang) | 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Sxc3 e6 5.Sf3 Sc6 6.Lc4 → weiter wie Smith-Morra Gambit, „4...Sc6 5...e6“ | 21 | −0,2 |
| 3...Sc6 4.cxd4: Smith-Morra-Gambit | 1.e4 c5 2.d4 cxd4 3.c3 Sc6 4.cxd4 d5 5.e5 Lf5 6.Sf3 e6 7.Ld3 Lxd3 8.Dxd3 | 10 | +0,2 |
| 6...Sf6 7.e5 Sxe5? 8.Sxe5: Dame weg (Falle, 7 %) | 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Sxc3 Sc6 5.Sf3 d6 6.Lc4 Sf6 7.e5 Sxe5 8.Sxe5 dxe5 9.Lxf7+ Kxf7 10.Dxd8 | < 3 | +7,0 |
| 6...Sf6 7.e5 dxe5 8.Dxd8+ und Sb5 | 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Sxc3 Sc6 5.Sf3 d6 6.Lc4 Sf6 7.e5 dxe5 8.Dxd8+ Sxd8 9.Sb5 Tb8 10.Sxe5 | 3 | +0,6 |
| 7...e6? 8.Sb5 (Falle, 39 %) | 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Sxc3 Sc6 5.Sf3 g6 6.Lc4 Lg7 7.0-0 e6 8.Sb5 | 3 | +2,3 |
| 6...e6? 7.Sb5 (Falle, 29 %) | 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Sxc3 g6 5.Sf3 Lg7 6.Lc4 e6 7.Sb5 | 2 | +2,2 |

</details>

<a id="erg-trompowsky-w"></a>
<details>
<summary><b>Trompowsky Attack</b>, Weiß: 7 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 3...Le7 4.e5: großes Zentrum | 1.d4 Sf6 2.Lg5 e6 3.e4 Le7 4.e5 Sd5 5.Lxe7 Dxe7 6.c4 Sb6 7.Sc3 | 30 | +0,5 |
| 3...Le7 4.e3: Klassisch | 1.d4 Sf6 2.Lg5 e6 3.Sf3 Le7 4.e3 0-0 5.Ld3 d5 6.0-0 b6 7.c4 | 19 | +0,2 |
| 2...h6 3.Lxf6 | 1.d4 Sf6 2.Lg5 h6 3.Lxf6 exf6 4.e3 d5 5.c4 dxc4 6.Lxc4 Ld6 7.Sc3 | 13 | +0,1 |
| 5...Sxe7 6.Ld3: großes Zentrum | 1.d4 Sf6 2.Lg5 e6 3.e4 Le7 4.e5 Sd5 5.Lxe7 Sxe7 6.Ld3 | 12 | +0,3 |
| 2...d6 3.Lxf6 | 1.d4 Sf6 2.Lg5 d6 3.Lxf6 exf6 4.e3 Le7 5.Sf3 Sd7 6.c4 f5 7.Sc3 | 9 | 0,0 |
| 4...Ld6 5.c4 | 1.d4 Sf6 2.Lg5 d5 3.Lxf6 exf6 4.e3 Ld6 5.c4 c6 6.cxd5 cxd5 7.Sc3 | 8 | +0,1 |
| 3...gxf6 4.e3 | 1.d4 Sf6 2.Lg5 d5 3.Lxf6 gxf6 4.e3 e5 5.Sf3 Sc6 6.c4 dxc4 7.d5 | 8 | +0,1 |

</details>

<a id="erg-vienna-gambit-w"></a>
<details>
<summary><b>Vienna Gambit</b>, Weiß: 6 Linien</summary>

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2...d6 3.Lc4 (auch in Vienna Game) | 1.e4 e5 2.Sc3 d6 3.Lc4 Sf6 4.d3 Le7 5.f4 exf4 6.Lxf4 0-0 7.Sf3 Lg4 8.a4 | 46 | +0,3 |
| 4...Lb4 5.Se2: Hromádka-Variante (auch in Vienna Game) | 1.e4 e5 2.Sc3 Sc6 3.Lc4 Sf6 4.d3 Lb4 5.Se2 d6 6.0-0 Lg4 7.h3 | 18 | +0,8 |
| 2...Lb4 3.Lc4 (auch in Vienna Game) | 1.e4 e5 2.Sc3 Lb4 3.Lc4 Lxc3 4.bxc3 Sf6 5.d3 0-0 6.Sf3 d6 7.h3 | 17 | +0,1 |
| 2...c6 3.d4 | 1.e4 e5 2.Sc3 c6 3.d4 exd4 4.Dxd4 Sf6 5.e5 Sd5 6.Sxd5 | 15 | +2,4 |
| Würzburger Falle 5.d3 Dh4+? 6.g3 | 1.e4 e5 2.Sc3 Sf6 3.f4 d5 4.fxe5 Sxe4 5.d3 Dh4+ 6.g3 Sxg3 7.Sf3 Dh5 8.Sxd5 Lg4 9.Sf4 Lxf3 10.Sxh5 Lxd1 11.hxg3 Lxc2 12.b3 | 9 | +1,9 |
| 6...Lb6? 7.Dxg7 (Falle, 16 %) (auch in Vienna Game) | 1.e4 e5 2.Sc3 Sc6 3.Lc4 Lc5 4.Dg4 Df6 5.Sd5 Dxf2+ 6.Kd1 Lb6 7.Dxg7 | 3 | +6,4 |

</details>

## Kür: beliebte Systeme zum Selberwählen

<a id="neu-hippopotamus"></a>
<details>
<summary><b>Hippopotamus Defense</b> (Nilpferd (Hippopotamus)), Schwarz: 4 Linien</summary>

Ein Aufbau gegen alles: ...g6, ...b6, ...d6, ...e6, dann der passende Hebel.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Gegen c4 und e4: ...e6, ...Se7, ...0-0 | 1.d4 g6 2.c4 Lg7 3.Sc3 d6 4.e4 e6 5.Sf3 Se7 6.Le2 b6 7.0-0 Lb7 8.Le3 Sd7 | < 11 | −1,0 |
| Gegen Sf3 und Lc4: abwarten, dann ...g5 oder ...c5 | 1.e4 g6 2.d4 Lg7 3.Sf3 d6 4.Lc4 e6 5.0-0 Se7 6.Te1 h6 7.Sc3 a6 8.a4 b6 9.Le3 Lb7 10.Dd2 Sd7 | < 9 | −0,9 |
| Gegen Le3, Dd2 und lange Rochade: ...b5 | 1.e4 g6 2.d4 Lg7 3.Sc3 d6 4.Le3 a6 5.Dd2 Sd7 6.0-0-0 b5 7.f3 Lb7 8.h4 h5 | < 7 | −0,9 |
| Gegen f4: ...e6, ...Se7 und ...b6 | 1.e4 g6 2.d4 Lg7 3.Sc3 d6 4.f4 e6 5.Sf3 Se7 6.Ld3 Sd7 7.0-0 b6 8.Le3 Lb7 | < 5 | −1,0 |

</details>

<a id="neu-scandinavian-gambits"></a>
<details>
<summary><b>Scandinavian Defense: Portuguese and Icelandic Gambit</b> (Portugiesisches und Isländisches Gambit), Schwarz: 9 Linien</summary>

...Lg4 oder ...e6 im Skandinavischen: Bauer für Entwicklung.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 4.Le2 Lxe2: Wuss-Variante | 1.e4 d5 2.exd5 Sf6 3.d4 Lg4 4.Le2 Lxe2 5.Sxe2 Dxd5 6.0-0 Sc6 7.Sbc3 Dh5 8.d5 0-0-0 9.Sf4 Df5 | 77 | +0,8 |
| 5.Sf3 De7 | 1.e4 d5 2.exd5 Sf6 3.c4 e6 4.dxe6 Lxe6 5.Sf3 De7 6.Le2 Lxc4 7.d3 La6 | 14 | +0,1 |
| 4.Sf3 Dxd5: Klassisch | 1.e4 d5 2.exd5 Sf6 3.d4 Lg4 4.Sf3 Dxd5 5.Le2 Sc6 6.c4 Dh5 7.d5 0-0-0 8.Da4 Se5 | 14 | −0,5 |
| 5.d3 De7 | 1.e4 d5 2.exd5 Sf6 3.c4 e6 4.dxe6 Lxe6 5.d3 De7 6.Le2 Sc6 7.Sf3 0-0-0 8.0-0 Lxc4 | 12 | +0,1 |
| 5.Sc3 De7 | 1.e4 d5 2.exd5 Sf6 3.c4 e6 4.dxe6 Lxe6 5.Sc3 De7 6.Le2 Sc6 7.Sf3 Lxc4 8.d3 0-0-0 | 10 | +0,1 |
| 5.Dxe2 Dxd5: Wuss-Variante | 1.e4 d5 2.exd5 Sf6 3.d4 Lg4 4.Le2 Lxe2 5.Dxe2 Dxd5 6.Sf3 Sc6 7.c4 De4 8.Le3 e5 | 8 | −1,0 |
| 6.Lb2? Se4 (Falle, 45 %) | 1.e4 d5 2.exd5 Sf6 3.c4 e6 4.dxe6 Lxe6 5.b3 Lc5 6.Lb2 Se4 7.d4 Lb4+ 8.Ke2 Dh4 | 5 | +5,8 |
| 8.d5? Sb4 (Falle) | 1.e4 d5 2.exd5 Sf6 3.d4 Lg4 4.f3 Lf5 5.c4 e6 6.dxe6 Sc6 7.exf7+ Kxf7 8.d5 Sb4 | < 5 | +3,6 |
| 8.De3? 0-0 (Falle) | 1.e4 d5 2.exd5 Sf6 3.c4 e6 4.dxe6 Lxe6 5.d4 Lb4+ 6.Sc3 Se4 7.Dd3 Lf5 8.De3 0-0 | < 4 | +3,9 |

</details>

<a id="neu-shilling-rousseau"></a>
<details>
<summary><b>Italian Game: Blackburne-Shilling and Rousseau Gambit</b> (Shilling und Rousseau), Schwarz: 9 Linien</summary>

Zwei freche Antworten auf 3.Lc4: 3...Sd4 und 3...f5.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 4.Sxd4 exd4 | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sd4 4.Sxd4 exd4 5.d3 d6 6.0-0 Sf6 7.Lg5 Le7 8.Sd2 0-0 | 161 | −0,5 |
| 4.d3 Sf6 | 1.e4 e5 2.Sf3 Sc6 3.Lc4 f5 4.d3 Sf6 5.Lg5 Lc5 6.Sc3 Lb4 7.0-0 Lxc3 8.bxc3 fxe4 | 161 | −0,7 |
| 4.exf5 e4 | 1.e4 e5 2.Sf3 Sc6 3.Lc4 f5 4.exf5 e4 5.Sg1 d5 6.Lb5 Lxf5 7.Lxc6+ bxc6 8.d3 Sf6 9.dxe4 Sxe4 | 54 | +2,6 |
| 4.Sxe5? Dg5 (Falle, 25 %) | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sd4 4.Sxe5 Dg5 5.Lxf7+ Kd8 6.Sg4 Sh6 7.c3 Sc2+ 8.Dxc2 Dxg4 | 39 | +1,7 |
| 4.Sxe5? Dg5 5.Sxf7: ersticktes Matt auf f3 (Falle, 25 %) | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sd4 4.Sxe5 Dg5 5.Sxf7 Dxg2 6.Tf1 Dxe4+ 7.Le2 Sf3# | 39 | Matt |
| 4.d4 fxe4 | 1.e4 e5 2.Sf3 Sc6 3.Lc4 f5 4.d4 fxe4 5.Sxe5 d5 6.Lb5 Dd6 7.Lf4 a6 8.Lxc6+ bxc6 | 22 | −1,2 |
| 4.c3 Sxf3+ | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sd4 4.c3 Sxf3+ 5.Dxf3 Sf6 6.d4 d6 7.Lg5 Le7 8.0-0 0-0 | 17 | −0,3 |
| 4.0-0 Sxf3+ | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sd4 4.0-0 Sxf3+ 5.Dxf3 Df6 6.Db3 Lc5 7.Sc3 c6 8.a4 d6 | 14 | −0,2 |
| 7.d3? Sd4 (Falle, 44 %) | 1.e4 e5 2.Sf3 Sc6 3.Lc4 f5 4.exf5 e4 5.De2 De7 6.Sg1 Sf6 7.d3 Sd4 8.Dd1 Sxc2+ | 6 | +5,0 |

</details>

<a id="neu-sicilian-taimanov"></a>
<details>
<summary><b>Sicilian Defense: Taimanov and Kan</b> (Taimanow und Kan), Schwarz: 11 Linien</summary>

...e6 mit ...Sc6 oder ...a6: flexibel, wenig Zwangstheorie.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 5.Sc3 Dc7: Bastrikow-Variante | 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 Sc6 5.Sc3 Dc7 6.Le3 a6 7.Le2 Sf6 8.0-0 Lb4 9.Sa4 b5 | 132 | −0,6 |
| 3.c3 d5 | 1.e4 c5 2.Sf3 e6 3.c3 d5 4.exd5 exd5 5.d4 Sf6 6.Lb5+ Sc6 7.0-0 Le7 8.Te1 0-0 | 41 | −0,1 |
| 3.Sc3 Sc6 (Übergang) | 1.e4 c5 2.Sf3 e6 3.Sc3 Sc6 4.d4 cxd4 5.Sxd4 Dc7 → weiter wie Sicilian Defense: Taimanov and Kan | 34 | −0,6 |
| 5.Sxc6 bxc6 | 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 Sc6 5.Sxc6 bxc6 6.Sc3 d5 7.exd5 cxd5 8.Lb5+ Ld7 9.Lxd7+ Dxd7 10.0-0 Sf6 11.Lg5 Le7 | 33 | +0,7 |
| 5.c4 Dc7: Réti-Variante | 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 a6 5.c4 Dc7 6.Sc3 Sf6 7.Le3 Lb4 8.Db3 Lc5 9.Sa4 d6 | 23 | −0,4 |
| 5.Ld3 Sf6: Moderne Variante | 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 a6 5.Ld3 Sf6 6.0-0 Dc7 7.Sc3 Sc6 8.Sxc6 bxc6 9.De2 d5 | 16 | −0,5 |
| 5.Le3 Sf6 | 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 Sc6 5.Le3 Sf6 6.Sc3 Lb4 7.f3 d5 8.exd5 Sxd5 9.Sxc6 bxc6 | 10 | +0,9 |
| 6.Le2 Sf6: Springervariante | 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 a6 5.Sc3 Dc7 6.Le2 Sf6 7.0-0 Lb4 8.Dd3 Sc6 9.Sxc6 bxc6 | 10 | −0,5 |
| 6.Sdb5 Db8: Bastrikow-Variante | 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 Sc6 5.Sc3 Dc7 6.Sdb5 Db8 7.Le3 a6 8.Sd4 Sf6 9.f4 Lb4 | 9 | −0,3 |
| 6.Ld3 d5 | 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 Sc6 5.Sxc6 bxc6 6.Ld3 d5 7.exd5 cxd5 8.0-0 Sf6 9.Lg5 Le7 | 9 | +0,2 |
| 9.Ld3? e5 (Falle) | 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 a6 5.Sc3 Dc7 6.Le3 Sf6 7.f3 Lb4 8.Dd2 d5 9.Ld3 e5 | < 9 | +2,7 |

</details>

<a id="neu-sicilian-dragon"></a>
<details>
<summary><b>Sicilian Defense: Dragon Variation</b> (Drachen), Schwarz: 7 Linien</summary>

...g6 und ...Lg7: Wettlauf gegen den Jugoslawischen Angriff.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 6.Le3 Lg7: Jugoslawischer Angriff, Moderne Variante | 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Le3 Lg7 7.f3 0-0 8.Dd2 Sc6 9.0-0-0 d5 10.exd5 Sxd5 11.Sxc6 bxc6 12.Ld4 Lxd4 13.Dxd4 Db6 | 117 | −0,3 |
| 3.Sc3 Sf6 (Übergang) | 1.e4 c5 2.Sf3 d6 3.Sc3 Sf6 4.d4 cxd4 5.Sxd4 g6 → weiter wie Sicilian Defense: Dragon Variation | 23 | −0,5 |
| 6.Lc4 Lg7 | 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Lc4 Lg7 7.0-0 0-0 8.Te1 Sc6 9.Sxc6 bxc6 10.h3 a5 | 16 | 0,0 |
| 6.Lg5 Lg7 | 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Lg5 Lg7 7.Dd2 h6 8.Lh4 Sc6 9.Sb3 a6 10.f4 Le6 | 14 | −0,1 |
| 6.Le2 Lg7: Batterie-Variante | 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Le2 Lg7 7.Le3 0-0 8.0-0 Sc6 9.Dd2 Sg4 10.Lxg4 Lxg4 | 10 | −0,1 |
| 6.Ld3 Lg7 | 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Ld3 Lg7 7.0-0 0-0 8.Le3 Sg4 9.Dd2 Sxe3 10.Dxe3 Db6 | 8 | +0,5 |
| 6.Lb5+ Ld7 | 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Lb5+ Ld7 7.Lxd7+ Sbxd7 8.0-0 Lg7 9.Te1 0-0 10.a4 Tc8 | 5 | +0,2 |

</details>

<a id="neu-stafford-gambit"></a>
<details>
<summary><b>Petrov's Defense: Stafford Gambit</b> (Stafford-Gambit), Schwarz: 12 Linien</summary>

3...Sc6 im Russischen: Bauer gegen viele Fallen.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 4.Sxc6 dxc6: Stafford angenommen | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.d3 Lc5 6.Le2 h5 7.c3 Sg4 8.d4 Ld6 | 114 | −2,6 |
| 5.e5 Se4: Stafford angenommen | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.e5 Se4 6.d4 c5 7.c3 cxd4 | 15 | −1,2 |
| 6.Lc4? Sg4 (Falle, 34 %) | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.Sc3 Lc5 6.Lc4 Sg4 7.0-0 Dh4 8.h3 Lxf2+ | 10 | +3,0 |
| 4.Sf3 Sxe4 | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sf3 Sxe4 5.De2 De7 6.d3 Sf6 7.Dxe7+ Lxe7 | 8 | +0,1 |
| 4.d4 Sxe5 | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.d4 Sxe5 5.dxe5 Sxe4 6.Ld3 Sc5 7.0-0 d6 | 7 | −0,1 |
| 6.h3 Dd4: Stafford angenommen | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.Sc3 Lc5 6.h3 Dd4 7.Df3 Le6 8.d3 0-0-0 | 6 | −1,9 |
| 6.h3 Lxf2+: Stafford angenommen | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.d3 Lc5 6.h3 Lxf2+ 7.Kxf2 Sxe4+ 8.Kg1 Dd4+ | 5 | 0,0 |
| 6.d3 Sg4: Stafford angenommen | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.Sc3 Lc5 6.d3 Sg4 7.Le3 Sxe3 8.fxe3 Lxe3 9.Df3 Lh6 | 5 | +0,7 |
| 6.Le3 Lxe3: Stafford angenommen | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.d3 Lc5 6.Le3 Lxe3 7.fxe3 Sg4 8.Df3 Dg5 9.Df4 Db5 | 4 | −1,2 |
| 5.e5 Se4 6.d3? Lc5 (Falle, 26 %) | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.e5 Se4 6.d3 Lc5 7.dxe4 Lxf2+ 8.Ke2 Lg4+ 9.Kxf2 Dxd1 | 4 | +6,0 |
| 5.d3 Lc5 6.Lg5? Sxe4: Matt auf g4 (Falle, 11 %) | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.d3 Lc5 6.Lg5 Sxe4 7.Lxd8 Lxf2+ 8.Ke2 Lg4# | 4 | Matt |
| 5.d3 Lc5 6.Le2 h5 7.0-0 Sg4 8.h3 Dd6 9.hxg4?? Matt auf der h-Linie (Falle) | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 Sc6 4.Sxc6 dxc6 5.d3 Lc5 6.Le2 h5 7.0-0 Sg4 8.h3 Dd6 9.hxg4 hxg4 10.g3 Dxg3# | < 2 | Matt |

</details>

<a id="neu-sicilian-accelerated-dragon"></a>
<details>
<summary><b>Sicilian Defense: Accelerated Dragon</b> (Beschleunigter Drache), Schwarz: 8 Linien</summary>

...g6 vor ...d6: spart ein Tempo für ...d5.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 5.Sc3 Lg7: Moderne Variante | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.f3 0-0 8.Dd2 d5 9.Sxc6 bxc6 10.e5 Se8 | 114 | +1,2 |
| 5.Sxc6 bxc6: Abtausch | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sxc6 bxc6 6.Sc3 Lg7 7.Ld2 Sf6 8.Ld3 0-0 9.0-0 d5 | 27 | +0,2 |
| 5.c4 Sf6: Maróczy-Bindung | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.c4 Sf6 6.Sc3 d6 7.Le2 Sxd4 8.Dxd4 Lg7 9.0-0 0-0 | 12 | −0,4 |
| 7.f3 0-0 8.Lc4? Db6: Doppelangriff auf b2 und d4 | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.f3 0-0 8.Lc4 Db6 9.Lb3 Sxe4 10.Sd5 Da5+ 11.c3 Sc5 | 11 | +0,1 |
| 7.Lc4 0-0: Jugoslawischer Angriff, Hauptvariante | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.Lc4 0-0 8.Lb3 d6 9.f3 Ld7 10.Dd2 Sxd4 | 8 | −0,2 |
| 6.Dd4 Sf6: Abtausch | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sxc6 bxc6 6.Dd4 Sf6 7.e5 Sd5 8.e6 Sf6 9.exf7+ Kxf7 10.Lc4+ d5 11.Lb3 e5 | 7 | +1,2 |
| 5.Lc4 Lg7 | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Lc4 Lg7 6.Sxc6 bxc6 7.0-0 Sf6 8.Sc3 Dc7 9.Te1 d6 | 5 | −0,1 |
| 7.Le2 0-0: Moderne Variante | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.Le2 0-0 8.0-0 d5 9.exd5 Sxd5 10.Sxd5 Dxd5 11.Lf3 Da5 | 5 | −0,3 |

</details>

<a id="neu-sicilian-sveshnikov"></a>
<details>
<summary><b>Sicilian Defense: Sveshnikov and Kalashnikov</b> (Sweschnikow und Kalaschnikow), Schwarz: 10 Linien</summary>

...e5 vertreibt den Springer: aktive Figuren für das Feld d5.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 5.Sxc6 bxc6 | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 e5 5.Sxc6 bxc6 6.Sc3 Sf6 7.Lc4 Lb4 8.Lg5 0-0 9.0-0 h6 10.Lh4 g5 | 114 | +0,1 |
| 6.Sdb5 d6: Sweschnikow | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 e5 6.Sdb5 d6 7.Lg5 a6 8.Sa3 b5 9.Sd5 Le7 10.Lxf6 Lxf6 11.c3 Lg5 12.Sc2 0-0 | 84 | −0,4 |
| 5.Sb5 d6: Kalaschnikow-Variante | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 e5 5.Sb5 d6 6.S1c3 a6 7.Sa3 b5 8.Sd5 Sf6 | 38 | −0,4 |
| 3.Sc3 Sf6 (Übergang) | 1.e4 c5 2.Sf3 Sc6 3.Sc3 Sf6 4.d4 cxd4 5.Sxd4 e5 → weiter wie Sicilian Defense: Sveshnikov and Kalashnikov | 25 | −0,3 |
| 5.Sxc6 bxc6 (Übergang) | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sf6 5.Sxc6 bxc6 6.Sc3 e5 → weiter wie Sicilian Defense: Sveshnikov and Kalashnikov | 23 | 0,0 |
| 6.Sxc6 bxc6: Abtausch | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 e5 6.Sxc6 bxc6 7.Lc4 Lb4 8.Lg5 0-0 9.Df3 Le7 10.Td1 h6 | 15 | 0,0 |
| 6.Sb3 Lb4: Schlechter-Variante | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 e5 6.Sb3 Lb4 7.Ld3 d5 8.exd5 Sxd5 9.Ld2 Sxc3 10.Lxc3 Lxc3+ | 12 | +0,3 |
| 7.Sd5 Sxd5 | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 e5 6.Sdb5 d6 7.Sd5 Sxd5 8.exd5 Sb8 9.c4 Le7 10.Ld3 0-0 | 8 | −0,3 |
| 6.Sf3 Lb4: Rückzug | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 e5 6.Sf3 Lb4 7.Ld3 d5 8.exd5 Sxd5 9.0-0 Lxc3 10.bxc3 0-0 | 7 | 0,0 |
| 6.Sf5 d5 | 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 e5 6.Sf5 d5 7.exd5 Lxf5 8.dxc6 Dxd1+ 9.Sxd1 bxc6 10.Se3 Lg6 | 6 | 0,0 |

</details>

<a id="neu-caro-kann-botvinnik-carls"></a>
<details>
<summary><b>Caro-Kann Defense: Advance, Botvinnik-Carls Defense</b> (Caro-Kann, 3.e5 c5), Schwarz: 7 Linien</summary>

Zentrum sofort angreifen statt 3...Lf5.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 4.c3 Sc6 | 1.e4 c6 2.d4 d5 3.e5 c5 4.c3 Sc6 5.Sf3 cxd4 6.cxd4 Lg4 7.Le2 e6 8.0-0 Sge7 9.Sc3 Sf5 | 112 | 0,0 |
| 4.Sf3 cxd4 | 1.e4 c6 2.d4 d5 3.e5 c5 4.Sf3 cxd4 5.Sxd4 Sc6 6.Sxc6 bxc6 7.Ld3 e6 8.Sd2 Se7 | 22 | −0,3 |
| 4.dxc5 Sc6 | 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 Sc6 5.Sf3 Lg4 6.Lb5 Da5+ 7.Sc3 e6 8.Ld2 Dc7 | 17 | −0,4 |
| 5.Lb5 cxd4 | 1.e4 c6 2.d4 d5 3.e5 c5 4.c3 Sc6 5.Lb5 cxd4 6.cxd4 Lf5 7.Sc3 e6 8.Sge2 Se7 | 11 | −0,4 |
| 5.Dxd4 Sc6 | 1.e4 c6 2.d4 d5 3.e5 c5 4.Sf3 cxd4 5.Dxd4 Sc6 6.Lb5 e6 7.Sc3 Se7 8.0-0 a6 | 9 | −0,1 |
| 7.Lb5 e6 | 1.e4 c6 2.d4 d5 3.e5 c5 4.c3 Sc6 5.Sf3 cxd4 6.cxd4 Lg4 7.Lb5 e6 8.0-0 Se7 | 7 | +0,1 |
| 7.Le3 e6 | 1.e4 c6 2.d4 d5 3.e5 c5 4.c3 Sc6 5.Sf3 cxd4 6.cxd4 Lg4 7.Le3 e6 8.Le2 Sge7 | 5 | +0,2 |

</details>

<a id="neu-qga-black"></a>
<details>
<summary><b>Queen's Gambit Accepted</b> (Angenommenes Damengambit), Schwarz: 8 Linien</summary>

2...dxc4 und Gegenstoß ...e5: Bauer zurück, freies Spiel.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 3.Sc3 e5 | 1.d4 d5 2.c4 dxc4 3.Sc3 e5 4.d5 Sf6 5.e4 b5 6.Sxb5 Sxe4 7.Lxc4 Lb4+ 8.Kf1 0-0 9.De2 Sd6 | 85 | +1,7 |
| 3.e3 e5: Alte Variante | 1.d4 d5 2.c4 dxc4 3.e3 e5 4.Lxc4 exd4 5.exd4 Sf6 6.Sf3 Ld6 7.0-0 0-0 8.Lg5 h6 9.Lh4 Lg4 | 21 | −0,2 |
| 4.d5 Sf6 (Übergang) | 1.d4 d5 2.c4 dxc4 3.e4 e5 4.d5 Sf6 5.Sc3 b5 → weiter wie Queen's Gambit Accepted | 15 | +0,9 |
| 3.Sf3 Sf6 | 1.d4 d5 2.c4 dxc4 3.Sf3 Sf6 4.Sc3 e6 5.e4 Lb4 6.Lxc4 Sxe4 7.0-0 Sf6 8.Da4+ Sc6 9.Se5 Ld6 | 8 | −0,2 |
| 4.Sf3 exd4: McDonnell-Verteidigung | 1.d4 d5 2.c4 dxc4 3.e4 e5 4.Sf3 exd4 5.Sxd4 c5 6.Sb5 a6 7.Dxd8+ Kxd8 8.S5c3 Sc6 9.Lxc4 Le6 | 7 | −0,1 |
| 6.Lg5 Lc5 | 1.d4 d5 2.c4 dxc4 3.Sc3 e5 4.d5 Sf6 5.e4 b5 6.Lg5 Lc5 7.Sf3 h6 8.Lxf6 Dxf6 9.Sxb5 Db6 | 5 | +1,1 |
| 4.e3 exd4 | 1.d4 d5 2.c4 dxc4 3.Sc3 e5 4.e3 exd4 5.exd4 Sf6 6.Lxc4 Ld6 7.Sf3 0-0 8.0-0 Sc6 9.h3 h6 | 4 | −0,1 |
| 4.dxe5 Dxd1+ | 1.d4 d5 2.c4 dxc4 3.Sc3 e5 4.dxe5 Dxd1+ 5.Sxd1 Sc6 6.Sf3 Le6 7.Ld2 0-0-0 8.Sg5 Sxe5 9.Sxe6 fxe6 | 3 | +0,6 |

</details>

<a id="neu-chigorin"></a>
<details>
<summary><b>Queen's Gambit: Chigorin Defense</b> (Tschigorin-Verteidigung), Schwarz: 7 Linien</summary>

2...Sc6 gegen das Damengambit: Figurendruck statt Bauernkette.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 3.Sc3 dxc4: Modernes Gambit | 1.d4 d5 2.c4 Sc6 3.Sc3 dxc4 4.Sf3 Sf6 5.e4 Lg4 6.d5 Se5 7.Le3 c6 8.dxc6 Dxd1+ | 85 | −0,5 |
| 3.cxd5 Dxd5: Abtausch | 1.d4 d5 2.c4 Sc6 3.cxd5 Dxd5 4.Sf3 e5 5.Sc3 Lb4 6.Ld2 Lxc3 7.Lxc3 e4 8.Sd2 Sf6 | 19 | −0,1 |
| 3.Sf3 Lg4: Hauptvariante | 1.d4 d5 2.c4 Sc6 3.Sf3 Lg4 4.e3 e5 5.dxe5 dxc4 6.Da4 Dd7 7.Lxc4 0-0-0 8.Sc3 a6 | 18 | −0,1 |
| 3.e3 Sf6: Ragozin-Variante | 1.d4 d5 2.c4 Sc6 3.e3 Sf6 4.Sc3 e6 5.Sf3 Lb4 6.Ld2 0-0 7.a3 Lxc3 8.Lxc3 Se7 | 12 | −0,4 |
| 4.d5 Se5 | 1.d4 d5 2.c4 Sc6 3.Sc3 dxc4 4.d5 Se5 5.e4 e6 6.f4 Sd3+ 7.Lxd3 cxd3 8.dxe6 Lxe6 | 8 | +0,3 |
| 4.e3 e5 | 1.d4 d5 2.c4 Sc6 3.Sc3 dxc4 4.e3 e5 5.d5 Sce7 6.Lxc4 Sf6 7.e4 a6 8.h4 b5 | 8 | −0,6 |
| 4.e3 e5: Abtausch | 1.d4 d5 2.c4 Sc6 3.cxd5 Dxd5 4.e3 e5 5.Sc3 Lb4 6.Ld2 Lxc3 7.bxc3 Sf6 8.c4 Dd6 | 5 | −0,5 |

</details>

<a id="neu-ruy-lopez-berlin"></a>
<details>
<summary><b>Ruy Lopez: Berlin Defense</b> (Spanisch, Berliner Verteidigung), Schwarz: 10 Linien</summary>

3...Sf6: sehr solide, dazu Mortimer- und Angelruten-Falle.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 4.0-0 Sxe4 5.d4: Berliner Mauer | 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.0-0 Sxe4 5.d4 Sd6 6.Lxc6 dxc6 7.dxe5 Sf5 8.Dxd8+ Kxd8 9.Sc3 Ke8 10.h3 h5 | 26 | −0,2 |
| Angelrute 4...Sg4 5.h3 h5 6.hxg4? (Falle) | 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.0-0 Sg4 5.h3 h5 6.hxg4 hxg4 7.Se1 Dh4 8.f4 g3 9.Sf3 Dh1# | < 27 | Matt |
| 4.Lxc6 dxc6 | 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.Lxc6 dxc6 5.Sxe5 Dd4 6.Sf3 Dxe4+ 7.De2 Dxe2+ 8.Kxe2 Lg4 9.Te1 0-0-0 10.Kf1 Lxf3 | 19 | +1,5 |
| 5.Te1 Sd6 6.Sxe5: symmetrisch und solide | 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.0-0 Sxe4 5.Te1 Sd6 6.Sxe5 Le7 7.Lf1 Sxe5 8.Txe5 0-0 9.d4 Lf6 10.Te1 Te8 | 17 | −0,2 |
| 4.d3 Lc5: Anti-Berliner 4.d3 | 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.d3 Lc5 5.0-0 d6 6.c3 0-0 7.h3 a6 8.Lxc6 bxc6 | 16 | −0,2 |
| Mortimer-Falle 4.d3 Se7 5.Sxe5? c6 | 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.d3 Se7 5.Sxe5 c6 6.La4 Da5+ | < 17 | +2,7 |
| 4.Sc3 Lc5: Spanischer Vierspringer, Klassisch | 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.Sc3 Lc5 5.Lxc6 dxc6 6.Sxe5 Lxf2+ 7.Kxf2 Dd4+ 8.Ke1 Dxe5 | 12 | +0,1 |
| 6.Lxc6 dxc6: Rio-Variante | 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.0-0 Sxe4 5.Te1 Sd6 6.Lxc6 dxc6 7.Sxe5 Le7 8.d4 0-0 9.c3 Lf6 | 7 | 0,0 |
| 5.d4 Sd6: Berliner Mauer | 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.0-0 Sxe4 5.d4 Sd6 6.Lxc6 dxc6 7.dxe5 Sf5 8.Dxd8+ Kxd8 9.Sc3 Le7 | 6 | −0,3 |
| 5.d3 Ld6 | 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.Lxc6 dxc6 5.d3 Ld6 6.Lg5 h6 7.Lh4 g5 8.Lg3 De7 | 6 | +0,1 |

</details>

<a id="neu-french-winawer"></a>
<details>
<summary><b>French Defense: Winawer Variation</b> (Französisch, Winawer), Schwarz: 8 Linien</summary>

3...Lb4: Doppelbauer gegen Läuferpaar, scharfes Spiel.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 4.e5 c5: Vergifteter Bauer, Hauptvariante (schon in French Defense) | 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.e5 c5 5.a3 Lxc3+ 6.bxc3 Se7 7.Dg4 Dc7 8.Dxg7 Tg8 9.Dxh7 cxd4 10.Se2 Sbc6 | 55 | −0,6 |
| 4.exd5 exd5: verzögerter Abtausch | 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.exd5 exd5 5.Ld2 Sf6 6.Sf3 0-0 7.Le2 Te8 8.0-0 c6 9.Te1 Lf5 | 10 | +0,1 |
| 4.Ld3 dxe4 | 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.Ld3 dxe4 5.Lxe4 Sf6 6.Lf3 0-0 7.Se2 c5 8.0-0 Sc6 9.a3 Lxc3 | 6 | −0,1 |
| 4.Ld2 dxe4: Fingerslip-Variante | 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.Ld2 dxe4 5.Sxe4 Dxd4 6.Sc3 Lxc3 7.Lxc3 Dxd1+ 8.Txd1 f6 9.Lc4 Sc6 | 5 | +0,3 |
| 4.a3 Lxc3+ | 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.a3 Lxc3+ 5.bxc3 dxe4 6.Dg4 Sf6 7.Dxg7 Tg8 8.Dh6 Tg6 9.De3 Sc6 | 4 | −0,1 |
| 7.Sf3 Sbc6: positionell | 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.e5 c5 5.a3 Lxc3+ 6.bxc3 Se7 7.Sf3 Sbc6 8.h4 Da5 9.Ld2 Ld7 | 2 | −0,4 |
| 5.Sf3 Sc6: positionell | 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.e5 c5 5.Sf3 Sc6 6.a3 Lxc3+ 7.bxc3 Da5 8.Ld2 Sge7 9.h4 h6 | 2 | −0,4 |
| 4.Se2 dxe4: Kan-Variante | 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.Se2 dxe4 5.a3 Lxc3+ 6.Sxc3 Sc6 7.Lb5 Se7 8.Lg5 f6 9.Le3 0-0 | 2 | 0,0 |

</details>

<a id="neu-semi-slav"></a>
<details>
<summary><b>Semi-Slav Defense</b> (Halbslawisch), Schwarz: 9 Linien</summary>

...c6 und ...e6: Meraner, Anti-Moskauer und Noteboom-Stellungen.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 4.Sf3 dxc4: Noteboom-Variante | 1.d4 d5 2.c4 e6 3.Sc3 c6 4.Sf3 dxc4 5.a4 Lb4 6.e4 b5 7.axb5 cxb5 8.Ld2 Lxc3 9.Lxc3 Sf6 10.La5 De7 | 49 | +0,7 |
| 4.Sf3 dxc4 5.a4 Lb4: Noteboom mit verbundenen Freibauern | 1.d4 d5 2.c4 e6 3.Sc3 c6 4.Sf3 dxc4 5.a4 Lb4 6.e3 b5 7.Ld2 a5 8.axb5 Lxc3 9.Lxc3 cxb5 10.b3 Lb7 11.bxc4 b4 12.Lb2 Sf6 | 22 | −0,3 |
| 5.Lg5 h6: Anti-Moskauer Gambit | 1.d4 d5 2.c4 c6 3.Sf3 Sf6 4.Sc3 e6 5.Lg5 h6 6.Lh4 dxc4 7.e4 g5 8.Lg3 b5 9.Se5 Sbd7 10.Le2 Lb7 | 8 | −0,2 |
| 4.Lf4 dxc4 | 1.d4 d5 2.c4 e6 3.Sc3 c6 4.Lf4 dxc4 5.a4 Sf6 6.Sf3 Sd5 7.Lg5 Le7 8.Lxe7 Dxe7 9.a5 b5 10.axb6 Sxb6 | 6 | +0,1 |
| 4.cxd5 exd5 | 1.d4 d5 2.c4 e6 3.Sc3 c6 4.cxd5 exd5 5.Sf3 Sf6 6.Lg5 Le7 7.e3 0-0 8.Ld3 h6 9.Lf4 Sh5 10.Le5 Sd7 | 6 | −0,4 |
| 4.e4 dxe4 5.Sxe4 Lb4+ 6.Ld2: Marshall-Gambit angenommen | 1.d4 d5 2.c4 e6 3.Sc3 c6 4.e4 dxe4 5.Sxe4 Lb4+ 6.Ld2 Dxd4 7.Lxb4 Dxe4+ 8.Le2 Sa6 | 5 | −0,2 |
| 5.e3 Sbd7: Meraner Variante | 1.d4 d5 2.c4 c6 3.Sf3 Sf6 4.Sc3 e6 5.e3 Sbd7 6.Ld3 dxc4 7.Lxc4 b5 8.Ld3 a6 9.e4 c5 10.d5 c4 | 1 | −0,3 |
| 5.Lf4 dxc4 | 1.d4 d5 2.c4 c6 3.Sf3 Sf6 4.Sc3 e6 5.Lf4 dxc4 6.a4 Lb4 7.Dc2 b5 8.g4 Sd5 9.Lg5 Le7 10.Lxe7 Dxe7 | < 1 | +0,6 |
| 6.Lxf6 Dxf6: Moskauer Variante | 1.d4 d5 2.c4 c6 3.Sf3 Sf6 4.Sc3 e6 5.Lg5 h6 6.Lxf6 Dxf6 7.e3 Ld6 8.Ld3 dxc4 9.Lxc4 De7 10.e4 e5 | < 1 | −0,3 |

</details>

<a id="neu-caro-kann-tartakower"></a>
<details>
<summary><b>Caro-Kann Defense: Tartakower Variation</b> (Caro-Kann, Tartakower), Schwarz: 6 Linien</summary>

5...exf6: einfache Entwicklung, offene e-Linie, leicht zu lernen.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 6.Sf3 Ld6 | 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Sxf6+ exf6 6.Sf3 Ld6 7.Ld3 0-0 8.0-0 Lg4 9.h3 Lh5 10.c3 Te8 | 26 | −0,2 |
| 6.c3 Ld6 | 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Sxf6+ exf6 6.c3 Ld6 7.Ld3 0-0 8.Dc2 Te8+ 9.Se2 h5 10.Le3 Sd7 | 6 | −0,4 |
| 6.Lc4 Ld6: Forgacs-Variante | 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Sxf6+ exf6 6.Lc4 Ld6 7.Sf3 0-0 8.0-0 Lg4 9.h3 Lh5 10.c3 Te8 | 3 | −0,1 |
| 7.Le2 0-0 | 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Sxf6+ exf6 6.Sf3 Ld6 7.Le2 0-0 8.0-0 Te8 9.Le3 Sd7 | 2 | −0,2 |
| 8.Se2 Te8 | 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Sxf6+ exf6 6.c3 Ld6 7.Ld3 0-0 8.Se2 Te8 9.0-0 Sd7 10.Lf4 Sf8 | 2 | −0,2 |
| 6.Le3 Ld6 | 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Sxf6+ exf6 6.Le3 Ld6 7.Ld3 0-0 8.Se2 Te8 | 1 | −0,3 |

</details>

<a id="neu-bogo-indian"></a>
<details>
<summary><b>Bogo-Indian Defense</b> (Bogo-Indisch), Schwarz: 6 Linien</summary>

3...Lb4+ gegen 3.Sf3, ergänzt Nimzo-Indisch.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 4.Ld2 a5: Wade-Smyslow-Variante | 1.d4 Sf6 2.c4 e6 3.Sf3 Lb4+ 4.Ld2 a5 5.a3 Lxd2+ 6.Dxd2 d5 7.e3 Sbd7 8.Sc3 0-0 | 19 | −0,3 |
| 5.g3 0-0: Wade-Smyslow-Variante | 1.d4 Sf6 2.c4 e6 3.Sf3 Lb4+ 4.Ld2 a5 5.g3 0-0 6.Lg2 d5 7.Dc2 Le7 8.0-0 Sbd7 | < 11 | −0,3 |
| 5.e3 0-0: Wade-Smyslow-Variante | 1.d4 Sf6 2.c4 e6 3.Sf3 Lb4+ 4.Ld2 a5 5.e3 0-0 6.Ld3 d5 7.0-0 dxc4 8.Lxc4 b6 | < 11 | −0,4 |
| 4.Sc3 0-0: Dreispringer | 1.d4 Sf6 2.c4 e6 3.Sf3 Lb4+ 4.Sc3 0-0 5.Lg5 h6 6.Lh4 c5 7.e3 cxd4 8.Sxd4 d5 | 5 | 0,0 |
| 4.Sbd2 b6: Grünfeld-Aufbau | 1.d4 Sf6 2.c4 e6 3.Sf3 Lb4+ 4.Sbd2 b6 5.a3 Lxd2+ 6.Lxd2 Lb7 7.e3 Se4 8.Ld3 Sxd2 | 4 | −0,4 |
| 5.g3 Lb7: Capablanca-Variante | 1.d4 Sf6 2.c4 e6 3.Sf3 Lb4+ 4.Sbd2 b6 5.g3 Lb7 6.Lg2 0-0 7.0-0 Le7 8.b3 d5 | < 4 | −0,2 |

</details>

<a id="neu-ponziani-black"></a>
<details>
<summary><b>Ponziani Opening</b> (Ponziani mit Schwarz), Schwarz: 5 Linien</summary>

3...Sf6 und das Gegenopfer 5...Lc5.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 3...Sf6 4.d4 Sxe4: Vuković-Gambit | 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d4 Sxe4 5.d5 Lc5 6.dxc6 Lxf2+ 7.Ke2 Lb6 8.Dd5 Sf2 9.cxb7 Lxb7 | 15 | +0,6 |
| 4.d3 d5: Jaenisch-Gegenangriff | 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d3 d5 5.exd5 Dxd5 6.Le2 Lf5 7.Sh4 Le6 8.0-0 0-0-0 | 3 | +1,1 |
| 5.dxe5 Lc5: Jaenisch-Gegenangriff | 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d4 Sxe4 5.dxe5 Lc5 6.Le3 Lxe3 7.fxe3 Sg5 8.Sbd2 De7 | 1 | +1,1 |
| 4.Ld3 d5: Jaenisch-Gegenangriff | 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.Ld3 d5 5.exd5 Dxd5 6.Lc2 e4 7.De2 Le6 8.Sd4 Sxd4 | < 1 | +3,4 |
| 4.Lc4 Sxe4: Neumann-Gambit | 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.Lc4 Sxe4 5.d4 d5 6.Lb3 exd4 7.0-0 Lg4 8.h3 Lh5 | < 1 | +1,7 |

</details>

<a id="neu-jobava-london"></a>
<details>
<summary><b>Queen's Pawn Game: Jobava London System</b> (Jobava-London), Weiß: 10 Linien</summary>

Sc3 und Lf4 mit Sb5: schärfer als das normale Londoner System.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 2...Sf6 3.Lf4 | 1.d4 d5 2.Sc3 Sf6 3.Lf4 e6 4.Sb5 Sa6 5.e3 c6 6.Sc3 Sc7 7.Sf3 Ld6 8.Se5 | 454 | +0,6 |
| 2...g6 3.Lf4 | 1.d4 Sf6 2.Sc3 g6 3.Lf4 Lg7 4.e4 d6 5.Dd2 0-0 6.0-0-0 Sbd7 7.Lh6 c5 8.Lxg7 | 50 | +2,1 |
| 2...c6 3.Lf4 | 1.d4 d5 2.Sc3 c6 3.Lf4 Sf6 4.e3 Lf5 5.f3 e6 6.g4 Lg6 7.h4 h5 8.g5 Sfd7 9.Ld3 Lxd3 10.Dxd3 | 40 | −0,1 |
| 3...Lf5 4.f3 | 1.d4 d5 2.Sc3 Sf6 3.Lf4 Lf5 4.f3 e6 5.g4 Lg6 6.h4 h6 7.e3 Ld6 8.Sh3 Lxf4 9.Sxf4 | 39 | +1,1 |
| 2...Lf5 3.Lf4: Alburt-Verteidigung | 1.d4 d5 2.Sc3 Lf5 3.Lf4 e6 4.e3 Ld6 5.Sge2 h6 6.Lxd6 Dxd6 7.Sg3 Lg6 8.Ld3 | 37 | 0,0 |
| 3...a6 4.e3 | 1.d4 d5 2.Sc3 Sf6 3.Lf4 a6 4.e3 e6 5.Sf3 c5 6.Se5 | 34 | −0,3 |
| 4...Ld6 5.Sxd6+ | 1.d4 d5 2.Sc3 Sf6 3.Lf4 e6 4.Sb5 Ld6 5.Sxd6+ cxd6 6.e3 0-0 7.Sf3 Sc6 8.c3 | 20 | +0,2 |
| 3...Ld6 4.e3 | 1.d4 d5 2.Sc3 e6 3.Lf4 Ld6 4.e3 Lxf4 5.exf4 Sf6 6.Sf3 0-0 7.Ld3 Sbd7 8.Se2 | 17 | +0,3 |
| 5...Sxc3? 6.Dxg7 (Falle) | 1.d4 Sf6 2.Sc3 e6 3.e4 Lb4 4.e5 Sd5 5.Dg4 Sxc3 6.Dxg7 Tf8 7.a3 | < 9 | +3,1 |
| 7...Dxd5? 8.Sxc7+ (Falle, 80 %) | 1.d4 d5 2.Sc3 Sc6 3.Lf4 Sf6 4.Sb5 e5 5.Lxe5 Sxe5 6.dxe5 Se4 7.Dxd5 Dxd5 8.Sxc7+ Kd8 9.Sxd5 Le6 10.Td1 | 3 | +4,9 |

</details>

<a id="neu-vienna-game"></a>
<details>
<summary><b>Vienna Game</b> (Wiener Partie mit 3.Lc4), Weiß: 13 Linien</summary>

Lc4, d3 und f4: Angriff ohne Bauernopfer, dazu Dg4- und Dh5-Fallen.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 2...Sc6 3.Lc4: Wiener Hybrid | 1.e4 e5 2.Sc3 Sc6 3.Lc4 Sf6 4.d3 Lc5 5.f4 d6 6.Sf3 Lg4 7.Sa4 Lb6 8.h3 | 427 | +0,5 |
| 2...Sf6 3.Lc4: Spielmann-Angriff | 1.e4 e5 2.Sc3 Sf6 3.Lc4 Lc5 4.d3 d6 5.h3 Le6 6.Lxe6 fxe6 7.Sa4 Lb6 8.Sxb6 | 123 | +0,2 |
| 2...d6 3.Lc4 | 1.e4 e5 2.Sc3 d6 3.Lc4 Sf6 4.d3 Le7 5.f4 exf4 6.Lxf4 0-0 7.Sf3 Lg4 8.a4 | 46 | +0,3 |
| 2...Lc5 3.Sf3: Anderssen-Verteidigung | 1.e4 e5 2.Sc3 Lc5 3.Sf3 d6 4.Lc4 Lg4 5.h3 Lh5 6.g4 Lg6 7.d3 Sc6 8.Lg5 f6 9.Le3 | 40 | +0,1 |
| 4...Lb4 5.Se2: Hromádka-Variante | 1.e4 e5 2.Sc3 Sc6 3.Lc4 Sf6 4.d3 Lb4 5.Se2 d6 6.0-0 Lg4 7.h3 Lh5 8.Sd5 | 18 | +0,8 |
| 3...Lc5 4.Dg4 Df6? 5.Sd5 (Falle, 42 %) | 1.e4 e5 2.Sc3 Sc6 3.Lc4 Lc5 4.Dg4 Df6 5.Sd5 Dxf2+ 6.Kd1 Kf8 7.Sh3 Dd4 8.d3 | 18 | +1,8 |
| 2...Lb4 3.Lc4 | 1.e4 e5 2.Sc3 Lb4 3.Lc4 Lxc3 4.bxc3 Sf6 5.d3 0-0 6.Sf3 d6 7.h3 Le6 8.Lb3 | 17 | +0,2 |
| 3...d6 4.d3: Max-Lange-Verteidigung | 1.e4 e5 2.Sc3 Sc6 3.Lc4 d6 4.d3 Sf6 5.f4 exf4 6.Lxf4 Le7 7.Sf3 | 14 | +0,4 |
| 3...c6 4.Sf3: Stanley-Variante | 1.e4 e5 2.Lc4 Sf6 3.Sc3 c6 4.Sf3 d5 5.exd5 cxd5 6.Lb5+ Ld7 7.Sxe5 | 13 | +0,8 |
| 3.Lc4 Sxe4 4.Dh5 g6? 5.Dxe5+ (Falle) | 1.e4 e5 2.Sc3 Sf6 3.Lc4 Sxe4 4.Dh5 g6 5.Dxe5+ De7 6.Dxe7+ Lxe7 7.Sxe4 | < 9 | +5,7 |
| 6.Sb5 g6 7.Df3 f5 8.Dd5: Turm gegen Angriff | 1.e4 e5 2.Sc3 Sf6 3.Lc4 Sxe4 4.Dh5 Sd6 5.Lb3 Sc6 6.Sb5 g6 7.Df3 f5 8.Dd5 De7 9.Sxc7+ Kd8 10.Sxa8 | < 9 | +0,5 |
| 7...d6? 8.Lg5 (Falle) | 1.e4 e5 2.Sc3 Sc6 3.Lc4 Lc5 4.Dg4 g6 5.Df3 Sf6 6.Sge2 0-0 7.d3 d6 8.Lg5 | < 4 | +5,8 |
| 6...Lb6? 7.Dxg7 (Falle, 16 %) | 1.e4 e5 2.Sc3 Sc6 3.Lc4 Lc5 4.Dg4 Df6 5.Sd5 Dxf2+ 6.Kd1 Lb6 7.Dxg7 d6 8.Sf3 | 3 | +6,5 |

</details>

<a id="neu-kings-indian-attack"></a>
<details>
<summary><b>King's Indian Attack</b> (Königsindischer Angriff), Weiß: 12 Linien</summary>

Immer derselbe Aufbau: Sf3, g3, Lg2, d3, Sbd2, dann e4-e5.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 7.0-0 0-0 8.Te1 b5 9.e5: Königsangriff wie Fischer | 1.e4 e6 2.d3 d5 3.Sd2 Sf6 4.Sgf3 c5 5.g3 Sc6 6.Lg2 Le7 7.0-0 0-0 8.Te1 b5 9.e5 Sd7 10.Sf1 a5 11.h4 b4 12.Lf4 La6 13.Sg5 | 98 | −0,1 |
| 2...Sc6 3.Lg2 (Übergang) | 1.Sf3 d5 2.g3 Sc6 3.Lg2 e5 4.d3 Sf6 5.0-0 → weiter wie King's Indian Attack | 84 | 0,0 |
| 2...Sf6 3.Lg2 | 1.Sf3 d5 2.g3 Sf6 3.Lg2 Sc6 4.0-0 e5 5.d3 Ld6 6.Sbd2 0-0 7.c3 a5 8.e4 | 80 | −0,2 |
| 2...c5 3.Lg2: Französische Struktur | 1.Sf3 d5 2.g3 c5 3.Lg2 Sc6 4.0-0 e5 5.d3 Sf6 6.Sbd2 Ld6 7.e4 0-0 8.exd5 | 60 | −0,1 |
| 2...e6 3.Lg2 | 1.Sf3 d5 2.g3 e6 3.Lg2 Sf6 4.0-0 Le7 5.d3 0-0 6.Sbd2 c5 7.e4 | 30 | 0,0 |
| 2...c6 3.Lg2 | 1.Sf3 d5 2.g3 c6 3.Lg2 Sf6 4.0-0 Lf5 5.d3 e6 6.Sbd2 | 27 | +0,2 |
| 2...Lg4 3.Lg2: Keres-Variante | 1.Sf3 d5 2.g3 Lg4 3.Lg2 Lxf3 4.Lxf3 e6 5.0-0 Sf6 6.d3 | 27 | +0,3 |
| 2...Lf5 3.Lg2 | 1.Sf3 d5 2.g3 Lf5 3.Lg2 e6 4.0-0 Sf6 5.d3 c5 6.Sh4 | 24 | +0,5 |
| 3...c5 4.Sgf3 (Übergang) | 1.e4 e6 2.d3 d5 3.Sd2 c5 4.Sgf3 Sc6 5.g3 Sf6 6.Lg2 → weiter wie King's Indian Attack | 16 | 0,0 |
| 3...dxe4 4.dxe4 | 1.e4 e6 2.d3 d5 3.Sd2 dxe4 4.dxe4 Sf6 5.Sgf3 Lb4 6.e5 Sfd7 7.Ld3 Le7 8.De2 | 13 | +1,2 |
| 3...Sc6 4.g3 (Übergang) | 1.e4 c5 2.Sf3 e6 3.d3 Sc6 4.g3 d5 5.Sbd2 Sf6 6.Lg2 → weiter wie King's Indian Attack | 12 | −0,1 |
| 3...a6 4.g3 | 1.e4 c5 2.Sf3 e6 3.d3 a6 4.g3 b5 5.Lg2 Lb7 6.0-0 Le7 7.Te1 d6 8.d4 | 5 | +0,4 |

</details>

<a id="neu-scotch-gambit"></a>
<details>
<summary><b>Scotch Game: Scotch Gambit</b> (Schottisches Gambit), Weiß: 11 Linien</summary>

4.Lc4 statt zurücknehmen: Entwicklung gegen Bauer.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 4...Sf6 5.e5: Max-Lange-Angriff (schon in Scotch Game) | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Sf6 5.e5 d5 6.Lb5 Se4 7.Sxd4 Ld7 8.Lxc6 bxc6 9.0-0 Lc5 10.f3 | 214 | +0,2 |
| Nakhmanson-Gambit 5.0-0 Sxe4 6.Sc3 | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Sf6 5.0-0 Sxe4 6.Sc3 dxc3 7.Lxf7+ Kxf7 8.Dd5+ Ke8 9.Te1 Le7 10.Txe4 d6 11.Lg5 | 52 | −0,6 |
| 4...Lc5 5.c3: Haxo-Gambit | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Lc5 5.c3 dxc3 6.Lxf7+ Kxf7 7.Dd5+ Ke8 8.Dh5+ g6 9.Dxc5 d6 10.De3 | 45 | +1,3 |
| 4...Lc5 5.c3 dxc3 6.Lxf7+: Läufer zurück mit Angriff | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Lc5 5.c3 dxc3 6.Lxf7+ Kxf7 7.Dd5+ Kf8 8.Dxc5+ | 45 | +1,0 |
| 4...h6 5.Sxd4 | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 h6 5.Sxd4 Sxd4 6.Dxd4 d6 7.Sc3 Sf6 8.e5 | 38 | +1,2 |
| 4...d6 5.Sxd4 | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 d6 5.Sxd4 Sxd4 6.Dxd4 Sf6 7.0-0 Le7 8.Sc3 0-0 9.h3 | 26 | +0,4 |
| 4...Lb4+ 5.c3: Londoner Verteidigung | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Lb4+ 5.c3 dxc3 6.0-0 cxb2 7.Lxb2 Sf6 8.e5 Sg4 9.h3 | 19 | +0,9 |
| 5...Lc5 6.e5: Spielmann-Verteidigung | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Sf6 5.0-0 Lc5 6.e5 Sg4 7.Lf4 0-0 8.h3 | 16 | +0,6 |
| 5...Sf6 6.cxd4: Greco-Gambit | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Lc5 5.c3 Sf6 6.cxd4 Lb4+ 7.Ld2 Lxd2+ 8.Sbxd2 0-0 9.e5 Se8 10.0-0 | 6 | +0,6 |
| 6...Sgxe5? 7.Sxe5 (Falle, 31 %) | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Sf6 5.e5 Sg4 6.0-0 Sgxe5 7.Sxe5 Sxe5 8.Te1 d6 9.f4 | 3 | +4,0 |
| 7...c5? 8.Df4 (Falle, 45 %) | 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Le7 5.Sxd4 Sxd4 6.Dxd4 Sf6 7.e5 c5 8.Df4 | < 1 | +4,2 |

</details>

<a id="neu-sicilian-grand-prix"></a>
<details>
<summary><b>Sicilian Defense: Grand Prix Attack</b> (Grand-Prix-Angriff), Weiß: 8 Linien</summary>

Sc3, f4 und Lb5 oder Lc4: Königsangriff gegen Sizilianisch.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 2...Sc6 3.f4 | 1.e4 c5 2.Sc3 Sc6 3.f4 e6 4.Sf3 d5 5.Lb5 d4 6.Lxc6+ bxc6 7.Se2 Sf6 8.d3 | 160 | +0,8 |
| 2...e6 3.f4 | 1.e4 c5 2.Sc3 e6 3.f4 d5 4.Sf3 d4 5.Se2 Sc6 6.d3 Sf6 7.g3 b5 8.Lg2 | 33 | −0,2 |
| 2...d6 3.f4 | 1.e4 c5 2.Sc3 d6 3.f4 Sc6 4.Sf3 g6 5.Lb5 Ld7 6.0-0 Lg7 7.d3 Sf6 8.De1 | 32 | +0,1 |
| 3...g6 4.Sf3: Grand-Prix-Angriff | 1.e4 c5 2.Sc3 Sc6 3.f4 g6 4.Sf3 Lg7 5.Lb5 Sd4 6.0-0 a6 7.Ld3 d6 8.Sxd4 | 22 | −0,1 |
| 3...a6 4.Sf3 | 1.e4 c5 2.Sc3 e6 3.f4 a6 4.Sf3 b5 5.d3 Lb7 6.g3 d5 7.Lg2 b4 8.Sa4 | 9 | −0,1 |
| 3...Sf6 4.Sf3 | 1.e4 c5 2.Sc3 d6 3.f4 Sf6 4.Sf3 g6 5.Lc4 Lg7 6.0-0 0-0 7.d3 Sc6 8.a4 | 7 | 0,0 |
| 3...e6 4.Sf3 | 1.e4 c5 2.Sc3 d6 3.f4 e6 4.Sf3 Sf6 5.Lb5+ Ld7 6.Lxd7+ Sbxd7 7.De2 Le7 8.d3 | 5 | +0,4 |
| 3...e5 4.Sf3: Grand-Prix-Angriff | 1.e4 c5 2.Sc3 Sc6 3.f4 e5 4.Sf3 exf4 5.Lc4 g5 6.h4 g4 7.Sg5 Se5 8.d3 | 5 | +1,2 |

</details>

<a id="neu-sicilian-rossolimo"></a>
<details>
<summary><b>Sicilian Defense: Rossolimo and Moscow</b> (Rossolimo und Moskauer Variante), Weiß: 9 Linien</summary>

Lb5 gegen 2...Sc6 und 2...d6: wenig Theorie, klare Pläne.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 3...g6 4.Lxc6: Fianchetto | 1.e4 c5 2.Sf3 Sc6 3.Lb5 g6 4.Lxc6 bxc6 5.0-0 Lg7 6.Te1 d6 7.e5 Sh6 8.exd6 | 73 | +0,3 |
| 3...Ld7 4.Lxd7+: Hauptvariante | 1.e4 c5 2.Sf3 d6 3.Lb5+ Ld7 4.Lxd7+ Sxd7 5.0-0 Sgf6 6.Te1 g6 7.c3 Lg7 8.d4 cxd4 9.cxd4 0-0 10.Sc3 | 44 | +0,5 |
| 3...e6 4.0-0 | 1.e4 c5 2.Sf3 Sc6 3.Lb5 e6 4.0-0 Sge7 5.Te1 a6 6.Lf1 Sg6 7.c3 Le7 8.d4 | 13 | +0,6 |
| 3...d6 4.0-0 | 1.e4 c5 2.Sf3 Sc6 3.Lb5 d6 4.0-0 Ld7 5.Te1 e5 6.c3 Le7 7.d4 cxd4 8.cxd4 | 12 | +0,7 |
| 4...Dxd7 5.c4: Sokolsky-Variante | 1.e4 c5 2.Sf3 d6 3.Lb5+ Ld7 4.Lxd7+ Dxd7 5.c4 Sc6 6.Sc3 g6 7.d4 cxd4 8.Sxd4 | 11 | +0,2 |
| 3...Sd7 4.0-0 | 1.e4 c5 2.Sf3 d6 3.Lb5+ Sd7 4.0-0 a6 5.Lxd7+ Lxd7 6.d4 cxd4 7.Dxd4 e5 8.Dd3 | 10 | +0,2 |
| 3...a6 4.Lxc6 | 1.e4 c5 2.Sf3 Sc6 3.Lb5 a6 4.Lxc6 bxc6 5.0-0 d5 6.d3 Lg4 7.Sbd2 e6 8.c4 | 10 | +1,1 |
| 3...Sd4 4.Sxd4 | 1.e4 c5 2.Sf3 Sc6 3.Lb5 Sd4 4.Sxd4 cxd4 5.0-0 a6 6.La4 b5 7.Lb3 Lb7 8.d3 | 7 | +0,3 |
| 4...dxc6 5.d3: Fianchetto | 1.e4 c5 2.Sf3 Sc6 3.Lb5 g6 4.Lxc6 dxc6 5.d3 Lg7 6.h3 e5 7.Le3 b6 8.a4 | 5 | +0,3 |

</details>

<a id="neu-fried-liver"></a>
<details>
<summary><b>Italian Game: Fried Liver Attack</b> (Fried Liver (Fegatello)), Weiß: 10 Linien</summary>

4.Sg5 und Opfer auf f7: der König bleibt in der Mitte.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 4...d5 5.exd5: Hauptvariante 5...Sa5 | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sa5 6.Lb5+ c6 7.dxc6 bxc6 8.Ld3 h6 9.Se4 Sxe4 10.Lxe4 | 94 | +0,7 |
| 5...Sxd5 6.Sxf7: Fried Liver | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sxd5 6.Sxf7 Kxf7 7.Df3+ Ke6 8.Sc3 Sb4 9.0-0 c6 10.d4 | 28 | +0,9 |
| 4...Lc5 5.Lxf7+: Läuferopfer | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 Lc5 5.Lxf7+ Kf8 6.Lb3 d5 7.exd5 Sd4 8.0-0 | 10 | +1,5 |
| 5...Sd4 6.c3: Fritz-Variante | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sd4 6.c3 Sf5 7.0-0 Sd6 8.Lb3 h6 9.Sf3 | 8 | +1,6 |
| 4...Sxe4 5.Lxf7+: Ponziani-Steinitz-Gambit | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 Sxe4 5.Lxf7+ Ke7 6.d3 Sf6 7.Sc3 d5 8.Df3 | 6 | +1,1 |
| 6...Ld7 7.De2: Hauptvariante 5...Sa5 | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sa5 6.Lb5+ Ld7 7.De2 Ld6 8.0-0 0-0 9.Lxd7 | 6 | +0,3 |
| 8...Sd5 9.Sf3: Hauptvariante 5...Sa5 | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sa5 6.Lb5+ c6 7.dxc6 bxc6 8.Ld3 Sd5 9.Sf3 Ld6 10.0-0 | 5 | 0,0 |
| 7...Df6? 8.Lxd5+ (Falle, 18 %) | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sxd5 6.Sxf7 Kxf7 7.Df3+ Df6 8.Lxd5+ Le6 9.Lxc6 bxc6 10.Dxc6 | 5 | +3,3 |
| 5...Ke7 6.Lb3: Läuferopfer | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 Lc5 5.Lxf7+ Ke7 6.Lb3 Tf8 7.0-0 d6 8.Sc3 | 5 | +1,0 |
| 8...Sd4? 9.Df7# (Falle, 28 %) | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sxd5 6.Sxf7 Kxf7 7.Df3+ Ke8 8.Lxd5 Sd4 9.Df7# | 2 | Matt |

</details>

<a id="neu-evans-gambit"></a>
<details>
<summary><b>Italian Game: Evans Gambit</b> (Evans-Gambit), Weiß: 9 Linien</summary>

4.b4 gibt einen Bauern für c3, d4 und Tempo.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 4...Lxb4 5.c3: McDonnell-Verteidigung | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 Lc5 6.d4 exd4 7.0-0 dxc3 8.Lxf7+ Kxf7 9.Dd5+ Ke8 10.Dh5+ | 87 | +1,1 |
| 5...La5 6.d4: Kompromittierte Verteidigung | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 La5 6.d4 exd4 7.0-0 dxc3 8.Db3 De7 9.Sxc3 | 22 | +1,3 |
| 4...Lb6 5.a4: Evans-Gambit abgelehnt | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lb6 5.a4 a6 6.c3 d6 7.a5 La7 8.Db3 | 16 | 0,0 |
| 5...Le7 6.d4: Anderssen-Variante | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 Le7 6.d4 exd4 7.cxd4 d6 8.Db3 | 12 | +0,4 |
| 5...Le7 6.d4 Sa5 7.Le2: Kasparow gegen Anand | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 Le7 6.d4 Sa5 7.Le2 exd4 8.Dxd4 Sf6 9.e5 Sc6 10.Dh4 Sd5 11.Dg3 | 12 | +0,3 |
| 7...d6 8.cxd4: Morphy-Angriff | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 Lc5 6.d4 exd4 7.0-0 d6 8.cxd4 Lb6 9.Sc3 | 5 | +0,4 |
| 5...a5 6.b5: Evans-Gambit abgelehnt | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lb6 5.a4 a5 6.b5 Sd4 7.Sxd4 Lxd4 8.c3 | 4 | +0,5 |
| 7...Sf6? 8.cxd4 (Falle, 14 %) | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 Lc5 6.d4 exd4 7.0-0 Sf6 8.cxd4 Lb6 9.e5 | 4 | +3,2 |
| 6...d6 7.Db3: Anderssen-Variante | 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 Le7 6.d4 d6 7.Db3 Sa5 8.Lxf7+ Kf8 9.Da4 Kxf7 10.Dxa5 | 4 | +0,5 |

</details>

<a id="neu-tennison-gambit"></a>
<details>
<summary><b>Scandinavian Defense: Tennison Gambit</b> (Tennison-Gambit), Weiß: 8 Linien</summary>

2.Sf3 gegen Skandinavisch, bekannt durch die „Interkontinentalrakete“.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 3...Sf6 4.Lc4 | 1.e4 d5 2.Sf3 dxe4 3.Sg5 Sf6 4.Lc4 e6 5.Sc3 Dd4 6.De2 Lc5 7.Scxe4 | 85 | +1,3 |
| 3...Lf5 4.g4 | 1.e4 d5 2.Sf3 dxe4 3.Sg5 Lf5 4.g4 Lg6 5.Lg2 h5 6.h3 e6 7.Sxe4 | 17 | −1,5 |
| „Interkontinentalrakete“ 5...h6? 6.Sxf7 gewinnt die Dame (Falle, 31 %) | 1.e4 d5 2.Sf3 dxe4 3.Sg5 Sf6 4.d3 exd3 5.Lxd3 h6 6.Sxf7 Kxf7 7.Lg6+ | 8 | +3,7 |
| 3...Dd5 4.d3 | 1.e4 d5 2.Sf3 dxe4 3.Sg5 Dd5 4.d3 exd3 5.Sc3 De5+ 6.Le3 Sf6 7.Lxd3 | 7 | +0,1 |
| 3...f5 4.Lc4 | 1.e4 d5 2.Sf3 dxe4 3.Sg5 f5 4.Lc4 Sh6 5.0-0 e5 6.d3 f4 7.Sxe4 | 7 | +0,9 |
| 3...f5? 4.Lc4 Sh6 5.Sxh7 (Falle, 9 %) | 1.e4 d5 2.Sf3 dxe4 3.Sg5 f5 4.Lc4 Sh6 5.Sxh7 Txh7 6.Dh5+ Kd7 7.Dg6 | 7 | +2,9 |
| 5...h6 6.Sgxe4 | 1.e4 d5 2.Sf3 dxe4 3.Sg5 Sf6 4.Lc4 e6 5.Sc3 h6 6.Sgxe4 Sxe4 7.Sxe4 Sc6 8.0-0 | 7 | +0,1 |
| 5...Le7 6.Sgxe4 | 1.e4 d5 2.Sf3 dxe4 3.Sg5 Sf6 4.Lc4 e6 5.Sc3 Le7 6.Sgxe4 0-0 7.Sxf6+ | 5 | −0,2 |

</details>

<a id="neu-caro-kann-fantasy"></a>
<details>
<summary><b>Caro-Kann Defense: Fantasy Variation</b> (Caro-Kann, Fantasievariante), Weiß: 7 Linien</summary>

3.f3 hält das Zentrum und öffnet später die f-Linie.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 3...dxe4 4.fxe4 | 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3 Lg4 6.Lc4 Sd7 7.0-0 Sgf6 8.c3 | 81 | +0,1 |
| 3...e6 4.Sc3 | 1.e4 c6 2.d4 d5 3.f3 e6 4.Sc3 Lb4 5.Ld2 Se7 6.h4 Sd7 7.Sce2 Lxd2+ 8.Dxd2 | 15 | +0,4 |
| 4...Sf6 5.e5 | 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 Sf6 5.e5 Sd5 6.c4 Sb6 7.Sc3 Lf5 8.Sf3 e6 9.Ld3 | 15 | +2,4 |
| 3...Sf6 4.e5 | 1.e4 c6 2.d4 d5 3.f3 Sf6 4.e5 Sfd7 5.f4 e6 6.Sf3 c5 7.c3 Sc6 8.Ld3 Db6 9.Lc2 | 7 | +0,8 |
| 5...exd4 6.Lc4: Maróczy-Gambit | 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3 exd4 6.Lc4 Le6 7.Lxe6 fxe6 8.0-0 Sf6 9.Sbd2 | 7 | +1,0 |
| 3...e5 4.dxe5 | 1.e4 c6 2.d4 d5 3.f3 e5 4.dxe5 Lc5 5.Sc3 Db6 6.Sa4 Lf2+ 7.Ke2 Dd4 8.Dxd4 | 5 | +0,6 |
| 5...exd4 6.Lc4 Lb4+? Königsjagd bis Matt (Falle, 5 %) | 1.e4 c6 2.d4 d5 3.f3 dxe4 4.fxe4 e5 5.Sf3 exd4 6.Lc4 Lb4+ 7.c3 dxc3 8.Lxf7+ Kxf7 9.Dxd8 cxb2+ 10.Ke2 bxa1=D 11.Sg5+ Kg6 12.De8+ Kh6 13.Se6+ g5 14.Lxg5# | < 1 | Matt |

</details>

<a id="neu-caro-kann-two-knights"></a>
<details>
<summary><b>Caro-Kann Defense: Two Knights Attack</b> (Caro-Kann, Zweispringer), Weiß: 7 Linien</summary>

2.Sf3 und 3.Sc3: schnell entwickeln, Fallen auf d6 und h7.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 3...dxe4 4.Sxe4 Sf6: Raum nach dem Tausch | 1.e4 c6 2.Sf3 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Sxf6+ exf6 6.d4 Ld6 7.Ld3 0-0 8.0-0 | 44 | +0,3 |
| 3...Lg4 4.h3 Lxf3: Läuferpaar | 1.e4 c6 2.Sf3 d5 3.Sc3 Lg4 4.h3 Lxf3 5.Dxf3 e6 6.d4 Sf6 7.Ld3 dxe4 8.Sxe4 Sxe4 9.Dxe4 | 20 | +0,5 |
| 3...Lg4 4.h3 Lh5: Bauernsturm g4 | 1.e4 c6 2.Sf3 d5 3.Sc3 Lg4 4.h3 Lh5 5.exd5 cxd5 6.Lb5+ Sc6 7.g4 Lg6 8.Se5 | 20 | +0,6 |
| 3...dxe4 4.Sxe4 Lf5? 8.Dh5: Läufer h7 in Not (Falle, 27 %) | 1.e4 c6 2.Sf3 d5 3.Sc3 dxe4 4.Sxe4 Lf5 5.Sg3 Lg6 6.h4 h6 7.Se5 Lh7 8.Dh5 g6 9.Lc4 e6 10.De2 | 11 | +1,9 |
| 3...d4 4.Se2 c5 5.c3: Zentrum sofort angreifen | 1.e4 c6 2.Sf3 d5 3.Sc3 d4 4.Se2 c5 5.c3 Sc6 6.cxd4 cxd4 7.Da4 d3 8.Sed4 | 9 | +1,4 |
| 3...Sf6 4.e5 Se4: Zentrum festlegen | 1.e4 c6 2.Sf3 d5 3.Sc3 Sf6 4.e5 Se4 5.Se2 Db6 6.d4 e6 7.Sfg1 f6 8.f3 | 4 | +0,3 |
| 4...Sd7 5.De2 Sgf6?? Springermatt auf d6 (Falle, 8 %) | 1.e4 c6 2.Sf3 d5 3.Sc3 dxe4 4.Sxe4 Sd7 5.De2 Sgf6 6.Sd6# | < 1 | Matt |

</details>

<a id="neu-kings-indian-saemisch"></a>
<details>
<summary><b>King's Indian Defense: Sämisch Variation</b> (Königsindisch, Sämisch), Weiß: 7 Linien</summary>

f3, Le3, Dd2: festes Zentrum, dann Bauernsturm.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 5...0-0 6.Le3: Geschlossen | 1.d4 Sf6 2.c4 g6 3.Sc3 Lg7 4.e4 d6 5.f3 0-0 6.Le3 e5 7.d5 c6 8.Dd2 | 32 | +0,9 |
| 6...Sbd7 7.Dd2: Normalvariante | 1.d4 Sf6 2.c4 g6 3.Sc3 Lg7 4.e4 d6 5.f3 0-0 6.Le3 Sbd7 7.Dd2 e5 8.d5 | 6 | +1,0 |
| 7...c5 8.d5: Normalvariante | 1.d4 Sf6 2.c4 g6 3.Sc3 Lg7 4.e4 d6 5.f3 0-0 6.Le3 Sbd7 7.Dd2 c5 8.d5 | < 6 | +0,3 |
| 6...Sc6 7.Sge2: Panno-Aufbau | 1.d4 Sf6 2.c4 g6 3.Sc3 Lg7 4.e4 d6 5.f3 0-0 6.Le3 Sc6 7.Sge2 a6 8.Dd2 | 4 | +0,5 |
| 7...e5 8.d5: Yates-Verteidigung | 1.d4 Sf6 2.c4 g6 3.Sc3 Lg7 4.e4 d6 5.f3 0-0 6.Le3 Sc6 7.Sge2 e5 8.d5 | < 5 | +0,9 |
| 6...c5 7.Sge2: Sämisch-Gambit | 1.d4 Sf6 2.c4 g6 3.Sc3 Lg7 4.e4 d6 5.f3 0-0 6.Le3 c5 7.Sge2 Sc6 8.Dd2 | 4 | +0,2 |
| 6...c6 7.Dd2: Normalvariante | 1.d4 Sf6 2.c4 g6 3.Sc3 Lg7 4.e4 d6 5.f3 0-0 6.Le3 c6 7.Dd2 c5 8.d5 | 2 | +0,4 |

</details>

<a id="neu-nimzo-indian-white"></a>
<details>
<summary><b>Nimzo-Indian Defense: Classical Variation</b> (Nimzo-Indisch, 4.Dc2), Weiß: 7 Linien</summary>

Läuferpaar ohne Doppelbauern.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 4...0-0 5.a3 | 1.d4 Sf6 2.c4 e6 3.Sc3 Lb4 4.Dc2 0-0 5.a3 Lxc3+ 6.Dxc3 d5 7.Sf3 b6 8.Lg5 | 30 | +0,1 |
| 4...c5 5.dxc5: Berliner Variante | 1.d4 Sf6 2.c4 e6 3.Sc3 Lb4 4.Dc2 c5 5.dxc5 Lxc5 6.Sf3 0-0 7.Lg5 h6 8.Lh4 | 7 | +0,3 |
| 4...d5 5.cxd5: Noa-Variante | 1.d4 Sf6 2.c4 e6 3.Sc3 Lb4 4.Dc2 d5 5.cxd5 exd5 6.Lg5 h6 7.Lh4 c5 8.dxc5 | 5 | +0,2 |
| 4...b6 5.e4 | 1.d4 Sf6 2.c4 e6 3.Sc3 Lb4 4.Dc2 b6 5.e4 Lb7 6.Ld3 Lxc3+ 7.bxc3 c5 8.Se2 | 4 | +1,2 |
| 4...Lxc3+ 5.Dxc3 | 1.d4 Sf6 2.c4 e6 3.Sc3 Lb4 4.Dc2 Lxc3+ 5.Dxc3 Se4 6.Dc2 f5 7.Sf3 0-0 8.g3 | 2 | +0,5 |
| 5...Sxd5 6.e4: Noa-Variante | 1.d4 Sf6 2.c4 e6 3.Sc3 Lb4 4.Dc2 d5 5.cxd5 Sxd5 6.e4 Sxc3 7.bxc3 Le7 8.Sf3 | 2 | +0,5 |
| 4...Sc6 5.Sf3: Milner-Barry-Variante | 1.d4 Sf6 2.c4 e6 3.Sc3 Lb4 4.Dc2 Sc6 5.Sf3 d6 6.Lg5 Lxc3+ 7.bxc3 h6 8.Lh4 | 2 | +0,1 |

</details>

<a id="neu-dutch-white"></a>
<details>
<summary><b>Dutch Defense: Hopton Attack</b> (Gegen Holländisch, 2.Lg5), Weiß: 9 Linien</summary>

Stört die Entwicklung, dazu zwei Mattfallen auf der Diagonale h5-e8.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 2...Sf6 3.Lxf6 | 1.d4 f5 2.Lg5 Sf6 3.Lxf6 exf6 4.e3 d5 5.Ld3 Sc6 6.Df3 g6 7.a3 Le6 8.Se2 | 21 | +0,2 |
| 2...h6 3.Lh4 | 1.d4 f5 2.Lg5 h6 3.Lh4 g5 4.e4 Lg7 5.Lg3 f4 6.Lxf4 gxf4 7.Dh5+ Kf8 8.Df5+ | 6 | +0,6 |
| 4.e4 gxh4?? 5.Dh5 matt (Falle) | 1.d4 f5 2.Lg5 h6 3.Lh4 g5 4.e4 gxh4 5.Dh5# | < 5 | Matt |
| 2...g6 3.Sc3 | 1.d4 f5 2.Lg5 g6 3.Sc3 d5 4.e3 c6 5.h4 Lg7 6.Ld3 Sh6 7.Sf3 Sf7 8.Se2 | 3 | +0,4 |
| 4.Lg3 f4 6...Th6? Damenopfer mit Matt (Falle) | 1.d4 f5 2.Lg5 h6 3.Lh4 g5 4.Lg3 f4 5.e3 h5 6.Ld3 Th6 7.Dxh5+ Txh5 8.Lg6# | < 2 | Matt |
| 4...g6 5.h4 | 1.d4 f5 2.Lg5 Sf6 3.Lxf6 exf6 4.e3 g6 5.h4 Sc6 6.c4 f4 7.exf4 d5 8.c5 | 1 | +1,1 |
| 2...d5 3.e3 | 1.d4 f5 2.Lg5 d5 3.e3 Sd7 4.Ld3 Sb6 5.Sf3 Sf6 6.0-0 e6 7.Se5 Ld6 8.Sd2 | 1 | +0,8 |
| 4...Le7 5.c4 | 1.d4 f5 2.Lg5 Sf6 3.Lxf6 exf6 4.e3 Le7 5.c4 d5 6.Sc3 dxc4 7.Lxc4 Sd7 8.Db3 | < 1 | +0,9 |
| 2...d6 3.e3 | 1.d4 f5 2.Lg5 d6 3.e3 g6 4.Lc4 Lg7 5.Sh3 h6 6.Lh4 d5 7.Lb3 g5 8.Lg3 | < 1 | +0,2 |

</details>

<a id="neu-alekhine-white"></a>
<details>
<summary><b>Alekhine's Defense</b> (Gegen Aljechin), Weiß: 8 Linien</summary>

2.e5 und 3.d4: Raum behalten, ruhig entwickeln.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 2...Sd5 3.d4: Hauptvariante | 1.e4 Sf6 2.e5 Sd5 3.d4 d6 4.Sf3 Lg4 5.Le2 e6 6.0-0 Le7 7.c4 Sb6 8.Sc3 | 14 | +0,8 |
| 4...dxe5 5.Sxe5: Larsen-Variante | 1.e4 Sf6 2.e5 Sd5 3.d4 d6 4.Sf3 dxe5 5.Sxe5 c6 6.Lc4 Sd7 7.Sc3 Sxe5 8.dxe5 | 2 | +0,4 |
| 3...e6 4.c4 | 1.e4 Sf6 2.e5 Sd5 3.d4 e6 4.c4 Sb6 5.Sc3 d5 6.exd6 cxd6 7.Sf3 Sc6 8.Ld3 | 2 | +0,9 |
| 4...g6 5.Lc4: Alburt-Variante | 1.e4 Sf6 2.e5 Sd5 3.d4 d6 4.Sf3 g6 5.Lc4 Sb6 6.Lb3 Lg7 7.0-0 dxe5 8.Sxe5 | 1 | +0,6 |
| 5...Sc6 6.exd6: Hauptvariante | 1.e4 Sf6 2.e5 Sd5 3.d4 d6 4.Sf3 Lg4 5.Le2 Sc6 6.exd6 Dxd6 7.Sa3 e6 8.Sc4 | 1 | +0,6 |
| 4...Sc6 5.c4: Larsen-Haakert-Variante | 1.e4 Sf6 2.e5 Sd5 3.d4 d6 4.Sf3 Sc6 5.c4 Sb6 6.e6 fxe6 7.Le3 g6 8.Sc3 | < 1 | +0,8 |
| 3...Sb6 4.Sf3: Schmid-Variante | 1.e4 Sf6 2.e5 Sd5 3.d4 Sb6 4.Sf3 d6 5.a4 a5 6.Sc3 g6 7.h4 dxe5 8.Sxe5 | < 1 | +0,7 |
| 2...Se4 3.d4: Vavra-Verteidigung | 1.e4 Sf6 2.e5 Se4 3.d4 e6 4.Ld3 d5 5.Se2 f6 6.f3 Sg5 7.0-0 Le7 8.f4 | < 1 | +1,4 |

</details>

## Nische

<a id="neu-latvian-gambit"></a>
<details>
<summary><b>Latvian Gambit</b> (Lettisches Gambit), Schwarz: 10 Linien</summary>

2...f5: wild und objektiv riskant.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 3.exf5 e4 | 1.e4 e5 2.Sf3 f5 3.exf5 e4 4.Sd4 Sf6 5.d3 c5 6.Sb3 exd3 7.Lxd3 d5 8.c4 dxc4 | 387 | −0,5 |
| 3.Sxe5 Df6: Bilguer-Variante | 1.e4 e5 2.Sf3 f5 3.Sxe5 Df6 4.d4 d6 5.Sc4 fxe4 6.Sc3 Dg6 7.De2 Sf6 8.h4 Sc6 | 99 | −0,9 |
| 3.d3 Sc6 | 1.e4 e5 2.Sf3 f5 3.d3 Sc6 4.Sc3 Sf6 5.Lg5 Lb4 6.Sd2 Lxc3 7.bxc3 f4 8.g3 h6 | 54 | +0,1 |
| 3.Sc3 fxe4: Mlotkowski-Variante | 1.e4 e5 2.Sf3 f5 3.Sc3 fxe4 4.Sxe4 d5 5.Sg3 e4 6.Sd4 Sf6 7.d3 c5 8.Sdf5 Lxf5 | 45 | −0,4 |
| 4.De2 De7 | 1.e4 e5 2.Sf3 f5 3.exf5 e4 4.De2 De7 5.Sd4 Sc6 6.Sxc6 dxc6 7.Sc3 Lxf5 8.g4 Lg6 | 40 | −0,1 |
| 3.d4 fxe4: Mason-Gegengambit | 1.e4 e5 2.Sf3 f5 3.d4 fxe4 4.Sxe5 Sf6 5.Lg5 d6 6.Lxf6 Dxf6 7.Sg4 Dg6 8.Se3 Le7 | 28 | −0,1 |
| 3.Lc4 fxe4 4.Sxe5 Dg5: Turm gegen Angriff | 1.e4 e5 2.Sf3 f5 3.Lc4 fxe4 4.Sxe5 Dg5 5.d4 Dxg2 6.Dh5+ g6 7.Lf7+ Kd8 8.Lxg6 Dxh1+ 9.Ke2 c6 | 24 | −1,2 |
| 4.Se5 Sf6 | 1.e4 e5 2.Sf3 f5 3.exf5 e4 4.Se5 Sf6 5.Lc4 d5 6.Lb3 Ld6 | 19 | +0,5 |
| 6.Lg5? Dg6 (Falle, 46 %) | 1.e4 e5 2.Sf3 f5 3.Sxe5 Df6 4.d4 d6 5.Sf3 fxe4 6.Lg5 Dg6 7.De2 Le7 | < 18 | +4,5 |
| 4.exf5 d5: Clam-Gambit | 1.e4 e5 2.Sf3 f5 3.d3 Sc6 4.exf5 d5 5.Le2 Lxf5 6.0-0 Dd7 | 17 | +0,5 |

</details>

<a id="neu-old-indian"></a>
<details>
<summary><b>Old Indian Defense</b> (Altindisch), Schwarz: 4 Linien</summary>

...d6 und ...e5 ohne Fianchetto.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 3.Sc3 e5: Ukrainische Variante | 1.d4 Sf6 2.c4 d6 3.Sc3 e5 4.dxe5 dxe5 5.Dxd8+ Kxd8 6.Lg5 Le6 7.0-0-0+ Sd7 | 94 | +0,3 |
| 4.d5 Le7: Ukrainische Variante | 1.d4 Sf6 2.c4 d6 3.Sc3 e5 4.d5 Le7 5.e4 0-0 6.Ld3 a5 7.Sf3 Sa6 8.h3 Sd7 | 21 | −0,3 |
| 3.Sf3 g6: Orthodox, Klassisch (schon in King's Indian Defense) | 1.d4 Sf6 2.c4 d6 3.Sf3 g6 4.Sc3 Lg7 5.e4 0-0 6.Le2 e5 7.0-0 Sc6 8.d5 Se7 9.Se1 Sd7 | 12 | −0,8 |
| 4.Sf3 exd4: Zweispringer | 1.d4 Sf6 2.c4 d6 3.Sc3 e5 4.Sf3 exd4 5.Sxd4 Le7 6.g3 d5 7.cxd5 Sxd5 8.Lg2 Sxc3 | 7 | −0,5 |

</details>

<a id="neu-english-defense"></a>
<details>
<summary><b>English Defense</b> (Englische Verteidigung), Schwarz: 8 Linien</summary>

1...e6 und 2...b6 gegen 1.d4: Druck auf e4.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 3.Sc3 Lb7 | 1.d4 e6 2.c4 b6 3.Sc3 Lb7 4.e4 Lb4 5.Ld3 f5 6.f3 Sc6 7.Se2 fxe4 8.Lxe4 Dh4+ | 76 | −0,2 |
| 2.Lf4 b6 | 1.d4 e6 2.Lf4 b6 3.e3 Lb7 4.Sf3 Sf6 5.Ld3 Le7 6.Sc3 Sh5 | 48 | −0,1 |
| 2.Sf3 b6 | 1.d4 e6 2.Sf3 b6 3.e3 Lb7 4.Ld3 Sf6 5.Sbd2 c5 6.0-0 d5 | 42 | −0,1 |
| 2.e3 b6 | 1.d4 e6 2.e3 b6 3.Sf3 Lb7 4.Ld3 Sf6 5.Sbd2 c5 6.0-0 d5 | 19 | −0,1 |
| 2.Sc3 b6 | 1.d4 e6 2.Sc3 b6 3.Lf4 Lb7 4.e3 Sf6 5.Sf3 Lb4 6.Sd2 0-0 | 15 | +0,2 |
| 3.Sf3 Lb7 | 1.d4 e6 2.c4 b6 3.Sf3 Lb7 4.Sc3 Lb4 5.Ld2 Sf6 6.e3 0-0 7.Ld3 d5 8.cxd5 exd5 | 13 | −0,2 |
| 5.f3 f5 | 1.d4 e6 2.c4 b6 3.Sc3 Lb7 4.e4 Lb4 5.f3 f5 6.exf5 exf5 7.Se2 Sc6 8.Lf4 De7 | 4 | −1,1 |
| 6.De2 Sf6 | 1.d4 e6 2.c4 b6 3.Sc3 Lb7 4.e4 Lb4 5.Ld3 f5 6.De2 Sf6 7.f3 Sc6 8.Le3 f4 | 3 | −0,2 |

</details>

<a id="neu-ruy-lopez-schliemann"></a>
<details>
<summary><b>Ruy Lopez: Schliemann Defense</b> (Spanisch, Schliemann), Schwarz: 5 Linien</summary>

3...f5: scharfer Gegenschlag.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 4.d3 fxe4 | 1.e4 e5 2.Sf3 Sc6 3.Lb5 f5 4.d3 fxe4 5.dxe4 Sf6 6.0-0 Lc5 7.Lxc6 bxc6 8.Sxe5 0-0 | 76 | −0,7 |
| 4.exf5 e4: Jaenisch-Gambit | 1.e4 e5 2.Sf3 Sc6 3.Lb5 f5 4.exf5 e4 5.Lxc6 dxc6 6.De2 De7 7.Sd4 De5 8.Sf3 De7 9.Sd4 De5 | 15 | +0,2 |
| 6.Sc3 Lb4 | 1.e4 e5 2.Sf3 Sc6 3.Lb5 f5 4.d3 fxe4 5.dxe4 Sf6 6.Sc3 Lb4 7.Lg5 Lxc3+ 8.bxc3 d6 | 8 | +0,4 |
| 4.Sc3 fxe4: Tartakower-Variante | 1.e4 e5 2.Sf3 Sc6 3.Lb5 f5 4.Sc3 fxe4 5.Sxe4 Sf6 6.Sxf6+ Dxf6 7.0-0 Le7 8.Te1 0-0 | 8 | −0,1 |
| 6.Dh5+? g6 (Falle, 68 %) | 1.e4 e5 2.Sf3 Sc6 3.Lb5 f5 4.Lxc6 dxc6 5.Sxe5 Dd4 6.Dh5+ g6 7.Sxg6 hxg6 8.Dxg6+ Kd8 9.0-0 Ld6 | 8 | +4,5 |

</details>

<a id="neu-ragozin"></a>
<details>
<summary><b>Queen's Gambit Declined: Ragozin Defense</b> (Ragosin-Verteidigung), Schwarz: 6 Linien</summary>

Mischung aus Damengambit und Nimzo-Indisch.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 5.Lg5 h6 | 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Lb4 5.Lg5 h6 6.Lh4 g5 7.Lg3 Se4 8.Dc2 h5 | 14 | −0,1 |
| 6.Lxf6 Dxf6 | 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Lb4 5.Lg5 h6 6.Lxf6 Dxf6 7.e3 0-0 8.Tc1 c6 | 2 | −0,3 |
| 5.e3 0-0: Bernstein-Verteidigung | 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Lb4 5.e3 0-0 6.Ld3 c5 7.0-0 Sc6 8.dxc5 Lxc5 | 2 | −0,3 |
| 5.Ld2 0-0 | 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Lb4 5.Ld2 0-0 6.e3 c5 7.a3 Lxc3 8.Lxc3 cxd4 | 2 | −0,2 |
| 5.a3 Lxc3+ | 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Lb4 5.a3 Lxc3+ 6.bxc3 0-0 7.Lg5 c5 8.e3 Da5 | 1 | 0,0 |
| 5.cxd5 exd5 | 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Sf3 Lb4 5.cxd5 exd5 6.Lg5 h6 7.Lxf6 Dxf6 8.Db3 Db6 | < 1 | −0,1 |

</details>

<a id="neu-torre-attack"></a>
<details>
<summary><b>Torre Attack</b> (Torre-Angriff), Weiß: 11 Linien</summary>

Sf3 und Lg5: Systemeröffnung wie London, nur mit Fesselung.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| 3...e6 4.e3 (Übergang) | 1.d4 d5 2.Sf3 Sf6 3.Lg5 e6 4.e3 → weiter wie Trompowsky Attack, „2...e6 3.Sf3 d5 4.e3“ | 129 | +0,2 |
| 3...Lg7 4.Sbd2 | 1.d4 Sf6 2.Sf3 g6 3.Lg5 Lg7 4.Sbd2 0-0 5.e4 d6 6.c3 h6 7.Le3 Sg4 8.Lf4 | 58 | −0,1 |
| 3...Le7 4.e3 | 1.d4 Sf6 2.Sf3 e6 3.Lg5 Le7 4.e3 0-0 5.Ld3 d5 6.0-0 b6 7.c4 dxc4 8.Lxc4 | 40 | +0,1 |
| 3...Se4 4.Lh4: Gossip-Variante | 1.d4 d5 2.Sf3 Sf6 3.Lg5 Se4 4.Lh4 c5 5.c3 cxd4 6.cxd4 | 16 | −0,5 |
| 3...Lf5 4.e3 | 1.d4 d5 2.Sf3 Sf6 3.Lg5 Lf5 4.e3 e6 5.Ld3 Lxd3 6.Dxd3 | 16 | +0,1 |
| 2...d6 3.c4 (Übergang) | 1.d4 Sf6 2.Sf3 d6 3.c4 g6 4.Sc3 Lg7 5.e4 → weiter wie Colle System | 14 | +0,6 |
| 3...Sc6 4.e3 | 1.d4 d5 2.Sf3 Sf6 3.Lg5 Sc6 4.e3 e6 5.Lb5 Ld7 6.c4 | 13 | +0,4 |
| 4...d5 5.e3: Grünfeld-Aufbau, Hauptvariante | 1.d4 Sf6 2.Sf3 g6 3.Lg5 Lg7 4.Sbd2 d5 5.e3 0-0 6.Ld3 c5 7.c3 Db6 8.Db3 | 13 | +0,1 |
| 4...d6 5.e4 (Übergang) | 1.d4 Sf6 2.Sf3 g6 3.Lg5 Lg7 4.Sbd2 d6 5.e4 0-0 6.c3 → weiter wie Torre Attack | 12 | +0,1 |
| 2...c5 3.d5 | 1.d4 Sf6 2.Sf3 c5 3.d5 d6 4.c4 g6 5.Sc3 Lg7 6.e4 0-0 7.Le2 e6 8.dxe6 | 11 | +0,3 |
| 3...c5 4.e3 | 1.d4 Sf6 2.Sf3 e6 3.Lg5 c5 4.e3 cxd4 5.exd4 Sc6 6.c3 h6 7.Lf4 d6 8.h3 | 4 | +0,4 |

</details>

<a id="neu-veresov"></a>
<details>
<summary><b>Queen's Pawn Game: Veresov Attack</b> (Veresov-Angriff), Weiß: 10 Linien</summary>

Sc3 und Lg5, danach f3 oder e4.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 3...e6 4.e4: Albin-Chatard-Gambit | 1.d4 d5 2.Sc3 Sf6 3.Lg5 e6 4.e4 Le7 5.e5 Sfd7 6.h4 Lxg5 7.hxg5 Dxg5 8.Sh3 De7 9.Dg4 g6 10.Sg5 | 206 | +0,9 |
| 2...e6 3.e4 (Übergang) | 1.d4 d5 2.Sc3 e6 3.e4 → weiter wie Blackmar-Diemer Gambit, „2...e6 3.Sc3: Französisch-Struktur“ | 91 | +0,3 |
| 3...Sc6 4.e3 | 1.d4 d5 2.Sc3 Sf6 3.Lg5 Sc6 4.e3 h6 5.Lh4 Lf5 6.Sf3 e6 7.Ld3 Lxd3 8.cxd3 | 21 | +0,3 |
| 3...h6 4.Lxf6 | 1.d4 d5 2.Sc3 Sf6 3.Lg5 h6 4.Lxf6 exf6 5.e4 dxe4 6.Sxe4 Lf5 7.Df3 Lxe4 8.Dxe4+ | 20 | +0,2 |
| 3...c6 4.Sf3 | 1.d4 d5 2.Sc3 Sf6 3.Lg5 c6 4.Sf3 Lf5 5.e3 e6 6.Sh4 h6 7.Lxf6 Dxf6 8.Sxf5 | 19 | −0,1 |
| 3...Lb4 4.e5: Vergifteter Bauer | 1.d4 d5 2.Sc3 e6 3.e4 Lb4 4.e5 c5 5.a3 Lxc3+ 6.bxc3 Se7 7.Dg4 Dc7 8.Dxg7 | 19 | +0,6 |
| 4...dxe4 5.Sxe4: Burn-Variante, Hauptvariante | 1.d4 d5 2.Sc3 Sf6 3.Lg5 e6 4.e4 dxe4 5.Sxe4 Le7 6.Lxf6 Lxf6 7.Sf3 0-0 8.c3 | 17 | +0,1 |
| 4...e6? 5.e4 (Falle, 52 %) | 1.d4 d5 2.Sc3 Sf6 3.Lg5 Lf5 4.f3 e6 5.e4 dxe4 6.fxe4 Lg6 7.e5 De7 8.exf6 | 14 | +4,7 |
| 3...Se4 4.Sxe4: Boyce-Verteidigung | 1.d4 d5 2.Sc3 Sf6 3.Lg5 Se4 4.Sxe4 dxe4 5.e3 c6 6.c3 | 11 | +0,6 |
| 4...Sf6? 5.Sb5 (Falle, 36 %) | 1.d4 d5 2.Sc3 c5 3.Lf4 Sc6 4.e3 Sf6 5.Sb5 e5 6.dxe5 | 2 | +1,5 |

</details>

<a id="neu-sicilian-wing-gambit"></a>
<details>
<summary><b>Sicilian Defense: Wing Gambit</b> (Sizilianisch, Flügelgambit), Weiß: 5 Linien</summary>

2.b4 lenkt den c-Bauern ab.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 2...cxb4 3.a3: Karlsbader Variante | 1.e4 c5 2.b4 cxb4 3.a3 bxa3 4.Sxa3 Sc6 5.d4 e6 6.Sb5 | 160 | −0,1 |
| 2...e6 3.bxc5 | 1.e4 c5 2.b4 e6 3.bxc5 Lxc5 4.d4 Lb6 5.c3 d5 6.e5 Se7 7.Ld3 | 21 | +1,0 |
| 2...b6 3.bxc5 | 1.e4 c5 2.b4 b6 3.bxc5 bxc5 4.Sc3 Sc6 5.Sf3 e6 6.Lb5 | 18 | +0,2 |
| 3...e6 4.axb4: Marshall-Variante | 1.e4 c5 2.b4 cxb4 3.a3 e6 4.axb4 Lxb4 5.c3 Le7 6.d4 d5 7.e5 Sc6 8.Ld3 | 16 | +0,1 |
| 4...e6 5.Sb5: Karlsbader Variante | 1.e4 c5 2.b4 cxb4 3.a3 bxa3 4.Sxa3 e6 5.Sb5 a6 6.d4 | 10 | −0,1 |

</details>

<a id="neu-halloween-gambit"></a>
<details>
<summary><b>Four Knights Game: Halloween Gambit</b> (Halloween-Gambit), Weiß: 7 Linien</summary>

4.Sxe5 opfert einen Springer für das Zentrum.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 4...Sxe5 5.d4 | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Sxe5 Sxe5 5.d4 Sc6 6.d5 Se5 7.f4 Sg6 8.e5 Sg8 9.d6 cxd6 10.exd6 | 142 | −0,9 |
| 5...Sg6 6.e5 | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Sxe5 Sxe5 5.d4 Sg6 6.e5 Sg8 7.Lc4 Lb4 8.Df3 Lxc3+ 9.bxc3 De7 10.h4 | 53 | −0,5 |
| 7...d6 8.Df3 | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Sxe5 Sxe5 5.d4 Sg6 6.e5 Sg8 7.Lc4 d6 8.Df3 Le6 9.Dxb7 | 11 | −0,5 |
| 6...Sb8 7.e5 | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Sxe5 Sxe5 5.d4 Sc6 6.d5 Sb8 7.e5 Sg8 8.d6 cxd6 9.exd6 Db6 10.Sb5 | 9 | +3,2 |
| 7...d5 8.Lxd5 | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Sxe5 Sxe5 5.d4 Sg6 6.e5 Sg8 7.Lc4 d5 8.Lxd5 Lb4 9.Df3 | 8 | −1,4 |
| 5...Seg4? 6.e5 (Falle, 7 %) | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Sxe5 Sxe5 5.d4 Seg4 6.e5 Sxf2 7.Kxf2 Sg8 8.Lc4 | 8 | +2,2 |
| 7...c6 8.Df3: Damenopfer und Matt auf h6 (Falle) | 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Sxe5 Sxe5 5.d4 Sg6 6.e5 Sg8 7.Lc4 c6 8.Df3 f6 9.0-0 d5 10.exd6 Lxd6 11.Se4 S8e7 12.Dxf6 gxf6 13.Sxf6+ Kf8 14.Lh6# | < 4 | Matt |

</details>

<a id="neu-caro-kann-panov"></a>
<details>
<summary><b>Caro-Kann Defense: Panov Attack</b> (Caro-Kann, Panow-Angriff), Weiß: 5 Linien</summary>

Offene Linien und oft ein Isolani auf d4.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 4...Sf6 5.Sc3: Mieses-Variante | 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Sf6 5.Sc3 Sc6 6.Sf3 Lg4 7.cxd5 Sxd5 8.Db3 Lxf3 9.gxf3 e6 10.Dxb7 | 79 | +0,2 |
| 5...e6 6.Sf3 | 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Sf6 5.Sc3 e6 6.Sf3 Le7 7.cxd5 Sxd5 8.Ld3 | 12 | +0,3 |
| 4...Sc6 5.Sc3 (Übergang) | 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Sc6 5.Sc3 Sf6 6.Sf3 → weiter wie Caro-Kann Defense: Panov Attack | 12 | +0,3 |
| 4...dxc4 5.Lxc4 | 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 dxc4 5.Lxc4 Sf6 6.Sc3 e6 7.Sf3 Lb4 8.0-0 | 10 | +0,5 |
| 5...Lf5 6.Db3 | 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.c4 Sf6 5.Sc3 Lf5 6.Db3 Db6 7.cxd5 Dxb3 8.axb3 | 5 | +1,2 |

</details>

<a id="neu-french-tarrasch"></a>
<details>
<summary><b>French Defense: Tarrasch Variation</b> (Französisch, Tarrasch-Variante), Weiß: 6 Linien</summary>

3.Sd2 vermeidet die Fesselung durch ...Lb4.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 3...Sf6 4.e5: Geschlossen | 1.e4 e6 2.d4 d5 3.Sd2 Sf6 4.e5 Sfd7 5.Ld3 c5 6.c3 Sc6 7.Se2 Db6 8.Sf3 cxd4 9.cxd4 Lb4+ 10.Ld2 | 67 | +0,7 |
| 3...c5 4.exd5: Offenes System | 1.e4 e6 2.d4 d5 3.Sd2 c5 4.exd5 exd5 5.Sgf3 Sf6 6.Lb5+ Sc6 7.0-0 Le7 8.dxc5 | 20 | +0,8 |
| 3...dxe4 4.Sxe4 | 1.e4 e6 2.d4 d5 3.Sd2 dxe4 4.Sxe4 Sf6 5.Sxf6+ Dxf6 6.Sf3 h6 7.Ld3 Ld6 8.0-0 0-0 9.De2 | 16 | +0,8 |
| 4...Dxd5 5.Sgf3: Tschistjakow-Verteidigung | 1.e4 e6 2.d4 d5 3.Sd2 c5 4.exd5 Dxd5 5.Sgf3 cxd4 6.Lc4 Dd6 7.0-0 Sf6 8.Sb3 | 6 | +0,2 |
| 7...cxd4 8.cxd4: Hauptvariante | 1.e4 e6 2.d4 d5 3.Sd2 Sf6 4.e5 Sfd7 5.Ld3 c5 6.c3 Sc6 7.Se2 cxd4 8.cxd4 f6 9.exf6 Sxf6 10.0-0 | 4 | +0,4 |
| 4...Sd7 5.Sf3: Blackburne-Verteidigung | 1.e4 e6 2.d4 d5 3.Sd2 dxe4 4.Sxe4 Sd7 5.Sf3 Sgf6 6.Ld3 Sxe4 7.Lxe4 Sf6 8.Ld3 c5 9.c3 | 4 | +0,2 |

</details>

<a id="neu-budapest-white"></a>
<details>
<summary><b>Budapest Gambit</b> (Gegen das Budapester Gambit), Weiß: 5 Linien</summary>

4.Lf4 behält den Bauern oder das Läuferpaar.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 3...Sg4 4.Lf4: Rubinstein-Variante | 1.d4 Sf6 2.c4 e5 3.dxe5 Sg4 4.Lf4 Sc6 5.Sf3 Lb4+ 6.Sbd2 De7 7.e3 Sgxe5 8.Sxe5 Sxe5 9.Le2 | 13 | +0,4 |
| 3...Se4 4.a3: Bonsdorf-Variante | 1.d4 Sf6 2.c4 e5 3.dxe5 Se4 4.a3 d6 5.Dc2 Sc5 6.exd6 Lxd6 7.b4 Se6 8.Lb2 | 2 | +1,3 |
| 4...g5 5.Lg3: Rubinstein-Variante | 1.d4 Sf6 2.c4 e5 3.dxe5 Sg4 4.Lf4 g5 5.Lg3 Lg7 6.Sf3 Sc6 7.Sc3 Sgxe5 8.Sxe5 | 1 | +1,2 |
| 4...Lb4+ 5.Sc3: Rubinstein-Variante | 1.d4 Sf6 2.c4 e5 3.dxe5 Sg4 4.Lf4 Lb4+ 5.Sc3 Sc6 6.Sf3 De7 7.Dd5 Lxc3+ 8.bxc3 f6 9.exf6 | 1 | +0,7 |
| 5...Sc6? 6.Dxg4 (Falle, 49 %) | 1.d4 Sf6 2.c4 e5 3.dxe5 Sg4 4.Lf4 Lc5 5.e3 Sc6 6.Dxg4 0-0 7.Lh6 g6 8.Dd1 | 1 | +6,1 |

</details>

<a id="neu-gruenfeld-white"></a>
<details>
<summary><b>Grünfeld Defense: Exchange Variation</b> (Grünfeld-Indisch, Abtausch), Weiß: 5 Linien</summary>

Großes Zentrum mit Lc4 und Se2.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 4...Sxd5 5.e4: Spasski-Variante | 1.d4 Sf6 2.c4 g6 3.Sc3 d5 4.cxd5 Sxd5 5.e4 Sxc3 6.bxc3 Lg7 7.Lc4 c5 8.Se2 0-0 9.0-0 Sc6 10.Le3 | 11 | +0,3 |
| 9...cxd4 10.cxd4: Klassisch | 1.d4 Sf6 2.c4 g6 3.Sc3 d5 4.cxd5 Sxd5 5.e4 Sxc3 6.bxc3 Lg7 7.Lc4 c5 8.Se2 Sc6 9.Le3 cxd4 10.cxd4 | < 3 | +0,5 |
| 6...c5 7.Sf3: moderner Abtausch | 1.d4 Sf6 2.c4 g6 3.Sc3 d5 4.cxd5 Sxd5 5.e4 Sxc3 6.bxc3 c5 7.Sf3 Lg7 8.Le3 Sc6 9.Tc1 | 1 | +0,4 |
| 8...Da5 9.0-0: Klassisch | 1.d4 Sf6 2.c4 g6 3.Sc3 d5 4.cxd5 Sxd5 5.e4 Sxc3 6.bxc3 Lg7 7.Lc4 c5 8.Se2 Da5 9.0-0 | < 1 | +0,8 |
| 9...Da5 10.Tb1: Spasski-Variante | 1.d4 Sf6 2.c4 g6 3.Sc3 d5 4.cxd5 Sxd5 5.e4 Sxc3 6.bxc3 Lg7 7.Lc4 c5 8.Se2 0-0 9.0-0 Da5 10.Tb1 | < 1 | +0,8 |

</details>

<a id="neu-cochrane-gambit"></a>
<details>
<summary><b>Petrov's Defense: Cochrane Gambit</b> (Cochrane-Gambit), Weiß: 6 Linien</summary>

4.Sxf7 gegen Russisch: Springer für zwei Bauern und Angriff.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 4...Kxf7 5.d4: Zentrumsvariante | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sxf7 Kxf7 5.d4 Le7 6.Sc3 Te8 7.Lc4+ Kf8 8.0-0 | 10 | −0,6 |
| 5...Sxe4 6.Dh5+: Zentrumsvariante | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sxf7 Kxf7 5.d4 Sxe4 6.Dh5+ g6 7.Dd5+ Kg7 8.Dxe4 | 2 | +1,4 |
| 5...Sxe4? 6.Dh5+ (Falle, 20 %) | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sxf7 Kxf7 5.d4 Sxe4 6.Dh5+ Ke7 7.De2 d5 8.Lg5+ | 2 | +5,4 |
| 5...c6 6.Ld3: Zentrumsvariante | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sxf7 Kxf7 5.d4 c6 6.Ld3 d5 7.e5 Se8 8.c4 | 1 | +0,4 |
| 5...c5 6.Lc4+: Zentrumsvariante | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sxf7 Kxf7 5.d4 c5 6.Lc4+ d5 7.exd5 b5 8.Le2 | < 1 | −1,1 |
| 5...Le6 6.Ld3: Zentrumsvariante | 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sxf7 Kxf7 5.d4 Le6 6.Ld3 Le7 7.0-0 Ke8 8.Sc3 | < 1 | +0,5 |

</details>

<a id="neu-sokolsky"></a>
<details>
<summary><b>Polish Opening</b> (Orang-Utan (Sokolsky)), Weiß: 6 Linien</summary>

1.b4: Raum am Damenflügel, Läufer auf b2.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 1...e5 2.Lb2: Tschechische Verteidigung | 1.b4 e5 2.Lb2 d6 3.e3 Sf6 4.c4 Le7 5.Sf3 e4 6.Sd4 c5 7.bxc5 dxc5 8.Se2 | 1000 | −0,3 |
| 1...d5 2.Lb2: Schiffler-Sokolsky-Variante | 1.b4 d5 2.Lb2 Sf6 3.e3 e6 4.b5 Le7 5.Sf3 a6 6.c4 dxc4 7.a4 axb5 8.axb5 | 218 | +0,1 |
| 1...Sf6 2.Lb2: Königsindischer Aufbau | 1.b4 Sf6 2.Lb2 g6 3.e3 Lg7 4.c4 0-0 5.Sf3 d6 6.Le2 e5 7.d3 a5 8.b5 | 95 | 0,0 |
| 2...Lxb4 3.Lxe5 | 1.b4 e5 2.Lb2 Lxb4 3.Lxe5 Sf6 4.Sf3 Sc6 5.Lb2 d5 6.e3 Lg4 7.h3 Le6 8.Lb5 | 83 | −0,1 |
| 1...c6 2.Lb2: Outflank-Variante | 1.b4 c6 2.Lb2 d5 3.e3 Lf5 4.Sf3 e6 5.Le2 Sf6 6.a3 h6 7.0-0 Sbd7 8.c4 | 45 | −0,1 |
| 4...Sxb5? 5.Lxb5 (Falle, 46 %) | 1.b4 e5 2.Lb2 Sc6 3.b5 Sd4 4.e3 Sxb5 5.Lxb5 c6 6.Le2 d6 7.c4 Sf6 8.Sf3 | 26 | +5,5 |

</details>

<a id="neu-van-geet"></a>
<details>
<summary><b>Van Geet Opening</b> (Van-Geet-Eröffnung), Weiß: 5 Linien</summary>

1.Sc3: flexibel, oft Übergang in Wiener oder Französisch.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 1...e5 2.Sf3: Napoleon-Angriff | 1.Sc3 e5 2.Sf3 Sc6 3.d4 exd4 4.Sxd4 Sxd4 5.Dxd4 Sf6 6.Lg5 Le7 7.0-0-0 h6 8.Lf4 | 1000 | +1,1 |
| 1...d5 2.e4 | 1.Sc3 d5 2.e4 d4 3.Sce2 e5 4.Sg3 c5 5.Lc4 Sc6 6.d3 Sf6 7.Sf3 h6 8.0-0 | 249 | 0,0 |
| 1...Sf6 2.e4: Boleslawski-Variante | 1.Sc3 Sf6 2.e4 d5 3.e5 Sfd7 4.d4 e6 5.f4 c5 6.Sf3 Sc6 7.Le3 Db6 8.Sa4 Da5+ 9.c3 cxd4 10.b4 | 131 | +0,8 |
| 2...dxe4 3.Sxe4 | 1.Sc3 d5 2.e4 dxe4 3.Sxe4 Sf6 4.Sxf6+ exf6 5.Sf3 Ld6 6.Lc4 0-0 7.0-0 c5 8.d4 | 78 | −0,2 |
| 1...c5 2.e4: Geschlossen | 1.Sc3 c5 2.e4 Sc6 3.f4 e6 4.Sf3 d5 5.Lb5 d4 6.Lxc6+ bxc6 7.Se2 Sf6 8.d3 | 54 | +0,8 |

</details>

<a id="neu-grob"></a>
<details>
<summary><b>Grob Opening</b> (Grob), Weiß: 4 Linien</summary>

1.g4: Überraschung, objektiv schlecht.

| Linie | Züge | je 1.000 | Stockfish |
|---|---|---:|---:|
| Hauptlinie 1...d5 2.Lg2: Fritz-Gambit | 1.g4 d5 2.Lg2 Lxg4 3.c4 c6 4.Db3 Db6 5.Dxb6 axb6 6.cxd5 cxd5 7.Lxd5 Sc6 8.Sc3 | 1000 | −0,2 |
| 1...e5 2.Lg2: Hurst-Angriff | 1.g4 e5 2.Lg2 d5 3.c4 c6 4.cxd5 cxd5 5.d4 e4 6.Sc3 Lxg4 7.Db3 Sf6 8.f3 | 281 | −1,4 |
| 1...e6 2.Lg2 | 1.g4 e6 2.Lg2 d5 3.c4 c6 4.d4 Sd7 5.Sf3 dxc4 6.0-0 b5 7.a4 Lb7 8.Se5 | 67 | 0,0 |
| 1...c5 2.Lg2 | 1.g4 c5 2.Lg2 Sc6 3.c4 d6 4.h3 h5 5.g5 g6 6.Sc3 Lg7 7.d3 e6 8.Ld2 | 66 | −0,3 |

</details>
