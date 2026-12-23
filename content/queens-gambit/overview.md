> c4 greift d5 an: Du willst Schwarz zwingen, das Zentrum aufzugeben oder eine enge Stellung zu verteidigen.

## Die Idee
Das Damengambit ist kein echtes Gambit: Schlägt Schwarz auf c4, holt Weiß den Bauern fast immer zurück. Mit 2.c4 drückst du auf d5. Hält Schwarz das Zentrum mit ...e6 oder ...c6, spielst du gegen seine Bauernstruktur. Nimmt Schwarz auf c4, besetzt du mit e4 das Zentrum.

```brett
züge: 1.d4 d5 2.c4
pfeile: [%cal Gc4d5,Rd5c4] [%csl Yd5]
text: 2.c4 greift d5 an. Nimmt Schwarz, kommt e4.
```

## Bauernhebel
- **c4xd5**: Im abgelehnten Gambit tauschst du auf d5 und schaffst die Carlsbad-Struktur.
- **b2-b4-b5**: der Minoritätsangriff. Zwei Bauern gegen drei schaffen einen schwachen Bauern auf c6.
- **e3-e4**: der zentrale Durchbruch, wenn deine Figuren bereitstehen.
- Schwarz befreit sich mit **...c5** oder **...e5**.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5 5.Bg5
pfeile: [%cal Gb2b4,Gg5f6,Ga1c1] [%csl Yc6]
text: Carlsbad-Struktur: Fesselung auf f6, Turm auf die c-Linie und später b4-b5 gegen c6.
```

## Wichtige Felder
- **d5**: das Zentrum der Partie. Druck darauf mit c4, Sc3, Lg5 gegen den Sf6.
- **e5**: das Feld, auf dem Schwarz befreiend ...e5 spielen will. Halte es unter Kontrolle.
- **c-Linie**: Nach cxd5 ist sie halb offen, dein Turm gehört nach c1.
- **e4**: Mit e4 hast du das ideale Zentrum.

## Stärken
- Solide und strategisch: wenig Risiko, langfristiger Druck.
- Gute Figurenfelder ohne frühe Schwächen.
- Mehrere klare Pläne je nach Struktur (Minoritätsangriff, e4, Angriff am Königsflügel).

## Schwächen
- Es gibt nur wenige Fallen. Du gewinnst durch Verständnis, nicht durch Tricks.
- Gegen Slawisch und die Tarrasch-Verteidigung bekommt Schwarz aktives Spiel.
- Albin- und Tschigorin-Gegengambit erfordern konkrete Kenntnisse.

## Langfristige Chancen
- Minoritätsangriff: Schwacher Bauer auf c6 oder ein Loch auf c5 für deinen Springer.
- Isolani-Stellungen (Tarrasch): Blockiere den Bauern d5 mit einer Figur auf d4 und tausche Figuren, dann wird er schwach.
- Gegen das angenommene Gambit: Mehr Raum im Zentrum und ein Läufer auf c4.

## Risiken
- Nach 2...dxc4 nicht stur den Bauern zurückholen: Entwicklung und e4 sind wichtiger.
- Im Albin-Gegengambit droht die Lasker-Falle (Unterverwandlung in einen Springer).
- Spielst du zu passiv, befreit sich Schwarz mit ...c5 oder ...e5 und gleicht aus.

## Praxis statt Engine
Stockfish gibt dir rund +0,2, Weiß gewinnt in Meisterpartien 31 %, Schwarz 18 %. Der Druck auf d5 wirkt langfristig. Schnelle Siege gibt es nur, wenn Schwarz den Bauern c4 festhält.

## Fallen zum Bestrafen
Züge, die naheliegen und verlieren (mit Stockfish geprüft):

- Nach 1.d4 d5 2.c4 e5 3.dxe5: **3...Sh6?** Antwort: **4.cxd5 c6 5.Lxh6 gxh6 6.Sc3** (+3,6 für dich).
- Nach 1.d4 d5 2.c4 Lf5 3.cxd5: **3...f6?** Antwort: **4.Sc3 e5 5.e4 exd4 6.Dxd4** (+4,1 für dich).
- Nach 1.d4 d5 2.c4 Sc6 3.Sf3: **3...Ld7?** Antwort: **4.cxd5 Sb4 5.Sc3 c6 6.dxc6** (+5,2 für dich).
