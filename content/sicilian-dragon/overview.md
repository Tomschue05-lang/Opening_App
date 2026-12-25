> Dein Läufer auf g7 und dein Turm auf der c-Linie zielen dorthin, wo Weiß oft hinrochiert. Lässt er vorher d5 unbewacht, schlägst du sofort in der Mitte zu.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.Bc4 Bd7 10.O-O-O Rc8 11.Bb3 Ne5
pfeile: [%cal Gc8c3] [%csl Yb2,Yg7]
text: Der Turm zielt auf den Springer c3. Fällt er, wird b2 schwach, das Ziel deines Läufers auf g7.
```

## 1. Der Läufer bekommt die längste Diagonale
...d6 hält Weiß von e5 ab. Dadurch schiebt er dir die Diagonale nicht so leicht zu, und ...g6 lohnt sich.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6
pfeile: [%cal Gf8g7] [%csl Yd4,Yb2]
text: Der Läufer geht nach g7. Von dort wirkt er über d4 bis nach b2.
```

### Was wäre, wenn du den Läufer e3 sofort mit dem Springer jagst?
Dann verlierst du den Springer, denn dein König steht noch auf e8.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Ng4 7.Bb5+ Bd7
pfeile: [%cal Rd1g4] [%csl Yd7]
text: Dein Läufer musste das Schach auf d7 abwehren. Er ist gefesselt und kann g4 nicht mehr decken.
```

## 2. Alles drückt auf d4
Der weiße Springer steht mitten auf deiner Diagonale. Also greifst du ihn an und bereitest den Schlag in der Mitte vor.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6
pfeile: [%cal Gc6d4,Gd6d5]
text: Der Springer c6 greift d4 an. Bewacht Weiß d5 jetzt nicht, folgt der Vorstoß d5.
```

## 3. Fehlt der Läufer auf c4, kommt ...d5
Rochiert Weiß sofort lang, hat er d5 nicht genug bewacht. Du öffnest die Mitte, bevor sein Angriff beginnt.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.O-O-O d5
pfeile: [%cal Gd5e4] [%csl Yc4]
text: Auf c4 steht kein Läufer, darum geht d5. Der Bauer greift e4 an und öffnet Linien.
```

### Was wäre, wenn du ...d5 gegen den Läufer c4 spielst?
Dann hat Weiß einen Angreifer mehr, und der Bauer geht verloren.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.Bc4 d5
pfeile: [%cal Re4d5,Rc4d5,Rc3d5]
text: Bauer, Läufer und Springer greifen d5 an. Du hast dort nur Springer und Dame als Schutz.
```

## 4. Steht er auf c4, wird er dein Ziel
Der Läufer verhindert ...d5, steht dafür aber auf deiner c-Linie. Jeder Angriff auf ihn bringt dir Zeit.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.Bc4 Bd7 10.O-O-O Rc8
pfeile: [%cal Gc6e5] [%csl Yc4,Yc8]
text: Zieht der Springer nach e5, wirkt auch der Turm von c8 aus. Beide greifen dann den Läufer c4 an.
```

## 5. Das Opfer auf c3
Der Springer c3 schützt König und Mitte. Verlässt die weiße Dame seine Deckung, gibst du oft den Turm für ihn.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.Bc4 Bd7 10.O-O-O Rc8 11.Bb3 Ne5 12.Bh6 Bxh6 13.Qxh6 Rxc3 14.bxc3 Qa5
pfeile: [%cal Ga5c3,Gf8c8]
text: Der Turm ist auf c3 gefallen, der König steht offen. Die Dame greift c3 an, der zweite Turm folgt nach c8.
```

### Was wäre, wenn du gegen h4 langsam ...a6 spielst?
Dann ist Weiß schneller und öffnet die h-Linie.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.Bc4 Bd7 10.O-O-O Rc8 11.Bb3 Ne5 12.h4 a6 13.h5
pfeile: [%cal Rh5g6] [%csl Yh1]
text: Der Bauer greift g6 an. Nach dem Tausch zielt der Turm h1 auf deinen König.
```

## Welcher Plan wann?
Schau, ob ein Läufer auf c4 steht und wohin der weiße König geht.
### Läufer auf c4 und lange Rochade
Beide greifen an. Bremse zuerst den h-Bauern, dann spring nach c4.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.Bc4 Bd7 10.O-O-O Rc8 11.Bb3 Ne5 12.h4 h5
pfeile: [%cal Ge5c4] [%csl Yh5]
text: Dein Bauer auf h5 hält den weißen auf. Danach greift der Springer von c4 aus Dame und Läufer an.
```

### Er stürmt sofort mit g4
Dann ist d5 noch nicht unter Kontrolle. Der Läufer stützt den Vorstoß.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.g4 Be6
pfeile: [%cal Gd6d5] [%csl Ye6]
text: Der Läufer auf e6 hilft beim Vorstoß d5. Tauscht Weiß ihn, bekommst du die halb offene f-Linie.
```

### Er stellt den Läufer nach e2 und rochiert kurz
Es gibt kein Wettrennen. Du nimmst dir in Ruhe das Feld c4.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be2 Bg7 7.O-O O-O 8.Be3 Nc6 9.Nb3 Be6 10.f4 Rc8
pfeile: [%cal Ge6c4] [%csl Yc8]
text: Läufer e6 und Turm c8 wirken beide auf c4. Greift f5 den Läufer an, weicht er genau dorthin aus.
```

### Er spielt früh f4
Er will e5. Bring zuerst den Springer nach c6, erst danach den Läufer nach g7.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.f4 Nc6
pfeile: [%csl Yc6,Ye5]
text: Der Springer c6 bewacht e5 und greift d4 an. Weiß muss ihn erst tauschen, bevor e5 gut geht.
```

## Bauernstruktur und Hebel
Dein zweiter Hebel ist ...b5. Mit ...b4 vertreibst du den Springer, der e4 und d5 hält.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.Bc4 Bd7 10.O-O-O Rc8 11.Bb3 Ne5 12.Kb1 Nc4 13.Bxc4 Rxc4 14.g4 b5
pfeile: [%cal Gb5b4] [%csl Yc3,Yc4]
text: b4 greift den Springer c3 an. Der Turm auf c4 beherrscht dabei die c-Linie.
```

## Was Weiß will
Er will die h-Linie öffnen und den Läufer g7 tauschen, der deinen König schützt.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.Bc4 Bd7 10.O-O-O Rc8 11.Bb3 Ne5 12.h4
pfeile: [%cal Rh4h5,Re3h6]
text: h5 greift g6 an. Der Läufer geht nach h6 und will den Verteidiger auf g7 tauschen.
```

## Stärken
Spielt Weiß ruhig weiter, hast du oft schon eine Taktik. Ohne f3 ist e4 nur vom Springer gedeckt.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.h3 O-O 8.Bc4 Nxe4 9.Nxe4 d5
pfeile: [%cal Gd5c4,Gd5e4]
text: Du hast den Springer auf e4 geopfert. Der Bauer d5 gabelt nun Läufer und Springer und holt eine Figur zurück.
```

## Schwächen
Ohne den Läufer g7 fehlt deinem König der wichtigste Schutz.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.Bc4 Bd7 10.O-O-O Rc8 11.Bb3 Ne5 12.Bh6 Bxh6 13.Qxh6
pfeile: [%cal Rh6h7] [%csl Yf6]
text: Die Dame steht schon auf h6. Öffnet Weiß noch die h-Linie, hält neben dem König nur der Springer f6 das Feld h7.
```

## Langfristige Chancen
Ist die Mitte nach ...d5 offen, wirken deine Läufer über das ganze Brett.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.O-O-O d5 10.exd5 Nxd5 11.Nxd5 Qxd5 12.Nxc6 Qxc6 13.Kb1 Be6
pfeile: [%csl Ya2,Yb2]
text: Dein Läufer auf e6 zielt nach a2, der auf g7 nach b2. Beide Felder liegen direkt neben dem weißen König.
```

## Risiken
Nach ...d5 öffnet sich die d-Linie auch für Weiß. Prüfe vor jedem Zurückschlagen, ob deine Dame gedeckt ist.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.O-O-O d5 10.exd5 Nxd5 11.Nxd5 Qxd5 12.Nxc6
pfeile: [%cal Gd5c6,Rd2d5]
text: Schlag auf c6 mit der Dame. Nimmst du mit dem Bauern b7, schlägt die weiße Dame deine auf d5.
```

## Praxis statt Engine
Stockfish gibt Weiß im schärfsten Aufbau etwa +0,5 bis +0,8. Unter 1800 Elo kennt Weiß den Angriff aber selten genau.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.Bc4 Bd7 10.O-O-O Rc8 11.Bb3 Ne5 12.h4 h5 13.g4 hxg4 14.fxg4
pfeile: [%cal Gc8c3] [%csl Yg4,Ye4]
text: Hier nehmen viele mit dem f-Bauern auf g4 zurück. Nach dem Schlag auf c3 sind g4 und e4 schwach.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Le3 Lg7 7.f3 0-0 8.Dd2 Sc6 9.Lc4 Ld7 10.0-0-0 Tc8 11.Lb3 Se5 12.h4 h5 13.g4 hxg4: **14.fxg4?** Antwort: **14...Txc3** (+1,4 für dich, Häufigkeit etwa 75 %). Der Verteidiger von e4 ist weg, danach fallen g4 und e4.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Le3 Lg7 7.f3 0-0 8.Dd2 Sc6 9.Lc4 Ld7 10.g4 Tc8: **11.0-0-0?** Antwort: **11...Sxd4** (+5,0 für dich, Häufigkeit etwa 23 %). Schlägt Weiß auf d4 zurück, nimmt dein Turm den ungedeckten Läufer c4.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Le3 Lg7 7.f3 0-0 8.Dd2 Sc6 9.Lc4 Ld7 10.0-0-0 Tc8 11.Lb3 Se5 12.Kb1 Sc4 13.Lxc4 Txc4: **14.Lh6?** Antwort: **14...Txd4** (+4,0 für dich, Häufigkeit etwa 20 %). Du bekommst Springer und Läufer für den Turm.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Le3 Lg7 7.f3 0-0 8.Dd2 Sc6 9.0-0-0 d5 10.exd5 Sxd5 11.Sxc6 bxc6 12.Sxd5 cxd5 13.Dxd5 Dc7 14.Dxa8 Lf5: **15.Dxa7?** Antwort: **15...Dxc2#** (gewonnen für dich, Häufigkeit etwa 25 %). Der Läufer deckt die Dame auf c2.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Le3 Lg7 7.f3 0-0 8.Dd2 Sc6 9.h4 d5 10.exd5 Sxd5 11.Sxd5 Dxd5: **12.0-0-0?** Antwort: **12...Dxa2** (+4,7 für dich, Häufigkeit etwa 25 %). Der Bauer ist weg, und der weiße König steht ohne Schutz da.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Lc4 Lg7 7.0-0 0-0 8.h3 Sxe4 9.Sxe4 d5: **10.Lxd5?** Antwort: **10...Dxd5** (+5,4 für dich, Häufigkeit etwa 55 %). Zwei weiße Springer hängen, einer davon fällt.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Ld3 Lg7 7.0-0 0-0: **8.Le3?** Antwort: **8...Sg4** (+0,8 für dich, Häufigkeit etwa 32 %). Du bekommst das Läuferpaar, Weiß oft Doppelbauern.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Le3 Lg7 7.Dd2 Sc6: **8.0-0-0?** Antwort: **8...Sg4** (+0,6 für dich, Häufigkeit etwa 19 %). Der Springer greift den Läufer e3 an, der auch d4 decken muss.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Lb5+ Ld7 7.Lxd7+ Sbxd7 8.0-0 Lg7 9.Te1 0-0: **10.Lf4?** Antwort: **10...e5** (+4,4 für dich, Häufigkeit etwa 12 %). Der Bauer gabelt Läufer und Springer.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Le2 Lg7 7.0-0 0-0 8.Lg5 Sc6 9.Sb3 a6 10.f4 b5: **11.f5?** Antwort: **11...b4** (+2,2 für dich, Häufigkeit etwa 21 %). Der Sc3 muss weg, und e4 verliert seinen Schutz.
