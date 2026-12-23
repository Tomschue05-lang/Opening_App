> Die Berliner Verteidigung gilt als eine der festesten Antworten auf Spanisch. Du lernst wenige klare Muster und stehst selten schlecht.

## Die Idee
Statt den Läufer mit ...a6 zu fragen, greifst du sofort e4 an. Rochiert Weiß, nimmst du den Bauern. Er kommt meist zurück, aber deine Figuren stehen danach einfach und sicher.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 5.d4 Nd6
pfeile: [%cal Gd6b5]
text: Der Springer kommt mit Tempo zurück: Der Lb5 ist angegriffen.
```

## Welche Antwort, welcher Plan
- **4.0-0:** auf e4 nehmen, dann ...Sd6 mit Angriff auf den Lb5.
- **5.Te1 oder Sxe5:** zuerst ...Le7, damit die e-Linie zu ist.
- **5.d4 mit 6.Lxc6:** Damentausch, König nach e8, Läuferpaar.
- **4.d3:** ...Lc5, ...d6 und ...0-0.
- **4.Sc3:** ...Sd4 mit Angriff auf den Lb5.
- **Lxc6 und dann Sxe5, wenn e4 gedeckt ist:** ...Dd4 mit Doppelangriff.

## Bauernhebel
- **...d5** öffnet die Mitte, sobald dein König sicher steht.
- **...c5** greift d4 an, wenn du auf c6 mit dem d-Bauern genommen hast.
- **...h5** bremst g4 in der Berliner Mauer.
- Weiß will mit **d4** oder **e5** Raum gewinnen.

## Wohin die Figuren gehören
- **Königsspringer** über **e4** nach **d6**, später **f5**.
- **Königsläufer** nach **e7**, gegen 4.d3 nach **c5**.
- **Damenläufer** nach **e6** oder **f5**.
- **König** in der Mauer nach **e8**, sonst Rochade.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 5.Re1 Nd6 6.Nxe5 Be7
pfeile: [%cal Ge8g8]
text: Zuerst die e-Linie schließen. Auf 6...Sxb5 käme 7.Sxc6+ mit Damengewinn.
```

## Wichtige Felder
- **e4**: dein erstes Ziel.
- **d6**: von hier greift der Springer den Lb5 an.
- **e7**: dein Schutzschild gegen Abzugsschachs auf der e-Linie.
- **d4**: von hier trifft deine Dame oft f2 und e5 zugleich.

## Stärken
- Wenige Züge, die immer wiederkehren.
- Oft Läuferpaar ohne Risiko.
- Viele natürliche Züge von Weiß verlieren Material.

## Schwächen
- In der Mauer verlierst du die Rochade.
- Im Endspiel hat Weiß am Königsflügel einen Bauern mehr.
- Du gewinnst gegen gute Gegner selten schnell.

## Langfristige Chancen
- Die Läufer werden stärker, wenn sich die Stellung öffnet.
- Dein König steht im Endspiel schon nah an der Mitte.

## Risiken
- Nimm nie auf b5, solange ein Abzugsschach auf der e-Linie droht.
- Rochiere nach De2 erst, wenn der Le7 doppelt gedeckt ist.
- Spiele nach 4.0-0 Sxe4 5.Te1 nicht 5...d5.

## Praxis statt Engine
Die Engine sieht fast überall Ausgleich. Gegen Spieler bis 1800 Elo gewinnst du vor allem durch die Fallen auf der e-Linie und mit ...Dd4.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.d3 Lc5 5.Lxc6 dxc6: **6.Sxe5?** Antwort: **6...Dd4** (+4,4 für dich, Häufigkeit etwa 56 %). Die Dame greift f2 und e5 zugleich an.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.d3 Lc5 5.Sxe5 Sxe5 6.d4 c6: **7.dxe5?** Antwort: **7...Sxe4** (+2,3 für dich, Häufigkeit etwa 31 %). Der Lb5 hängt, und auf f2 droht ein Schach.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.0-0 Sxe4 5.De2 Sd6: **6.Sxe5?** Antwort: **6...Sd4** (+1,2 für dich, Häufigkeit etwa 41 %). Dame und Läufer sind angegriffen.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.0-0 Sxe4 5.De2 Sd6 6.Sxe5 Sd4: **7.Sc6+?** Antwort: **7...Sxe2+** (+7,5 für dich, Häufigkeit etwa 28 %). Du nimmst die Dame mit Schach.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.0-0 Sxe4 5.Sc3 Sxc3: **6.dxc3?** Antwort: **6...d6** (+1,6 für dich, Häufigkeit etwa 74 %). Du behältst den Mehrbauern.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.0-0 Sxe4 5.d4 Sd6 6.dxe5 Sxb5: **7.Te1?** Antwort: **7...a5** (+2,3 für dich, Häufigkeit etwa 18 %). Dein Springer hat jetzt das Feld a7.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.0-0 Sxe4 5.d4 Sd6 6.Te1 Sxb5 7.Sxe5 Le7: **8.Sxc6?** Antwort: **8...dxc6** (+4,6 für dich, Häufigkeit etwa 32 %). Die e-Linie ist zu, du hast eine Figur mehr.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.Sc3 Sd4 5.Sxd4 exd4 6.e5 dxc3 7.exf6 Dxf6 8.dxc3 De5+: **9.Le3?** Antwort: **9...Dxb5** (+5,0 für dich, Häufigkeit etwa 33 %). Der Lb5 war ungedeckt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.Sc3 Sd4 5.Lc4 Lc5 6.Sxe5 De7: **7.Lxf7+?** Antwort: **7...Kf8** (+1,4 für dich, Häufigkeit etwa 26 %). Läufer und Springer hängen.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.d4 exd4 5.Sxd4 Sxe4: **6.Sxc6?** Antwort: **6...dxc6** (+1,5 für dich, Häufigkeit etwa 30 %). Der Lb5 hängt, und der Mehrbauer bleibt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 Sf6 4.d4 exd4 5.Sxd4 Sxe4 6.Sxc6 dxc6: **7.Lc4?** Antwort: **7...Dxd1+** (+6,7 für dich, Häufigkeit etwa 8 %). Danach gabelt ...Sxf2+ König und Turm.
