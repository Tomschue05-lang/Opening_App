> Im Sweschnikow vertreibst du den Sd4 mit ...e5. Weiß bekommt das Feld d5, du bekommst Raum, schnelle Entwicklung und oft das Läuferpaar.

## Die Idee
Nach ...e5 muss der weiße Springer ziehen, meist nach b5. Du sperrst d6, vertreibst ihn mit ...a6 an den Rand und nimmst ihm mit ...b5 das Feld c4. Danach greifst du mit ...f5 den Bauern e4 an, der den Sd5 stützt.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 e5 6.Ndb5 d6 7.Bg5 a6 8.Na3 b5
pfeile: [%cal Gb5b4]
text: Der Springer steht auf a3 schlecht, und ...b4 droht als Gabel.
```

## Welche Antwort, welcher Plan
- **9.Lxf6:** mit dem Bauern nehmen, dann ...f5.
- **9.Sd5:** ...Le7, rochieren und den Läufer nach g5 bringen.
- **7.Sd5:** tauschen, ...Sb8 und später ...f5.
- **Andere siebte Züge:** ...a6 und ...b5, dann die Gabel ...b4 prüfen.
- **6.Sf3 oder 6.Sb3:** ...Lb4 und ...d5.
- **6.Sde2:** ...Lc5 mit Angriff auf f2.

## Bauernhebel
- **...f5** greift e4 an und öffnet deinem Läuferpaar das Spiel.
- **...d5** befreit dich, sobald Weiß das Feld nicht mehr beherrscht.
- **...b4** gabelt die Springer auf a3 und c3.
- Weiß greift mit **c4** oder **a4** deinen Bauern b5 an.

## Wohin die Figuren gehören
- **Königsläufer** nach **g7** nach ...gxf6, sonst über **f6** nach **g5**.
- **Damenläufer** nach **e6**, er greift den Sd5 an.
- **Damenspringer** nach **d4** oder über **e7** gegen d5.
- **Turm** nach **b8** oder nach ...gxf6 auf die **g-Linie**.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 e5 6.Ndb5 d6 7.Bg5 a6 8.Na3 b5 9.Bxf6 gxf6 10.Nd5 f5
pfeile: [%cal Gf5e4,Gc8e6]
text: Die Grundstellung der Hauptlinie: Weiß hat d5, du greifst e4 an.
```

## Wichtige Felder
- **d5**: Weiß will hier einen Springer halten, du willst ihn tauschen.
- **d4**: Dein Gegenstück, hier steht dein Springer stark.
- **b4**: Von hier gabelt dein Bauer.
- **c7**: Die Dame muss es decken, solange der Sb5 steht.

## Stärken
- Klarer Aufbau: Die ersten acht Züge sind fast immer gleich.
- Viele normale Züge von Weiß verlieren eine Figur an ...b4.
- Du spielst aktiv und nicht auf Abwarten.

## Schwächen
- Das Feld d5 bekommst du mit Bauern nicht mehr zurück.
- Der Bauer d6 bleibt hinten.
- Nach ...gxf6 steht dein König etwas offen.

## Langfristige Chancen
- Im Endspiel hilft das Läuferpaar gegen Springer am Rand.
- Tauschst du den Sd5 und Weiß nimmt mit dem Bauern, ist das Feld d5 verstellt.
- Deine Bauern am Königsflügel rollen mit ...f4 oder ...e4.

## Risiken
- Nimm auf f6 fast immer mit dem Bauern, nie automatisch mit der Dame.
- Spiele nach 7.Lg5 nicht ...Le7, bevor der Sb5 vertrieben ist.
- Lass den Sa3 nicht ohne Grund nach c4.

## Praxis statt Engine
Weltmeister spielen diese Variante, und die Engine sieht sie als fast ausgeglichen. In Partien bis 1800 Elo kennt Weiß selten mehr als sieben Züge, und dann wirken Gabeln und Doppelangriffe.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 e5 6.Sdb5 d6 7.Lc4 a6 8.Sa3 b5: **9.Lb3?** Antwort: **9...b4** (+4,2 für dich, Häufigkeit etwa 21 %). Der Bauer gabelt beide Springer.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 e5 6.Sdb5 d6 7.Lg5 a6 8.Sa3 b5 9.Lxf6 gxf6 10.Sd5 f5 11.Ld3 Le6: **12.exf5?** Antwort: **12...Lxd5** (+4,2 für dich, Häufigkeit etwa 27 %). Der Sd5 war nur scheinbar geschützt.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 e5 6.Sdb5 d6 7.Lg5 a6 8.Sa3 b5 9.Lxf6 gxf6 10.Sd5 f5 11.Ld3 Le6 12.Dh5 Lg7: **13.exf5?** Antwort: **13...Lxd5** (+3,6 für dich, Häufigkeit etwa 46 %). Auch hier hängt der Springer, sobald Weiß auf f5 nimmt.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 e5 6.Sdb5 d6 7.Lg5 a6 8.Sa3 b5 9.Lxf6 gxf6 10.Sd5 f5: **11.f3?** Antwort: **11...fxe4** (+1,1 für dich, Häufigkeit etwa 17 %). Nach 12.fxe4 kommt ...Dh4+.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 e5 6.Sdb5 d6 7.Lg5 a6 8.Sa3 b5 9.Lxf6 gxf6 10.Sd5 f5 11.c4 b4 12.Sc2 fxe4: **13.Scxb4?** Antwort: **13...Sd4** (+1,3 für dich, Häufigkeit etwa 66 %). Dein Springer steht stärker als der Bauer b4 wert war.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 e5 6.Sdb5 d6 7.Sd5 Sxd5 8.Dxd5 a6: **9.Sc3?** Antwort: **9...Sd4** (+1,4 für dich, Häufigkeit etwa 60 %). Du drohst ...Sxc2+ und jagst danach die Dame.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 e5 6.Sf3 Lb4 7.Lg5 h6: **8.Lh4?** Antwort: **8...g5** (+2,6 für dich, Häufigkeit etwa 32 %). Nach 9.Lg3 fällt e4.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 e5 6.Sxc6 bxc6 7.Lg5 Tb8: **8.b3?** Antwort: **8...Da5** (+1,3 für dich, Häufigkeit etwa 58 %). Die Dame greift Sc3 und Lg5 an.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 e5 6.Sde2 Lc5: **7.Lg5?** Antwort: **7...Lxf2+** (+1,5 für dich, Häufigkeit etwa 24 %). Nach 8.Kxf2 Sg4+ holst du den Lg5.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 e5 6.Sde2 Lc5: **7.h3?** Antwort: **7...Db6** (+1,8 für dich, Häufigkeit etwa 23 %). f2 ist zweimal angegriffen.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sf6 5.Sxc6 bxc6: **6.e5?** Antwort: **6...Da5+** (+1,7 für dich, Häufigkeit etwa 29 %). Das Schach gewinnt den Bauern e5.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sf6 5.f3 e5: **6.Sf5?** Antwort: **6...d5** (+1,1 für dich, Häufigkeit etwa 22 %). Du öffnest die Mitte und greifst den Springer an.
