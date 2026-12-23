> Schieb e5, entwickle ruhig und schlag zu, wenn ...c5 kommt.

## Die Idee
Nach 1.e4 c6 2.d4 d5 ziehst du 3.e5. Gegen 3...Lf5 spielst du 4.Sf3, Le2 und Le3 und wartest auf ...c5. Schärfer ist 4.h4, wo du den Läufer jagst. Gegen 3...c5 nimmst du mit 4.dxc5 und behältst den Bauern, solange es geht.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2 c5 6.Be3 Nc6 7.dxc5 Nge7 8.Nc3
pfeile: [%cal Gc3b5,Ge1g1] [%csl Yd6]
text: Sb5 will nach d6. Danach rochierst du kurz.
```

## Bauernhebel
- **c2-c4**: greift d5 an, vor allem nach ...Sd7 und in der h4-Linie.
- **h2-h4** und **g2-g4**: Jagd auf den Läufer f5.
- **d4xc5**: öffnet d4 für deine Figuren.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.h4 h5 5.c4 e6 6.Nc3 Be7 7.Nf3
pfeile: [%cal Gc1g5,Gf3g5,Gc4c5]
text: Lg5 oder Sg5 drücken auf den Königsflügel. c5 nimmt Raum.
```

## Wichtige Felder
- **d4**: hier stehen Springer oder Läufer sehr gut.
- **d6**: Einbruchsfeld nach dxc5.
- **g5**: Feld für Läufer oder Springer, wenn ...h5 gespielt ist.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.h4 e6 5.g4 Be4 6.f3 Bg6 7.h5
pfeile: [%cal Gh5g6]
text: Der Läufer auf g6 ist jetzt gefangen.
```

## Stärken
- Mehr Raum und einfaches Entwickeln.
- Mehrere Fallen, wenn Schwarz gierig auf e5 schlägt.

## Schwächen
- Der schwarze Läufer kommt vor die Bauernkette und steht aktiv.
- In den ruhigen Linien ist dein Vorteil klein.

## Langfristige Chancen
- Raum am Königsflügel für einen Angriff.
- Freibauer oder Mehrbauer auf der c-Linie nach dxc5.

## Risiken
- Nach 4.h4 und g4 wird dein eigener König luftig.
- Nimmt die Dame b2, brauchst du schnelle Entwicklung für den Bauern.

## Praxis statt Engine
Stockfish gibt dir rund +0,3, ein kleiner Raumvorteil. Praktisch ist er mehr wert, denn Schwarz steht eng und muss c5 rechtzeitig finden.

## Fallen zum Bestrafen
Züge, die naheliegen und verlieren (mit Stockfish geprüft):

- Nach 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 e6 5.Le3: **5...d4?** Antwort: **6.Dxd4 Dxd4 7.Lxd4 Se7 8.c3** (+3,1 für dich).
- Nach 1.e4 c6 2.d4 d5 3.e5 Lf5 4.h4 h6 5.g4: **5...Sf6?** Antwort: **6.gxf5 Se4 7.e6 Dd6 8.Sc3** (+9,0 für dich).
- Nach 1.e4 c6 2.d4 d5 3.e5 c5 4.dxc5 e6 5.Le3 Sd7 6.Lb5: **6...Ld6?** Antwort: **7.Lxd7+ Lxd7 8.cxd6 Sh6 9.Lxh6** (+8,9 für dich).
