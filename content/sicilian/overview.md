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
Züge, die naheliegen und verlieren (mit Stockfish geprüft):

- Nach 1.e4 c5 2.d4 cxd4: **3.Lb5?** Antwort: **3...Da5+ 4.c3 Dxb5 5.cxd4 d5** (+5,7 für dich).
- Nach 1.e4 c5 2.Sf3 Sc6 3.c3 d5: **4.La6?** Antwort: **4...dxe4 5.Sg5 bxa6 6.Sxe4 e6** (+6,9 für dich).
- Nach 1.e4 c5 2.Sf3 d6 3.d4 cxd4: **4.c4?** Antwort: **4...e5 5.c5 Sf6 6.Sbd2 Sbd7** (+2,6 für dich).
