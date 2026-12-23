> Die Winawer-Variante ist die schärfste Form des Franzosen. Du gibst einen Läufer und bekommst dafür ein festes Ziel: die schwachen weißen Bauern auf der c-Linie.

## Die Idee
Mit ...Lb4 fesselst du den Sc3, der e4 deckt. Weiß muss sich entscheiden: vorrücken, tauschen oder den Bauern geben. Nach e5 greifst du mit ...c5 die Bauernkette an.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.a3 Bxc3+ 6.bxc3 Ne7
pfeile: [%cal Gc5d4,Gd8c7]
text: Weiß hat das Läuferpaar, du hast die c-Linie als Ziel.
```

## Welche Antwort, welcher Plan
- **7.Dg4:** ...Dc7, dann ...cxd4 mit Blick auf c3.
- **7.Sf3 oder 7.h4:** ...Sbc6, ...Da5, ...Ld7 und lange Rochade.
- **Ld3 mit Blick auf h7:** zuerst ...c4, nie kurz rochieren.
- **4.exd5:** ...Sf6, Rochade und immer d5 decken.
- **Andere vierte Züge:** auf e4 nehmen.

## Bauernhebel
- **...c5** greift d4 an.
- **...cxd4** öffnet die c-Linie für deine Dame.
- **...c4** schließt den Damenflügel für deinen König.
- **...f6** löst den Bauern e5 auf.
- Weiß stürmt mit **h4** und **h5**.

## Wohin die Figuren gehören
- **Königsspringer** nach **e7**, später **f5**.
- **Dame** nach **c7** gegen Dg4, sonst nach **a5**.
- **Damenläufer** nach **d7**.
- **König** meist nach **c8**.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.a3 Bxc3+ 6.bxc3 Ne7 7.Qg4 Qc7 8.Qxg7 Rg8 9.Qxh7 cxd4 10.cxd4 Qc3+
pfeile: [%cal Gc3e1,Gc3a1]
text: Das wichtigste Muster: Die Dame greift König und Turm an.
```

## Wichtige Felder
- **c3**: dein Hauptziel in fast jeder Linie.
- **e5**: der weiße Stützpunkt, den du auflöst.
- **h7**: hier droht das Läuferopfer, wenn du zu früh rochierst.
- **d6**: nach ...Lxd2+ schützt dich nur die Rochade.

## Stärken
- Weiß muss viel wissen, du kennst die Muster.
- Automatische Züge wie cxd4 verlieren sofort einen Turm.
- Der geschlossene Damenflügel schützt deinen König.

## Schwächen
- Deine schwarzen Felder sind ohne den Läufer schwach.
- Der Lc8 kommt spät ins Spiel.
- Weiß bekommt oft einen freien h-Bauern.

## Langfristige Chancen
- Im Endspiel fallen die Doppelbauern.
- Deine Springer sind in geschlossenen Stellungen stärker als Läufer.

## Risiken
- Rochiere nie kurz, solange Lxh7+ mit Sg5+ geht.
- Nimm nach ...cxd4 nicht auf c2, wenn die Dame auf h7 steht.
- Nimm nach 4.Ld3 dxe4 5.Lxe4 Sf6 6.Ld3 nicht auf d4.

## Praxis statt Engine
Die Engine gibt Weiß in der Hauptlinie gut einen halben Bauern. Bis 1800 Elo zählt mehr, dass fast jeder zweite Gegner in die Gabel auf c3 läuft.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.e5 c5 5.a3 Lxc3+ 6.bxc3 Se7 7.Dg4 Dc7 8.Dxg7 Tg8 9.Dxh7 cxd4: **10.cxd4?** Antwort: **10...Dc3+** (+4,8 für dich, Häufigkeit etwa 52 %). Die Dame greift König und Turm an.
- Nach 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.e5 c5 5.a3 Lxc3+ 6.bxc3 Se7 7.Dg4 Dc7 8.Ld3 cxd4: **9.cxd4?** Antwort: **9...Dc3+** (+4,1 für dich, Häufigkeit etwa 46 %). Dieselbe Gabel, auch ohne Dxg7.
- Nach 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.e5 c5 5.a3 Lxc3+ 6.bxc3 Se7 7.Dg4 Dc7 8.Sf3 cxd4: **9.cxd4?** Antwort: **9...Dc3+** (+4,3 für dich, Häufigkeit etwa 35 %). Rochiere hier nicht, nimm den Turm.
- Nach 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.e5 c5 5.a3 Lxc3+ 6.bxc3 Se7 7.Dg4 Dc7 8.Dg3 cxd4: **9.Dxg7?** Antwort: **9...Dxc3+** (+5,0 für dich, Häufigkeit etwa 33 %). Die Dame hat c3 verlassen.
- Nach 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.e5 c5 5.Ld2 Se7 6.Sb5 Lxd2+ 7.Dxd2 0-0: **8.Sd6?** Antwort: **8...cxd4** (+1,0 für dich, Häufigkeit etwa 40 %). Der Springer steht schön, aber d4 fällt.
- Nach 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.Ld3 dxe4 5.Lxe4 Sf6: **6.Ld2?** Antwort: **6...Lxc3** (+4,8 für dich, Häufigkeit etwa 12 %). Der Le4 verliert seinen Schutz.
- Nach 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.Ld2 dxe4 5.Sxe4 Dxd4: **6.Lxb4?** Antwort: **6...Dxe4+** (+6,3 für dich, Häufigkeit etwa 27 %). Danach fällt auch der Lb4.
- Nach 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.f3 dxe4 5.fxe4 Dh4+: **6.g3?** Antwort: **6...Dxe4+** (+4,5 für dich, Häufigkeit etwa 60 %). Die Dame greift König und Turm an.
- Nach 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.Lb5+ c6: **5.La4?** Antwort: **5...Da5** (+1,3 für dich, Häufigkeit etwa 50 %). La4 und Sc3 sind zugleich angegriffen.
- Nach 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.Sf3 dxe4 5.Se5 Sf6: **6.Ld2?** Antwort: **6...Dxd4** (+2,8 für dich, Häufigkeit etwa 36 %). Der Se5 hängt, und d4 ist weg.
- Nach 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.Dd3 dxe4 5.Dxe4 Sf6: **6.Df3?** Antwort: **6...Dxd4** (+0,8 für dich, Häufigkeit etwa 19 %). Die Dame hat d4 verlassen.
