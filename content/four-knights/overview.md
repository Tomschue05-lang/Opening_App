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
Züge, die naheliegen und verlieren (mit Stockfish geprüft):

- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.d4: **4...La3?** Antwort: **5.dxe5 Sxe5 6.bxa3 De7 7.Le2** (+7,4 für dich).
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lb5 Lb4 5.0-0: **5...d5?** Antwort: **6.Sxe5 Ld7 7.Sxd7 Dxd7 8.exd5** (+4,0 für dich).
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lc4 Sxe4 5.Sxe4: **5...Le7?** Antwort: **6.Sc3 e4 7.Sg1 Se5 8.Ld5** (+4,7 für dich).
