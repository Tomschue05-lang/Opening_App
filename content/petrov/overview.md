> Du antwortest spiegelbildlich und greifst e4 an. Nimm den Bauern aber erst zurück, wenn du den Springer mit ...d6 vertrieben hast.

## Die Idee
Nach 2.Sf3 Sf6 greifst du den Bauern e4 an. Weiß schlägt meist mit 3.Sxe5. Dann spielst du ...d6, vertreibst den Springer und holst mit ...Sxe4 den Bauern zurück. Danach baust du mit ...d5 ein stabiles Zentrum.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4
pfeile: [%cal Gd6d5,Gf8e7] [%csl Ye4]
seite: schwarz
text: Erst vertreibt ...d6 den Springer, dann nimmst du auf e4. Als Nächstes stützt ...d5 deinen Springer.
```

## Bauernhebel
- **...d5**: stützt deinen Springer auf e4 und gibt dir einen festen Bauern im Zentrum.
- **...c5**: greift d4 an, solange dein Springer nicht auf c6 davor steht.
- **...f5**: stützt den Springer e4 in manchen Linien.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4 5.d4 d5 6.Bd3 Nc6 7.O-O Be7 8.c4 Nb4
pfeile: [%cal Gb4d3,Gd5c4] [%csl Yd4]
seite: schwarz
text: Nach c4 greift der Springer b4 den Läufer d3 an.
```

## Wichtige Felder
- **e4**: Hier steht dein Springer stark, solange ...d5 oder ...f5 ihn stützt.
- **d5**: Fundament deines Zentrums.
- **e5**: Hier steht nach 3.Sxe5 der weiße Springer. Vertreib ihn zuerst mit ...d6.

## Stärken
- Sehr solide: viele Partien enden mit Remis.
- Du hast auf die weißen Hauptzüge klare Antworten.

## Schwächen
- Wenig Gewinnchancen gegen starke Spieler.
- Weiß kann früh Figuren tauschen und auf Remis spielen.

## Langfristige Chancen
- Mit ...Lg4 und ...Sc6 setzt du den Bauern d4 unter Druck, und auf der offenen e-Linie steht dein Turm gut.

## Risiken
- Nach 5.Sc3 Sxc3 6.dxc3 rochiert Weiß oft lang und stürmt mit h4 und g4. Suche dann schnell Gegenspiel am Damenflügel.
- Spiel nach 3.Sxe5 nicht sofort ...Sxe4?. Nach 4.De2 verlierst du mindestens einen Bauern und nach 4...Sf6?? wegen 5.Sc6+ sogar die Dame.

## Praxis statt Engine
Stockfish gibt Weiß rund +0,4, und 62 % der Meisterpartien enden remis. Unter Amateuren entscheiden oft Fehler auf der offenen e-Linie. Lerne deshalb zuerst 3...d6 4.Sf3 Sxe4 5.d4 d5.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sf6 3.d4 exd4 4.e5 Se4 5.Dxd4 d5: **6.Ld3?** Antwort: **6...Lc5** (+2,1 für dich, Häufigkeit etwa 26 %). Die Dame muss weichen, danach fällt f2.
- Nach 1.e4 e5 2.Sf3 Sf6 3.d4 Sxe4 4.Ld3 Sc6 5.Lxe4 d5 6.Lg5 Dd7: **7.dxe5?** Antwort: **7...dxe4 8.Sfd2 Df5** (+2,8 für dich, Häufigkeit etwa 20 %). Der Läufer g5 verliert seine Deckung.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sf3 Sxe4 5.c4 Le7 6.d4 0-0 7.Ld3 Sg5 8.Sxg5 Lxg5 9.Dh5 Te8+: **10.Le2?** Antwort: **10...Lxc1** (+8,9 für dich, Häufigkeit etwa 15 %). Die Dame steht auf h5 und deckt c1 nicht mehr.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sxf7 Kxf7 5.d4 c5: **6.e5?** Antwort: **6...dxe5** (+3,9 für dich, Häufigkeit etwa 17 %). Nach 7.dxe5 Dxd1+ sind die Damen weg und der Angriff vorbei.
