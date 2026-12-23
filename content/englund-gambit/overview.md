> 1...e5 gegen 1.d4: Du opferst einen Bauern für schnelle Entwicklung und stellst Fallen, vor allem die Damenfalle mit ...Dc1#.

## Die Idee
Das Englund-Gambit ist objektiv schlecht, aber in schnellen Partien gefährlich. Nach 2.dxe5 Sc6 3.Sf3 De7 greifst du den Bauern e5 an. Spielt Weiß 4.Lf4, gibt 4...Db4+ Schach und greift zugleich den Läufer f4 und den Bauern b2 an. Viele Gegner fallen hier in die Falle.

```brett
züge: 1.d4 e5 2.dxe5 Nc6 3.Nf3 Qe7 4.Bf4 Qb4+
pfeile: [%cal Gb4b2,Gb4f4] [%csl Yb2,Yf4]
seite: schwarz
text: 4...Db4+: Schach und Angriff auf b2 und den Läufer f4.
```

## Bauernhebel
- **...e5**: der Gambitzug.
- **...d6**: Wenn Weiß den Bauern hält, öffnest du so die Linien und entwickelst.
- **...f6**: Seltener, um den Bauern e5 zurückzugewinnen.

## Wichtige Felder
- **e5**: Ziel deiner Figuren (Sc6, De7, Sg6).
- **b2 und c1**: In der Hauptfalle fällt b2, dann setzt die Dame auf c1 matt.
- **b4**: Schach mit der Dame und Fesselungen mit dem Läufer.

```brett
züge: 1.d4 e5 2.dxe5 Nc6 3.Nf3 Qe7 4.Bf4 Qb4+ 5.Bd2 Qxb2 6.Bc3 Bb4 7.Qd2 Bxc3 8.Qxc3
pfeile: [%cal Gb2c1] [%csl Yc1]
seite: schwarz
text: Die Hauptfalle: Nach 8.Dxc3 setzt ...Dc1 matt.
```

## Stärken
- Überraschungseffekt: Kaum jemand kennt die genaue Widerlegung.
- Sehr gefährliche Fallen in Blitz und Bullet.
- Wenig Theorie.

## Schwächen
- Objektiv verliert Schwarz einen Bauern ohne ausreichende Kompensation.
- Gegen einfache Entwicklung (Sf3, Sc3, Lf4, e3) bekommst du wenig Spiel.
- Die Dame kommt früh heraus und kann gejagt werden.

## Langfristige Chancen
- Wenn du den Bauern e5 zurückgewinnst, ist die Stellung ausgeglichen.
- Nach Fehlern des Gegners hast du schnell Angriff gegen den König auf e1.

## Risiken
- Spiel das Gambit nicht gegen starke Gegner in langen Partien.
- Lauf nicht mit der Dame Bauern hinterher, wenn Weiß entwickelt ist.
- Wenn Weiß 4.Dd5 oder 4.Sc3 spielt, musst du genau weiterspielen.

## Praxis statt Engine
Die Engine sieht Weiß um mehr als einen Bauern vorn. In schnellen Partien fallen auf 500 bis 1800 Elo trotzdem viele auf 4.Lf4 Db4+ herein. Für lange Partien nimm lieber 1...d5 oder 1...Sf6.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 e5 2.dxe5 Sc6 3.Sf3 De7 4.Dd5 f6 5.exf6 Sxf6 6.Db3 d5 7.Lg5 Ld7 8.Sc3 Sa5: **9.Sxd5?** Antwort: **9...Sxb3** (+7,1 für dich, Häufigkeit etwa 34 %). Die Dame auf b3 war angegriffen.
- Nach 1.d4 e5 2.dxe5 Sc6 3.Sf3 De7 4.Lf4 Db4+: **5.Dd2?** Antwort: **5...Dxb2 6.c3 Dxa1** (+6,1 für dich, Häufigkeit etwa 18 %). Der Turm auf a1 fällt.
- Nach 1.d4 e5 2.dxe5 Sc6 3.Sf3 De7 4.Dd5 f6: **5.Lf4?** Antwort: **5...Db4+** (+4,6 für dich, Häufigkeit etwa 10 %). Doppelangriff auf b2 und f4.
