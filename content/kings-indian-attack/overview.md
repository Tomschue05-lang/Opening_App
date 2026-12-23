> Sf3, g3, Lg2, 0-0, d3, Sbd2, dann e4: ein Aufbau, den du gegen fast alles spielen kannst. Danach kommt e5, und deine Figuren wandern zum Königsflügel.

## Die Idee
Du spielst Königsindisch mit vertauschten Farben und einem Tempo mehr. Zuerst steht dein König sicher, dann greifst du die Mitte mit e4 an. Hat Schwarz ...e6 gespielt, stößt du mit e5 weiter vor: Der Sf6 muss weg, und der Königsflügel verliert seinen besten Verteidiger.

```brett
züge: 1.Nf3 d5 2.g3 Nf6 3.Bg2 e6 4.O-O Be7 5.d3 O-O 6.Nbd2 c5 7.e4 Nc6 8.Re1
pfeile: [%cal Ge4e5,Gd2f1,Ge1e5]
text: Der volle Aufbau: Te1 stützt e5, danach geht der Springer über f1 zum Königsflügel.
```

## Zwei Wege in den Aufbau
- **1.Sf3 und 2.g3** gegen 1...d5: der klassische Weg.
- **1.e4 und 2.d3** gegen Französisch und Caro-Kann, **3.d3** gegen Sizilianisch mit ...e6: Du sparst dir viel Theorie.
- Gegen 1.e4 e5 passt der Aufbau weniger gut: Dort hat der Lc8 freie Bahn.

## Bauernhebel
- **e4** greift d5 an. Bereite ihn mit d3 und Sbd2 vor.
- **e4-e5** schließt die Mitte und vertreibt den Sf6. Decke e5 so oft, wie Schwarz angreift: Sf3, Te1, De2, Lf4.
- **h4-h5-h6** schwächt die Felder um den König.
- **c4** passt, wenn der schwarze König in der Mitte bleibt oder lang rochiert.
- Schwarz sprengt mit **...f6** oder rollt mit **...b5, ...b4, ...a4**.

## Wohin die Figuren gehören
- **Springer d2** über **f1** und **h2** nach **g4**.
- **Läufer c1** nach **f4**: Er stützt e5, dann ist die Dame frei.
- **Springer d2** nach **c4**, wenn die Bauern auf e4 und e5 stehen bleiben.
- Tauscht Schwarz früh auf e4, geht der Königsläufer besser nach **d3** statt nach g2.

```brett
züge: 1.e4 e6 2.d3 d5 3.Nd2 Nf6 4.Ngf3 c5 5.g3 Nc6 6.Bg2 Be7 7.O-O O-O 8.Re1 b5 9.e5 Nd7 10.Nf1 a5 11.h4 b4 12.Bf4 a4 13.a3
pfeile: [%cal Gf1h2,Gh4h5,Rb4a3]
text: Fischer gegen Mjagmarsuren 1967: a3 bremst Schwarz, danach greift Weiß den König an.
```

## Wichtige Felder
- **e5**: Dein Bauer dort nimmt Schwarz das Feld f6.
- **g4**: Sammelpunkt für den Angriff.
- **c4**: Vorposten, wenn Schwarz ...d4 oder ...dxe4 spielt.
- **d6**: Steht dort ein schwarzer Läufer neben dem Sf6, prüfe sofort die Gabel e5.

## Stärken
- Ein Plan für viele Gegner, wenig Theorie.
- Dein König steht sehr sicher.
- Schwarz macht oft natürliche Züge, die eine Figur kosten (siehe Fallen).

## Schwächen
- Objektiv steht das Spiel etwa gleich, du bekommst keinen Vorteil geschenkt.
- Schwarz bekommt am Damenflügel viel Raum.
- Ohne den Vorstoß e5 stehst du leicht passiv.

## Langfristige Chancen
- Der Königsangriff nach e5 ist langsam, aber schwer zu stoppen.
- Gibt Schwarz den Lc8 für deinen Sf3 oder Sh4 her, hast du das Läuferpaar.

## Risiken
- Rückst du mit e5 vor, bevor du den Bauern decken kannst, geht er verloren.
- Kommst du am Königsflügel zu spät, entscheidet Schwarz die Partie am Damenflügel.

## Praxis statt Engine
Die Engine sieht Gleichstand. Auf 500 bis 1800 Elo zählt mehr, dass du nach zehn Zügen weißt, was zu tun ist: e5, Sf1, h4, Lf4 und Springer nach g4.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e6 2.d3 d5 3.Sd2 Sf6 4.Sgf3 c5 5.g3 Sc6 6.Lg2 Ld6 7.0-0 0-0 8.Te1 Dc7 9.De2: **9...Te8?** Antwort: **10.e5** (+5,0 für dich, Häufigkeit etwa 34 %). Die Gabel trifft Läufer und Springer, und dein Bauer e5 ist dreimal gedeckt.
- Nach 1.e4 e6 2.d3 d5 3.Sd2 Sf6 4.Sgf3 c5 5.g3: **5...Ld6?** Antwort: **6.e5** (+4,7 für dich, Häufigkeit etwa 10 %). Die Gabel trifft Läufer und Springer, auf 6...Lxe5 folgt 7.Sxe5.
- Nach 1.e4 e6 2.d3 d5 3.Sd2 dxe4 4.dxe4 Sf6 5.Sgf3 Lb4 6.e5 Sfd7 7.Ld3 Le7 8.De2 Sc6 9.0-0 0-0 10.Td1: **10...b6?** Antwort: **11.De4** (+6,5 für dich, Häufigkeit etwa 12 %). Die Dame droht Matt auf h7 und greift den Sc6 an.
- Nach 1.e4 c5 2.Sf3 e6 3.d3 a6 4.g3 b5 5.Lg2 Lb7 6.0-0 Le7 7.Te1 d6 8.d4 cxd4 9.Sxd4: **9...Sf6?** Antwort: **10.e5** (+2,5 für dich, Häufigkeit etwa 32 %). Der Bauer greift den Springer an, und dein Lg2 zielt auf b7.
- Nach 1.Sf3 d5 2.g3 c5 3.Lg2 Sc6 4.0-0 e5 5.d3 Sf6 6.e4 dxe4 7.dxe4: **7...Sxe4?** Antwort: **8.Dxd8+ Kxd8 9.Sxe5** (+2,1 für dich, Häufigkeit etwa 26 %). Du holst den Bauern zurück, und der schwarze König steht in der Mitte.
