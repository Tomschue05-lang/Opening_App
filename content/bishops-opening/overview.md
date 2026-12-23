> Läufer früh nach c4 gegen f7: Du bleibst flexibel und wählst zwischen ruhigem d3 und aktivem d4.

## Die Idee
Nach 2.Lc4 zielt dein Läufer auf f7, ohne dass du dich auf Sf3 festlegst. Je nach Antwort spielst du ruhig mit d3 und Sf3 oder aktiv mit d4 und Sc3.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.d3
pfeile: [%cal Gc4f7,Gd3e4] [%csl Yf7]
text: Läufer gegen f7, d3 deckt e4.
```

## Wohin die Figuren gehören
- **Lc4** bleibt auf der Diagonale, weicht bei ...c6 und ...d5 nach **b3** zurück.
- **Springer** nach **f3** und **c3** oder d2, dann 0-0 und **Te1**.

## Wann Lxf7+ und Sg5 klappen
Nur wenn danach sofort etwas folgt: eine Gabel (Sg5+ gegen König und Dame) oder ein Damenschach, das eine zweite Figur trifft. Ohne Folge gibst du den Läufer für einen Bauern her. **Sg5** braucht den Lc4 im Rücken und darf nicht einfach geschlagen werden.

## Nach 2...Sf6 3.d4: ein Muster für alles
1. **Schlag auf e5**, sobald Schwarz nicht auf d4 nimmt. Das greift den Sf6 an oder lässt einen Springer auf e4 ohne Deckung stehen.
2. **Such die ungedeckte Figur**, meist steht sie auf e4 oder d8.
3. **Triff zwei Ziele auf einmal**: Lxf7+ holt den König heraus, dann greift Dd5+ König und Springer an.

Siehst du keine Taktik, entwickle weiter: Sf3, 0-0, Te1. Auf der offenen e-Linie steht der schwarze König schlecht.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.d4 Nxe4 4.dxe5 Nc6 5.Bxf7+ Kxf7 6.Qd5+
pfeile: [%cal Gd5f7,Gd5e4] [%csl Re4]
text: Das Muster: Dd5+ trifft den König und den ungedeckten Springer.
```

- **3...exd4**: Sf3, nicht Dxd4, sonst jagt ...Sc6 deine Dame.
- **3...d5**: dxe5, Damen tauschen, 0-0-0 mit Schach.
- **3...Sc6**: d5 jagt den Springer. Geht er nach a5, droht nach Ld3 der Fang mit b4.

## Wenn Schwarz vom Buch abweicht
- **Frühe Dame** (...Df6, ...Dh4): Entwickeln und f7 bzw. f2 im Auge behalten. Gegen ...Df6 hilft Sf3, gegen ...Dh4 zuerst De2, dann Sf3 mit Tempo.
- **...h6 oder ...c6**: Zeitverlust. Sf3 und bald d4; nach 2...h6 3.Sf3 Sc6 geht es mit d4 wie im Italienischen weiter.
- **...d6**: Sf3, Sc3 und d4, ganz in Ruhe.
- **Ungedeckter Bauer oder Figur?** Erst schauen: Geht ein Schach oder ein Doppelangriff?

## Bauernhebel
- **d2-d4**: Der zentrale Hebel, schon im 3. Zug als Urusov-Gambit.
- **f2-f4**: Mit De2 und d3 bereitest du den Königsangriff vor.
- **c2-c3**: Stützt d4 (der c-Bauer nimmt zurück) und gibt dem Läufer über b3 das Rückzugsfeld c2.

## Wichtige Felder
- **f7**: Ziel für Lc4 und später Sg5.
- **d4/d5**: Wer das Zentrum hält, steuert die Partie.
- **e5**: Der schwarze Bauer, gegen den Sf3 und d4 zielen.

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
