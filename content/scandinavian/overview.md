> Greif e4 sofort an und hol die Dame ins Spiel: Du stehst solide und flexibel.

## Die Idee
Nach 1.e4 d5 zwingst du Weiß zur Entscheidung. Nach 2.exd5 holst du den Bauern mit der Dame (2...Dxd5) oder dem Springer (2...Sf6) zurück. Mit 3.Sc3 gewinnt Weiß ein Tempo gegen deine Dame, aber auf a5 steht sie sicher. Danach entwickelst du Läufer und Springer und rochierst.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5
pfeile: [%cal Gg8f6,Gc7c6,Gc8f5] [%csl Ya5]
text: Die Dame steht auf a5 sicher. Jetzt folgen ...Sf6, ...c6 und ...Lf5.
seite: schwarz
```

## Bauernhebel
- **...c6** stützt d5 und gibt der Dame c7.
- **...e6** öffnet den Läufer f8 und stützt d5.
- **...e5** als Gegenstoß in Fianchetto-Aufbauten.
- **...f5** als scharfer Gegenhebel.

```brett
züge: 1.e4 d5 2.exd5 Nf6 3.d4 Nxd5 4.Nf3 g6 5.c4 Nb6
pfeile: [%cal Gb6c4]
text: Gegen c4 weicht der Springer nach b6 aus.
seite: schwarz
```

## Wichtige Felder
- **d5**: Zentrumsfeld für Springer oder Dame.
- **f5**: Aktives Feld für den Läufer vor ...e6.
- **d4**: Ziel für Druck mit ...Sc6 und ...Lf6.
- **e6**: Feld für den Läufer oder Bauern.

## Stärken
- Die Dame steht aktiv und die Stellung ist solide.
- Der Läufer c8 kommt vor ...e6 heraus.
- Wenig Theorie nötig, Pläne sind leicht zu merken.

## Schwächen
- Weiß hat Zentrum und Raum.
- Die Dame kann angegriffen werden und muss ausweichen.

## Langfristige Chancen
- Druck gegen d4 mit ...Sc6 und ...Lf6.
- Gegenspiel auf der c-Linie nach ...c5.

## Risiken
- Im Portugiesischen (2...Sf6 3.d4 Lg4) bekommst du den Bauern d5 oft nicht sofort zurück. Entwickle dann schnell, sonst fehlt er dir.
- Weiß zielt mit Lc4 und Se5 schnell auf f7.

## Praxis statt Engine
Stockfish gibt Weiß rund +0,7, Meister spielen es deshalb selten. Unter 1800 Elo ist es praktisch: Du erzwingst deine Struktur ab Zug eins und musst wenig lernen.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 d5 2.exd5 Sf6 3.d4 Sxd5 4.Sf3 g6 5.c4 Sb6 6.Sc3 Lg7 7.h3 0-0 8.Le3 Sc6 9.Dd2 e5: **10.Lh6?** Antwort: **10...exd4** (+5,1 für dich, Häufigkeit etwa 16 %). Der Springer c3 ist angegriffen, und c4 wird schwach.
- Nach 1.e4 d5 2.exd5 Dxd5 3.Sc3 Da5 4.d4 Sf6 5.Sf3 Lg4 6.h3 Lxf3 7.Dxf3 c6 8.Ld2 e6 9.0-0-0 Sbd7 10.Kb1 Le7: **11.Sd5?** Antwort: **11...Dxd5** (+6,5 für dich, Häufigkeit etwa 17 %). Der Abzug auf a5 scheitert, weil die Dame selbst auf d5 schlägt.
- Nach 1.e4 d5 2.exd5 Sf6 3.c4 c6 4.dxc6 Sxc6 5.Sf3 e5: **6.Sc3?** Antwort: **6...e4** (+2,0 für dich, Häufigkeit etwa 28 %). Der Springer muss zurück.
- Nach 1.e4 d5 2.exd5 Sf6 3.c4 c6 4.dxc6 Sxc6 5.Sf3 e5 6.d3 e4 7.dxe4 Dxd1+ 8.Kxd1 Sxe4: **9.Ld3?** Antwort: **9...Sxf2+ 10.Ke2 Sxh1** (+5,2 für dich, Häufigkeit etwa 13 %). Der Springer gabelt König und Turm.
