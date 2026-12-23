> Bauer gegen Tempo: Du opferst einen Bauern und entwickelst schneller, als Schwarz sich sortieren kann.

## Die Idee
Nach 3.c3 nimmt Schwarz meist an. Du bekommst offene Linien für den Läufer auf c4 und die Türme auf c1 und d1. Dafür fehlt dir ein Bauer: Du musst aktiv bleiben.

```brett
züge: 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Nxc3
pfeile: [%cal Gf1c4,Gd1e2] [%csl Yf7]
text: Entwicklung mit Tempo: Lc4 zielt auf f7, De2 und Td1 folgen.
```

## Bauernhebel
- **e4-e5**: vertreibt den Sf6 und öffnet die Diagonale.
- **c3xd4**: Schlägt Schwarz nicht auf c3, nimmst du auf d4 zurück und hast ein breites Zentrum.

## Wichtige Felder
- **f7**: Ziel von Lc4 und Sg5.
- **d5**: Vorposten für den Sc3.

## Stärken
- Schnelle Entwicklung, Initiative und klare Pläne.
- Schwarz kennt die Gefahren oft nicht.

## Schwächen
- Bei genauer Verteidigung bleibt ein Bauer weniger.
- Du musst die Initiative halten, sonst gerät der Angriff ins Stocken.

## Langfristige Chancen
- Türme auf c1 und d1 drücken auf Dame und d-Bauer, auch ohne direkten Angriff.
- Ein Springer auf d5 ist oft den Bauern wert.

## Risiken
- Tauscht Schwarz viele Figuren, zählt nur noch sein Mehrbauer, und das Endspiel ist schlecht für dich.
- Ohne e5 oder Sd5 läuft der Angriff ins Leere.

## Praxis statt Engine
Stockfish sieht dich rund 0,2 bis 0,3 Bauern hinten, in Meisterpartien gewinnt Schwarz öfter (36 % gegen 25 %). Unter 1800 Elo ist das Gambit viel stärker, weil Schwarz unter Zeitdruck genaue Züge finden muss.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.d4 cxd4 3.c3 d5 4.exd5 Dxd5 5.cxd4 e6 6.Sf3 Sf6 7.Ld3 Sc6 8.0-0: **8...Sxd4?** Antwort: **9.Sxd4** (+6,5 für dich, Häufigkeit etwa 53 %). Auf 9...Dxd4 gewinnt 10.Lb5+ die Dame.
- Nach 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Sxc3 a6 5.Lc4 b5 6.Dd5: **6...Sc6?** Antwort: **7.Dxf7#** (Matt, Häufigkeit etwa 40 %). Der Läufer c4 deckt die Dame.
- Nach 1.e4 c5 2.d4 cxd4 3.c3 Sf6 4.e5: **4...Se4?** Antwort: **5.Dxd4** (+4,3 für dich, Häufigkeit etwa 19 %). Auf 5...d5 fängt 6.f3 den Springer.
- Nach 1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Sxc3 d6 5.Lc4 Sf6 6.Sf3: **6...g6?** Antwort: **7.e5** (+2,7 für dich, Häufigkeit etwa 31 %). Auf 7...dxe5 folgt 8.Lxf7+ Kxf7 9.Dxd8 mit Damengewinn.
