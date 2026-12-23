> Du hältst e5 mit ...d6 und baust kompakt auf: wenig Risiko, solide Stellung.

## Die Idee
Die Philidor-Verteidigung stützt e5 mit dem d-Bauern. Der Preis ist weniger Raum, der Gewinn eine feste Struktur ohne Schwächen. Du entwickelst Sf6, Sbd7, Le7, rochierst und spielst ...c6.

```brett
züge: 1.e4 e5 2.Nf3 d6 3.d4 Nf6 4.Nc3 Nbd7 5.Bc4 Be7
pfeile: [%cal Gd6e5,Gd7e5,Ge8g8] [%csl Ye5]
seite: schwarz
text: Hanham-Aufbau: Der Bauer d6 und der Sd7 decken e5. Als Nächstes rochierst du.
```

## Bauernhebel
- **...exd4**: löst die Spannung, wenn dich der weiße Bauer auf d4 stört.
- **...c5** nach dem Abtausch gegen den Springer d4.
- **...b5**: Gegenstoß am Damenflügel.
- **...d5**: öffnet das Zentrum, sobald genug Figuren das Feld d5 decken.

## Wichtige Felder
- **e5**: dein Zentrumsbauer, gedeckt vom Bauern d6 und vom Sd7.
- **c5**: Nach ...exd4 steht dein Springer hier gut und greift e4 an.
- **f8**: Hierhin geht dein Läufer von e7 zurück, damit der Turm auf e8 den Bauern e5 decken kann.

## Stärken und Risiken
- Stärke: kaum Schwächen, klare Pläne.
- Risiko: Du hast weniger Raum. Ohne ...exd4, ...b5 oder ...d5 wirst du langsam eingeengt.

## Langfristige Chancen
- Steht deine Mauer, folgt der Gegenstoß ...b5 oder ...d5.

## Praxis statt Engine
Stockfish gibt Weiß rund +0,4, denn du hast weniger Raum. Dafür ist der Aufbau immer gleich: ...d6, ...Sf6, ...Sbd7, ...Le7, ...0-0, ...c6. Unter 1800 Elo wissen viele Gegner nicht, wie sie dich angreifen sollen.

## Fallen zum Bestrafen
Züge, die naheliegen und verlieren (mit Stockfish geprüft):

- Nach 1.e4 e5 2.Sf3 d6 3.d4 exd4: **4.c4?** Antwort: **4...c5 5.g3 Sc6 6.Lg2 g6** (+2,2 für dich).
- Nach 1.e4 e5 2.Sf3 d6 3.d4 exd4 4.Dxd4 Sc6: **5.La6?** Antwort: **5...Sxd4 6.Sxd4 bxa6 7.Ld2 c5** (+10,4 für dich).
- Nach 1.e4 e5 2.Sf3 d6 3.d4 exd4 4.Sxd4 Sf6: **5.e5?** Antwort: **5...dxe5 6.Sb3 Dxd1+ 7.Kxd1 Sc6** (+3,0 für dich).
