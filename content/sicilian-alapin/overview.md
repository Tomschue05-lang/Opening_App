> Erst c3, dann d4: Ein Bauer schlägt zurück, die Mitte bleibt. Dafür fehlt deinem Springer das Feld c3, bis der Bauer dort weg ist.

## Schritt 1: c3 bereitet d4 vor
Nach ...cxd4 schlägt dein c-Bauer zurück. So behältst du zwei Bauern in der Mitte oder wenigstens einen auf d4.

```brett
züge: 1.e4 c5 2.c3
pfeile: [%cal Gd2d4,Gc3d4] [%csl Yd4]
text: c3 stützt den Zug d4.
```

## Der Preis: c3 ist besetzt
Dein Sb1 kann nicht nach c3. Deshalb greift Schwarz sofort mit ...d5 oder ...Sf6 an.

```brett
züge: 1.e4 c5 2.c3 d5 3.exd5 Qxd5
pfeile: [%csl Yc3]
text: Kein Sc3 jagt die Dame.
```

## Schritt 2: c3 wird wieder frei
Sobald du mit dem c-Bauern auf d4 nimmst, darf der Springer nach c3. Oft gewinnt er dort sofort Zeit.

```brett
züge: 1.e4 c5 2.c3 d5 3.exd5 Qxd5 4.d4 Nf6 5.Nf3 e6 6.Be3 cxd4 7.cxd4 Nc6 8.Nc3
pfeile: [%cal Gc3d5]
text: Jetzt greift der Springer die Dame an.
```

## Gegen 2...Sf6: vorbei statt decken
e5 jagt den Springer nach d5. Danach stützt d4 deinen Bauern e5.

```brett
züge: 1.e4 c5 2.c3 Nf6 3.e5 Nd5 4.d4
pfeile: [%cal Gd4e5,Gc3d4]
text: Eine Kette von c3 über d4 nach e5.
```

## Was wäre, wenn du sofort Le2 spielst?
Nach 4...Sf6 ziehst du zuerst Sf3. Geht der Lf1 zu früh weg, hängt g2.

```brett
züge: 1.e4 c5 2.c3 d5 3.exd5 Qxd5 4.d4 Nf6 5.Be2
pfeile: [%cal Rd5g2]
text: 5...Dxg2 kostet dich den Bauern.
```

## Was wäre, wenn du auf d4 mit dem Springer nimmst?
In der Stellung nach 6...cxd4 gehört der c-Bauer nach d4. Sonst öffnet sich die Diagonale nach g2.

```brett
züge: 1.e4 c5 2.c3 d5 3.exd5 Qxd5 4.d4 Nc6 5.Nf3 Bg4 6.Be2 cxd4 7.Nxd4
pfeile: [%cal Rd5g2]
text: 7...Dxg2 greift auch den Turm an.
```

## Der Einzelbauer d4
Er gibt dir Raum, offene Linien und Angriff am Königsflügel. Im Endspiel wird er schwach, also tausche nicht ohne Grund.

```brett
züge: 1.e4 c5 2.c3 d5 3.exd5 Qxd5 4.d4 Nf6 5.Nf3 e6 6.Be3 cxd4 7.cxd4 Nc6 8.Nc3 Qd6 9.Bd3
pfeile: [%cal Gd3h7] [%csl Yd4]
text: Der Bauer d4 hält die Mitte, der Läufer zielt auf h7.
```

## Wenn die Mitte zu ist
Gegen 2...e6, 2...e5 und 2...g6 bleibt oft kein Einzelbauer. Du nimmst Raum und suchst den passenden Hebel.

```brett
züge: 1.e4 c5 2.c3 e6 3.d4 d5 4.e5 Nc6 5.Nf3 Qb6 6.a3 c4 7.Nbd2 Na5 8.Be2 Bd7 9.O-O
pfeile: [%cal Ga1b1,Gb2b4]
text: Tb1 bereitet b4 vor.
```

## Welcher Plan wann?
- **2...d5:** d4, entwickeln, nach ...cxd4 mit Sc3 die Dame jagen.
- **2...Sf6:** e5, d4 und den Sd5 mit dem Läufer befragen.
- **2...Sc6 oder 2...d6:** d4 bauen und mit dem Bauern zurücknehmen.
- **Geschlossene Mitte:** Raum nutzen, mit b4 oder c4 weitermachen.

## Was der Gegner will
Schwarz drückt auf d4 und e5 und hofft auf einen schwachen Bauern. ...Lg4 fesselt den Sf3, ...cxd4 lässt d4 allein.

```brett
züge: 1.e4 c5 2.c3 d5 3.exd5 Qxd5 4.d4 Nc6 5.Nf3 Bg4
pfeile: [%cal Rg4d1,Rc6d4]
text: Die Fesselung nimmt d4 den Verteidiger.
```

## Stärken
- Weniger Theorie als in den offenen Sizilianern.
- Klares Zentrum und einfache Entwicklung.
- In Isolani-Stellungen hast du Initiative und aktive Figuren.

## Schwächen
- Der Damenspringer hat das Feld c3 nicht.
- Gegen genaues Spiel gleicht Schwarz leicht aus.
- Nach Figurentausch wird ein Isolani auf d4 zum Ziel.

## Risiken
- Tausche mit einem Isolani nicht unnötig Figuren, sonst wird der Bauer d4 im Endspiel schwach.
- Gegen 2...d5 mit ...Dxd5 die Dame nicht zu früh angreifen, sonst steht sie auf a5 oder d8 gut.
- Gegen 2...Sf6 nicht zu viele Bauernzüge: Entwicklung zuerst.

## Praxis statt Engine
Stockfish gibt dir rund +0,3, doch in Meisterpartien gewinnen beide Seiten gleich oft. Der Vorteil ist praktisch: Du umgehst die sizilianische Theorie, und viele Gegner reagieren falsch auf d4.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.c3 Sf6 3.e5 Sd5 4.d4 cxd4 5.Sf3: **5...dxc3?** Antwort: **6.Dxd5** (+5,9 für dich, Häufigkeit etwa 38 %). Der Springer d5 hing.
- Nach 1.e4 c5 2.c3 d6 3.d4 Sf6 4.Ld3 Sc6 5.Sf3 cxd4 6.cxd4 Lg4 7.d5: **7...Sd4?** Antwort: **8.Da4+ Sc6 9.dxc6** (+7,0 für dich, Häufigkeit etwa 38 %). Der Springer fällt nach dem Zwischenschach.
- Nach 1.e4 c5 2.c3 Sf6 3.e5: **3...Se4?** Antwort: **4.d3 Sxf2 5.Kxf2** (+4,8 für dich, Häufigkeit etwa 17 %). Der Springer hat kein sicheres Feld.
- Nach 1.e4 c5 2.c3 Sc6 3.d4 d5 4.exd5 Dxd5 5.Sf3 cxd4 6.cxd4 e5 7.Sc3: **7...Da5?** Antwort: **8.d5 Sb8 9.Sxe5** (+4,8 für dich, Häufigkeit etwa 23 %). Der Springer muss weichen, dann fällt e5.
