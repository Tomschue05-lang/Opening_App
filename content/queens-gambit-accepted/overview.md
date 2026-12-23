> Das angenommene Damengambit ist kein Bauernraub. Du nimmst auf c4, Weiß muss den Bauern zurückholen, und in dieser Zeit greifst du das Zentrum an.

## Die Idee
Nach 2...dxc4 fehlt Weiß der Bauer, der d5 angreift. Du gibst c4 meist freiwillig zurück und spielst dafür ...e5 oder ...c5. Halte den Bauern nur, wenn Weiß ihn nicht sofort angreift.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.e3 e5 4.Bxc4 exd4 5.exd4 Nf6 6.Nf3 Bd6
pfeile: [%cal Ge8g8,Gb8c6]
text: Weiß hat freie Figuren, du hast den einzelnen Bauern d4 als Ziel.
```

## Welche Antwort, welcher Plan
- **3.Sf3:** ...Sf6, ...e6, ...c5, danach ...a6 mit ...b5.
- **3.Sf3 Sf6 4.Sc3:** ...a6 mit ...b5, der Bauer bleibt.
- **3.e4, 3.e3, 3.Sc3, 3.a4 oder 3.g3:** sofort ...e5.
- **3.Da4+:** ...Sc6 mit Blick auf d4.
- **3.Lf4:** ...b5, denn ...e5 geht nicht.

## Bauernhebel
- **...e5** greift d4 an, sobald Weiß e5 nicht bewacht.
- **...c5** greift d4 in der Hauptvariante an.
- **...b5** gewinnt Tempo gegen den Läufer c4.
- **...b4** vertreibt den Springer c3 und damit den Schutz von e4.
- Weiß hofft auf **d5** und **e5**.

## Wohin die Figuren gehören
- **Königsspringer** nach **f6**.
- **Damenspringer** nach **c6**, in der Hauptvariante nach **d7**.
- **Damenläufer** nach **e6** gegen den Läufer c4, sonst nach **b7**.
- **Königsläufer** nach **d6** oder mit Schach nach **b4**.

```brett
züge: 1.d4 d5 2.c4 dxc4 3.Nf3 Nf6 4.e3 e6 5.Bxc4 c5 6.O-O a6 7.Qe2 b5 8.Bb3 Bb7
pfeile: [%cal Gb7f3,Gc5d4]
text: Die Hauptvariante: Raum am Damenflügel und Druck auf d4.
```

## Wichtige Felder
- **f7**: das Ziel fast aller weißen Angriffe. Decke es mit ...De7, ...Le6 oder ...Se5.
- **d5**: hier blockierst du den Einzelbauern.
- **e4**: fällt oft, wenn Weiß zu früh d5 zieht.
- **c2**: hier droht dein Springer eine Gabel nach Da4+.

## Stärken
- Klare Pläne: ...e5 oder ...c5 löst die Mitte sofort auf.
- Dein Damenläufer ist nie eingesperrt.
- Viele Gegner holen den Bauern falsch zurück und verlieren d4 oder e4.

## Schwächen
- Weiß entwickelt sich schnell und zielt auf f7.
- Nach 3.e4 brauchst du genaue Züge.
- Wer c4 um jeden Preis hält, verliert den Damenflügel.

## Langfristige Chancen
- Der Einzelbauer auf d4 wird im Endspiel schwach.
- Nach dem Damentausch auf d1 steht der weiße König oft in der Mitte.
- Deine Bauern auf a6 und b5 geben dir Raum.

## Risiken
- Nach 3.e3 nie **3...b5?**: 4.a4 c6 5.axb5 cxb5 6.Df3 gewinnt den Turm a8 oder eine Figur.
- Spiel **...Lg4** nicht, solange Db3 zugleich f7 und b7 angreift.
- Spiel **...Lb4** nach d5 nicht, solange Da4+ den Läufer gewinnt.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 d5 2.c4 dxc4 3.Da4+ Sc6: **4.Dxc4?** Antwort: **4...Dxd4** (+1,7 für dich, Häufigkeit etwa 81 %). Weiß holt c4 und verliert d4.
- Nach 1.d4 d5 2.c4 dxc4 3.Sf3 Sf6 4.Sc3 a6 5.e4 b5 6.e5 Sd5 7.a4 Sxc3 8.bxc3 Dd5: **9.axb5?** Antwort: **9...axb5** (+1,1 für dich, Häufigkeit etwa 70 %). Deine Dame deckt a8, der Druck ist weg.
- Nach 1.d4 d5 2.c4 dxc4 3.Sf3 Sf6 4.Sc3 a6 5.e4 b5 6.e5 Sd5: **7.Sxd5?** Antwort: **7...Dxd5** (+1,1 für dich, Häufigkeit etwa 48 %). Deine Dame steht unangreifbar in der Mitte.
- Nach 1.d4 d5 2.c4 dxc4 3.a4 e5: **4.d5?** Antwort: **4...Sf6** (+2,4 für dich, Häufigkeit etwa 29 %). Der Bauer d5 fällt nach ...Lb4.
- Nach 1.d4 d5 2.c4 dxc4 3.Sf3 Sf6 4.Lg5 Se4: **5.Lf4?** Antwort: **5...e5** (+1,9 für dich, Häufigkeit etwa 21 %). Nimmt Weiß mit dem Bauern, folgt ...Dxd1+ mit Gabel auf f2.
- Nach 1.d4 d5 2.c4 dxc4 3.e4 e5 4.d5 Sf6 5.Lxc4 Sxe4: **6.Df3?** Antwort: **6...Sd6** (+2,2 für dich, Häufigkeit etwa 21 %). Der Springer deckt f7 und greift den Läufer an.
- Nach 1.d4 d5 2.c4 dxc4 3.e4 e5 4.d5 Sf6 5.Lxc4 Sxe4: **6.Da4+?** Antwort: **6...Sd7** (+1,7 für dich, Häufigkeit etwa 21 %). Der Springer e4 bleibt gedeckt, f2 hängt.
- Nach 1.d4 d5 2.c4 dxc4 3.e4 e5 4.Sf3 exd4 5.Lxc4 Sc6: **6.Sg5?** Antwort: **6...Se5** (+1,1 für dich, Häufigkeit etwa 19 %). Der Springer deckt f7 mit Tempo.
- Nach 1.d4 d5 2.c4 dxc4 3.e4 e5 4.dxe5 Dxd1+ 5.Kxd1 Sc6 6.Sf3 Lg4: **7.Le2?** Antwort: **7...Lxf3** (+1,4 für dich, Häufigkeit etwa 17 %). Danach fällt e5.
- Nach 1.d4 d5 2.c4 dxc4 3.e4 e5 4.Sf3 exd4 5.Lxc4 Sc6 6.0-0 Le6 7.Lxe6 fxe6: **8.e5?** Antwort: **8...Dd5** (+1,0 für dich, Häufigkeit etwa 15 %). Deine Dame beherrscht die Mitte.
- Nach 1.d4 d5 2.c4 dxc4 3.Sc3 e5 4.d5 Sf6 5.e3 c6: **6.e4?** Antwort: **6...Lb4** (+2,2 für dich, Häufigkeit etwa 13 %). Der Springer c3 ist gefesselt, e4 fällt.
- Nach 1.d4 d5 2.c4 dxc4 3.e4 e5 4.d5 Sf6 5.Sc3 b5: **6.a4?** Antwort: **6...b4** (+2,2 für dich, Häufigkeit etwa 11 %). Der Verteidiger von e4 muss weg.
- Nach 1.d4 d5 2.c4 dxc4 3.e4 e5 4.Sf3 exd4 5.Lxc4 Sc6: **6.Sxd4?** Antwort: **6...Dxd4** (+5,5 für dich, Häufigkeit etwa 10 %). Zwei Angreifer, ein Verteidiger.
- Nach 1.d4 d5 2.c4 dxc4 3.e3 e5 4.d5 c6: **5.e4?** Antwort: **5...Sf6** (+2,3 für dich, Häufigkeit etwa 9 %). Weiß verliert ein Tempo und bald e4.
