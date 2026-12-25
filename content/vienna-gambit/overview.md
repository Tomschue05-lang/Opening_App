> Der Springer c3 deckt e4, darum darf f4 sofort kommen. Nimmt Schwarz, jagt e5 seinen Springer zurück, und d4 nimmt die Mitte.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5 Ng8 5.Nf3 d6 6.d4
pfeile: [%cal Gd4e5,Gc1f4] [%csl Yg8]
text: Der Springer steht wieder auf g8. Der Bauer d4 stützt e5, und dein Läufer greift f4 an.
```

## 1. Erst der Springer, dann f4
Schwarz hat mit ...Sf6 gerade e4 angegriffen. Weil e4 gedeckt ist, darfst du sofort zurückschlagen.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4
pfeile: [%cal Gc3e4,Gf4e5] [%csl Yf6]
text: e4 ist gedeckt, f4 greift e5 an. Der Springer f6 versperrt der schwarzen Dame den Weg zum Schach auf h4.
```

## 2. Er nimmt: e5 jagt den Springer
Nimmt Schwarz auf f4, verschwindet der Bauer, der deinen e-Bauern aufgehalten hat. Also rückt deiner vor.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5
pfeile: [%cal Ge5f6]
text: e5 greift den Springer an. Am besten geht er zurück nach g8, und du hast zwei Züge gewonnen.
```

### Was wäre, wenn der Springer nach h5 geht?
Dort will er f4 decken, aber der Weg deiner Dame ist offen.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5 Nh5
pfeile: [%cal Gd1h5]
text: Der Springer h5 ist ungedeckt. Die Dame nimmt ihn einfach.
```

## 3. Erst Sf3, dann d4
Der Bauer f4 läuft nicht weg. Seit der Springer auf g8 steht, kann aber die Dame nach h4. Darum kommt zuerst dein Springer.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5 Ng8 5.Nf3
pfeile: [%cal Gf3h4,Gd2d4]
text: Der Springer nimmt der Dame das Feld h4. Danach kommt d4 ohne Störung.
```

### Was wäre, wenn du d4 zuerst spielst?
Dann kommt das Schach, und dein Vorteil ist weg.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5 Ng8 5.d4 Qh4+
pfeile: [%cal Rh4e1] [%csl Yg3]
text: Auf g3 schlägt der Bauer f4. Darum muss dein König ziehen und verliert die Rochade.
```

## 4. Er kontert mit ...d5
Das ist die beste Antwort. Du nimmst e5 und hast Raum, dafür bekommt Schwarz einen starken Springer auf e4.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3
pfeile: [%cal Gf3h4,Gf3e5] [%csl Ye4]
text: Wieder zuerst dieser Springer: Er verhindert das Schach auf h4 und deckt e5. Dann kümmerst du dich um e4.
```

### Was wäre, wenn du d4 vor Sf3 spielst?
Dann bricht dein Damenflügel ein.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.d4 Bb4
pfeile: [%cal Rb4c3,Re4c3]
text: Läufer und Springer greifen gemeinsam c3 an, und du kommst nicht schnell genug zur Rochade.
```

## 5. Den Springer e4 befragen
Er ist die einzige aktive Figur von Schwarz. Mit dem Läufer auf d3 zwingst du ihn, sich zu entscheiden.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3 Be7 6.d4 O-O 7.Bd3
pfeile: [%cal Gd3e4,Gc3e4]
text: Läufer und Springer greifen e4 an. Schlägt Schwarz mit dem d-Bauern zurück, nimmt dein Läufer den Bauern.
```

### Was wäre, wenn du ohne Ld3 auf e4 tauschst?
Dann öffnest du nur seinem Bauern den Weg.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3 Be7 6.Nxe4 dxe4
pfeile: [%cal Re4f3] [%csl Yg1]
text: Der Bauer e4 greift deinen Springer an. Er hat nur den Rückzug nach g1, und e5 ist nicht mehr gedeckt.
```

## Welcher Plan wann?
Schau, was Schwarz mit deinem Bauern f4 macht.
### Er nimmt ihn
Dann holst du ihn erst zurück, wenn deine Mitte steht.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5 Ng8 5.Nf3 d6 6.d4 dxe5 7.Qe2 Be7 8.Qxe5 Nf6 9.Bxf4
pfeile: [%cal Ge5c7,Ge1c1]
text: f4 ist zurückgewonnen. Die Dame schaut nach c7, und als Nächstes rochierst du lang.
```

### Er lässt ihn stehen und spielt ...d6
Dann öffnest du die Mitte mit dem zweiten Bauern.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 d6 4.Nf3 Nc6 5.d4
pfeile: [%cal Gd4e5,Gf4e5]
text: Zwei Bauern greifen e5 an. Meist tauscht Schwarz und überlässt dir mehr Raum.
```

### Er spielt ...d5 und ...Lg4
Dann rochierst du lang und drückst auf die d-Linie.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3 Bg4 6.Qe2 Nxc3 7.dxc3 Nc6 8.Bf4 Qd7 9.O-O-O
pfeile: [%cal Gd1d5,Gf4e5]
text: Der Turm d1 greift d5 an. Der Läufer f4 deckt e5, darum schadet die Fesselung auf f3 kaum.
```

## Bauernstruktur und Hebel
Deine Kette c3, d4, e5 gibt dir Raum am Königsflügel. Schwarz greift sie mit ...c5 in der Mitte an.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3 Nxc3 6.bxc3 Be7 7.d4 c5
pfeile: [%cal Rc5d4,Gc3d4,Gd4e5]
text: c5 greift d4 an. Der Bauer c3 hält d4, und d4 hält e5.
```

## Was Schwarz will
Er will die Stützen von e5 ausschalten, zuerst deinen Springer f3.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3 Bg4
pfeile: [%cal Rg4f3] [%csl Yd1,Ye5]
text: Der Läufer fesselt den Springer f3 an die Dame d1. Damit wackelt auch e5.
```

## Stärken
Der Bauer e5 nimmt Schwarz das Feld f6. Seine Figuren stehen sich im Weg, und dein Springer nutzt das.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5 Qe7 5.Qe2 Ng8 6.d4 Nc6 7.Nf3 d5 8.Nxd5
pfeile: [%cal Gd5e7,Gd5c7]
text: Der Springer greift die Dame e7 an und droht auf c7 eine Gabel. Schwarz hat keine gute Antwort.
```

## Schwächen
f4 öffnet auch die Diagonale zu deinem eigenen König.

```brett
züge: 1.e4 e5 2.Nc3 Nc6 3.Bc4 Nf6 4.d3 Bc5 5.f4 d6 6.Nf3
pfeile: [%cal Rc5g1]
text: Der Läufer c5 beherrscht g1. Solange er dort steht, darfst du nicht kurz rochieren.
```

## Langfristige Chancen
Nach der kurzen Rochade wandert deine Dame zum schwarzen König.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3 Be7 6.d4 c5 7.Bd3 Nxc3 8.bxc3 Nc6 9.O-O O-O 10.Qe1
pfeile: [%cal Ge1g3] [%csl Yg7]
text: Die Dame geht nach g3 und zielt auf g7. Der Bauer e5 nimmt dem schwarzen Springer dabei das Feld f6.
```

## Risiken
Nicht jeder Bauer auf e5 greift wirklich an. Prüf, ob er gefesselt ist.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5 Qe7
pfeile: [%cal Re7e5,Gd1e2] [%csl Ye1]
text: Der Bauer e5 darf f6 nicht schlagen, sonst steht dein König e1 im Schach. Die Dame auf e2 löst das.
```

## Praxis statt Engine
Nach 3...d5 sieht die Engine Gleichstand (−0,1). Unter 1800 Elo nehmen aber viele auf f4, und nach e5 stehst du besser (+0,7).

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5 Ng8 5.Nf3 d6 6.d4 dxe5 7.Qe2
pfeile: [%cal Ge2e5] [%csl Ye8]
text: Ein Zug zum Merken: Die Dame fesselt den Bauern e5 an den König e8. Er kann d4 nicht schlagen und fällt.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sc3 Sf6 3.f4 exf4 4.e5 De7 5.De2 Sg8 6.d4 Sc6 7.Sf3: **7...d6?** Antwort: **8.Sd5** (+5,3 für dich, Häufigkeit etwa 53 %). Der Springer greift die Dame und c7 an.
- Nach 1.e4 e5 2.Sc3 Lc5 3.Sf3: **3...Df6?** Antwort: **4.Sd5** (+3,0 für dich, Häufigkeit etwa 15 %). Der Springer greift die Dame und c7 an.
- Nach 1.e4 e5 2.Sc3 Sf6 3.f4 Sc6 4.fxe5 Sxe5 5.d4: **5...Seg4?** Antwort: **6.e5** (+6,0 für dich, Häufigkeit etwa 11 %). Der Springer f6 ist angegriffen, der auf g4 steht unsicher.
- Nach 1.e4 e5 2.Sc3 Sf6 3.f4 exf4 4.e5 Sg8 5.Sf3 d6 6.d4 dxe5 7.De2: **7...f6?** Antwort: **8.dxe5** (+5,0 für dich, Häufigkeit etwa 16 %). ...f6 öffnet die Linien zum eigenen König.
