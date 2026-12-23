> Greif e4 an und nutze den Läufer auf c4 als Ziel für ...d5.

## Die Idee
Gegen 2.Lc4 antwortest du mit ...Sf6. Nach 3.d3 bereitest du mit ...c6 den Vorstoß ...d5 vor und gewinnst Tempo gegen den Läufer. Gegen 3.Sc3 schlägst du mit ...Sxe4. Nimmt Weiß zurück, holt die Gabel ...d5 die Figur wieder.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.d3 c6 4.Nf3
pfeile: [%cal Gd7d5] [%csl Yc4]
seite: schwarz
text: Jetzt ...d5: Zentrum besetzen und den Läufer vertreiben.
```

## Bauernhebel
- **...d5**: dein wichtigster Vorstoß, am besten mit ...c6.
- **...d4**: gegen Sc3, um den Springer zu verjagen.
- **...f5**: nach dem Tausch auf c4 gegen e4.
- Weiß spielt **c4** oder **d4**, um dein Zentrum anzugreifen.

```brett
züge: 1.e4 e5 2.Bc4 Nf6 3.Nc3 Nxe4 4.Nxe4 d5
pfeile: [%cal Gd5c4,Gd5e4]
seite: schwarz
text: Die Gabel holt die Figur zurück: ein Bauer greift zwei an.
```

## Wichtige Felder
- **d5**: hier sollen dein Bauer oder deine Dame stehen.
- **c4**: der weiße Läufer ist dort dein Angriffsziel.
- **g2**: Nach 3.Sf3 Sxe4 4.Sxe5 d5 5.Lb3 greift ...Dg5 den Springer e5 und diesen Bauern zugleich an.
- **d6**: ruhiges Feld für deinen Läufer.

## Stärken
- Du bekommst schnell ein breites Zentrum.
- Nach 3.Sf3 Sxe4 stehst du leicht besser, nach 3.Sc3 Sxe4 ist das Spiel ausgeglichen.
- Läuferpaar, wenn Weiß auf f6 tauscht.

## Schwächen
- Ein Bauer auf d5 will gedeckt sein.
- Nach 4.Lxf7+ steht dein König ungeschützt.
- In der Frankenstein-Stellung musst du genau spielen.

## Langfristige Chancen
- Mit zwei Zentrumsbauern drückst du Weiß zurück.
- In 3.Sf3 Sxe4 zählt nach dem Damentausch dein Mehrbauer.

## Risiken
- Nach 4.Lxf7+ geht der König nach g8, nicht nach e8.
- Gegen 3.d4 rochiert Weiß lang: kontere mit ...c6 und ...d5.
- Weiß droht später f4, behalte e5 im Blick.

## Praxis statt Engine
Stockfish sieht fast Gleichstand (+0,1). Die Gefahr ist praktisch: Lc4 und Dame zielen auf f7. Wer Sf6 und c6 kennt, hat keine Probleme.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Lc4 Sf6 3.Sc3 Sxe4 4.Lxf7+ Kxf7: **5.Df3+?** Antwort: **5...Sf6** (+6,2 für dich, Häufigkeit etwa 16 %). Weiß musste auf e4 zurückschlagen, so fehlt ihm eine Figur.
- Nach 1.e4 e5 2.Lc4 Sf6 3.Sc3 Sxe4 4.Sxe4 d5 5.Lxd5 Dxd5: **6.Sc3?** Antwort: **6...Dxg2** (+4,8 für dich, Häufigkeit etwa 29 %). Die Dame nimmt g2 und greift den Turm an.
- Nach 1.e4 e5 2.Lc4 Sf6 3.Sf3 Sxe4 4.Sxe5 d5 5.Lb3 Dg5: **6.Sf3?** Antwort: **6...Dxg2 7.Tf1 Lg4** (+8,0 für dich, Häufigkeit etwa 15 %). g2 fällt, und der Springer f3 gerät unter Druck.
- Nach 1.e4 e5 2.Lc4 Sf6 3.d4 exd4 4.Sf3 Sxe4 5.Dxd4 Sf6: **6.Sg5?** Antwort: **6...d5** (+2,8 für dich, Häufigkeit etwa 21 %). ...d5 stoppt den Angriff auf f7, du behältst den Mehrbauern.
