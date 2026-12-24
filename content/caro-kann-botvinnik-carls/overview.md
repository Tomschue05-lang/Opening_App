> Weiß baut mit e5 eine Kette, du greifst mit ...c5 sofort ihr Fundament d4 an. Danach zielt fast jede deiner Figuren auf e5.

## Die Idee
Du wartest nicht mit ...Lf5, sondern spielst gleich ...c5. Nimmt Weiß auf c5, verliert der Bauer e5 seine Stütze. Mit ...Sc6 greifst du ihn an, mit ...Lg4 fesselst du den Springer, der ihn deckt.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 Nc6 5.Nf3 Bg4
pfeile: [%cal Gg4f3,Gc6e5]
text: Dein Grundmuster: Der Läufer greift den Verteidiger an, der Springer den Bauern e5.
```

## Welche Antwort, welcher Plan
- **4.dxc5 Sc6 5.Sf3:** ...Lg4, dann ...e6 und e5 oder c5 zurückholen.
- **4.dxc5 Sc6 5.Lb5:** ...e6 und ...Sge7, der Springer geht nach f5 oder g6.
- **4.dxc5 Sc6 5.Le3 oder 5.f4:** ...e6, und achte auf ...d4.
- **4.c3:** ...Sc6, ...cxd4, ...Lg4 und ...Sge7-f5 gegen d4.
- **4.Sf3:** ...cxd4 und ...Sc6 mit Druck auf e5.
- **4.c4:** ...cxd4, nach cxd5 nimmst du mit der Dame.

## Bauernhebel
- **...c5** greift das Fundament d4 an.
- **...f6** löst e5 auf, wenn dein König sicher steht.
- **...d4** gabelt, sobald Le3 und Sc3 nebeneinander stehen.
- **...b6** öffnet Linien, wenn Weiß c5 festhält.
- Weiß hofft auf **b4** und **c4**.

## Wohin die Figuren gehören
- **Damenspringer** nach **c6**, gegen d4 und e5.
- **Damenläufer** nach **g4** gegen den Sf3, ohne Sf3 nach **f5**.
- **Königsspringer** über **e7** nach **f5** oder **g6**.
- **Königsläufer** nach **c5**, sonst nach **e7**.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 cxd4 6.cxd4 Bg4 7.Be2 e6 8.O-O Nge7 9.Nc3 Nf5
pfeile: [%cal Gc6d4,Gf5d4,Gg4f3]
text: Gegen 4.c3 greifen beide Springer d4 an, der Läufer bedroht den Verteidiger.
```

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 Nc6 5.Nf3 Bg4 6.Bb5 Qa5+ 7.Nc3 e6 8.Bd2 Qc7 9.b4
pfeile: [%cal Rb4c5,Rb5c6,Rc3d5]
text: Der Plan des Gegners: c5 mit b4 festhalten, c6 fesseln und auf d5 schlagen, sobald deine Dame ungedeckt steht.
```

## Wichtige Felder
- **e5**: der Bauer, um den sich alles dreht.
- **d4**: das Fundament der Kette, nach dxc5 ein Feld für deine Figuren.
- **f5**: das beste Feld für deinen Königsspringer.
- **c5**: hier landet dein Läufer, wenn Weiß den Bauern nicht hält.

## Stärken
- Weiß muss sofort konkret spielen, sonst geht e5 oder d4 verloren.
- Dein Läufer c8 kommt vor ...e6 heraus.
- Viele natürliche Züge wie h3, Le2 und Le3 sind hier schon ungenau.

## Schwächen
- Du gibst für einige Züge einen Bauern.
- Dein König bleibt etwas länger in der Mitte.
- Hält Weiß c5 dauerhaft mit b4, brauchst du ...a5 oder ...b6.

## Langfristige Chancen
- Fällt e5, hast du die breitere Mitte.
- Nach ...Lxf3 und gxf3 bleibt der weiße Königsflügel schwach.
- Der Bauer d4 ist nach 4.c3 auch im Endspiel ein Ziel.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 Nc6 5.Nf3 Bg4 6.c3 e6 7.Be3 Nge7 8.Nbd2 Nf5 9.Bd4 Nfxd4 10.cxd4 Bxf3 11.Nxf3 Bxc5
pfeile: [%cal Gc5b6,Ge8g8]
text: Die Zielstellung: Der Bauer ist zurück, deine Figuren stehen frei und d4 bleibt schwach.
```

## Risiken
- Nimm **e5** nicht mit dem Springer, solange der Läufer g4 an der weißen Dame hängt.
- Nach **Da4+** wackeln c6 und g4 zugleich.
- Steht dein Läufer auf **h5**, prüfe vor ...Sf5 den Gegenzug **g4**.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 Nc6 5.Nf3 Bg4 6.c3 Nxe5 7.Nxe5 Bxd1 8.Bb5+
pfeile: [%cal Rb5e8,Rb5d7]
text: Zu früh genommen: Du hast die Dame, aber nach ...Dd7 holt Weiß sie zurück und hat zwei Figuren mehr.
```

## Praxis statt Engine
- Mit bestem Spiel ist die Variante etwa ausgeglichen.
- Unter 1800 Elo kennen viele Gegner nur die Pläne gegen 3...Lf5.
- Merke dir zuerst zwei Muster: **...Lg4 gegen f3** und **...d4 als Gabel**.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 Sc6 5.f4 e6 6.Le3 d4 7.Lf2 Lxc5: **8.Lb5?** Antwort: **8...Da5+** (+5,1 für dich, Häufigkeit etwa 34 %). Die Dame greift König und Läufer an.
- Nach 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 Sc6 5.Sf3 Lg4 6.Lb5 Da5+ 7.Sc3 e6 8.a3 Lxc5: **9.b4?** Antwort: **9...Lxb4** (+4,8 für dich, Häufigkeit etwa 29 %). Nach axb4 nimmst du den Turm a1.
- Nach 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 Sc6 5.Sc3 e6: **6.Le3?** Antwort: **6...d4** (+3,3 für dich, Häufigkeit etwa 22 %). Der Bauer gabelt Läufer und Springer.
- Nach 1.e4 c6 2.d4 d5 3.e5 c5 4.c3 Sc6 5.Sf3 cxd4 6.cxd4 Lg4 7.Le2 e6 8.0-0 Sge7 9.Sc3 Sf5: **10.h3?** Antwort: **10...Lxf3** (+1,5 für dich, Häufigkeit etwa 26 %). Danach fällt d4.
- Nach 1.e4 c6 2.d4 d5 3.e5 c5 4.Sf3 cxd4 5.Ld3 Sc6: **6.Lb5?** Antwort: **6...Da5+** (+5,7 für dich, Häufigkeit etwa 20 %). Die Dame greift König und Läufer an.
- Nach 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 Sc6 5.Sf3 Lg4 6.c3 e6 7.Le3 Sge7 8.Sbd2 Sf5: **9.h3?** Antwort: **9...Sxe3** (+1,8 für dich, Häufigkeit etwa 20 %). Danach nimmst du auf f3 und c5.
- Nach 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 Sc6 5.Sf3 Lg4 6.Lb5 Da5+ 7.Sc3 e6 8.Ld2 Dc7 9.b4 Lxf3 10.Dxf3 Dxe5+: **11.Se2?** Antwort: **11...Dxa1+** (+4,8 für dich, Häufigkeit etwa 18 %). Der Springer hat die Diagonale nach a1 geöffnet.
- Nach 1.e4 c6 2.d4 d5 3.e5 c5 4.c3 Sc6 5.Ld3 cxd4 6.cxd4 Sxd4: **7.Lb5+?** Antwort: **7...Sxb5** (+6,2 für dich, Häufigkeit etwa 17 %). Dein Springer deckt b5.
- Nach 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 Sc6 5.Lb5 e6 6.Dg4 h5: **7.Dg3?** Antwort: **7...Da5+** (+2,7 für dich, Häufigkeit etwa 16 %). Nach Sc3 gewinnt ...d4 den gefesselten Springer.
- Nach 1.e4 c6 2.d4 d5 3.e5 c5 4.c4 cxd4 5.cxd5 Dxd5 6.Sf3 Sc6 7.Sc3 Da5 8.Sxd4 Dxe5+: **9.Le2?** Antwort: **9...Sxd4** (+4,6 für dich, Häufigkeit etwa 15 %). Weiß hat das Schach abgewehrt und d4 vergessen.
- Nach 1.e4 c6 2.d4 d5 3.e5 c5 4.Sf3 cxd4 5.Sxd4 Sc6 6.c4 e6 7.Sc3 Lb4: **8.Ld2?** Antwort: **8...Sxd4** (+5,0 für dich, Häufigkeit etwa 14 %). Der Läufer verstellt der Dame die Deckung von d4.
- Nach 1.e4 c6 2.d4 d5 3.e5 c5 4.c4 cxd4 5.cxd5 Dxd5 6.Sf3 Sc6: **7.Lf4?** Antwort: **7...De4+** (+4,2 für dich, Häufigkeit etwa 9 %). Die Dame greift König und Läufer an.
