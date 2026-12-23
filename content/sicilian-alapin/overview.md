> Erst c3, dann d4: Du willst mit einem Bauern zurücknehmen und das große Zentrum behalten, statt in die offenen Sizilianer zu gehen.

## Die Idee
Mit 2.c3 umgehst du die schärfsten Sizilianer. Nach d4 und ...cxd4 nimmt der c-Bauer zurück, du hast zwei Bauern im Zentrum. Schwarz antwortet meist mit 2...d5 oder 2...Sf6 und greift e4 sofort an. Oft entsteht eine Isolani-Stellung, in der du aktive Figuren gegen einen schwachen Bauern hast.

```brett
züge: 1.e4 c5 2.c3
pfeile: [%cal Gd2d4,Gc3d4,Rd7d5,Rg8f6] [%csl Yd4]
text: c3 bereitet d4 vor. Schwarz greift e4 meist sofort mit ...d5 oder ...Sf6 an.
```

## Bauernhebel
- **d2-d4**: das Ziel von 2.c3, du holst dir das Zentrum.
- **e4-e5**: Gegen 2...Sf6 vertreibst du den Springer, er steht auf d5 gut, aber du hast Raum.
- **c3xd4**: Nimm mit dem Bauern zurück, dann hast du e4/d4 oder einen Isolani auf d4.
- Schwarz spielt **...d5** und **...cxd4**, um das Zentrum aufzulösen.

```brett
züge: 1.e4 c5 2.c3 Nf6 3.e5 Nd5 4.d4 cxd4 5.Nf3
pfeile: [%cal Gc3d4,Gf1c4] [%csl Ye5,Yd5]
text: Gegen 2...Sf6: Raum mit e5, dann nimmst du mit dem c-Bauern zurück und greifst den Springer d5 an.
```

## Wichtige Felder
- **d4**: das Herz der Alapin-Idee.
- **e5**: Vorposten für den Bauern oder einen Springer.
- **d5**: Feld des schwarzen Springers und Blockadefeld gegen deinen Isolani.
- **c3**: Weil der Bauer dort steht, entwickelt sich dein Springer über a3 oder d2.

## Stärken
- Weniger Theorie als in den offenen Sizilianern.
- Klares Zentrum und einfache Entwicklung.
- In Isolani-Stellungen hast du Initiative und aktive Figuren.

## Schwächen
- Der Damenspringer hat das Feld c3 nicht.
- Gegen genaues Spiel gleicht Schwarz leicht aus.
- Nach Figurentausch wird ein Isolani auf d4 zum Ziel.

## Langfristige Chancen
- Mit Isolani: Angriff am Königsflügel mit Ld3, Dd3 oder Dc2 und Se5.
- Ohne Isolani: Raumvorteil durch e5 und ein Angriff gegen den König.
- Ein starker Springer auf e5 ist oft entscheidend.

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
