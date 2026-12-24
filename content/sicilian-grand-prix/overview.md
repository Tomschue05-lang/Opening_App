> Der Angriff für alle, die gegen Sizilianisch schnell auf den König spielen wollen. Der Plan d3, De1, Dh4 und f5 passt fast immer.

## Die Idee
Du lässt die offene Mitte mit d4 oft weg und stößt stattdessen den **f-Bauern** vor. Dein Turm steht nach der Rochade schon hinter ihm. Schwarz muss sich verteidigen, bevor sein Spiel am Damenflügel beginnt.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.f4 g6 4.Nf3 Bg7 5.Bb5 d6 6.Bxc6+ bxc6 7.d3 Nf6 8.O-O O-O 9.Qe1
pfeile: [%cal Ge1h4,Gf4f5,Gf3g5]
text: Der Musterangriff: Dame nach h4, Bauer nach f5, Springer nach g5.
```

## Welche Antwort, welcher Plan
- **2...Sc6:** f4, Sf3, **Lb5**. Du tauschst auf c6 und verdoppelst Bauern.
- **2...d6:** f4, Sf3, **Lc4** gegen ...g6, **Lb5+** gegen ...e6.
- **2...e6:** f4, auf ...d5 folgt Sf3. Nach ...d4 geht der Springer nach e2.
- **2...e5:** kein f4, sondern Sf3 und Lc4. Der f-Bauer kommt später.
- **2...a6:** f4, dann Aufbau mit g3 und Lg2.
- **2...Sf6:** sofort e5.

## Bauernhebel
- **f4–f5** öffnet den Läufer c1 und die f-Linie.
- **e4–e5** sperrt den Läufer g7 ein, stark gegen ...e6 mit ...d6.
- **d3–d4** nur, wenn Schwarz Tempo verloren hat.
- Schwarz hofft auf **...d5** und **...c4**.

```brett
züge: 1.e4 c5 2.Nc3 Nc6 3.f4 g6 4.Nf3 Bg7 5.Bb5 d6 6.Bxc6+ bxc6 7.d3 e6 8.O-O Ne7 9.e5
pfeile: [%cal Ge5d6,Gc3e4,Gd1e1] [%csl Gd6,Gf6]
text: Der Hebel e5: Hinter ...e6 und ...g6 sind d6 und f6 schwach.
```

## Wohin die Figuren gehören
- **Königsläufer** nach **b5** gegen ...Sc6, nach **c4** gegen ...d6 mit ...g6.
- **Dame** über **e1** nach **h4** oder **g3**.
- **Königsspringer** nach **f3**, später **g5**.
- **Turm** auf **f1**, dort steht er nach der Rochade schon richtig.
- **Damenläufer** nach **d2**, nach f5 auch nach **h6**.

```brett
züge: 1.e4 c5 2.Nc3 d6 3.f4 g6 4.Nf3 Bg7 5.Bc4 Nc6 6.O-O Nf6 7.d3 O-O 8.Qe1 a6 9.f5
pfeile: [%cal Ge1h4,Gc1h6,Gf3g5]
text: Zielstellung mit Lc4: Alle Figuren schauen auf den König.
```

## Wichtige Felder
- **h4**: dort beginnt der Angriff der Dame.
- **f5**: dein Bauer reißt hier die Stellung auf.
- **c5** und **c6**: Doppelbauern, die du später angreifst.
- **d4**: hier will der schwarze Springer hin.

## Stärken
- Ein Plan gegen fast alle Aufbauten.
- Wenig Theorie, klare Züge.
- Schwarz verteidigt oft schon ab Zug acht.

## Schwächen
- Gegen genaues Spiel steht es nur ausgeglichen.
- Die Diagonale nach g1 ist nach f4 offener.
- Der Läufer c1 steht hinter dem Bauern f4.

## Langfristige Chancen
- Die Doppelbauern auf der c-Linie bleiben Ziele bis ins Endspiel.
- Mit der Mitte zu dauert das Läuferpaar von Schwarz lange.
- Deine Springer sind in geschlossenen Stellungen stark.

## Risiken
- Spiel **f5** nicht, bevor du rochiert hast.
- Lass den Läufer nicht auf **c4** stehen, wenn ...d5 mit Tempo kommt.
- Gegen 2...e6 meide **Lc4**: ...d5 trifft ihn.

```brett
züge: 1.e4 c5 2.Nc3 e6 3.f4 d5 4.Nf3 d4 5.Ne2 Nc6 6.d3 Nf6 7.g3 Be7 8.Bg2 O-O 9.O-O
pfeile: [%cal Rb7b5,Gg3g4,Gf4f5]
text: Der Plan des Gegners: Schwarz stürmt am Damenflügel. Du antwortest mit h3, g4 und f5.
```

## Praxis statt Engine
- Lern zuerst **2...Sc6 3...g6** und **2...d6**, das kommt am häufigsten.
- Gegen 2...Sc6 mit ...g6 ist **...Sd4** die beste Antwort. Kenn dort 6.0-0.
- Der Angriff gewinnt oft, weil Schwarz planlos wartet, nicht weil er zwingend ist.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.Sc3 Sc6 3.f4 g6 4.Sf3 Lg7 5.Lb5: **5...e6?** Antwort: **6.Lxc6** (+1,3 für dich, Häufigkeit etwa 34 %). Der Doppelbauer c5 wird zum Ziel.
- Nach 1.e4 c5 2.Sc3 e5 3.Sf3 Sc6 4.Lc4 d6 5.0-0: **5...Sf6?** Antwort: **6.Sg5** (+2,9 für dich, Häufigkeit etwa 30 %). Auf f7 stehen zwei Angreifer gegen einen Verteidiger.
- Nach 1.e4 c5 2.Sc3 Sc6 3.f4 g6 4.Sf3 Lg7 5.Lb5 Sd4 6.0-0 Sxf3+ 7.Dxf3: **7...e6?** Antwort: **8.f5** (+2,0 für dich, Häufigkeit etwa 26 %). Dame und Turm stehen fertig auf der f-Linie.
- Nach 1.e4 c5 2.Sc3 e6 3.f4 d5 4.Sf3 d4 5.Se2 Sc6 6.d3 Sf6 7.g3: **7...Ld6?** Antwort: **8.e5** (+3,8 für dich, Häufigkeit etwa 19 %). Der Bauer gabelt Läufer und Springer.
- Nach 1.e4 c5 2.Sc3 e5 3.Sf3 d6 4.Lc4: **4...Sf6?** Antwort: **5.Sg5** (+2,3 für dich, Häufigkeit etwa 18 %). Nach ...d5 gewinnst du mindestens einen Bauern.
- Nach 1.e4 c5 2.Sc3 Sc6 3.f4 e5 4.Sf3: **4...Sf6?** Antwort: **5.Sxe5** (+1,6 für dich, Häufigkeit etwa 13 %). Zwei Angreifer auf e5, nur ein Verteidiger.
- Nach 1.e4 c5 2.Sc3 Sc6 3.f4 g6 4.Sf3 Lg7 5.Lb5 d6 6.Lxc6+ bxc6 7.d3: **7...e6?** Antwort: **8.e5** (+1,5 für dich, Häufigkeit etwa 12 %). Die dunklen Felder brechen auf. Mit 8.0-0 bleibt die Idee erhalten.
- Nach 1.e4 c5 2.Sc3 d6 3.f4 e5 4.Sf3: **4...exf4?** Antwort: **5.d4** (+1,8 für dich, Häufigkeit etwa 9 %). Dir gehört die Mitte, und f4 fällt.
- Nach 1.e4 c5 2.Sc3 Sf6 3.e5: **3...Sg4?** Antwort: **4.Dxg4** (+5,5 für dich, Häufigkeit etwa 9 %). Der Springer steht ungedeckt.
