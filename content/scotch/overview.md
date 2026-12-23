> Du öffnest mit d4 sofort das Zentrum und holst den Bauern mit dem Springer zurück.

## Die Idee
Nach 3.d4 exd4 4.Sxd4 steht dein Springer zentral, und du hast schnell Entwicklungsvorsprung. Schwarz muss sich zwischen aktivem Spiel (4...Lc5) und Druck auf e4 (4...Sf6) entscheiden. Du spielst offen, mit klarem Plan: Figuren entwickeln, rochieren, Zentrum halten.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4
pfeile: [%cal Gd4c6,Gd4f5] [%csl Yd4]
text: Der Springer d4 steht zentral und greift den Sc6 an.
```

## Bauernhebel
- **e4-e5** vertreibt den Sf6 und gewinnt Raum (Mieses).
- **f2-f4** stützt e5 und baut ein großes Zentrum.
- **c2-c3** im Göring-Gambit: Du opferst einen Bauern für das Zentrum.
- Schwarz kontert mit **...d5**: Das befreit seine Stellung.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nxc6 bxc6 6.e5
pfeile: [%cal Ge5f6] [%csl Ye5]
text: Mieses: e5 vertreibt den Springer und gewinnt Raum.
```

## Wichtige Felder
- **d4**: Dein Springer steht zentral, aber ...Lc5 greift ihn an.
- **e5**: Der Bauer gewinnt Raum und Tempo gegen Sf6.
- **c6**: Doppelbauern machen Schwarz Probleme.
- **f7**: Ziel im Schottischen Gambit mit Lc4.

## Stärken
- Schneller Raum- und Entwicklungsvorsprung.
- Viele Fallen im Schottischen und Göring-Gambit.
- Klare Pläne, wenig Theorie nötig.

## Schwächen
- Schwarz kann mit 4...Lc5 aktiv antworten.
- Nach vielen Tauschen bleibt der Vorteil klein.
- Dein Bauer e4 wird nach ...Sf6 und ...Lb4 schnell angegriffen.

## Langfristige Chancen
- Dein Raumvorteil nach e5 engt die schwarzen Figuren ein.
- In der offenen Stellung kommen deine Läufer und Türme schnell ins Spiel.
- Hat Schwarz mit dem b-Bauern auf c6 zurückgenommen, sind seine c-Bauern im Endspiel ein gutes Ziel.

## Risiken
- Dein Sd4 wird sofort angegriffen, du brauchst einen Zug zu seinem Schutz.
- Die Mitte ist offen: Bleibt dein König stehen, wird es auf der e-Linie gefährlich.

## Praxis statt Engine
Stockfish sieht fast Gleichstand (+0,1). Praktisch bekommst du offene Linien und klare Ziele, und Schwarz muss früh genaue Züge finden.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Sxd4 Lc5 5.Le3: **5...Sf6?** Antwort: **6.Sxc6** (+6,8 für dich, Häufigkeit etwa 16 %). Nach 6...dxc6 7.Dxd8+ Kxd8 fällt der Läufer c5.
- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.c3 dxc3 5.Sxc3 d6 6.Lc4 Lg4 7.Db3: **7...Lxf3?** Antwort: **8.Lxf7+ Ke7 9.De6#** (Matt, Häufigkeit etwa 17 %). Der Läufer hat die Deckung von e6 aufgegeben.
- Nach 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.Lc4 Sf6 5.e5: **5...De7?** Antwort: **6.0-0** (+2,3 für dich, Häufigkeit etwa 19 %). Auf 6...Sxe5 7.Sxe5 Dxe5 folgt 8.Te1 mit Damengewinn.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.d4 exd4 5.Sxd4 Lb4 6.Sxc6 bxc6 7.Ld3 d5 8.exd5 cxd5 9.0-0 0-0 10.Lg5 c6 11.Df3: **11...Lg4?** Antwort: **12.Lxf6 Lxf3 13.Lxd8** (+5,8 für dich, Häufigkeit etwa 16 %). Beide Damen fallen, dir bleibt eine Figur mehr.
