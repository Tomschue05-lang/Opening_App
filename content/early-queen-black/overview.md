> Erst decken, dann jagen: Jeder Angriff auf die frühe Dame bringt dir eine Figur ins Spiel.

## Die Idee
Weiß zieht früh die Dame und hofft auf Matt auf f7. Gegen 2.Dh5 deckst du e5 mit ...Sc6, dann stoppt ...g6 die Drohung und ...Sf6 entwickelt. Danach stehst du gut.

```brett
züge: 1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Nf6
pfeile: [%cal Rc4f7,Gf8g7,Gc6d4] [%csl Yf7]
seite: schwarz
text: f7 ist sicher. Jetzt kommen ...Lg7 oder ...Sd4 gegen die Dame.
```

## Bauernhebel
- **...d5**: öffnet das Zentrum mit Tempo gegen den Läufer c4.
- **...b5**: nach ...Sd4 jagt er den Läufer.
- **...g5 oder ...f5**: in ruhigen Stellungen für Raum am Königsflügel.

```brett
züge: 1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Nf6 5.d3 Nd4 6.Qd1 b5
pfeile: [%cal Gb5c4,Gd4c2] [%csl Yc4]
seite: schwarz
text: Der Springer war mit Tempo auf d4, nun greift ...b5 den Läufer an.
```

## Wichtige Felder
- **f7**: das Ziel von Dame und Läufer, halte es gedeckt.
- **d4**: Sprungfeld deines Springers mit Angriff auf Dame oder c2.
- **a5**: von hier tauschst du den Läufer c4.

## Stärken
- Du entwickelst, während Weiß die Dame zurückzieht.
- Nach ...d5 gehört dir oft das Zentrum.
- Gierige Damenzüge wie 5.Db3 kosten Weiß eine Figur.

## Schwächen
- Nach ...g6 musst du auf die Felder f6 und h6 achten.
- Gegen ruhiges Spiel mit c3 und d3 ist dein Vorteil klein.

## Langfristige Chancen
- Das Läuferpaar, wenn Weiß auf b3 oder c4 tauschen lässt.
- Ein schlecht entwickelter Springer g1, solange die Dame auf f3 steht.

## Risiken
- Nie 3...Sf6 nach 3.Lc4, solange Dh5 auf f7 zielt: Matt.
- Nie 2...g6, denn die Dame schlägt auf e5 und dann den Turm.

## Praxis statt Engine
Stockfish sieht dich nach 2.Dh5 leicht vorn. Trotzdem verlieren viele Anfänger hier in vier Zügen. Deck zuerst e5, dann f7, und greif erst danach die Dame an.

## Fallen zum Bestrafen
Züge, die naheliegen und verlieren (mit Stockfish geprüft):

- Nach 1.e4 e5 2.Dh5 Sc6: **3.Sa3?** Antwort: **3...Sf6 4.Dh4 Le7 5.Lc4 g5** (+2,6 für dich).
- Nach 1.e4 e5 2.Dh5 Sc6 3.Lc4 g6: **4.Sh3?** Antwort: **4...gxh5 5.Lb3 Sd4 6.f3 d5** (+10,2 für dich).
- Nach 1.e4 e5 2.Df3 Sc6 3.Lc4 Sf6: **4.d4?** Antwort: **4...Sxd4 5.Dd1 Sxe4 6.c3 Dh4** (+5,0 für dich).
