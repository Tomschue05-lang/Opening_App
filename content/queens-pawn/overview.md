> Ein Aufbau gegen fast alles: ...d5, ...c6, der Damenläufer hinaus, erst dann ...e6.

## Die Idee
Spielt Weiß 1.d4 d5 ohne c4, greift er dein Zentrum kaum an. Du baust dich wie im Slawisch und Caro-Kann auf und schlägst danach mit einem Bauernzug zurück.

## Dein Aufbau Schritt für Schritt
- **...d5** und **...c6**: das feste Fundament.
- **...Lf5**, solange das Feld frei ist. Gegen 2.e3 spielst du es sofort.
- **...e6**, **...Sf6**, **...Sbd7**.
- **...Ld6** oder **...Le7**, dann **0-0**.
- Jetzt der Hebel: **...c5** oder **...e5**.

```brett
züge: 1.d4 d5 2.Bf4 c6 3.e3 Bf5 4.Nf3 e6 5.c3 Nf6 6.Nbd2 Bd6 7.Bg3 O-O 8.Be2 Qe7 9.O-O Nbd7
pfeile: [%cal Ge6e5,Gd7e5]
seite: schwarz
text: London: Alles steht bereit für ...e5.
```

## Bauernhebel
- **...c5** greift d4 an, am besten nach dem Tausch der Läufer.
- **...e5** öffnet die Mitte, wenn Springer, Läufer und Dame dahinterstehen.

```brett
züge: 1.d4 d5 2.Nf3 c6 3.e3 Bf5 4.Bd3 Bxd3 5.Qxd3 e6 6.O-O Nf6 7.Nbd2 Nbd7
pfeile: [%cal Gc6c5,Gf8d6]
seite: schwarz
text: Erst den Läufer entwickeln, dann ...c5.
```

## Wichtige Felder
- **e4**: Dein Springer steht dort stark.
- **e5**: Hier will Weiß mit dem Springer hin, du tauschst ihn.
- **b2**: Oft ungedeckt, sobald der Lc1 fort ist.

## Plan im Mittelspiel
Nach der Rochade entscheidet dein Königsläufer, welcher Hebel passt:
- **Läufer auf d6, Weiß hat c3 gespielt:** Dame nach e7, Springer nach d7, dann **...e5**. Danach jagt ...e4 den Sf3, oder du öffnest mit ...exd4 die e-Linie für deinen Turm.
- **Läufer auf e7 oder schon getauscht:** **...c5** gegen d4. Danach öffnet ...cxd4 die c-Linie, dorthin gehört ein Turm.
- **Weiß schiebt c4-c5:** Er hat mehr Raum, also tausch Figuren, etwa mit ...Se4.

Warum tauschen? Ld3 zielt auf h7 und Lf4 bewacht e5. Ohne sie hat Weiß keinen Angriff, und deine Hebel klappen.

## Wenn Weiß vom Buch abweicht
Stell dir nach jedem weißen Zug drei Fragen:
1. **Ist etwas ungedeckt?** Schau auf b2, d4, g4 und auf Figuren am Rand. Dann nimm es, oft mit ...Db6 oder ...Dxh4.
2. **Kann mein Damenläufer noch hinaus?** Dann zuerst ...Lf5. Greift die Dame von b3 aus b7 an, antworte ...Db6.
3. **Weder noch?** Dann spiel den nächsten Zug aus deinem Aufbau.

Zwei Übergänge kennst du schon:
- **2.Sc3 c6 3.e4** ist dein Caro-Kann: ...dxe4 und ...Lf5.
- **2.c4** ist das Damengambit: Spiel dein Slawisch mit ...c6.

## Risiken
- Wer nur aufbaut und keinen Hebel zieht, steht passiv.
- ...Db6 erst, wenn dein Läufer draußen ist und b7 nicht hängt.

## Praxis statt Engine
Stockfish gibt Weiß nach 1.d4 d5 rund +0,2. Die Nebensysteme versprechen weniger als 2.c4. Kennst du ...c5 und den frühen Läuferausflug, stehst du sofort gleich.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 d5 2.Lf4 c6 3.e3 Lf5 4.c4 e6 5.Sc3 Db6 6.Sf3 Dxb2: **7.Sa4?** Antwort: **7...Lb4+ 8.Sd2 Lxd2+** (+5,6 für dich, Häufigkeit etwa 36 %). Auf 9.Dxd2 folgt 9...Dxa1+.
- Nach 1.d4 d5 2.e4 dxe4 3.Sc3 Sf6 4.f3 exf3 5.Sxf3 c6 6.Lc4 Lf5 7.0-0 e6 8.Se5 Lg6 9.Lg5 Le7: **10.Df3?** Antwort: **10...Dxd4+ 11.Kh1 Dxe5** (+7,2 für dich, Häufigkeit etwa 17 %). Das Schach gewinnt den Springer e5.
- Nach 1.d4 d5 2.Lf4 c6 3.e3 Lf5 4.c4 e6 5.Sc3 Db6 6.Sf3 Dxb2 7.Tc1 Lb4 8.Dd2 Dxd2+ 9.Sxd2 La3: **10.Tb1?** Antwort: **10...Lxb1** (+5,1 für dich, Häufigkeit etwa 31 %). Der Läufer f5 beherrscht b1.
