> Schwarz lockt den e-Bauern nach vorn und greift das überdehnte Zentrum später an.

## Die Idee
Nach 1.e4 Sf6 2.e5 Sd5 hat Weiß Raum gewonnen, aber auch Angriffsflächen geschaffen. Du jagst das Zentrum mit ...d6, ...dxe5 oder ...Lg4 und hast oft Gegenspiel mit ...Lf5 und ...e6.

```brett
züge: 1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.c4 Nb6 5.f4 dxe5 6.fxe5 Nc6
pfeile: [%cal Gc6d4,Gb6c4] [%csl Yd4]
seite: schwarz
text: Vierbauernangriff: Du greifst d4 und c4 an.
```

## Bauernhebel
- **...d6**: Hebel gegen e5.
- **...dxe5**: öffnet das Zentrum, wenn Weiß f4 gespielt hat.
- **...c5** oder **...e6**: weitere Angriffe auf d4.
- Weiß spielt **c4**, **f4** und **exd6** gegen deine Figuren.

```brett
züge: 1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.Nf3 Bg4 5.Be2 e6
pfeile: [%cal Gg4f3,Gd6e5] [%csl Ye5]
seite: schwarz
text: Moderne Variante: Dein Läufer drückt auf den Sf3, der d4 und e5 deckt. Danach kommen ...Le7 und die Rochade.
```

## Wichtige Felder
- **d5**: der Springer steht hier zentral, wird aber mit c4 vertrieben.
- **b6**: sicherer Rückzug für den Springer.
- **e5**: der vorgeschobene Bauer ist Ziel deiner Angriffe.
- **d4**: die Basis des weißen Zentrums.

## So bestrafst du Fehler
- **5.Lxf7+??** (nach 4.Lc4 Sb6): 5...Kxf7 6.e6+ **Lxe6** und du hast eine Figur mehr.
- **3.Sc3** ist harmlos: tauschen und mit ...d6 und ...Sc6 gegen e5 spielen.
- Spielt Weiß **f4 und c4** ohne Entwicklung, greif mit ...dxe5, ...Sc6 und ...Lf5 an.

```brett
züge: 1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.Bc4 Nb6 5.Bxf7+ Kxf7 6.e6+
pfeile: [%cal Gc8e6]
seite: schwarz
text: Nimm den Bauern mit dem Läufer, nicht mit dem König.
```

## Praxis und Engine
Die Engine sieht Weiß meist leicht vorn. Das ist der Preis für ein Spiel, in dem Weiß viele Fehler machen kann.

## Stärken
- Die weit vorgerückten weißen Bauern sind gute Angriffsziele.
- Gegenspiel über ...Lf5, ...Sc6 und ...e6.
- Viele Fallen für unvorsichtige Weißspieler.

## Schwächen
- Weiß hat einen Raumvorteil, du musst genau spielen.
- Du verlierst Tempi mit dem Springer.
- Der Vierbauernangriff mit c4 und f4 ist scharf. Dort musst du die ersten Züge genau kennen.

## Langfristige Chancen
- Überdehnt Weiß die Mitte, werden d4 und e5 im Endspiel zu Zielen.

## Risiken
- Greifst du die Mitte nicht an, erdrückt sie dich.
- Der Springer auf b6 steht oft abseits.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 Sf6 2.e5 Sd5 3.Lc4 Sb6 4.Lb3 c5: **5.Df3?** Antwort: **5...c4 6.d4 cxb3** (+4,6 für dich, Häufigkeit etwa 32 %). ...c4 sperrt die Diagonale nach f7 und fängt den Läufer.
- Nach 1.e4 Sf6 2.e5 Sd5 3.d4 d6 4.Sf3 g6 5.Lc4 Sb6: **6.Lxf7+?** Antwort: **6...Kxf7** (+2,8 für dich, Häufigkeit etwa 10 %). Nach 7.Sg5+ Kg8 steht der König sicher genug, Weiß fehlt eine Figur.
- Nach 1.e4 Sf6 2.e5 Sd5 3.d4 d6 4.c4 Sb6 5.f4 dxe5 6.fxe5 Sc6: **7.d5?** Antwort: **7...Sxe5** (+2,1 für dich, Häufigkeit etwa 15 %). Der Bauer d4 hat e5 gedeckt, jetzt fällt er.
