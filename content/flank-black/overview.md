> Zieht Weiß am Rand, besetz du mit ...d5 oder ...e5 die Mitte und entwickle schnell.

## Die Idee
Bird, Larsen, Grob und Co. lassen dir das Zentrum. Nimm es, entwickle die Leichtfiguren dahinter und bestrafe lockere Bauernzüge. Gegen 1.f4 kannst du sogar mit ...e5 einen Bauern opfern.

```brett
züge: 1.f4 e5 2.fxe5 d6 3.exd6 Bxd6 4.Nf3 g5
pfeile: [%cal Gg5g4,Gd6h2] [%csl Yg3]
seite: schwarz
text: From-Gambit: ...g4 vertreibt den Springer, dann droht Angriff.
```

## Bauernhebel
- **...e5 oder ...d5**: dein erster Zug ins Zentrum.
- **...c5**: gegen d4, wenn Weiß ruhig aufbaut.
- **...g5-g4** und **...a5-a4**: gegen Sf3 im From-Gambit und gegen b3 bei Larsen.

```brett
züge: 1.b3 e5 2.Bb2 Nc6 3.e3 Nf6 4.Bb5 d6 5.Bxc6+ bxc6 6.Nf3 a5
pfeile: [%cal Ga5a4,Gc6c5,Rb2e5]
seite: schwarz
text: Larsen: Läuferpaar, starke Mitte und ...a4 gegen b3.
```

## Wichtige Felder
- **g3 und h4**: schwach nach 1.f4, dort kann es schnell matt sein.
- **e5 und d4**: wer sie hält, führt das Spiel.
- **b7**: beim Grob Ziel der weißen Dame.

## Stärken
- Du bekommst früh Raum und freie Figuren.
- Fehler wie 2.g4 nach 1.f3 verlieren sofort.

```brett
züge: 1.f3 e5 2.g4
pfeile: [%cal Gd8h4]
seite: schwarz
text: Die Diagonale zum König ist offen: ...Dh4 ist matt.
```

## Schwächen
- Das From-Gambit kostet einen Bauern. Weiß kann mit 2.e4 ins Königsgambit wechseln.
- Ein großes Zentrum will gedeckt werden, sonst greift der Läufer auf b2 oder g2 es an.

## Langfristige Chancen
- Nach 1.d3 d5 2.e4 tauschst du die Damen und Weiß verliert die Rochade.
- Beim Grob bleibt der weiße König am Königsflügel unsicher.

## Risiken
- Im From-Gambit musst du angreifen, sonst fehlt der Bauer.
- Zieh ruhig, wenn Weiß keine Fehler macht: Viele Linien sind nur ausgeglichen.

## Praxis statt Engine
Stockfish sieht dich nach 1.f4 minimal vorn. Flügelzüge sind nicht falsch, aber sie überlassen dir die Mitte. Nimm sie dir mit d5 oder e5.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.f3 d5 2.e4 dxe4 3.fxe4 e5 4.Sf3 Lc5: **5.Sxe5?** Antwort: **5...Dh4+ 6.g3 Dxe4+** (+6,1 für dich, Häufigkeit etwa 34 %). Doppelangriff auf Springer und Turm.
- Nach 1.g4 d5 2.Lg2 Lxg4 3.c4 c6 4.cxd5 cxd5 5.Db3 Sf6 6.Dxb7 Sbd7: **7.Lxd5?** Antwort: **7...Tb8** (+6,1 für dich, Häufigkeit etwa 43 %). Die Dame muss ziehen, danach hängt der Ld5.
- Nach 1.c3 d5 2.d4 Sf6 3.Sf3 Lf5 4.Lg5 e6 5.Sh4 Lxb1 6.Txb1 Sbd7 7.e3 h6: **8.Lf4?** Antwort: **8...g5 9.Lg3 gxh4** (+5,2 für dich, Häufigkeit etwa 31 %). Die Bauerngabel gewinnt eine Figur.
- Nach 1.f4 e5 2.fxe5 d6 3.Sf3 dxe5 4.Sxe5 Ld6 5.Sf3 Lg4: **6.h3?** Antwort: **6...Lg3#** (Matt, Häufigkeit etwa 21 %). h3 hat dem Feld g3 die Deckung genommen.
