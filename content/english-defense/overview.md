> Lass Weiß die Mitte bauen, dann greif sie mit allem an. Fast jede deiner Figuren zielt auf e4.

## Die Idee
Du besetzt die Mitte nicht, du beschießt sie. **...Lb7** zielt auf e4, **...Lb4** fesselt den Springer, der e4 deckt, **...f5** greift den Bauern direkt an. Weiß muss e4 mehrfach decken und kommt kaum zur Entwicklung.

```brett
züge: 1.d4 e6 2.c4 b6 3.Nc3 Bb7 4.e4 Bb4 5.Bd3 f5
seite: schwarz
pfeile: [%cal Gb7e4,Gf5e4,Gb4c3]
text: Die Grundstellung: Läufer, Bauer und Fesselung richten sich alle gegen e4.
```

## Welche Antwort, welcher Plan
- **5.Ld3:** ...f5. Auf exf5 oder e5 nimmst du **g2**.
- **5.f3:** ...f5, auf exf5 folgt **...Sh6** mit Bauernopfer.
- **5.Dc2:** **...Dh4** greift e4 von der Seite an.
- **5.d5:** ...De7, dann ...exd5 und ...Lxc3+.
- **3.e4 Lb7 4.Ld3:** **...Sc6** und ...Sb4 jagen den Läufer.
- **3.e4 Lb7 4.d5 oder 4.e5:** ...Lb4+ mit schneller Entwicklung.
- **4.Sf3 oder 4.e3:** ruhig mit ...Lb4, ...Sf6, Rochade und ...d5.
- **4.a3:** Weiß verhindert ...Lb4, du bewachst e4 mit **...f5**.
- **Ohne c4:** derselbe Aufbau, dazu **...c5** gegen d4.

## Bauernhebel
- **...f5** ist dein wichtigster Hebel gegen e4.
- **...c5** greift d4 an, wenn Weiß ruhig spielt.
- **...d5** nimmt die Mitte, sobald e4 verhindert ist.
- **...d6** greift einen Bauern auf e5 an.
- **...exd5** öffnet die Diagonale, wenn Weiß sie mit d5 verstellt.

```brett
züge: 1.d4 e6 2.c4 b6 3.Nc3 Bb7 4.e4 Bb4 5.Bd3 f5 6.Qe2 Nf6 7.f3 Nc6 8.Be3 f4
seite: schwarz
pfeile: [%cal Gf4e3,Gc6d4,Ge6e5]
text: Hält Weiß e4 fest, wechselst du das Ziel: ...f4 jagt den Läufer, der d4 deckt.
```

## Wohin die Figuren gehören
- **Damenläufer** nach **b7**, dein bester Angreifer.
- **Königsläufer** nach **b4**, er tauscht sich gern gegen c3.
- **Königsspringer** nach **f6**, nach dem Bauernopfer über h6 nach **f5**.
- **Damenspringer** nach **c6**, gegen d4.
- **Dame** oft nach **h4**, wenn Weiß f3 oder Dc2 gespielt hat.

```brett
züge: 1.d4 e6 2.c4 b6 3.Nc3 Bb7 4.Nf3 Bb4 5.e3 Nf6 6.Bd3 O-O 7.O-O d5 8.cxd5 exd5
seite: schwarz
pfeile: [%cal Gf6e4,Gf8e8,Gc7c5]
text: Zielstellung gegen ruhige Aufbauten: e4 gehört dir, danach kommen ...Te8 und ...c5.
```

## Wichtige Felder
- **e4**: um dieses Feld dreht sich alles.
- **g2**: hängt oft, sobald sich die Diagonale öffnet.
- **d4**: das zweite Ziel, wenn e4 gut gedeckt ist.
- **h4**: gutes Feld für die Dame, wenn f3 gespielt ist.

## Stärken
- Viele Gegner bauen die Mitte auf und decken sie dann nicht genug.
- Du bestimmst früh das Thema der Partie.
- Ein Aufbau passt gegen fast alle Züge nach 1.d4.

## Schwächen
- Weiß bekommt viel Raum.
- Der Königsflügel wird nach ...f5 etwas offener.
- Mit **d5** kann Weiß deinen Läufer b7 aussperren.

## Langfristige Chancen
- Weiße Doppelbauern auf c3 und c4 bleiben im Endspiel schwach.
- Der Läufer b7 wird stark, wenn sich die Mitte öffnet.
- Auf 1...e6 kann Weiß mit **2.e4** antworten: Auch dann passt ...b6.

## Risiken
- Nach ...Lxg2 kommt oft Dh5+: Dein König geht dann nach **f8**, nicht ...g6.
- Warte nicht: Ohne schnellen Druck auf e4 erstickt dich die weiße Mitte.
- Nimm auf d4 nichts, wenn dafür der Turm **h8** hängt.

```brett
züge: 1.d4 e6 2.c4 b6 3.Nc3 Bb7 4.e4 Bb4 5.d5 Qe7 6.Nge2 exd5 7.exd5 Bxc3+ 8.bxc3 Nf6
seite: schwarz
pfeile: [%cal Rd5d6,Rc1a3,Gf6d5,Gb7d5]
text: Der Plan des Gegners: d5 sperrt den Läufer b7 aus. Du greifst genau diesen Bauern an.
```

## Praxis statt Engine
- Lern zuerst **4.e4 Lb4 5.Ld3 f5**, dann **3.e4** und die ruhigen Aufbauten.
- Zähl vor jedem Zug Angreifer und Verteidiger von **e4**.
- Stockfish gibt Weiß einen halben bis dreiviertel Bauern. Unter 1800 Elo scheitert die weiße Mitte oft an einem einzigen falschen Zug.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 e6 2.c4 b6 3.e4 Lb7 4.Dc2 Dh4 5.Sd2 f5 6.g3 Df6 7.Se2 fxe4: **8.Sxe4?** Antwort: **8...Df3** (+3,1 für dich, Häufigkeit etwa 77 %). Die Dame greift e4 und den Turm h1 an.
- Nach 1.d4 e6 2.c4 b6 3.Sc3 Lb7 4.e4 Lb4 5.Dc2 Dh4 6.Ld3 f5 7.Sf3 Lxc3+: **8.bxc3?** Antwort: **8...Dg4** (+1,1 für dich, Häufigkeit etwa 74 %). Du greifst g2 und e4 zugleich an.
- Nach 1.d4 e6 2.c4 b6 3.Sc3 Lb7 4.e4 Lb4 5.Ld3 f5 6.exf5 Lxg2: **7.Dh5+?** Antwort: **7...Kf8** (+2,6 für dich, Häufigkeit etwa 52 %). Das Schach hilft nicht, der Turm h1 hängt weiter.
- Nach 1.d4 e6 2.c4 b6 3.e4 Lb7 4.d5 Lb4+ 5.Sd2 Sf6 6.a3 Lxd2+: **7.Dxd2?** Antwort: **7...Sxe4** (+1,3 für dich, Häufigkeit etwa 48 %). Du gewinnst den Bauern mit Angriff auf die Dame.
- Nach 1.d4 e6 2.c4 b6 3.Sc3 Lb7 4.e4 Lb4 5.Dd3 Sf6 6.e5 Se4: **7.Ld2?** Antwort: **7...Sxd2** (+0,7 für dich, Häufigkeit etwa 30 %). Du bekommst das Läuferpaar, danach greift ...d6 die Mitte an.
- Nach 1.d4 e6 2.c4 b6 3.Sc3 Lb7 4.d5 Lb4 5.Dd4 Df6 6.Dd3 Sa6: **7.a3?** Antwort: **7...Sc5** (+2,6 für dich, Häufigkeit etwa 22 %). Die Dame muss ziehen, danach fällt c3 mit Schach.
- Nach 1.d4 e6 2.c4 b6 3.Sc3 Lb7 4.Lf4 Lb4 5.e3 Sf6: **6.Ld3?** Antwort: **6...Lxc3+** (+5,2 für dich, Häufigkeit etwa 21 %). Danach nimmst du g2 und den Turm h1.
- Nach 1.d4 e6 2.Sc3 b6 3.Lf4 Lb7 4.e3 Sf6: **5.Ld3?** Antwort: **5...Lxg2** (+5,4 für dich, Häufigkeit etwa 18 %). Der Turm h1 ist gefangen.
- Nach 1.d4 e6 2.c4 b6 3.e4 Lb7 4.f3 f5 5.exf5 Sh6 6.fxe6 Sf5 7.Se2 dxe6: **8.g4?** Antwort: **8...Dh4+** (+4,2 für dich, Häufigkeit etwa 15 %). Der König muss laufen, f3 fällt.
- Nach 1.d4 e6 2.c4 b6 3.Sc3 Lb7 4.e4 Lb4 5.d5 De7: **6.Sf3?** Antwort: **6...exd5** (+2,2 für dich, Häufigkeit etwa 14 %). Der Bauer e4 ist an die Dame e7 gefesselt.
- Nach 1.d4 e6 2.c4 b6 3.Sc3 Lb7 4.e4 Lb4 5.Ld3 f5 6.De2 Sf6 7.f3 Sc6: **8.Ld2?** Antwort: **8...Sxd4** (+2,3 für dich, Häufigkeit etwa 13 %). Der Läufer d2 verstellt der Dame den Weg nach d4.
- Nach 1.d4 e6 2.c4 b6 3.Sc3 Lb7 4.e4 Lb4 5.Ld3 f5: **6.exf5?** Antwort: **6...Lxg2** (+2,7 für dich, Häufigkeit etwa 12 %). Weiß öffnet selbst die Diagonale zum Turm.
- Nach 1.d4 e6 2.Lf4 b6 3.e3 Lb7: **4.Ld3?** Antwort: **4...Lxg2** (+5,7 für dich, Häufigkeit etwa 11 %). Weiß vergisst g2, der Turm geht verloren.
- Nach 1.d4 e6 2.c4 b6 3.e4 Lb7 4.Ld3 Sc6 5.d5 Se5 6.Sc3 Lb4: **7.Ld2?** Antwort: **7...Sxd3+** (+6,5 für dich, Häufigkeit etwa 11 %). Der Läufer d3 war ungedeckt.
