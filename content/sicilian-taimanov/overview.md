> Die Taimanow-Variante ist ein Sizilianer zum Verstehen statt zum Auswendiglernen. Mit ...Dc7, ...a6 und ...Sf6 hast du fast immer denselben Aufbau.

## Die Idee
Du entwickelst den Springer nach c6 und hältst den d-Bauern zurück. So bleibt offen, ob dein Läufer nach b4, c5 oder e7 geht. Die Dame auf c7 kontrolliert e5 und greift über die c-Linie an.

```brett
züge: 1.e4 c5 2.Nf3 e6 3.d4 cxd4 4.Nxd4 Nc6 5.Nc3 Qc7 6.Be3 a6 7.Be2 Nf6 8.O-O Bb4
pfeile: [%cal Gb4c3,Gf6e4]
text: Der Läufer greift den Sc3 an, und dahinter wackelt e4.
```

## Welche Antwort, welcher Plan
- **Dd2 mit langer Rochade:** ...Le7, ...b5 und ...Lb7.
- **Ld3 oder Kh1:** auf d4 tauschen, dann ...Lc5.
- **Le2 mit Rochade:** ...Lb4 gegen den Sc3.
- **5.Sb5:** ...d6, später ...a6. Gegen c4 baust du den Igel auf.
- **5.Sxc6 oder 6.Sxc6:** mit dem b-Bauern nehmen und ...d5 spielen.
- **Ld3 ohne Schutz von d4:** Nimm den Springer.

## Bauernhebel
- **...b5** und **...b4** vertreiben den Sc3.
- **...d5** befreit dich, sobald Weiß e4 nicht fest im Griff hat.
- **...e5** vertreibt Figuren von d4 und f4.
- Weiß will mit **e5** deinen Springer vertreiben. Darum stehen Dame und oft ...d6 dagegen.

## Wohin die Figuren gehören
- **Dame** nach **c7**, nach Sdb5 kurz nach **b8**.
- **Königsspringer** nach **f6** gegen e4.
- **Königsläufer** flexibel nach **b4**, **c5** oder **e7**.
- **Damenläufer** nach **b7** gegen e4.

```brett
züge: 1.e4 c5 2.Nf3 e6 3.d4 cxd4 4.Nxd4 Nc6 5.Nc3 Qc7 6.Be3 a6 7.Bd3 Nf6 8.O-O Nxd4 9.Bxd4 Bc5
pfeile: [%cal Gc5d4]
text: Der einfachste Weg zum Ausgleich: erst Springer, dann Läufer tauschen.
```

## Wichtige Felder
- **d4**: Zähle nach jedem Zug, ob der Springer noch gedeckt ist.
- **e5**: Hier darf Weiß nicht ungestört vorrücken.
- **b5**: ...a6 hält Springer fern und bereitet den Vorstoß vor.
- **d6**: Dein schwacher Punkt, solange der Bauer auf d7 steht.

## Stärken
- Ein Aufbau gegen fast alles.
- Du entscheidest spät, wohin der Läufer geht.
- Viele natürliche Züge von Weiß lassen d4 oder c4 ungedeckt.

## Schwächen
- Nach Sdb5 musst du die richtigen Felder kennen.
- Weiß bekommt mit c4 dauerhaft mehr Raum.
- Dein König bleibt länger in der Mitte.

## Langfristige Chancen
- Die c-Linie gehört meist dir.
- Im Igel schlägst du spät mit ...d5 zu.
- Nach ...bxc6 hast du mehr Bauern in der Mitte.

## Risiken
- Spiele ...b5 nicht, wenn e5 deinen Springer angreift und die lange Diagonale offen ist.
- Nimm e4 nicht vor der Rochade, ohne Sxc6 und Sb6 geprüft zu haben.
- Zieh die Dame nach Sdb5 nie nach d8.

## Praxis statt Engine
Die Engine gibt Weiß einen kleinen Vorteil von etwa einem halben Bauern. Bis 1800 Elo zählt mehr, dass du deinen Aufbau kennst und Weiß früh selbst denken muss.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 Sc6 5.Sc3 Dc7 6.Sdb5 Db8 7.g3 a6: **8.Lf4?** Antwort: **8...e5** (+3,0 für dich, Häufigkeit etwa 51 %). Läufer und Springer hängen zugleich.
- Nach 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 Sc6 5.Sc3 Dc7 6.Le3 a6 7.Lc4 Sf6: **8.0-0?** Antwort: **8...Sxd4** (+0,9 für dich, Häufigkeit etwa 27 %). Der Lc4 steht deiner Dame gegenüber.
- Nach 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 Sc6 5.Sc3 Dc7 6.Le3 a6 7.Lc4 Sf6 8.0-0 Sxd4: **9.Lxd4?** Antwort: **9...Dxc4** (+4,0 für dich, Häufigkeit etwa 31 %). Der Läufer war ungedeckt.
- Nach 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 Sc6 5.Sc3 Dc7 6.Le3 a6 7.Le2 Sf6 8.0-0 Lb4: **9.Dd2?** Antwort: **9...Sxe4** (+1,2 für dich, Häufigkeit etwa 15 %). Der Springer greift die Dame an.
- Nach 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 Sc6 5.Sc3 Dc7 6.g3 a6 7.Lg2 Sf6 8.0-0 Sxd4 9.Dxd4 Lc5: **10.Dc4?** Antwort: **10...Lxf2+** (+5,0 für dich, Häufigkeit etwa 19 %). Der Abzug mit Schach gewinnt die Dame.
- Nach 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 Sc6 5.Sc3 Dc7 6.Lg5 a6: **7.Ld3?** Antwort: **7...Sxd4** (+5,0 für dich, Häufigkeit etwa 9 %). Der Läufer verstellt den Schutz von d4.
- Nach 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 Sc6 5.Sb5 d6 6.S1c3 a6: **7.Sa3?** Antwort: **7...b5** (+0,9 für dich, Häufigkeit etwa 36 %). Die Gabel ...b4 kostet Weiß viel Zeit.
- Nach 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 Sc6 5.Sb5 d6 6.Lf4 e5 7.Le3 Sf6 8.Lg5 Da5+: **9.S5c3?** Antwort: **9...Sxe4** (+1,5 für dich, Häufigkeit etwa 39 %). Der Springer greift auch den Lg5 an.
- Nach 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 Sc6 5.Lc4 Sf6: **6.Lg5?** Antwort: **6...Da5+** (+3,3 für dich, Häufigkeit etwa 12 %). Schach und Angriff auf den Lg5 zugleich.
- Nach 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 Sc6 5.c4 Sf6 6.Sc3 Lb4: **7.Lg5?** Antwort: **7...Da5** (+1,6 für dich, Häufigkeit etwa 10 %). Sc3 und Lg5 hängen zugleich.
- Nach 1.e4 c5 2.Sf3 e6 3.d4 cxd4 4.Sxd4 Sc6 5.Le3 Sf6 6.Ld3 d5: **7.e5?** Antwort: **7...Sxe5** (+2,0 für dich, Häufigkeit etwa 10 %). Der Bauer e5 ist ungedeckt.
