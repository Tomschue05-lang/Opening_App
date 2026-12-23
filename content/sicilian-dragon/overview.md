> Im Drachen stellst du den Läufer auf die lange Diagonale nach g7. Rochiert Weiß lang, laufen beide Angriffe um die Wette: sein h-Bauer gegen deine c-Linie.

## Die Idee
Der Läufer auf g7 schaut durch das ganze Brett bis b2. Dazu kommt der Turm auf der offenen c-Linie. Beide zielen auf den weißen König, wenn er lang rochiert. In der Mitte wartest du auf den Moment für ...d5.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6
pfeile: [%cal Gg7d4,Gc6d4,Gd6d5]
text: Läufer und Springer drücken auf d4, der Schlag ...d5 liegt in der Luft.
```

## Welche Antwort, welcher Plan
- **9.Lc4:** ...Ld7, ...Tc8 und ...Se5. Auf h4 antwortest du mit ...h5.
- **9.0-0-0:** sofort ...d5. Der Lc4 fehlt, also ist das Feld frei.
- **9.g4:** ...Le6 bereitet ...d5 noch einmal vor.
- **6.Le2:** ruhig rochieren, dann ...d5 oder ...Le6 mit ...b5.
- **6.Lc4 ohne f3:** Achte auf ...Sxe4 mit ...d5 und auf ...Sg4.
- **6.f4:** ...Sc6 vor ...Lg7, sonst kommt e5 zu stark.

## Bauernhebel
- **...d5** befreit dich, sobald Weiß das Feld nicht mehr kontrolliert.
- **...h5** bremst den weißen h-Bauern.
- **...b5** und **...b4** vertreiben den Sc3, den Verteidiger von e4 und d5.
- Weiß stürmt mit **h4-h5** und **g4**. Tausche nie freiwillig auf h5 mit dem g-Bauern.

## Wohin die Figuren gehören
- **Königsläufer** auf **g7**. Gib ihn nur her, wenn du dafür den Sc3 bekommst.
- **Turm** nach **c8**, oft folgt das Opfer auf **c3**.
- **Damenspringer** über **e5** nach **c4**.
- **Dame** nach **a5** oder **b6**.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.Bc4 Bd7 10.O-O-O Rc8 11.Bb3 Ne5 12.Bh6 Bxh6 13.Qxh6
pfeile: [%cal Gc8c3,Gd8a5]
text: Das Muster zum Merken: Die Dame ist weg von c3, das Qualitätsopfer ist stark.
```

## Wichtige Felder
- **c3**: Hier schlägt dein Turm ein.
- **c4**: Das Traumfeld für den Springer.
- **d5**: Wer dieses Feld beherrscht, steuert die Partie.
- **g4**: Ohne f3 oder h3 springt dein Springer dorthin und jagt den Le3.

## Stärken
- Klare Pläne: Diagonale, c-Linie, Opfer auf c3.
- Dein Läufer auf g7 schützt den König und greift zugleich an.
- Weiß muss genau spielen, viele normale Züge verlieren sofort etwas.

## Schwächen
- Der h-Bauer findet deinen Bauern g6 als Angriffsmarke.
- Langsame Züge am Damenflügel verlieren den Wettlauf.
- Im Jugoslawischen Angriff musst du die Hauptlinien kennen.

## Langfristige Chancen
- Im Endspiel sind deine Mittelbauern d6 und e7 eine Stärke.
- Die halboffene c-Linie bleibt auch ohne Damen wertvoll.
- Nach dem Opfer auf c3 hat Weiß dauerhaft schwache Bauern.

## Risiken
- Springe nie nach g4, solange Lb5+ möglich ist und dein König auf e8 steht.
- Öffne die d-Linie nicht mit ...dxe4, wenn deine Dame ungeschützt auf d8 steht.
- Nimm nach 9.0-0-0 d5 auf d5 nicht mit der Dame zurück, wenn dadurch die Damen getauscht werden und der Bauer fehlt.

## Praxis statt Engine
Die Engine gibt Weiß im Jugoslawischen Angriff einen kleinen Vorteil. Bis 1800 Elo kennt Weiß den Angriff aber selten genau, und deine Gegenschläge wiederholen sich in fast jeder Partie.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Le3 Lg7 7.f3 0-0 8.Dd2 Sc6 9.Lc4 Ld7 10.0-0-0 Tc8 11.Lb3 Se5 12.h4 h5 13.g4 hxg4: **14.fxg4?** Antwort: **14...Txc3** (+1,4 für dich, Häufigkeit etwa 75 %). Der Verteidiger von e4 ist weg, danach fallen g4 und e4.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Le3 Lg7 7.f3 0-0 8.Dd2 Sc6 9.Lc4 Ld7 10.g4 Tc8: **11.0-0-0?** Antwort: **11...Sxd4** (+5,0 für dich, Häufigkeit etwa 23 %). Nach 12.Lxd4 Txc4 hast du eine Figur mehr.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Le3 Lg7 7.f3 0-0 8.Dd2 Sc6 9.Lc4 Ld7 10.0-0-0 Tc8 11.Lb3 Se5 12.Kb1 Sc4 13.Lxc4 Txc4: **14.Lh6?** Antwort: **14...Txd4** (+4,0 für dich, Häufigkeit etwa 20 %). Nach 15.Dxd4 Lxh6 hast du zwei Figuren für den Turm.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Le3 Lg7 7.f3 0-0 8.Dd2 Sc6 9.0-0-0 d5 10.exd5 Sxd5 11.Sxc6 bxc6 12.Sxd5 cxd5 13.Dxd5 Dc7 14.Dxa8 Lf5: **15.Dxa7?** Antwort: **15...Dxc2#** (gewonnen für dich, Häufigkeit etwa 25 %). Der Läufer deckt die Dame auf c2.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Le3 Lg7 7.f3 0-0 8.Dd2 Sc6 9.h4 d5 10.exd5 Sxd5 11.Sxd5 Dxd5: **12.0-0-0?** Antwort: **12...Dxa2** (+4,7 für dich, Häufigkeit etwa 25 %). Der Bauer ist weg, und der weiße König steht ohne Schutz da.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Lc4 Lg7 7.0-0 0-0 8.h3 Sxe4 9.Sxe4 d5: **10.Lxd5?** Antwort: **10...Dxd5** (+5,4 für dich, Häufigkeit etwa 55 %). Zwei weiße Springer hängen, einer davon fällt.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Ld3 Lg7 7.0-0 0-0: **8.Le3?** Antwort: **8...Sg4** (+0,8 für dich, Häufigkeit etwa 32 %). Du bekommst das Läuferpaar, Weiß oft Doppelbauern.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Le3 Lg7 7.Dd2 Sc6: **8.0-0-0?** Antwort: **8...Sg4** (+0,6 für dich, Häufigkeit etwa 19 %). Weicht der Läufer später nach d4 aus, gewinnt ...Lh6 die Dame.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Lb5+ Ld7 7.Lxd7+ Sbxd7 8.0-0 Lg7 9.Te1 0-0: **10.Lf4?** Antwort: **10...e5** (+4,4 für dich, Häufigkeit etwa 12 %). Der Bauer gabelt Läufer und Springer.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Le2 Lg7 7.0-0 0-0 8.Lg5 Sc6 9.Sb3 a6 10.f4 b5: **11.f5?** Antwort: **11...b4** (+2,2 für dich, Häufigkeit etwa 21 %). Der Sc3 muss weg, und e4 verliert seinen Schutz.
