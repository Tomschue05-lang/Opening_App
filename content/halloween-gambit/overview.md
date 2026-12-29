> Ein Springer für die Mitte: Jag die schwarzen Springer mit d4, e5 und d5, bis alles wieder auf der Grundreihe steht.

## Die Idee
Im ruhigen Vierspringerspiel opferst du plötzlich mit **4.Sxe5** einen Springer. Dafür rollen deine Bauern: **d4** jagt den ersten Springer, **e5** den zweiten. Schwarz hat eine Figur mehr, aber oft keine einzige entwickelt.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Nxe5 Nxe5 5.d4
pfeile: [%cal Gd4e5,Ge4e5,Gd4d5]
text: Die Grundstellung des Gambits: Zwei Bauern jagen zwei Springer.
```

## Welche Antwort, welcher Plan
- **5...Sc6 6.d5:** Du jagst weiter. Auf ...Se5 folgen **f4** und **e5**.
- **5...Sg6 6.e5 Sg8:** **Lc4** und **Df3** drohen Matt auf f7.
- **7...d5!** in dieser Stellung ist die beste Verteidigung: Nimm mit **Lxd5** den Bauern.
- **6...Lb4** nach 5...Sc6: Nimm auf **c6**, das Material ist gleich.
- **5...d6 oder 5...Ld6:** **dxe5** holt die Figur zurück.
- **Schwarz nimmt nicht:** Tausch auf **c6**, du hast einen Mehrbauern.

## Bauernhebel
- **d4 und d5** jagen den Springer vom Damenflügel.
- **e5** jagt den Springer f6, dein wichtigster Zug.
- **f4** stützt e5 und jagt einen Springer auf e5.
- **d6** sperrt die schwarzen Figuren ein.
- **h4 und h5** jagen den Springer g6.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Nxe5 Nxe5 5.d4 Nc6 6.d5 Ne5 7.f4 Ng6 8.e5 Ng8 9.d6
pfeile: [%cal Gc3b5,Gd6c7,Gh2h4]
text: Zielstellung gegen ...Sc6: Schwarz steht komplett auf der Grundreihe, d6 lähmt alles.
```

## Wohin die Figuren gehören
- **Königsläufer** nach **c4**, er zielt auf f7.
- **Dame** nach **f3**, zusammen droht Matt.
- **Damenspringer** nach **b5** oder **d5**, er zielt auf c7.
- **König** in die kurze Rochade, dann kommt der Turm nach e1.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Nxe5 Nxe5 5.d4 Ng6 6.e5 Ng8 7.Bc4 Bb4 8.Qf3
pfeile: [%cal Gf3f7,Gc4f7,Ge1g1]
text: Zielstellung gegen ...Sg6: Dame und Läufer drohen Matt auf f7.
```

## Wichtige Felder
- **f7**: das Ziel fast aller Angriffe.
- **e5**: Hier muss dein Bauer stehen bleiben.
- **c7**: Ziel deines Springers.
- **d5**: Bekommt Schwarz ...d5 durch, befreit er sich.

## Stärken
- Die Überraschung ist groß, viele Gegner denken lange nach.
- Deine Züge sind einfach zu finden, die schwarzen nicht.
- Schwarz muss Figuren zurückziehen, statt zu entwickeln.

## Schwächen
- Du hast eine Figur weniger. Gegen genaues Spiel reicht das nicht.
- Fällt dein Bauer e5, bricht der Angriff zusammen.
- Jeder Abtausch hilft Schwarz.

## Langfristige Chancen
- Oft gibt Schwarz die Figur zurück. Dann hast du Raum und die bessere Stellung.
- Bleibt der schwarze König in der Mitte, gewinnst du auch später noch.

## Risiken
- Das Gambit ist **nicht korrekt**. Es passt gut in Blitz und Rapid, weniger in lange Partien.
- Spiel **e5** rechtzeitig. Ein ruhiger Zug wie Lc4 vorher gibt Schwarz die Zeit zurück.
- Tausche keine Damen, solange du die Figur nicht zurück hast.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Nxe5 Nxe5 5.d4 Ng6 6.e5 Ng8 7.Bc4 d5 8.Bxd5
pfeile: [%cal Rc7c6,Rc8e6,Rf8b4,Gd1f3]
text: Der Plan des Gegners: ...d5 gibt einen Bauern und befreit alle Figuren. Spiel schnell Df3 oder 0-0.
```

## Praxis statt Engine
- Lern zuerst **5...Sc6 6.d5** und **5...Sg6 6.e5**. Mehr brauchst du am Anfang kaum.
- Stockfish gibt Schwarz nach 4.Sxe5 knapp zwei Bauern Vorteil. Diesen Vorteil muss dein Gegner erst einmal finden.
- Willst du etwas Festes, spiel im Vierspringerspiel 4.Lb5 oder 4.d4.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Sxe5 Sxe5 5.d4 Lb4 6.dxe5 Sxe4 7.Dg4: **7...Sxc3?** Antwort: **8.Dxb4** (+3,1 für dich, Häufigkeit etwa 48 %). Der Läufer b4 war ungedeckt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Sxe5 Sxe5 5.d4 Lb4 6.dxe5: **6...Lxc3+?** Antwort: **7.bxc3** (+4,6 für dich, Häufigkeit etwa 41 %). Der Springer f6 hängt immer noch.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Sxe5 Sxe5 5.d4 Sc6 6.d5 Sa5 7.e5: **7...De7?** Antwort: **8.De2** (+2,8 für dich, Häufigkeit etwa 29 %). Die Fesselung ist weg, f6 fällt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Sxe5 Lb4 5.Sxc6 bxc6 6.e5 De7 7.De2: **7...Lxc3?** Antwort: **8.dxc3** (+3,3 für dich, Häufigkeit etwa 22 %). Dein Läufer c1 ist frei, der Mehrbauer bleibt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Sxe5 Sxe5 5.d4 Sc6 6.d5 Se5 7.f4 Sg6 8.e5: **8...De7?** Antwort: **9.De2** (+1,1 für dich, Häufigkeit etwa 17 %). Die Fesselung ist weg, f6 fällt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Sxe5 Sxe5 5.d4 Seg4 6.e5: **6...Sxf2?** Antwort: **7.Kxf2** (+2,1 für dich, Häufigkeit etwa 16 %). Du nimmst, der andere Springer muss auch laufen.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Sxe5 Sxe5 5.d4 d6 6.dxe5: **6...Sg4?** Antwort: **7.exd6** (+2,3 für dich, Häufigkeit etwa 13 %). Du hast die Figur zurück und einen Bauern mehr.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Sxe5 Sxe5 5.d4 Seg4 6.e5 De7 7.De2: **7...Sxe5?** Antwort: **8.dxe5** (+3,2 für dich, Häufigkeit etwa 11 %). Deine Dame deckt e5, Schwarz verliert eine Figur.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Sxe5 Sxe5 5.d4 d6 6.dxe5: **6...Lg4?** Antwort: **7.f3** (+5,5 für dich, Häufigkeit etwa 10 %). Läufer und Springer hängen zugleich.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Sxe5 Sxe5 5.d4 Sg6 6.e5 Sg8 7.Lc4 Lb4 8.Df3: **8...Sh6?** Antwort: **9.Lxh6** (+1,3 für dich, Häufigkeit etwa 9 %). f7 verliert seinen einzigen Schutz.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Sxe5 Sxe5 5.d4 Sg6 6.e5 Sg8 7.Lc4 c6 8.Df3 f6 9.h4: **9...b5?** Antwort: **10.Lb3** (+1,5 für dich, Häufigkeit etwa 8 %). Der Läufer bleibt auf der Diagonale, die Rochade ist verhindert.
