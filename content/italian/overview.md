> Läufer nach c4 gegen f7, dann c3 und d4: Du baust ein Zentrum und spielst gegen den schwächsten Punkt im schwarzen Lager.

## Die Idee
Nach 3.Lc4 zielt dein Läufer auf f7, das nur der König deckt. Mit c3 bereitest du d4 vor, damit ein Bauer auf d4 zurücknehmen kann. Je nach Antwort spielst du scharf (Evans-Gambit, 4.Sg5 im Zweispringerspiel) oder ruhig mit d3, Sbd2 und einem langsamen Aufbau.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6
pfeile: [%cal Gd2d4,Gc4f7] [%csl Yd4,Yf7]
text: Giuoco Piano: c3 bereitet d4 vor, der Läufer zielt auf f7.
```

## Bauernhebel
- **d2-d4**: Der zentrale Hebel. Nach exd4 nimmt der c-Bauer zurück, und du hast das Ideal-Zentrum e4/d4.
- **b2-b4** im Evans-Gambit: Ein Bauer für Tempo gegen den Lc5 und schnelles d4.
- **a2-a4** gegen einen Läufer auf b6 im ruhigen Aufbau.
- Schwarz kontert mit **...d5**: Im Zweispringerspiel nach 4.Sg5 ist das der wichtigste Zug.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4
pfeile: [%cal Gb4c5,Gc2c3,Gd2d4]
text: Evans-Gambit: b4 lenkt den Läufer ab, dann c3 und d4 mit Tempo.
```

## Wichtige Felder
- **f7**: Ziel für Lc4, Sg5 und Db3.
- **d4 und d5**: Wer das Zentrum hält, entscheidet die Partie. Sd5 ist ein typischer Sprung.
- **g5**: Für Sg5 gegen f7 und für Lg5, das den Springer f6 fesselt.
- **e5**: Nach d4 und dxe5 kann dein Bauer den Springer f6 vertreiben.

## Wohin die Figuren gehören
- **Lc4** auf der Diagonale gegen f7, notfalls nach **b3** oder **c2** zurück.
- **Sf3**, der Damenspringer über **d2-f1-g3**, 0-0 und **Te1**.

## Wann Sg5 und Lxf7+ klappen
**Sg5** passt im Zweispringerspiel (3...Sf6). Hat Schwarz ...h6 gezogen, geht der Springer auf g5 verloren. **Lxf7+** lohnt nur, wenn danach ein Damenschach oder eine Gabel Material zurückholt.

## Wenn Schwarz vom Buch abweicht
- **Trödelt er** (...h6, ...Sh6, ...f6): Sofort d4.
- **3...h6 4.d4 Sf6?** e5 ist zu schwach: Sxe5.
- **Greift er mit ...f5 an:** Nicht schlagen, sondern d4.
- **Dame oder König stehen auf der e-Linie:** Te1.
- **Schach, das du blocken kannst?** Blocken mit Entwicklung (Sc3 oder Ld2).

## Stärken
- Jede Figur steht auf einem logischen Feld.
- Scharfes Gambit oder ruhiges Manövrieren: Du wählst.

## Schwächen
- Der Lc4 kann mit ...Sa5 oder ...d5 vertrieben werden.
- Ziehst du d4 zu früh, kann sich Schwarz mit ...d5 befreien.
- Mit d3 ist der Vorteil klein.

## Langfristige Chancen
- Ruhiger Plan: d3, dann später d4 oder ein Angriff am Königsflügel.
- Im Evans-Gambit: offene Linien und Angriff gegen den König in der Mitte.
- Nach a4 kann dein Läufer bis a2 zurückgehen und zielt von dort weiter auf f7.

## Risiken
- Nach 4.Sg5 solltest du 4...d5 kennen. 4...Lc5 (Traxler) greift f2 an.
- Im Evans-Gambit fehlt dir ein Bauer: Ohne Initiative stehst du schlechter.
- Fesselungen mit ...Lg4 gegen den Sf3 können lästig werden.

## Praxis statt Engine
Stockfish sieht nur +0,1, also fast Gleichstand. Praktisch ist Italienisch trotzdem stark: Du entwickelst natürlich, und Fehler auf f7 kommen unter 1500 Elo ständig vor.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 f6 4.d4 d6 5.c3 Lg4 6.Db3: **6...Sh6?** Antwort: **7.Lxh6** (+3,8 für dich, Häufigkeit etwa 35 %). Der schwarze Königsflügel ist danach zerstört.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4 Lxb4 5.c3 La5 6.d4 d6 7.Db3: **7...Le6?** Antwort: **8.d5 Sd4 9.Sxd4** (+5,2 für dich, Häufigkeit etwa 19 %). Die Bauerngabel trifft Läufer und Springer.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sd4 4.Sxd4 exd4 5.0-0: **5...Lc5?** Antwort: **6.Lxf7+** (+4,5 für dich, Häufigkeit etwa 20 %). Auf 6...Kxf7 gewinnt 7.Dh5+ den Läufer c5 zurück.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 f5 4.d4 exd4 5.e5 De7 6.0-0: **6...d6?** Antwort: **7.Lg5 Sf6 8.exf6** (+7,1 für dich, Häufigkeit etwa 18 %). Der gefesselte Springer fällt.
