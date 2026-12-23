> Entwickeln, e4 decken und je nach Gegner den Bauernhebel d4 oder den Läufer b5 einsetzen: Sc3 führt zu ruhigem, solidem Spiel.

## Die Idee
Nach 3.Sc3 Sf6 sind beide Seiten symmetrisch entwickelt. Weiß wählt dann: Spanisch (4.Lb5) mit Druck auf den Sc6, Schottisch (4.d4) mit offenem Zentrum oder das seltene Italienisch (4.Lc4).

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5 Bb4
pfeile: [%cal Gb5c6,Gc3e4] [%csl Yc6]
text: Spanisch: Der Läufer greift den Sc6 an, der e5 deckt. Gefesselt ist der Springer erst, wenn der d-Bauer zieht.
```

## Bauernhebel
- **d2-d4**: Der zentrale Hebel, im Schottischen sofort, im Spanischen nach d3 und Te1.
- **e4-e5**: Vertreibt den Sf6 und gewinnt Raum.
- Schwarz kontert mit **...d5**: Das öffnet das Zentrum.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.d4 exd4 5.Nxd4
pfeile: [%cal Gd4c6,Ge4e5] [%csl Yc6]
text: Schottisch: Sxc6 gibt Schwarz nach ...bxc6 Doppelbauern.
```

## Wichtige Felder
- **c6**: Hier entstehen Doppelbauern nach Lxc6 oder Sxc6.
- **g5**: Der Lg5 fesselt den Sf6.
- **e5**: Der schwarze Bauer hier ist dein Ziel. Sein wichtigster Verteidiger ist der Sc6.

## Stärken
- Natürliche Entwicklung, wenig Theorie nötig.
- Doppelbauern für Schwarz in Schottisch und Nimzowitsch.
- Tauscht Schwarz mit ...Lxc3, bekommst du das Läuferpaar.

## Schwächen
- Die Stellung ist symmetrisch, der Vorteil ist klein.
- Das Remis ist oft nah, wenn Schwarz solide spielt.
- Rubinstein (4...Sd4) verlangt genaues Wissen.

## Langfristige Chancen
- Hat Schwarz Doppelbauern auf der c-Linie, ist deine Bauernstruktur im Endspiel oft etwas besser.

## Risiken
- Die Stellung ist symmetrisch: Ohne Plan wird es schnell remis.
- Nach 4.Lc4 kann Schwarz 4...Sxe4 spielen: Auf 5.Sxe4 greift die Gabel ...d5 Läufer und Springer an.

## Praxis statt Engine
Die Engine sieht fast Gleichstand (+0,1). Auf 500 bis 1800 Elo entscheidet aber nicht dieser kleine Wert, sondern wer die Gabel auf d5 und die Fesselung mit Lg5 kennt. Deine einfachen Pläne sind Te1, h3 und Sd5.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lb5 Sd4 5.La4 Lc5 6.Sxe5 0-0 7.Sd3 Lb6 8.e5: **8...Te8?** Antwort: **9.0-0** (+3,0 für dich, Häufigkeit etwa 48 %). Der König verlässt die e-Linie, jetzt ist der Sf6 wirklich angegriffen.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lb5 Lb4 5.0-0 0-0 6.Lxc6 dxc6 7.Sxe5 Te8 8.Sd3: **8...Sxe4?** Antwort: **9.Sxb4** (+5,8 für dich, Häufigkeit etwa 16 %). Der Läufer b4 war angegriffen, auf 9...Sxc3 schlägst du zurück.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lb5 Sd4 5.La4 c6 6.Sxe5 d6 7.Sf3: **7...b5?** Antwort: **8.Sxd4** (+2,6 für dich, Häufigkeit etwa 19 %). Du tauschst zuerst den Springer und behältst den Mehrbauern.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.d4 exd4 5.Sxd4 Lb4 6.Sxc6 bxc6 7.Ld3 d5 8.exd5 cxd5 9.0-0 0-0 10.Lg5 c6 11.Df3: **11...Lg4?** Antwort: **12.Lxf6 Lxf3 13.Lxd8** (+6,0 für dich, Häufigkeit etwa 16 %). Beide Damen fallen, dir bleibt eine Figur mehr.
