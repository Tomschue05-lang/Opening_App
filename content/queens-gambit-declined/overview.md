> Halte d5 mit ...e6 fest. Danach zählen zwei Fragen: Wie befreist du dich und wie kommt der Lc8 ins Spiel?

## 1. Der feste Punkt d5
Nach 2...e6 kannst du auf d5 immer mit einem Bauern zurücknehmen. Der Preis: Dein Lc8 ist eingesperrt und du hast weniger Raum.

```brett
züge: 1.d4 d5 2.c4 e6
pfeile: [%cal Ge6d5,Rc4d5]
seite: schwarz
text: d5 steht fest, aber der Lc8 schaut auf deine eigenen Bauern.
```

## 2. Befreien durch Tausch
Wer wenig Raum hat, will Figuren loswerden. ...Se4 tauscht gleich zwei Paare.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 h6 7.Bh4 Ne4
pfeile: [%cal Ge7h4,Ge4c3]
seite: schwarz
text: Lasker: ...Se4 bietet zwei Tausche an.
```

## 3. Dann ...c5 oder ...e5
Ist die Stellung leerer, schlägst du gegen die Mitte. Erst danach wirken deine Figuren.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 Nbd7 7.Rc1 c6 8.Bd3 dxc4 9.Bxc4 Nd5 10.Bxe7 Qxe7 11.O-O Nxc3 12.Rxc3 e5
pfeile: [%cal Ge5d4,Gc8g4]
seite: schwarz
text: Orthodox: ...e5 greift d4 an und öffnet dem Lc8 die Diagonale.
```

## 4. Wohin mit dem Lc8?
Im Tartakower geht er nach b7. Dort deckt er d5 und wartet, bis die Diagonale aufgeht.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 h6 7.Bh4 b6 8.Bd3 Bb7
pfeile: [%cal Gb7d5,Gc7c5]
seite: schwarz
text: Tartakower: ...Lb7, dann ...c5.
```

### Nach dem Abtausch
Hier ist er von allein frei.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5
pfeile: [%cal Gc8g4,Gc8e6]
seite: schwarz
text: Nach ...exd5 ist die Diagonale c8-h3 offen.
```

## 5. Was wäre, wenn du zu früh ...e5 spielst?
Erst muss der Sc3 weg. Sonst schlägt Weiß zweimal auf d5.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 Nbd7 7.Rc1 c6 8.Bd3 dxc4 9.Bxc4 Nd5 10.Bxe7 Qxe7 11.O-O e5 12.Bxd5 cxd5 13.Nxd5
pfeile: [%cal Rd5e7]
seite: schwarz
text: Sxd5 greift deine Dame an und gewinnt Material.
```

## 6. Was wäre, wenn ...Se4 zu früh kommt?
Im Tartakower braucht ...Se4 die Vorbereitung mit ...Sbd7 und ...c5.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 h6 7.Bh4 b6 8.Bd3 Ne4 9.Bxe7 Qxe7 10.Nxe4 dxe4 11.Bxe4
pfeile: [%cal Re4a8]
seite: schwarz
text: Der Bauer ist weg und der Ta8 hängt.
```

## 7. Die Falle mit 4...Sbd7
Der Sf6 ist gefesselt und deckt d5 scheinbar nicht. Schlägt Weiß trotzdem zu, verliert er eine Figur.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Nbd7 5.cxd5 exd5 6.Nxd5 Nxd5 7.Bxd8 Bb4
pfeile: [%cal Gb4e1]
seite: schwarz
text: ...Lb4+ holt die Dame zurück und du gewinnst eine Figur.
```

## 8. Welcher Plan wann?
- **Weiß fesselt mit Lg5 und lässt die Spannung:** Lasker (...Se4), Orthodox (...c6, ...dxc4) oder Tartakower (...b6).
- **Weiß tauscht früh auf d5:** ...c6, Figuren nach d7 und f8, Lc8 entwickeln.
- **Weiß spielt Lf4 und c5:** Läufer f4 tauschen, dann ...b6 und ...a5 gegen die Kette.

## 9. Was der Gegner will
Weiß will e4 oder im Abtausch den Minderheitsangriff mit b4-b5 gegen deine Bauern.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5 5.Bg5 c6 6.e3 Be7 7.Bd3 Nbd7 8.Qc2 O-O
pfeile: [%cal Rb2b4,Rc2h7]
seite: schwarz
text: Der Minderheitsangriff: Zwei Bauern rücken gegen drei vor.
```

## Stärken
- Sehr solide Stellung, viele Wege zum Ausgleich.
- Gute Endspiele dank der gesunden Bauernstruktur.
- Klare Pläne in jeder Hauptlinie.

## Schwächen
- Der Läufer c8 ist lange eingesperrt.
- Weiß hat meist etwas mehr Raum.
- In der Abtauschvariante droht der Minderheitsangriff.

## Langfristige Chancen
- Mit ...c5 oder ...e5 holst du dir aktives Spiel.
- Jeder Figurentausch macht deinen Raumnachteil kleiner, und deine Bauern sind im Endspiel gesund.

## Risiken
- Wartest du nur ab, greift Weiß am Damenflügel mit b4-b5 an.
- Achte darauf, dass Weiß nicht mit Lxf6 und e4 das Zentrum öffnet, bevor du entwickelt bist.

## Praxis statt Engine
Stockfish gibt Weiß rund +0,3, Schwarz verliert in Meisterpartien nur 33 %, die Hälfte endet remis. Solide heißt hier nicht passiv: Spiel rechtzeitig ...c5, sonst fehlt dir der Raum.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Lg5 Sbd7 5.e3 c6 6.Sf3 Da5 7.Sd2 Lb4 8.Dc2 0-0: **9.Ld3?** Antwort: **9...dxc4 10.Sxc4 Dxg5** (+6,3 für dich, Häufigkeit etwa 44 %). Der Bauernzug öffnet deiner Dame den Weg nach g5.
- Nach 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Lg5 Sbd7 5.e3 c6 6.Sf3 Da5 7.Sd2 Lb4: **8.Db3?** Antwort: **8...dxc4** (+4,9 für dich, Häufigkeit etwa 13 %). Der Bauer greift die Dame an und öffnet den Weg nach g5.
- Nach 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Lg5 Le7 5.e3 0-0 6.Sf3 h6 7.Lh4 b6 8.cxd5 Sxd5 9.Lxe7 Dxe7 10.Sxd5 exd5 11.Tc1 Le6: **12.Lb5?** Antwort: **12...Db4+ 13.Dd2 Dxb5** (+6,3 für dich, Häufigkeit etwa 10 %). Doppelangriff auf König und Läufer.
