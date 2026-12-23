> Lass Weiß das Zentrum bauen und greif es danach an: mit dem Läufer g7, mit ...e5 oder ...c5 und mit Druck am Damenflügel.

## Die Idee
Die Pirc-Verteidigung ist hypermodern. Nach 1.e4 d6 2.d4 Sf6 3.Sc3 g6 und ...Lg7 und ...0-0 hat Weiß ein großes Zentrum. Du greifst es mit ...e5 oder ...c5 an. Gegen aggressive Aufstellungen (Österreichischer Angriff, 150-Angriff) brauchst du schnelles Gegenspiel.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Nf3 Bg7 5.Be2 O-O 6.O-O
pfeile: [%cal Ge7e5,Gc7c5] [%csl Yd4]
seite: schwarz
text: Klassisch: Mit ...e5 oder ...c5 greifst du d4 an. Zieht der Sf6 weg, wirkt auch der Läufer g7 gegen d4.
```

## Bauernhebel
- **...e5**: der zentrale Gegenschlag, oft nach ...Sbd7 oder ...Sc6.
- **...c5**: gegen d4, besonders stark gegen den Österreichischen Angriff.
- **...c6 und ...b5**: Gegenspiel am Damenflügel gegen den 150-Angriff.
- Weiß spielt **e4-e5**, **f4-f5** und **h4-h5**.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.f4 Bg7 5.Nf3 c5
pfeile: [%cal Gc5d4,Re4e5] [%csl Yd4,Ye5]
seite: schwarz
text: Österreichischer Angriff: 5...c5 trifft die Basis d4, bevor Weiß mit e5 angreift.
```

## Wichtige Felder
- **d4**: Ziel des Läufers g7 und deiner Hebel.
- **e5**: Hier entscheidet sich die Partie: Kommt Weiß mit e5 durch, wird dein Springer vertrieben.
- **h-Linie**: Gegen den 150-Angriff öffnet Weiß sie mit h4-h5.
- **c4 und b4**: Ziele deines Gegenspiels am Damenflügel.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Be3 c6 5.Qd2 b5
pfeile: [%cal Gb5b4,Rh2h4,Re3h6] [%csl Ye4]
seite: schwarz
text: 150-Angriff: Weiß will Lh6 und h4-h5. Du konterst schnell mit ...b5-b4 gegen den Springer c3.
```

## Stärken
- Flexibel: Du legst deine Struktur erst spät fest.
- Unausgeglichene Stellungen mit Gewinnchancen.
- Der Läufer g7 wird zu einer sehr starken Figur, sobald das Zentrum aufgeht.

## Schwächen
- Weiß bekommt viel Raum und kann schnell angreifen.
- Wenn ...e5 und ...c5 nicht gelingen, stehst du eng.
- Gegen den Österreichischen Angriff musst du die Theorie kennen.

## Langfristige Chancen
- Gegen ein überdehntes Zentrum gewinnst du Bauern oder starke Felder.
- Offene Linien für den Läufer g7 und Druck gegen b2.
- Gegenspiel am Damenflügel mit ...b5, ...a5 und ...b4.

## Risiken
- Achte auf e4-e5 mit Angriff auf den Springer f6.
- Gegen h4-h5 und Lh6 nicht zu passiv bleiben, sonst wird die h-Linie tödlich.
- Fallen wie Lxf7+ oder e5-e6 erkennen (siehe die Fallen-Variationen).

## Praxis statt Engine
Stockfish gibt Weiß rund +0,7, objektiv ist die Pirc also nicht die beste Wahl. Dafür spielst du gegen alles denselben Aufbau und kennst die Pläne besser als viele Gegner.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 d6 2.d4 Sf6 3.Sc3 g6 4.Lc4 Lg7 5.De2 Sc6 6.e5 Sxd4: **7.Dd3?** Antwort: **7...dxe5** (+6,6 für dich, Häufigkeit etwa 58 %). Du hast jetzt zwei Bauern mehr.
- Nach 1.e4 d6 2.d4 Sf6 3.Sc3 g6 4.Le3 c6 5.Dd2 b5 6.Lh6 b4: **7.Lxf8?** Antwort: **7...bxc3 8.bxc3 Kxf8** (+5,0 für dich, Häufigkeit etwa 38 %). Der Zwischenzug gewinnt eine Figur.
- Nach 1.e4 d6 2.d4 Sf6 3.Sc3 g6 4.Le3 c6 5.Dd2 b5 6.Lh6 b4 7.Sd1 Sxe4: **8.Dxb4?** Antwort: **8...Lxh6** (+8,3 für dich, Häufigkeit etwa 33 %). Die Dame hat die Deckung von h6 aufgegeben.
- Nach 1.e4 d6 2.d4 Sf6 3.Sc3 g6 4.Le3 c6 5.Dd2 b5 6.Lh6 Lxh6 7.Dxh6 b4: **8.Dg7?** Antwort: **8...Tg8 9.Dh6 bxc3** (+7,5 für dich, Häufigkeit etwa 17 %). Der Springer c3 fällt.
