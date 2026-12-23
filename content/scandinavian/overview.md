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
Züge, die naheliegen und verlieren (mit Stockfish geprüft):

- Nach 1.e4 d5 2.exd5 Dxd5: **3.Ld3?** Antwort: **3...Dxg2 4.Df3 Dxf3 5.Sxf3 Sc6** (+2,3 für dich).
- Nach 1.e4 d5 2.Sc3 d4: **3.Sh3?** Antwort: **3...dxc3 4.bxc3 Sf6 5.e5 Lxh3** (+4,7 für dich).
- Nach 1.e4 d5 2.exd5 Dxd5 3.d4 Sc6: **4.La6?** Antwort: **4...Dxg2 5.Lf1 Dxh1 6.Se2 Sf6** (+7,9 für dich).
