> Ein Springer für zwei Bauern, die ganze Mitte und einen König, der nie mehr rochiert.

## Die Idee
Russisch gilt als trocken und remislich. Mit **4.Sxf7** drehst du das um. Der König muss nach f7, und mit **5.d4** hast du zwei Bauern nebeneinander in der Mitte. Du brauchst nichts zu überstürzen: Der König bleibt auch in zehn Zügen noch unsicher.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nxf7 Kxf7 5.d4
pfeile: [%cal Gf1c4,Gb1c3,Ge4e5]
text: Die Grundstellung: Lc4+ und Sc3 kommen schnell, e5 ist dein großer Hebel.
```

## Welche Antwort, welcher Plan
- **5...Sxe4:** der häufigste Fehler. **6.Dh5+** holt die Figur zurück, du hast zwei Mehrbauern.
- **5...Le7:** **Sc3**, dann **Lc4+** und Rochade.
- **5...g6:** **Sc3** und **Lc4+**, danach f4.
- **5...c5:** die beste Verteidigung. Nimm mit **dxc5** einen dritten Bauern.
- **5...d5 oder ...c6 und ...d5:** **e5** jagt den Springer und nimmt Raum.
- **4...De7:** **Sxh8** und nach ...Dxe4+ **De2** mit Damentausch.

## Bauernhebel
- **e5** öffnet die Mitte, sobald du rochiert hast.
- **f4** bereitet e5 und f5 vor, dein typischer Zug.
- **d5** jagt einen Läufer von e6 oder einen Springer von c6.
- **c4** sprengt die Mitte nach ...d5 und e5.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nxf7 Kxf7 5.d4 Be7 6.Nc3 Re8 7.Bc4+ Be6 8.Bxe6+ Kxe6 9.f4
pfeile: [%cal Gf4f5,Ge4e5]
text: Der Bauernsturm: f5+ oder e5, immer gegen den König auf e6.
```

## Wohin die Figuren gehören
- **Königsläufer** nach **c4** mit Schach. Steht ...c6 schon da, lieber nach **d3**.
- **Damenspringer** nach **c3**, er deckt e4.
- **König** kurz rochieren, der Turm f1 hilft auf der f-Linie.
- **Dame** nach **f3** oder **h5**.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nxf7 Kxf7 5.d4 Be7 6.Nc3 Re8 7.Bc4+ Kf8 8.O-O
pfeile: [%cal Gf2f4,Gc4g8,Gf1e1]
text: Zielstellung: alles entwickelt, König sicher, f4 kommt als Nächstes.
```

## Wichtige Felder
- **f7 und e6**: Hier steht der König und fängt sich Schachs ein.
- **e4**: Halte diesen Bauern, er trägt dein Zentrum.
- **e5**: das Feld für deinen Durchbruch.
- **d5**: Bekommt Schwarz ...d5 in Ruhe durch, atmet er auf.

## Stärken
- Russisch-Spieler wollen Ruhe und bekommen das Gegenteil.
- Du hast klare, einfache Züge.
- Schon ein ungenauer Zug von Schwarz gibt dir die Figur zurück.

## Schwächen
- Findet Schwarz den richtigen Aufbau, steht er besser.
- Ohne Damen verliert dein Angriff viel Kraft.

## Langfristige Chancen
- Zwei verbundene Mittelbauern werden im Endspiel gefährlich.
- Der eingesperrte Turm h8 fehlt Schwarz oft lange.

## Risiken
- Gib **Lc4+** nicht, wenn Schwarz mit **...d5** Tempo gewinnt, zum Beispiel nach ...c6.
- Tausche nicht nur, um zu tauschen: Dir fehlt eine Figur.
- Spielst du e5 zu früh, verlierst du den Halt in der Mitte.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nxf7 Kxf7 5.d4 c5 6.dxc5 Nc6
pfeile: [%cal Rd8a5,Rc6e5,Rd6c5,Gf1c4]
text: Der Plan des Gegners: Mit ...c5 zerlegt er deine Mitte und entwickelt sich schnell. Antworte mit Lc4+.
```

## Praxis statt Engine
- Lern zuerst **5...Sxe4 6.Dh5+**, dann den Aufbau mit Sc3, Lc4+ und 0-0.
- Stockfish gibt Schwarz nach 4.Sxf7 etwas mehr als einen halben Bauern Vorteil. Für ein Figurenopfer ist das erstaunlich wenig.
- In langen Partien gegen gut vorbereitete Gegner ist 4.Sf3 die sichere Wahl.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sxf7 Kxf7 5.d4: **5...Sxe4?** Antwort: **6.Dh5+** (+1,5 für dich, Häufigkeit etwa 31 %). Nach ...g6 gewinnt Dd5+ den Springer zurück.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sxf7 Kxf7 5.d4 Sxe4 6.Dh5+ Ke7 7.De2: **7...d5?** Antwort: **8.Lg5+** (+5,2 für dich, Häufigkeit etwa 72 %). Der Läufer gewinnt die Dame hinter dem König.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sxf7 Kxf7 5.d4 Le7 6.Sc3 Sc6 7.Lc4+: **7...Le6?** Antwort: **8.d5** (+4,3 für dich, Häufigkeit etwa 61 %). Der Bauer greift Läufer und Springer zugleich an.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sxf7 Kxf7 5.d4 De8 6.Sc3: **6...Sxe4?** Antwort: **7.Dh5+** (+1,7 für dich, Häufigkeit etwa 51 %). Nach ...g6 gewinnt Dd5+ den Springer zurück.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sxf7 Kxf7 5.d4 Sxe4 6.Dh5+ Kf6 7.Sc3: **7...Sxc3?** Antwort: **8.Lg5+** (+7,9 für dich, Häufigkeit etwa 44 %). Der König muss weg, dann fällt die Dame d8.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sxf7 Kxf7 5.d4 Lg4 6.f3 Lh5 7.Sc3: **7...Le7?** Antwort: **8.g4** (+1,7 für dich, Häufigkeit etwa 34 %). Der Bauer jagt erst den Läufer, dann mit g5 den Springer.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sxf7 Kxf7 5.d4 c5 6.dxc5 De8 7.Sc3: **7...Sxe4?** Antwort: **8.Dh5+** (+4,4 für dich, Häufigkeit etwa 30 %). Nach ...g6 gewinnt Dd5+ den Springer e4.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sxf7 Kxf7 5.d4 d5 6.e5 Sfd7 7.c4: **7...dxc4?** Antwort: **8.e6+** (+3,1 für dich, Häufigkeit etwa 21 %). Die Bauerngabel holt die Figur zurück.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sxf7 Kxf7 5.d4 d5 6.e5 Se8 7.c4: **7...dxc4?** Antwort: **8.Lxc4+** (+5,5 für dich, Häufigkeit etwa 20 %). Alle deine Figuren kommen mit Schach.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sxf7 Kxf7 5.d4 c5 6.dxc5: **6...Sxe4?** Antwort: **7.Dd5+** (+3,3 für dich, Häufigkeit etwa 18 %). Doppelangriff auf König und Springer.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sxf7 Kxf7 5.d4 c5 6.dxc5: **6...dxc5?** Antwort: **7.Dxd8** (+7,1 für dich, Häufigkeit etwa 3 %). Der König deckt die Dame nicht mehr.
