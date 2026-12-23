> Stoß sofort mit d4 ins Zentrum: Du hast mehr Raum, Schwarz spielt eng.

## Die Idee
Mit 2...d6 deckt Schwarz den Bauern e5, sperrt aber den Läufer f8 ein. Du spielst 3.d4. Nimmt Schwarz, holst du mit dem Springer zurück und stellst Sc3, Lc4 und die Rochade auf.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 exd4 4.Nxd4 Nf6 5.Nc3 Be7 6.Bc4 O-O 7.O-O a6 8.a4 c5 9.Nf3
pfeile: [%cal Gc3d5,Gc1f4,Gf1e1] [%csl Yd5,Yd6]
text: Nach ...c5 gehört d5 dir. Lf4 und Te1 erhöhen den Druck.
```

## Bauernhebel
- **e4-e5**: öffnet Linien, wenn deine Figuren bereit sind.
- **d4-d5**: gegen 3...Sc6 gewinnst du Raum.
- **g2-g4**: gegen 3...f6 jagst du den Läufer.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 Bg4 4.dxe5 Bxf3 5.Qxf3 dxe5 6.Bc4 Nf6 7.Qb3
pfeile: [%cal Gc4f7,Gb3b7] [%csl Yf7,Yb7]
text: Opernpartie: Dame und Läufer zielen auf f7, b7 hängt auch.
```

## Wichtige Felder
- **d5**: dein Feld für Springer und Läufer.
- **d6**: schwacher Bauer nach ...c5.
- **f7**: Ziel von Lc4 und Sg5.

## Stärken
- Mehr Raum und freie Läufer.
- Viele Fallen, wenn Schwarz ungenau zieht, etwa 3...Sd7 4.Lc4 Le7.
- Gegen 3...Lg4 bekommst du das Läuferpaar.

## Schwächen
- In der Hauptlinie steht Schwarz fest, dein Vorteil bleibt klein.
- Der Bauer e4 braucht Deckung.

## Langfristige Chancen
- Druck auf der d-Linie gegen d6.
- Lange Rochade und Angriff in den Abtauschlinien mit Lg5.

## Risiken
- Lass ...d5 nicht zu, sonst befreit sich Schwarz.
- Opfer nur, wenn die schwarzen Figuren wirklich gefesselt sind.

## Praxis statt Engine
Stockfish gibt dir rund +0,4, und Weiß gewinnt in Meisterpartien 40 %. Schwarz steht eng, aber fest. Entwickle schnell, statt sofort einen Angriff zu erzwingen.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 d6 3.d4 Sd7 4.Lc4 c6 5.dxe5 dxe5 6.0-0: **6...h6?** Antwort: **7.Lxf7+ Kxf7 8.Sxe5+** (+5,0 für dich, Häufigkeit etwa 31 %). Auf 8...Sxe5 folgt 9.Dxd8.
- Nach 1.e4 e5 2.Sf3 d6 3.d4 f6 4.Lc4: **4...Se7?** Antwort: **5.dxe5** (+4,2 für dich, Häufigkeit etwa 27 %). Auf 5...fxe5 folgt 6.Sxe5 dxe5 7.Lf7+ mit Damengewinn.
- Nach 1.e4 e5 2.Sf3 d6 3.d4 Lg4 4.dxe5 Lxf3 5.Dxf3 dxe5 6.Lc4: **6...f6?** Antwort: **7.Db3** (+7,2 für dich, Häufigkeit etwa 12 %). Die Dame greift b7 an, und der Springer g8 hängt.
- Nach 1.e4 e5 2.Sf3 d6 3.d4 Lg4 4.dxe5 Lxf3 5.Dxf3 dxe5 6.Lc4 Sf6 7.Db3 De7 8.Sc3: **8...Sc6?** Antwort: **9.Dxb7 Tb8 10.Dxc6+** (+7,8 für dich, Häufigkeit etwa 19 %). b7 fällt, danach hängt auch der Sc6.
