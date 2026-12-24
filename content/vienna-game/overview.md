> Sc3 deckt e4, Lc4 zielt auf f7, und dein f-Bauer bleibt frei. Greift Schwarz ungeschützt zu, kommt die Dame.

## 1. Sc3 hält den f-Bauern frei
Anders als 2.Sf3 lässt 2.Sc3 den Weg für f4 offen. Dieser Stoß greift e5 an und öffnet die f-Linie gegen f7.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.Bc4
pfeile: [%cal Gc4f7,Gf2f4,Gc3e4]
text: Sc3 deckt e4, Lc4 zielt auf f7. f4 kommt, sobald e4 sicher ist.
```

## 2. Erst e4 sichern, dann f4
Sofort 4.f4 gegen ...Sc6 verliert den e-Bauern. Mit 4.d3 ist er gedeckt, und der Hebel kommt danach.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.Bc4 Nc6 4.d3 Bc5 5.f4
pfeile: [%cal Gf4e5,Rc5f2]
text: Jetzt greift f4 den Bauern e5 an. Der Lc5 zielt auf f2 und stört die Rochade.
```

## 3. Den Lc5 ausschalten
Der Läufer auf c5 verhindert nach f4 die kurze Rochade. Sa4 tauscht ihn, dann gehört die f-Linie deinem Turm.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.Bc4 Nc6 4.d3 Bc5 5.f4 d6 6.Nf3 Bg4 7.Na4
pfeile: [%cal Ga4c5,Ge1g1]
text: Erst Sxc5 oder Sxb6, dann kurz rochieren.
```

## Was wäre, wenn Schwarz auf e4 nimmt?
3...Sxe4 sieht stark aus, weil nach 4.Sxe4 der Zug ...d5 alles zurückholt. Du nimmst deshalb nicht zurück, sondern drohst Matt mit 4.Dh5.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.Bc4 Nxe4 4.Qh5
pfeile: [%cal Gh5f7,Gc4f7,Gh5e5]
text: Matt auf f7 und Angriff auf e5 zugleich. Nur 4...Sd6 hält das Gleichgewicht.
```

## Was wäre, wenn die Dame nach f6 geht?
Nach 4...Sd6 5.Lb3 Df6 springt 6.Sd5. Der Springer greift die Dame an und droht auf c7.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.Bc4 Nxe4 4.Qh5 Nd6 5.Bb3 Qf6 6.Nd5
pfeile: [%cal Gd5f6,Gd5c7]
text: Die Gabel auf c7 gewinnt den Turm.
```

## Was wäre, wenn Schwarz den Lc5 mit 2...Sc6 entwickelt?
Der Läufer verlässt f8, also deckt niemand g7. 4.Dg4 greift sofort an.

```brett
züge: 1.e4 e5 2.Nc3 Nc6 3.Bc4 Bc5 4.Qg4
pfeile: [%cal Gg4g7] [%csl Yg7]
text: g7 ist ungedeckt. Nach 4...g6 spielst du 5.Df3 und drohst f7.
```

## Welcher Plan wann?
- **3...Sxe4:** 4.Dh5 und 5.Lb3, dann Sd5 oder Sb5 gegen den Verteidiger.
- **...Lc5:** d3, f4, Sf3 und Sa4.
- **...Lb4:** Springer nach e2 oder f3 und rochieren, mit d5 oder e5 rechnen.
- **2...d6:** f4, Sf3, kurz rochieren.

## Bauernstruktur und Hebel
- **f4** ist dein wichtigster Hebel. Er öffnet die f-Linie gegen f7.
- **f4-f5** sperrt den Lc8 aus, wenn du am Königsflügel angreifst.
- **d3** deckt e4, **c3** nimmt dem Sc6 das Feld d4.
- Schwarz sprengt mit **...d5**. Dann schlägst du mit exd5 und öffnest Linien für deine Läufer.

## Was der Gegner will
Schwarz will ...d5 durchsetzen, deinen Lc4 mit ...Sa5 tauschen oder mit ...Lc5 deine Rochade stören.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.Bc4 c6 4.Nf3 d5
pfeile: [%cal Rd5c4,Rd5e4]
text: ...c6 bereitet ...d5 vor, das Läufer und Mitte angreift.
```

## Stärken
- Viele natürliche schwarze Züge verlieren sofort Material.
- Du brauchst wenig Theorie, der Plan f4 bleibt gleich.
- Schwarz kennt meistens nur das Wiener Gambit mit 3.f4.

## Schwächen
- Nach 3...Sxe4 4.Dh5 Sd6 steht es bei genauem Spiel ausgeglichen.
- Nach f4 ist die Diagonale zu deinem König offen.
- Mit ...Sa5 kann Schwarz deinen besten Läufer tauschen.

## Langfristige Chancen
- Die halb offene f-Linie gibt dir lange Druck auf f7.
- Tauscht Schwarz auf c3, hast du das Läuferpaar.

## Risiken
- In der Variante mit 6.Sb5 gewinnst du einen Turm, aber Schwarz bekommt dafür starken Angriff. Wer es ruhig mag, spielt 5.Dxe5+ mit Damentausch.
- Mit ...d5 kann der Lc8 plötzlich deine Dame auf g4 angreifen. Prüfe das vor jedem ruhigen Zug.

## Praxis statt Engine
Die Engine sieht Gleichstand. Bis 1800 Elo findet Schwarz den einzigen guten Zug 4...Sd6 aber selten, und danach warten weitere Fallen.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sc3 Sf6 3.Lc4 Sxe4 4.Dh5: **4...Df6?** Antwort: **5.Sxe4** (+4,3 für dich, Häufigkeit etwa 31 %). Du hast eine Figur mehr und greifst die Dame an.
- Nach 1.e4 e5 2.Sc3 Sf6 3.Lc4 Sxe4 4.Dh5: **4...g6?** Antwort: **5.Dxe5+** (+6,0 für dich, Häufigkeit etwa 18 %). Das Schach trifft auch den Springer auf e4 und den Turm auf h8.
- Nach 1.e4 e5 2.Sc3 Sf6 3.Lc4 Sxe4 4.Dh5 Sd6 5.Lb3: **5...Df6?** Antwort: **6.Sd5** (+3,8 für dich, Häufigkeit etwa 37 %). Der Springer greift die Dame und c7 an.
- Nach 1.e4 e5 2.Sc3 Sf6 3.Lc4 Sxe4 4.Dh5 Sg5 5.d4: **5...g6?** Antwort: **6.Dxg5** (+6,0 für dich, Häufigkeit etwa 40 %). Der Läufer c1 deckt die Dame, du hast eine Figur mehr.
- Nach 1.e4 e5 2.Sc3 Sc6 3.Lc4 Lc5 4.Dg4: **4...Df6?** Antwort: **5.Sd5** (+0,7 für dich, Häufigkeit etwa 48 %). Du lässt f2 fallen und jagst danach die schwarze Dame.
- Nach 1.e4 e5 2.Sc3 Sc6 3.Lc4 Lc5 4.Dg4 g6 5.Df3 Sf6 6.Sge2 0-0 7.d3: **7...d6?** Antwort: **8.Lg5** (+5,3 für dich, Häufigkeit etwa 58 %). Dame und Läufer greifen den Sf6 an, nur die schwarze Dame deckt ihn.
- Nach 1.e4 e5 2.Sc3 Sf6 3.Lc4 Lc5 4.d3 d6 5.f4 exf4 6.Lxf4: **6...Sg4?** Antwort: **7.d4** (+1,6 für dich, Häufigkeit etwa 43 %). Du greifst den Lc5 an und nimmst die ganze Mitte.
- Nach 1.e4 e5 2.Sc3 Lb4 3.Lc4 Lxc3 4.bxc3 Sf6 5.d3 d5 6.exd5 Sxd5 7.Sf3 Sc6 8.0-0: **8...Sxc3?** Antwort: **9.De1** (+1,7 für dich, Häufigkeit etwa 59 %). Die Dame greift den Springer an, danach fällt e5.
