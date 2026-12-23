> Springer c3, Läufer f4, dann Sb5: Du greifst c7 schon im vierten Zug mit zwei Figuren an. Viele Gegner kennen nur das ruhige London-System und machen dort natürliche Züge, die hier Bauern kosten.

## Die Idee
Im London-System steht dein c-Bauer auf c3. Hier steht der Springer auf c3 und kann nach b5 springen. Zusammen mit dem Lf4 droht er Sc7+ mit Gabel auf König und Turm. Schwarz muss sofort genau antworten.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bf4 e6 4.Nb5
pfeile: [%cal Gb5c7,Gf4c7]
text: Springer und Läufer treffen c7. Schwarz hat nur drei gute Antworten: Sa6, Ld6 und Lb4+.
```

## Wann du Sb5 spielst
- **Sofort** nach 3...e6 und nach 3...c5 4.e3 Sc6.
- **Nicht sofort** nach 3...c5: 4.Sb5? Da5+ kostet dich viel. Erst 4.e3.
- **Gar nicht** nach 3...c6 und 3...a6: Schwarz bewacht b5. Dann spielst du e3 und suchst den Bauernsturm oder e4.

## Bauernhebel
- **f3 und g4** jagen den Läufer auf f5, danach kommt **h4**.
- **h4-h5** öffnet die h-Linie, wenn Schwarz ...g6 und ...0-0 spielt.
- **e3-e4** öffnet die Mitte, wenn Schwarz Zeit mit ...a6 oder ...c6 verloren hat.
- **dxc5** spielst du, bevor ...c4 deinen Läufer von d3 vertreibt.
- Schwarz sprengt mit **...c5** oder **...e5**.

## Wohin die Figuren gehören
- **Damenspringer** nach **b5**, bei ...a6 bleibt er auf c3 oder geht über **a4** nach **c5**.
- **Königsspringer** nach **f3** und dann **e5**, im Bauernsturm über **h3** oder **e2** nach **f4**.
- **Königsläufer** nach **d3** mit Blick auf h7. Droht die Gabel ...e5 und ...e4, besser nach **e2**.
- **König** lang, wenn deine Bauern am Königsflügel laufen, sonst kurz.

```brett
züge: 1.d4 d5 2.Nc3 Nf6 3.Bf4 g6 4.e3 Bg7 5.h4 O-O 6.h5 Nxh5 7.Rxh5 gxh5 8.Qxh5 c6 9.Bd3
pfeile: [%cal Gd3h7,Gh5h7]
text: Das Turmopfer: Du drohst Dxh7 matt, und der schwarze König hat keinen Springer mehr zum Schutz.
```

## Wichtige Felder
- **c7**: dein Ziel in den ersten Zügen.
- **e5**: Vorposten für den Springer, der Lf4 deckt ihn.
- **a5**: Von dort gibt die schwarze Dame Schach. Prüfe vor jedem Sb5 und Lb5, ob du mit c3 blocken kannst.
- **h7**: Ziel von Läufer und Dame, sobald der Sf6 fehlt.

## Stärken
- Schwarz muss schon im vierten Zug genau spielen.
- Du brauchst wenige Muster: Sb5, Bauernsturm, h4-h5.
- Die meisten Gegner haben sich nur auf das normale London-System vorbereitet.

## Schwächen
- Der Springer auf c3 verstellt deinen c-Bauern: Der Hebel c4 fehlt dir.
- Spielt Schwarz genau, steht es ausgeglichen.
- Nach f3 und g4 ist dein eigener König am Königsflügel nicht mehr sicher.

## Langfristige Chancen
- Tauscht Schwarz auf d6 deinen Springer, hast du das Läuferpaar.
- Der gesperrte Läufer auf c8 bleibt nach ...e6 oft lange schlecht.

## Risiken
- Ein Sb5 zur falschen Zeit läuft in ...Da5+.
- Mit Ld3 kannst du in die Bauerngabel ...e5 und ...e4 laufen.
- Kommt dein Angriff nicht an, fehlen dir die vorgerückten Bauern beim Schutz des Königs.

## Praxis statt Engine
Die Engine nennt die Eröffnung ausgeglichen. In Partien bis 1800 Elo zählt, dass Schwarz viele natürliche Züge hat, die sofort Bauern oder den König kosten.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 d5 2.Sc3 Sf6 3.Lf4 g6 4.e3 Lg7 5.h4 0-0 6.h5: **6...Sxh5?** Antwort: **7.Txh5 gxh5 8.Dxh5** (+1,5 für dich, Häufigkeit etwa 69 %). Du drohst Ld3 mit Angriff auf h7, und der Verteidiger auf f6 fehlt.
- Nach 1.d4 d5 2.Sc3 Sf6 3.Lf4 Lf5 4.f3 e6 5.g4 Lg6 6.h4 h6 7.e3 Ld6 8.Sh3: **8...Lxf4?** Antwort: **9.Sxf4** (+1,3 für dich, Häufigkeit etwa 42 %). Der Springer greift den Lg6 an, danach rollt g5.
- Nach 1.d4 d5 2.Sc3 Sf6 3.Lf4 c5 4.e3: **4...Sc6?** Antwort: **5.Sb5** (+1,8 für dich, Häufigkeit etwa 36 %). Du drohst Sc7+, und nach 5...e5 6.Lxe5 fällt bald auch d5.
- Nach 1.d4 d5 2.Sc3 Sf6 3.Lf4 e6 4.Sb5 Lb4+ 5.c3 La5 6.Sf3: **6...c6?** Antwort: **7.Sd6+** (+4,0 für dich, Häufigkeit etwa 29 %). Der Lf4 deckt den Springer, danach kommt die Dame über b3 nach a3.
- Nach 1.d4 d5 2.Sc3 Sf6 3.Lf4 e6 4.Sb5 Lb4+ 5.c3 La5 6.Sf3: **6...Sa6?** Antwort: **7.Da4** (+3,8 für dich, Häufigkeit etwa 16 %). Die Dame greift den La5 an, und dein Springer kann mit Abzug auf den König losgehen.
- Nach 1.d4 d5 2.Sc3 Sf6 3.Lf4 c5 4.e3 cxd4 5.exd4 Lf5 6.Sb5: **6...Da5+?** Antwort: **7.b4** (+2,8 für dich, Häufigkeit etwa 49 %). Auf 7...Dxb4+ folgt 8.Ld2, und Sc7+ kommt mit Gewinn.
- Nach 1.d4 d5 2.Sc3 Sc6 3.Lf4 Sf6 4.Sb5 e5 5.dxe5 Se4 6.Dxd5: **6...Dxd5?** Antwort: **7.Sxc7+** (+4,5 für dich, Häufigkeit etwa 71 %). Die Gabel holt die Dame zurück, und du hast drei Bauern mehr.
