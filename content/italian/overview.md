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
- Ein zu frühes d4 ohne Vorbereitung lässt Schwarz mit ...d5 befreien.
- Mit d3 ist der Vorteil klein.

## Langfristige Chancen
- Ruhiger Plan: d3, dann später d4 oder ein Angriff am Königsflügel.
- Im Evans-Gambit: offene Linien und Angriff gegen den König in der Mitte.
- Der Lc4 wird nach a4 und Lc2/La2 zu einer starken Figur auf der Diagonale gegen f7.

## Risiken
- Nach 4.Sg5 solltest du 4...d5 kennen. 4...Lc5 (Traxler) greift f2 an.
- Im Evans-Gambit fehlt dir ein Bauer: Ohne Initiative stehst du schlechter.
- Fesselungen mit ...Lg4 gegen den Sf3 können lästig werden.

## Praxis statt Engine
Stockfish sieht nur +0,1, also fast Gleichstand. Praktisch ist Italienisch trotzdem stark: Du entwickelst natürlich, und Fehler auf f7 kommen unter 1500 Elo ständig vor.

## Fallen zum Bestrafen
Züge, die naheliegen und verlieren (mit Stockfish geprüft):

- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.b4: **4...Sge7?** Antwort: **5.bxc5 0-0 6.Sc3 d6 7.cxd6** (+7,0 für dich).
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 f5 4.d4: **4...Sh6?** Antwort: **5.Lg5 Se7 6.Lxh6 d6 7.Lg5** (+5,8 für dich).
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 h6 4.d4: **4...Le7?** Antwort: **5.Sxe5 Sxe5 6.dxe5 d6 7.Dd5** (+3,7 für dich).
