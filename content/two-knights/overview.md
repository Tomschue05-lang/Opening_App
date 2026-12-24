> Greif e4 an, statt nur zu verteidigen: Tempo und aktive Figuren sind dir einen Bauern wert.

## Gegenangriff statt Decken
Mit 3...Sf6 greifst du e4 an. Dafür darf Weiß mit 4.Sg5 auf f7 losgehen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6
pfeile: [%cal Gf6e4,Rf3g5] [%csl Yf7]
seite: schwarz
text: Du drückst auf e4, Weiß schaut nach f7.
```

## Gegen 4.Sg5: erst sperren
Du verstellst dem Lc4 mit ...d5 den Weg nach f7. Decken allein reicht nicht.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5
pfeile: [%cal Gd5c4,Rg5f7]
seite: schwarz
text: ...d5 sperrt die Diagonale und greift den Läufer an.
```

## Ein Bauer gegen Tempo
Nach 5.exd5 Sa5 gibst du mit ...c6 einen Bauern. Dafür jagst du Läufer und Springer mit Entwicklung.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Na5 6.Bb5+ c6 7.dxc6 bxc6 8.Bd3 Nd5
pfeile: [%cal Gd8g5,Ge5e4]
seite: schwarz
text: Die Dame greift g5 an, und ...e4 liegt später in der Luft.
```

## Was wäre, wenn du auf d5 nimmst?
Nach 5...Sxd5 opfert Weiß auf f7, und dein König muss nach vorn. Das geht nur mit genauen Zügen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7 Kxf7 7.Qf3+ Ke6
pfeile: [%cal Ge6d5,Rf3d5,Rb1c3]
seite: schwarz
text: Der König muss den Sd5 selbst decken.
```

## Gegen 4.d3: ...d5 erst, wenn e5 hält
Weiß deckt e4 und greift nicht an. Du sicherst zuerst e5 und entwickelst in Ruhe.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d3 Bc5 5.c3 d6
pfeile: [%cal Gd6e5,Gc5f2,Rd3d4]
seite: schwarz
text: ...d6 hält e5, der Lc5 schaut nach f2.
```

## Was wäre, wenn du ...d5 zu früh spielst?
Nach 4.d3 Le7 5.0-0 0-0 6.Te1 d5 schlägt Weiß, und e5 fällt.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d3 Be7 5.O-O O-O 6.Re1 d5 7.exd5 Nxd5
pfeile: [%cal Rf3e5,Re1e5]
seite: schwarz
text: Springer und Turm zielen auf e5.
```

## Gegen 4.d4: nehmen, dann ...d5
Du schlägst auf d4 und greifst e4 an. Die e-Linie gehört bald Weiß, deshalb brauchst du Tempo mit ...d5.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d4 exd4 5.O-O Nxe4 6.Re1 d5
pfeile: [%cal Gd5c4,Gd5e4,Re1e4]
seite: schwarz
text: ...d5 deckt den gefesselten Springer und greift den Läufer an.
```

## Die Gabel gegen 4.Sc3
Nimm auf e4: Mit ...d5 gewinnst du die Figur zurück.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Nc3 Nxe4 5.Nxe4 d5
pfeile: [%cal Gd5c4,Gd5e4]
seite: schwarz
text: Ein Bauer greift zwei Figuren an.
```

## Welcher Plan wann?
- **4.Sg5:** ...d5, ...Sa5, ...c6 und dann Tempo gegen die weißen Figuren.
- **4.d3:** rochieren, e5 decken, Figuren aktiv stellen.
- **4.d4 und 4.Sc3:** schlagen und mit ...d5 nachsetzen.

## Die Bauernhebel
- **...d5** ist dein wichtigster Befreiungsschlag, aber nur, wenn er nichts hängen lässt.
- **...c6** öffnet gegen 4.Sg5 deine Figuren.
- **...f5** kommt nach der Rochade und gibt Raum am Königsflügel.

## Was Weiß will
Er zielt auf f7 (Sg5 mit Lc4), will mit d4 die Mitte öffnen oder mit d3 und c3 in Ruhe Raum gewinnen.

## Stärken
- Aktives Spiel mit Gegenangriffschancen.
- Gegen Sg5 hast du eine klare Antwort.

## Schwächen
- Gegen Fried-Liver und Sg5 musst du genau ziehen.
- Weiß kann mit 4.d3 ein ruhiges Spiel erzwingen.

## Risiken
- Fried-Liver-Opfer auf f7 nach ...Sxd5.
- Zu früher Bauerngewinn kostet Entwicklung.

## Praxis statt Engine
Stockfish sieht fast Gleichstand (+0,1). Nach 4.Sg5 ist 5...Sa5 der sichere Weg. 5...Sxd5 und der Traxler 4...Lc5 sind objektiv schlechter, aber voller Fallen.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.d4 exd4 5.0-0 Sxe4 6.Te1 d5 7.Lxd5 Dxd5 8.Sc3 Da5 9.Sxe4 Le6: **10.Sxd4?** Antwort: **10...Sxd4** (+4,3 für dich, Häufigkeit etwa 35 %). Auf 11.Dxd4 folgt 11...Dxe1#.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sa5 6.Lb5+ c6 7.dxc6 bxc6 8.Ld3 Sd5: **9.Df3?** Antwort: **9...Dxg5** (+5,5 für dich, Häufigkeit etwa 16 %). Der Springer auf g5 hing.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.d4 exd4 5.0-0 Lc5 6.e5 d5 7.exf6 dxc4 8.Te1+ Le6 9.Sg5 Dd5 10.Sc3 Df5: **11.Sb5?** Antwort: **11...0-0-0** (+5,7 für dich, Häufigkeit etwa 17 %). Dein König verlässt mit der Rochade die e-Linie.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sf6 4.Sg5 d5 5.exd5 Sxd5 6.Sxf7 Kxf7 7.Df3+ Ke6 8.Sc3 Sb4 9.0-0 c6 10.d4 Df6: **11.Dxf6+?** Antwort: **11...gxf6** (+4,5 für dich, Häufigkeit etwa 18 %). Ohne Damen ist der weiße Angriff vorbei.
