> Löse e4 sofort auf, bring den Lc8 vor deine Bauern und drücke dann auf d4.

## 1. e4 sofort auflösen
Nach 1...d5 bekommt Weiß nie in Ruhe e4 und d4. Der Preis: Sc3 jagt deine Dame.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3
pfeile: [%cal Rc3d5]
text: Ein Tempo für Weiß, dafür ist dein Spiel frei.
seite: schwarz
```

## 2. Wohin mit der Dame?
Auf a5 bleibt sie aktiv. Auf d6 schaut sie auf d4, kann aber wieder gejagt werden. Auf d8 ist sie sicher, wirkt aber kaum.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.d4
pfeile: [%cal Ga5c3] [%csl Yd6,Yd8]
text: Nach d4 fesselt die Dame den Sc3 an den König.
seite: schwarz
```

## 3. Erst der Läufer, dann ...e6
Der Lc8 geht nach f5 oder g4, bevor ...e6 die Tür schließt.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.d4 Nf6 5.Nf3 c6 6.Bc4 Bf5
pfeile: [%cal Ge7e6,Gc6d5]
text: Der Läufer steht draußen, jetzt folgt ...e6.
seite: schwarz
```

## 4. Die feste Struktur
...c6 und ...e6 sichern d5 und geben der Dame c7. Dein Ziel ist der Bauer d4.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.d4 Nf6 5.Nf3 c6 6.Bc4 Bf5 7.Bd2 e6
pfeile: [%cal Ga5c7] [%csl Yd4,Yd5]
text: Fest wie im Caro-Kann, mit dem Läufer außerhalb.
seite: schwarz
```

## Was wäre, wenn du ...e6 zu früh spielst?
Dann bleibt der Lc8 hinter den eigenen Bauern stecken.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.d4 Nf6 5.Nf3 c6 6.Bc4 e6
pfeile: [%cal Rc4f7] [%csl Yc8]
text: Der Läufer c8 hat kein gutes Feld mehr.
seite: schwarz
```

## Was wäre, wenn die Dame nach c6 geht?
Dann fesselt Weiß sie an den König.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qc6 4.Bb5
pfeile: [%cal Rb5c6]
text: Die Dame ist verloren, du bekommst nur den Läufer.
seite: schwarz
```

## Die Dame zu Hause: 2...Sf6
Du holst d5 mit dem Springer, so findet Sc3 keine Dame. Der Läufer geht wieder früh raus.

```brett
züge: 1.e4 d5 2.exd5 Nf6 3.d4 Nxd5 4.Nf3 Bg4
pfeile: [%cal Gg4f3]
text: Gegen c4 weicht der Sd5 und d4 wird dein Ziel.
seite: schwarz
```

## Wenn Weiß nicht nimmt
Bei 2.e5 bleibt die Idee: Läufer raus, dann ...e6 und ...c5. Bei 2.Sc3 nimmst du mit ...d4 Raum.

```brett
züge: 1.e4 d5 2.e5 Bf5 3.d4 e6
pfeile: [%cal Gc7c5]
text: Der Hebel ...c5 greift die Basis der Kette an.
seite: schwarz
```

## Welcher Plan wann?
- **Weiß spielt d4**: ...c6 oder ...Sc6, Läufer raus und d4 belagern.
- **Weiß fragt mit h3**: Auf f3 tauschen, wenn d4 dadurch einen Verteidiger verliert, sonst zurückziehen.
- **Weiß lässt d4 weg**: lang rochieren und den Turm auf die d-Linie stellen.
- **Weiß klammert mit c4 an d5**: mit ...c6 oder ...e6 sprengen.
- **Weiß zielt auf f7**: ...e6, sobald der Lc8 draußen ist.

## Bauernhebel
- **...c5** greift d4 an.
- **...e5** bricht die Mitte auf, solange Weiß nicht rochiert hat.
- **...c6** und **...e6** stützen d5.
- **...f5** greift am Königsflügel an.

## Was der Gegner will
Raum mit d4, Tempo gegen deine Dame und Druck auf f7. Sein d5 oder Se4 mit Abzug sind die typischen Drohungen.

```brett
züge: 1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5 4.d4 Nf6 5.Bd2
pfeile: [%cal Rc3e4,Rd2a5]
text: Zieht der Sc3, greift der Ld2 deine Dame an.
seite: schwarz
```

## Stärken
- Die Dame steht aktiv und die Stellung ist solide.
- Der Läufer c8 kommt vor ...e6 heraus.
- Wenig Theorie nötig, Pläne sind leicht zu merken.

## Schwächen
- Weiß hat Zentrum und Raum.
- Die Dame kann angegriffen werden und muss ausweichen.

## Risiken
- Im Portugiesischen (2...Sf6 3.d4 Lg4) bekommst du den Bauern d5 oft nicht sofort zurück. Entwickle dann schnell, sonst fehlt er dir.
- Weiß zielt mit Lc4 und Se5 schnell auf f7.

## Praxis statt Engine
Stockfish gibt Weiß rund +0,7, Meister spielen es deshalb selten. Unter 1800 Elo ist es praktisch: Du erzwingst deine Struktur ab Zug eins und musst wenig lernen.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 d5 2.exd5 Sf6 3.d4 Sxd5 4.Sf3 g6 5.c4 Sb6 6.Sc3 Lg7 7.h3 0-0 8.Le3 Sc6 9.Dd2 e5: **10.Lh6?** Antwort: **10...exd4** (+5,1 für dich, Häufigkeit etwa 16 %). Der Springer c3 ist angegriffen, und c4 wird schwach.
- Nach 1.e4 d5 2.exd5 Dxd5 3.Sc3 Da5 4.d4 Sf6 5.Sf3 Lg4 6.h3 Lxf3 7.Dxf3 c6 8.Ld2 e6 9.0-0-0 Sbd7 10.Kb1 Le7: **11.Sd5?** Antwort: **11...Dxd5** (+6,5 für dich, Häufigkeit etwa 17 %). Der Abzug auf a5 scheitert, weil die Dame selbst auf d5 schlägt.
- Nach 1.e4 d5 2.exd5 Sf6 3.c4 c6 4.dxc6 Sxc6 5.Sf3 e5: **6.Sc3?** Antwort: **6...e4** (+2,0 für dich, Häufigkeit etwa 28 %). Der Springer muss zurück.
- Nach 1.e4 d5 2.exd5 Sf6 3.c4 c6 4.dxc6 Sxc6 5.Sf3 e5 6.d3 e4 7.dxe4 Dxd1+ 8.Kxd1 Sxe4: **9.Ld3?** Antwort: **9...Sxf2+ 10.Ke2 Sxh1** (+5,2 für dich, Häufigkeit etwa 13 %). Der Springer gabelt König und Turm.
