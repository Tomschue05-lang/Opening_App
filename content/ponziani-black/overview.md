> Weiß baut mit c3 das Zentrum vor. Greif sofort mit ...Sf6 an und schlag mit ...d5 zurück.

## Die Idee
3.c3 nimmt dem weißen Springer sein Feld c3 und kostet ein Tempo. Du entwickelst 3...Sf6 und greifst e4 an. Spielt Weiß 4.d4, nimmst du auf e4. Spielt Weiß 4.d3 oder 4.Ld3, antwortest du mit 4...d5 im Zentrum.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 Nf6 4.d4 Nxe4 5.d5 Bc5
pfeile: [%cal Gc5f2,Ge4f2,Rd5c6]
seite: schwarz
text: Vuković-Gambit: Du gibst den Springer c6 und greifst f2 an.
```

## Bauernhebel
- **...d5**: trifft das Zentrum, bevor Weiß fertig ist.
- **...e4**: verjagt den Springer f3 mit Tempo.
- Weiß will **d4** und **d5**.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.c3 Nf6 4.Bd3 d5 5.exd5 Qxd5 6.Bc2 e4
pfeile: [%cal Ge4f3,Gc8e6]
seite: schwarz
text: ...e4 greift den Springer an, du übernimmst das Zentrum.
```

## Wichtige Felder
- **f2**: Schwachpunkt nach 5.d5 Lc5.
- **d5**: Deine Dame oder dein Springer beherrschen die Mitte.
- **e4**: Vorposten für Springer und Bauern.

## Stärken
- Weiß entwickelt langsam, du kommst zuerst.
- Bei genauem Spiel stehst du in allen Linien mindestens gleich gut.

## Schwächen
- Die Vuković-Linie ist sehr scharf.
- Deine Dame kommt nach ...Dxd5 früh heraus.

## Langfristige Chancen
- Nach 4.d3 d5 rochierst du lang und stürmst mit den g- und h-Bauern.
- Nach 4.d4 Sxe4 5.d5 Lc5 6.dxc6 Lxf2+ verliert Weiß das Rochaderecht, und sein König bleibt in der Mitte.

## Risiken
- Lerne die Zugfolge 6...Lxf2+ und 7...Lb6 genau.
- Wenn dir das zu wild ist, kannst du 5...Se7 spielen.

## Praxis statt Engine
Stockfish sieht dich nach 3...Sf6 minimal vorn (−0,2 aus weißer Sicht). Gefährlich ist nur Unkenntnis: Mit ...Sf6 und ...d5 schlägst du sofort in der Mitte zurück.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d4 Sxe4 5.dxe5 Lc5 6.Le3 Lxe3 7.fxe3 Sg5: **8.Sxg5?** Antwort: **8...Dxg5** (+2,6 für dich, Häufigkeit etwa 40 %). Die Dame greift e3 und g2 an.
- Nach 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.Ld3 d5 5.exd5 Dxd5: **6.0-0?** Antwort: **6...Dxd3** (+7,9 für dich, Häufigkeit etwa 13 %). Der Läufer d3 hängt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.d4 Sxe4 5.d5 Lc5 6.dxc6 Lxf2+ 7.Ke2 Lb6: **8.cxd7+?** Antwort: **8...Lxd7** (+3,4 für dich, Häufigkeit etwa 23 %). Weiß hilft nur deiner Entwicklung.
- Nach 1.e4 e5 2.Sf3 Sc6 3.c3 Sf6 4.Ld3 d5 5.exd5 Dxd5 6.Lc2 e4: **7.Sh4?** Antwort: **7...g5** (+6,5 für dich, Häufigkeit etwa 13 %). Der Springer hat kein gutes Feld.
