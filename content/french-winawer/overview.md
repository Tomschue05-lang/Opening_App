> Mit ...Lb4 fesselst du den Verteidiger von e4. Weiß bekommt das Läuferpaar, du bekommst dafür schwache Bauern auf der c-Linie als Ziel.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.a3 Bxc3+ 6.bxc3 Ne7
pfeile: [%cal Gc5d4] [%csl Yc2,Yc3]
text: Dein Läufer hat auf c3 getauscht. Jetzt stehen c2 und c3 doppelt, und c5 greift d4 an.
```

## 1. Fessle den Verteidiger
Der Springer c3 deckt e4. Sobald er gefesselt ist, droht dein Bauer d5 dort zu schlagen.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4
pfeile: [%cal Gb4c3,Gd5e4]
text: Der Läufer fesselt den Springer an den König. Damit ist e4 nicht mehr wirklich gedeckt.
```

### Was wäre, wenn Weiß nur die Fesselung aufhebt?
Dann nimmst du auf e4 und holst dir danach den Bauern d4.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.Bd2 dxe4 5.Nxe4 Qxd4
pfeile: [%cal Gd4e4,Gd4b2]
text: Deine Dame hat d4 genommen. Sie greift den Springer e4 und den Bauern b2 an.
```

## 2. Greif die Kette mit ...c5 an
Meist schiebt Weiß nach e5. Jetzt trägt d4 die ganze Kette, also setzt du dort an.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5
pfeile: [%cal Gc5d4] [%csl Ye5]
text: c5 greift d4 an. Fällt der Bauer, verliert auch e5 seine Stütze.
```

### Warum gibst du den Läufer her?
Weil der Tausch die Bauern von Weiß dauerhaft beschädigt.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.a3
pfeile: [%cal Ra3b4,Gb4c3]
text: a3 greift deinen Läufer an. Du schlägst auf c3, und Weiß muss mit dem b-Bauern zurücknehmen.
```

## 3. Weiß greift g7 an, du zielst auf c3
Ohne deinen Läufer sind die schwarzen Felder schwach. Darum kommt die weiße Dame, und du antwortest mit einem Gegenangriff.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.a3 Bxc3+ 6.bxc3 Ne7 7.Qg4
pfeile: [%cal Rg4g7,Gd8c7]
text: Die Dame greift g7 an. Du deckst nicht, sondern stellst deine Dame auf die c-Linie.
```

## 4. Öffne die c-Linie
Weiß nimmt am Königsflügel zwei Bauern. In dieser Zeit schlägst du auf d4, und deine Dame sieht c3.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.a3 Bxc3+ 6.bxc3 Ne7 7.Qg4 Qc7 8.Qxg7 Rg8 9.Qxh7 cxd4
pfeile: [%cal Gc7c3]
text: Die c-Linie ist offen. Deine Dame droht auf c3 mit Schach zu schlagen.
```

### Was wäre, wenn Weiß auf d4 zurücknimmt?
Das ist der natürliche Zug, und er kostet einen Turm.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.a3 Bxc3+ 6.bxc3 Ne7 7.Qg4 Qc7 8.Qxg7 Rg8 9.Qxh7 cxd4 10.cxd4 Qc3+
pfeile: [%cal Gc3e1,Gc3a1]
text: Deine Dame gibt dem König Schach und greift zugleich den Turm a1 an.
```

## 5. Kommt die Dame nicht, schließt du den Damenflügel
Lässt Weiß g7 in Ruhe, geht deine Dame nach a5 und drückt auf c3. Danach macht ...c4 die Stellung zu, und dein König ist dort sicher.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.a3 Bxc3+ 6.bxc3 Ne7 7.Nf3 Nbc6 8.Bd3 Qa5 9.Bd2 c4 10.Be2 Bd7
pfeile: [%cal Ge8c8] [%csl Yc4]
text: Der Bauer c4 hält den Damenflügel geschlossen. Darum rochierst du lang.
```

### Was wäre, wenn du kurz rochierst?
Zielt der Läufer d3 auf h7, läufst du in ein Opfer.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.a3 Bxc3+ 6.bxc3 Ne7 7.Nf3 Nbc6 8.Bd3 O-O
pfeile: [%cal Rd3h7,Rf3g5]
text: Der Läufer schlägt auf h7 mit Schach, danach kommt der Springer nach g5. Dein König findet keinen Schutz.
```

## Welcher Plan wann?
Schau, was Weiß mit seinem Bauern e4 und danach mit d4 macht.
### Er tauscht auf d5
Dann ist die Stellung offen. Jetzt darfst du kurz rochieren und nimmst die e-Linie.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.exd5 exd5 5.Bd3 Nf6 6.Ne2 O-O 7.O-O Re8 8.Bg5 c6
pfeile: [%cal Ge8e2,Gc6d5]
text: Dein Turm steht auf der offenen e-Linie. c6 stützt d5, das Weiß angreift.
```

### Er schlägt auf c5
Dann hat e5 keine Stütze mehr, und du greifst den Bauern mit ...f6 an.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.dxc5 Nc6 6.Nf3 Bxc5 7.Bd3 f6
pfeile: [%cal Gf6e5,Gc6e5]
text: Bauer und Springer greifen e5 an. Auf d4 steht kein Bauer mehr, der ihn stützt.
```

### Er stellt den Läufer nach d2
Dann tauschst du die Läufer und rochierst, bevor ein Springer auf d6 stört.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.Bd2 Ne7 6.Nb5 Bxd2+ 7.Qxd2 O-O
pfeile: [%cal Rb5d6,Gc5d4]
text: Auf d6 gäbe der Springer jetzt kein Schach mehr. Du greifst in Ruhe weiter d4 an.
```

## Bauernstruktur und Hebel
Hast du mit ...c4 den Druck auf d4 aufgegeben, ist ...f6 dein Hebel.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.a3 Bxc3+ 6.bxc3 Ne7 7.Nf3 Nbc6 8.Be2 Qa5 9.Bd2 Bd7 10.O-O c4 11.a4 f6
pfeile: [%cal Gf6e5,Gc6e5]
text: Bauer und Springer greifen e5 an. Verschwindet der Bauer, bekommen deine Figuren Platz.
```

## Was Weiß will
Er schiebt den h-Bauern vor, um deinen Königsflügel aufzureißen.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.a3 Bxc3+ 6.bxc3 Ne7 7.h4
pfeile: [%cal Rh4h5,Gh7h6]
text: Weiß will über h5 bis nach h6. Kommt der Bauer nach h5, hältst du ihn mit h6 auf.
```

## Stärken
Weiß muss seine schwachen Bauern bewachen und findet kaum Zeit für einen Angriff.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.a3 Bxc3+ 6.bxc3 Ne7 7.Nf3 Nbc6 8.Bd3 Qa5 9.O-O c4
pfeile: [%cal Gc4d3,Ga5c3]
text: c4 greift den Läufer an, deine Dame den Bauern c3. Weiß muss reagieren.
```

## Schwächen
Dein schwarzfeldriger Läufer fehlt. Auf diesen Feldern hat der weiße Läufer keinen Gegner.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.a3 Bxc3+ 6.bxc3 Ne7 7.Nf3 Nbc6 8.a4
pfeile: [%cal Rc1a3] [%csl Yc5]
text: Der Bauer hat a3 geräumt. Von dort würde der Läufer c1 auf c5 drücken.
```

## Langfristige Chancen
Im Endspiel wird die Bauernstellung von Weiß zur Last.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.a3 Bxc3+ 6.bxc3 Ne7 7.dxc5 Qa5 8.Bd2 Qxc5
pfeile: [%csl Ya3,Yc2,Yc3]
text: Die Bauern a3, c2 und c3 können sich nicht gegenseitig decken. Jeder von ihnen braucht eine Figur als Schutz.
```

## Risiken
Spielt Weiß früh den Läufer nach d3, sieht d4 ungedeckt aus. Nimm dort nicht.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.Bd3 dxe4 5.Bxe4 Nf6 6.Bd3 Qxd4
pfeile: [%cal Rd3b5,Rd1d4]
text: Der Läufer gibt auf b5 Schach und öffnet die d-Linie. Danach schlägt die weiße Dame deine auf d4.
```

## Praxis statt Engine
Die Engine gibt Weiß gut einen halben Bauern. Trotzdem nimmt bis etwa 1500 Elo rund jeder zweite Gegner falsch auf d4 zurück und verliert den Turm.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5 c5 5.a3 Bxc3+ 6.bxc3 Ne7 7.Qg4 Qc7 8.Qxg7 Rg8 9.Qxh7 cxd4 10.Ne2 Nbc6 11.f4 dxc3 12.Qd3 Bd7
pfeile: [%cal Ge8c8] [%csl Ye1]
text: Auch wenn Weiß alles richtig macht, steht sein König noch auf e1. Du rochierst lang.
```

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
