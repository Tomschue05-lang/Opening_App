> Lc4 zielt auf f7. Halte e4 fest und baue die Mitte auf, oder gib e4 für offene Linien. Hängt eine Figur, schlag zu.

## 1. Der Läufer zielt auf f7
f7 deckt nur der König. Lc4 bremst auch ...d5, und dein f-Bauer bleibt frei.

```brett
züge: 1.e4 e5 2.Bc4
pfeile: [%cal Gc4f7,Gc4d5] [%csl Yf7]
text: Der Läufer schaut auf d5 und f7.
```

## 2. Erst e4, dann d4
Der Preis für Lc4: e5 bleibt in Ruhe, also greift ...Sf6 deinen e4 an. d3 deckt ihn, c3 und Te1 bereiten d4 vor.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.d3 Nc6 4.Nf3 Be7 5.O-O O-O 6.c3 d6 7.Re1
pfeile: [%cal Ge1e4,Gd3d4,Gc3d4]
text: e4 ist gedeckt, d4 ist vorbereitet.
```

## 3. Oder sofort 3.d4
Du opferst e4 und bekommst offene Linien. Der Turm auf e1 fesselt den gierigen Springer.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.d4 exd4 4.Nf3 Nc6 5.O-O Nxe4 6.Re1
pfeile: [%cal Ge1e4,Ge1e8] [%csl Re4]
text: Der Se4 ist an den König gefesselt.
```

## Was wäre, wenn du 3.f4 spielst?
Dann fällt e4, denn noch deckt ihn niemand. Erst e4 sichern, dann darf der f-Bauer laufen.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.f4
pfeile: [%cal Rf6e4] [%csl Ye4]
text: Zu früh: ...Sxe4 nimmt den Bauern.
```

## Was wäre, wenn Schwarz e5 ungedeckt lässt?
Nimm den Bauern. Erst danach kommt Lxf7+ mit Schach, bevor du den Springer rettest.

```brett
züge: 1.e4 e5 2.Bc4 Bc5 3.Nf3 Nf6 4.Nxe5 Nc6 5.Bxf7+
pfeile: [%cal Ge5f7] [%csl Rf8]
text: Der König muss ziehen und darf nicht mehr rochieren.
```

## Was wäre, wenn Schwarz auf e4 greift?
Nach 3.d4 Sxe4 4.dxe5 suchst du die ungedeckte Figur und triffst zwei Ziele auf einmal.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.d4 Nxe4 4.dxe5 Nc6 5.Bxf7+ Kxf7 6.Qd5+
pfeile: [%cal Gd5f7,Gd5e4] [%csl Re4]
text: Dd5+ trifft den König und den ungedeckten Springer.
```

## Welcher Plan wann?
- **2...Sf6, ruhig:** d3, Sf3, 0-0, c3, Te1, später d4.
- **2...Sf6, scharf:** d4. Nach ...exd4 Sf3 und 0-0, nach ...d5 dxe5 und Damentausch.
- **2...Lc5:** Sf3 gegen e5, dann d3 und c3, oder De2.
- **2...Sc6:** Sf3, und auf ...Sf6 kommt Sg5 gegen f7.
- **2...d6 oder ...h6:** Sf3 und d4, du hast mehr Raum.
- **Frühe Dame oder ...c6:** mit Tempo entwickeln und f7 im Auge behalten.

## Wann Lxf7+ und Sg5 klappen
Nur wenn sofort etwas folgt: eine Gabel oder ein Damenschach, das eine zweite Figur trifft. Sg5 braucht den Lc4 im Rücken.

```brett
züge: 1.e4 e5 2.Bc4 Nc6 3.Nf3 Nf6 4.Ng5
pfeile: [%cal Gg5f7,Gc4f7]
text: Zwei Angreifer, aber f7 deckt nur der König.
```

## Bauernstruktur und Hebel
**d4** ist dein Hebel gegen e5, **c3** stützt ihn und gibt dem Läufer c2. **f4** kommt nur, wenn e4 sicher ist.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.d3 Nc6 4.Nf3 Be7 5.O-O O-O 6.c3
pfeile: [%cal Gd3d4] [%csl Yc2]
text: c3 bereitet d4 vor und öffnet c2 für den Läufer.
```

## Was der Gegner will
Mit ...c6 und ...d5 will Schwarz deinen Läufer jagen und die Mitte nehmen. Weich nach b3 aus und greif d5 an.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.d3 c6 4.Nf3 d5 5.Bb3
pfeile: [%cal Rd5e4,Gb3d5]
text: Von b3 aus drückst du weiter auf d5.
```

## Stärken
- Flexibel: Du zwingst Schwarz keine Theorie auf.
- Wenig Theorie bei ruhigem Aufbau.

## Schwächen
- Schwarz gleicht oft leicht aus, wenn du zu passiv spielst.

> Keine Eile: Erst entwickeln, dann d4 oder f4.

## Langfristige Chancen
- Mit f4 oder d4 öffnest du Linien, auf die dein Lc4 schon zeigt.

## Risiken
- Schwarz gewinnt mit ...c6 und ...d5 Zeit gegen deinen Läufer.
- Ein früher Angriff auf f7 ohne Entwicklung geht nach hinten los.

## Praxis statt Engine
Die Engine sieht fast Gleichstand. Auf 500 bis 1800 Elo ist der Aufbau trotzdem gut: Lc4, d3, Sf3, 0-0, c3 und Te1 sind leicht zu spielen, und viele Gegner unterschätzen den Druck auf f7.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Lc4 Sf6 3.d4 Sc6 4.d5: **4...Sd4?** Antwort: **5.c3 Sxe4 6.cxd4** (+5,2 für dich, Häufigkeit etwa 47 %). Der Springer hat kein sicheres Feld, auf b5 schlägt ihn der Lc4.
- Nach 1.e4 e5 2.Lc4 Df6 3.Sf3 Dg6 4.0-0: **4...d5?** Antwort: **5.Sxe5** (+6,1 für dich, Häufigkeit etwa 11 %). Der Springer greift die Dame an, danach fällt auch d5.
- Nach 1.e4 e5 2.Lc4 Sf6 3.d4 d6 4.dxe5 dxe5 5.Lxf7+ Kxf7 6.Dxd8: **6...Sxe4?** Antwort: **7.Dd5+ Le6 8.Dxe4** (+9,2 für dich, Häufigkeit etwa 13 %). Doppelangriff auf König und Se4.
- Nach 1.e4 e5 2.Lc4 Sf6 3.d4 Sc6 4.d5 Sa5 5.Ld3: **5...Lc5?** Antwort: **6.c3** (+4,1 für dich, Häufigkeit etwa 22 %). Es droht b4 mit Gabel auf Läufer und Springer.
