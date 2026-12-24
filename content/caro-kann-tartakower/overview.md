> Du nimmst mit dem e-Bauern zurück und bekommst dafür schnelle Figuren, eine offene Linie und den sichersten König im Caro-Kann.

## Die Idee
Nach ...exf6 ist der Weg für den Läufer f8 frei. Du spielst fast immer dasselbe: ...Ld6, ...0-0, ...Te8, ...Sd7 und ...Sf8. Der Doppelbauer sieht schief aus, schützt aber deinen König und nimmt Weiß die Felder e5 und g5.

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Nxf6+ exf6
pfeile: [%cal Gf8d6,Ge8g8,Gf6e5,Gf6g5]
text: Dein Läufer kommt sofort heraus, der Bauer f6 hält Springer und Läufer fern.
```

## Welche Antwort, welcher Plan
- **6.Sf3 mit Ld3:** ...Ld6, Rochade, ...Lg4-h5, ...Sd7, ...Dc7.
- **6.c3 mit Ld3 und Dc2:** ...Te8+, dann **...h5** statt ...g6.
- **6.Lc4:** ...Ld6, Rochade, ...Lg4 und ...Sd7-b6.
- **6.c4:** ...Ld6, ...Te8, ...Lg4 gegen den Verteidiger von d4.
- **6.Lf4:** ...Ld6, nach dem Tausch prüfst du ...Db4+.
- **5.Sg3:** ...h5, der h-Bauer jagt den Springer.

## Bauernhebel
- **...f5** und dann **...f4** vertreibt Figuren von e3 und g3.
- **...h5** stoppt den Angriff auf h7.
- **...c5** greift d4 an, wenn Weiß langsam spielt.
- **...b5** öffnet Linien gegen die lange Rochade.
- Weiß hofft auf **c4** und **d5**.

## Wohin die Figuren gehören
- **Königsläufer** nach **d6**, er schaut auf h2.
- **Königsturm** nach **e8**, auf die offene Linie.
- **Damenspringer** über **d7** nach **f8**, dort deckt er h7.
- **Damenläufer** nach **g4** oder **e6**.
- **Dame** nach **c7**, hinter den Läufer d6.

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Nxf6+ exf6 6.c3 Bd6 7.Bd3 O-O 8.Ne2 Re8 9.O-O Nd7 10.Bf4 Nf8
pfeile: [%cal Gf8h7,Ge8e2,Gf8g6]
text: Die Standardstellung: Turm auf e8, Springer auf f8. So gibt es kein Matt auf h7.
```

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Nxf6+ exf6 6.c3 Bd6 7.Bd3 O-O 8.Qc2 Re8+ 9.Ne2
pfeile: [%cal Rd3h7,Re1c1,Rh2h4]
text: Der Plan des Gegners: Dame und Läufer auf h7, lang rochieren und den h-Bauern vorschicken.
```

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Nxf6+ exf6 6.c3 Bd6 7.Bd3 O-O 8.Qc2 Re8+ 9.Ne2 h5 10.O-O h4
pfeile: [%cal Gh4h3,Gh4g3]
text: Dein Gegenplan: Der h-Bauer rettet h7 und stört gleich den weißen König.
```

## Wichtige Felder
- **e8**: der beste Platz für deinen Turm.
- **h7**: der einzige Punkt, den Weiß angreifen kann.
- **d5**: hierhin will dein Springer, wenn Weiß c5 spielt.
- **f4**: Zielfeld für deinen f-Bauern.

## Stärken
- Der Aufbau ist fast immer gleich und leicht zu merken.
- Dein König steht hinter drei bis vier Bauern sehr sicher.
- Du entwickelst dich schneller als in den meisten Caro-Kann-Varianten.

## Schwächen
- Weiß hat am Damenflügel einen Bauern mehr und kann einen Freibauern bilden.
- Dein Doppelbauer schafft allein keinen Freibauern.
- Ein reines Bauernendspiel ist für dich oft schlecht.

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Nxf6+ exf6 6.Nf3 Bd6 7.Be2 O-O 8.O-O Re8 9.Re1 Bf5 10.c4 Nd7
pfeile: [%cal Rd4d5,Rb2b4,Gd7f8]
text: Langfristig will Weiß mit d5 einen Freibauern. Halte Figuren auf dem Brett und blockiere d5.
```

## Langfristige Chancen
- Mit Figuren auf dem Brett zählt deine Aktivität mehr als die Bauern.
- Der Springer geht von f8 nach e6 oder g6 und drückt auf d4 und f4.
- Nach ...f5-f4 bekommst du Angriff am Königsflügel.

## Risiken
- Spiel gegen Dc2 und Ld3 nicht **...Lg4**, denn dann fällt h7 mit Schach.
- Auch **...g6** hilft dort nicht immer: Weiß opfert auf g6.
- Tausche nicht alle Figuren ab, sonst zählt die weiße Mehrheit.

## Praxis statt Engine
- Stockfish sieht Weiß meist nur minimal vorne, oft steht es gleich.
- Spitzenspieler haben die Variante in den letzten Jahren wiederbelebt, vor allem wegen **...h5**.
- Merke dir zuerst das Schema: **...Ld6, ...0-0, ...Te8, ...Sd7-f8**.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Sxf6+ exf6 6.Sf3 Ld6 7.Ld3 0-0 8.De2 Te8: **9.Le4?** Antwort: **9...f5** (+6,3 für dich, Häufigkeit etwa 18 %). Der Läufer ist gefesselt und geht verloren.
- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Sxf6+ exf6 6.De2+ Le6: **7.Lf4?** Antwort: **7...Dxd4** (+5,3 für dich, Häufigkeit etwa 12 %). Die Dame greift f4 und b2 an.
- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Sxf6+ exf6 6.Lf4 Ld6 7.Lxd6 Dxd6: **8.Lc4?** Antwort: **8...Db4+** (+5,5 für dich, Häufigkeit etwa 10 %). Die Dame greift König und Läufer an.
- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Df3 Dxd4 6.Sxf6+ exf6 7.Se2 De5: **8.Lf4?** Antwort: **8...Dxb2** (+3,2 für dich, Häufigkeit etwa 67 %). Turm a1 und Bauern hängen.
- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Sxf6+ exf6 6.Se2 Ld6 7.Sg3 0-0 8.Ld3 Te8+ 9.Le3 f5: **10.Sxf5?** Antwort: **10...Lxf5** (+5,8 für dich, Häufigkeit etwa 63 %). Nach Lxf5 holt ...Da5+ den Läufer.
- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Sc5 e5 6.Sf3 exd4: **7.Dxd4?** Antwort: **7...Dxd4** (+6,2 für dich, Häufigkeit etwa 46 %). Nach Sxd4 nimmt der Läufer auf c5.
- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.f3 Sxe4 6.fxe4 e5 7.dxe5 Dh4+: **8.g3?** Antwort: **8...Dxe4+** (+4,8 für dich, Häufigkeit etwa 42 %). Die Dame greift König und Turm h1 an.
- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Df3 Dxd4 6.Sxf6+ exf6: **7.Le3?** Antwort: **7...Lb4+** (+7,0 für dich, Häufigkeit etwa 20 %). Nach c3 schlägst du mit ...Lxc3+ ein.
- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Sxf6+ exf6 6.De2+ Le6 7.Sf3 Ld6 8.g3 0-0: **9.Lf4?** Antwort: **9...Lxf4** (+3,2 für dich, Häufigkeit etwa 14 %). Nach gxf4 sind die Bauern kaputt und e2 hängt an der e-Linie.
- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Sg3 h5 6.Lg5 h4: **7.Sf5?** Antwort: **7...Lxf5** (+6,1 für dich, Häufigkeit etwa 12 %). Dein Läufer c8 deckt das Feld f5.
- Nach 1.e4 c6 2.d4 d5 3.Sc3 dxe4 4.Sxe4 Sf6 5.Sg5 Lf5: **6.Df3?** Antwort: **6...Lxc2** (+2,1 für dich, Häufigkeit etwa 10 %). Der Läufer entkommt mit einem Bauern.
