> Unsymmetrisch von Anfang an: Du tauschst deinen c-Bauern gegen den weißen d-Bauern und spielst auf Gewinn statt auf Ausgleich.

## Die Idee
Nach 1.e4 c5 und d4 cxd4 hast du zwei Zentrumsbauern (d und e) gegen einen weißen (e). Dafür hat Weiß einen Entwicklungsvorsprung. Du spielst auf der halb offenen c-Linie und am Damenflügel, Weiß greift meist am Königsflügel an. Im Najdorf bereitet ...a6 sowohl ...e5 als auch ...b5 vor.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6
pfeile: [%cal Gb7b5,Ge7e5,Rf2f4,Rg2g4] [%csl Yd5]
seite: schwarz
text: Najdorf: ...e5 oder ...b5 als nächster Schritt. Weiß greift oft mit f4 oder g4 an.
```

## Bauernhebel
- **...d5**: der Befreiungszug. Gelingt er ohne Nachteil, hast du ausgeglichen.
- **...b5-b4**: Raum am Damenflügel und Angriff auf den Springer c3.
- **...e5**: vertreibt den Springer d4, lässt aber ein Loch auf d5.
- Weiß spielt **f4-f5** oder **g4-g5** gegen deinen König und den Springer f6.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3 e5 7.Nb3 Be6 8.f3
pfeile: [%cal Gd6d5,Rg2g4,Rd1d2] [%csl Yd5]
seite: schwarz
text: Englischer Angriff: Weiß rochiert lang und stürmt mit g4. Dein Ziel ist ...d5.
```

## Wichtige Felder
- **d5**: das wichtigste Feld. Kontrolliere es mit ...Sf6 und dazu ...Le6 oder ...e6, oder spiele selbst ...d5.
- **c-Linie**: dein Turm auf c8, Opfer auf c3 (...Txc3) sind typisch.
- **c4 und e5**: Felder für deine Springer.
- **e4**: Diesen Bauern greifst du mit ...Sf6 und ...Lb7 an.

## Stärken
- Statistisch die erfolgreichste Antwort auf 1.e4 für Schwarz.
- Unausgeglichene Stellungen mit echten Gewinnchancen.
- Klare Pläne: c-Linie, Damenflügel und ...d5.

## Schwächen
- Viel Theorie, besonders im Najdorf.
- Weiß hat Initiative, Fehler im Eröffnungsstadium werden hart bestraft.
- Nach ...e5 ist d5 ein dauerhaftes Loch, d6 kann rückständig werden.

## Langfristige Chancen
- Im Endspiel ist der zusätzliche Zentrumsbauer ein Vorteil.
- Qualitätsopfer auf c3 zerstören die weiße Bauernstruktur.
- Mit ...b5-b4 vertreibst du den Springer c3 und gewinnst e4.

## Risiken
- Bei entgegengesetzten Rochaden zählt jedes Tempo: wer zuerst angreift, gewinnt.
- Achte auf Opfer auf e6, d5 und b5 (Sd5, Sf5, Lxb5).
- Gegen Anti-Sizilianer (Alapin, Morra, Grand Prix, Geschlossen) brauchst du eigene Pläne.

## Praxis statt Engine
Stockfish gibt Weiß rund +0,3. Du spielst dafür auf Gewinn, denn die Stellung ist nicht symmetrisch. Unter 1800 Elo triffst du öfter auf Nebenwege als auf Offenes Sizilianisch.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.Sc3 Sc6 3.f4 g6 4.Sf3 Lg7 5.Lb5 Sd4 6.0-0 a6: **7.La4?** Antwort: **7...b5 8.Lb3 c4** (+5,7 für dich, Häufigkeit etwa 16 %). Die Bauern fangen den Läufer.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 g6 6.Le3 Lg7 7.f3 0-0 8.Dd2 Sc6 9.Lc4 Ld7 10.0-0-0 Tc8: **11.g4?** Antwort: **11...Sxd4** (+5,7 für dich, Häufigkeit etwa 14 %). Nach 12.Lxd4 schlägt der Turm auf c4.
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4 4.Sxd4 Sf6 5.Sc3 a6 6.Lg5 e6 7.f4 Le7 8.Df3 Dc7 9.0-0-0 Sbd7 10.g4 b5: **11.e5?** Antwort: **11...Lb7** (+4,6 für dich, Häufigkeit etwa 14 %). Der Läufer greift die Dame an, dahinter steht der Turm h1.
- Nach 1.e4 c5 2.Sf3 d6 3.Lb5+ Ld7 4.Lxd7+ Dxd7 5.c4 Sc6 6.Sc3 Sf6 7.d4 cxd4 8.Sxd4 g6 9.f3 Lg7: **10.0-0?** Antwort: **10...Sxe4** (+2,4 für dich, Häufigkeit etwa 13 %). Nach dem Abzug ist der Sd4 zweimal angegriffen.
