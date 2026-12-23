> Lg5 im zweiten Zug: Nimm den Springer auf f6 oder lock die g- und h-Bauern nach vorn.

## Die Idee
Nach 1.d4 f5 spielst du 2.Lg5. Gegen 2...Sf6 schlägst du auf f6 und gibst Schwarz einen Doppelbauern. Danach folgen e3, Ld3 und c4. Gegen 2...h6 zieht der Läufer über h4 nach g3, und du greifst die vorgerückten Bauern mit h4 an.

```brett
züge: 1.d4 f5 2.Bg5 Nf6 3.Bxf6 exf6 4.e3 d5
pfeile: [%cal Gf1d3,Gc2c4] [%csl Yf5]
text: Ld3 zielt auf f5, c4 greift den Bauern d5 an.
```

## Bauernhebel
- **c2-c4**: öffnet die Diagonale gegen den schwarzen König.
- **h2-h4**: gegen ...g6 und ...g5.
- **c4-c5**: Raum am Damenflügel nach ...f4.
- Schwarz spielt **...f4**, ...c5 oder ...h5.

## Wichtige Felder
- **h5**: Damenschach, sobald die Diagonale nach e8 offen ist.
- **e5**: Vorposten für deinen Springer.
- **f4**: Ziel des Springers über e2.

```brett
züge: 1.d4 f5 2.Bg5 h6 3.Bh4 g5 4.Bg3 f4 5.e3 h5 6.Bd3 Rh6
pfeile: [%cal Gd1h5,Gd3g6]
text: Falle: 7.Dxh5+ Txh5 8.Lg6 ist matt.
```

## Stärken
- Schwarz kommt selten zu seinem gewohnten Aufbau.
- Nach 3...exf6 oder ...g5 hat Schwarz feste Ziele.
- Mattfallen nach dem Damenschach auf h5.

## Schwächen
- Nach 3.Lxf6 hat Schwarz das Läuferpaar.
- Gegen ruhige Züge wie 2...d6 bekommt Schwarz keinen Doppelbauern, und dein Vorteil bleibt klein.

## Langfristige Chancen
- Lange Rochade und Angriff am Königsflügel.
- Gegen 4...Le7 hält Db3 den schwarzen König in der Mitte.

```brett
züge: 1.d4 f5 2.Bg5 Nf6 3.Bxf6 exf6 4.e3 Be7 5.c4 d5 6.Nc3 dxc4 7.Bxc4 Nd7 8.Qb3
pfeile: [%cal Gc4g8]
text: Lc4 und Db3 verhindern die schwarze Rochade.
```

## Risiken
- Nach 2...h6 3.Lh4 g5 ist 4.e4 nur eine Falle: 4...Lg7 gleicht aus. Besser ist 4.Lg3.
- Gegen ...f4 genau rechnen, bevor du den Läufer stehen lässt.

## Praxis statt Engine
Stockfish gibt dir nach 2.Lg5 rund +0,6. Der Zug ist selten vorbereitet und stört den üblichen Aufbau mit Sf6 sofort.

## Fallen zum Bestrafen
Züge, die naheliegen und verlieren (mit Stockfish geprüft):

- Nach 1.d4 f5 2.Lg5: **2...e6?** Antwort: **3.Lxd8 Kxd8 4.g4 fxg4 5.e4** (+9,4 für dich).
- Nach 1.d4 f5 2.Lg5 d5 3.e3: **3...h6?** Antwort: **4.Dh5+ Kd7 5.Sf3 De8 6.Se5+** (+5,8 für dich).
- Nach 1.d4 f5 2.Lg5 d6 3.e3: **3...f4?** Antwort: **4.Lxf4 Sc6 5.Sf3 g6 6.Lc4** (+3,5 für dich).
