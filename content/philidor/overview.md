> Du hältst e5 mit ...d6 und baust kompakt auf: wenig Risiko, solide Stellung.

## Die Idee
Die Philidor-Verteidigung stützt e5 mit dem d-Bauern. Der Preis ist weniger Raum, der Gewinn eine feste Struktur ohne Schwächen. Du entwickelst Sf6, Sbd7, Le7, rochierst und spielst ...c6.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 Nf6 4.Nc3 Nbd7 5.Bc4 Be7
pfeile: [%cal Gd6e5,Gd7e5,Ge7f8] [%csl Ye5]
seite: schwarz
text: Hanham-Aufbau: Alles deckt e5.
```

## Bauernhebel
- **...exd4**: löst die Spannung, wenn d4 Weiß stört.
- **...c5** nach dem Abtausch gegen den Springer d4.
- **...b5**: Gegenstoß am Damenflügel.

## Wichtige Felder
- **e5**: dein Zentrumsbauer, gedeckt von d6, Sd7 und Le7.
- **c5**: Gegenfeld nach dem Abtausch auf d4.
- **f8**: Rückzugsfeld, wenn Weiß e5 angreift.

## Stärken und Risiken
- Stärke: kaum Schwächen, klare Pläne.
- Risiko: weniger Raum, passives Spiel bei Fehlern.

## Langfristige Chancen
- Steht deine Mauer, folgt der Gegenstoß ...b5 oder ...d5.

## Praxis statt Engine
Stockfish gibt Weiß rund +0,4, denn du hast weniger Raum. Dafür ist der Aufbau immer gleich: ...d6, ...Sf6, ...Sbd7, ...Le7, ...0-0, ...c6. Unter 1800 Elo wissen viele Gegner nicht, wie sie dich angreifen sollen.

## Fallen zum Bestrafen
Züge, die naheliegen und verlieren (mit Stockfish geprüft):

- Nach 1.e4 e5 2.Sf3 d6 3.d4 exd4: **4.c4?** Antwort: **4...c5 5.g3 Sc6 6.Lg2 g6** (+2,2 für dich).
- Nach 1.e4 e5 2.Sf3 d6 3.d4 exd4 4.Dxd4 Sc6: **5.La6?** Antwort: **5...Sxd4 6.Sxd4 bxa6 7.Ld2 c5** (+10,4 für dich).
- Nach 1.e4 e5 2.Sf3 d6 3.d4 exd4 4.Sxd4 Sf6: **5.e5?** Antwort: **5...dxe5 6.Sb3 Dxd1+ 7.Kxd1 Sc6** (+3,0 für dich).
