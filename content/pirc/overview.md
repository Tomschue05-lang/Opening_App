> Erst aufbauen, dann angreifen: ...Sf6, ...g6, ...Lg7, und der weiße Aufbau wählt deinen Hebel.

## Die Idee
Du überlässt Weiß e4 und d4, um sein Zentrum später anzugreifen. Dein Läufer auf g7 wartet darauf, dass die Diagonale aufgeht.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Nf3 Bg7
pfeile: [%cal Gg7b2] [%csl Yd4,Ye4]
seite: schwarz
text: Weiß hat die Mitte. Sie ist dein Ziel.
```

## Schritt 1: Aufbau
...Sf6 greift e4 an, dann ...g6 und ...Lg7. Gegen ruhige Aufstellungen rochierst du gleich.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Nf3 Bg7 5.Be2 O-O 6.O-O
pfeile: [%cal Gc8g4,Ge7e5] [%csl Yd4]
seite: schwarz
text: Klassisch: ...Lg4 greift den Wächter von d4 an.
```

## Schritt 2: ...Lg4, ...Sc6, ...e5
Erst bekommt d4 Druck, dann folgt der Hebel. So muss sich Weiß entscheiden.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Nf3 Bg7 5.Be2 O-O 6.O-O Bg4 7.Be3 Nc6 8.Qd2
pfeile: [%cal Ge7e5,Gc6d4]
seite: schwarz
text: Jetzt kommt ...e5 gegen d4.
```

## Was wäre, wenn Weiß f4 spielt?
f4 stützt e5, deshalb wäre ...e5 zu früh. Du schlägst mit ...c5 gegen d4.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.f4 Bg7 5.Nf3 O-O 6.Be2
pfeile: [%cal Gc7c5,Rf4e5]
seite: schwarz
text: ...c5 jetzt, ...e5 kostet hier einen Bauern.
```

## Was wäre, wenn Weiß Lh6 plant?
Du lässt den König noch in der Mitte und spielst ...c6 und ...b5. Lh6 trifft dann keinen rochierten König.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Be3 c6 5.Qd2 b5
pfeile: [%cal Gb5b4,Re3h6] [%csl Ye4]
seite: schwarz
text: ...b4 nimmt später den Verteidiger von e4.
```

## Was wäre, wenn Weiß früh abweicht?
Spielt Weiß 3.f3, 3.Ld3 oder 3.Sd2, ist d4 schwächer gedeckt. Dann kommt sofort ...e5.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Bd3
pfeile: [%cal Ge7e5]
seite: schwarz
text: Der Läufer verstellt der Dame den Weg nach d4.
```

## Welcher Plan wann?
- **Klassisch (Sf3, Le2):** ...Lg4, ...Sc6, ...e5.
- **f4:** ...c5 gegen d4.
- **Le3 und Dd2:** ...c6, ...b5, König zunächst in der Mitte.
- **h3 oder g3:** Damenflügel oder ...e5, je nach Aufbau.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Nf3 Bg7 5.h3 O-O 6.Be3
pfeile: [%cal Ga7a6,Gb7b6]
seite: schwarz
text: Gegen h3 bereitest du ...a6 und ...b6 oder ...b5 vor.
```

## Struktur und Hebel
...e5 und ...c5 greifen d4 an, ...b5 und ...b4 treffen den Sc3. Zieht Weiß d5, greifst du die Spitze an.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.f4 Bg7 5.Nf3 O-O 6.Be2 c5 7.d5
pfeile: [%cal Ge7e6]
seite: schwarz
text: ...e6 greift d5 an und öffnet die e-Linie.
```

## Was der Gegner will
Weiß will e4-e5, f4-f5 oder mit Lh6 und h4-h5 deinen König angreifen. Antworte in der Mitte.

```brett
züge: 1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.f4 Bg7 5.Nf3 O-O
pfeile: [%cal Re4e5,Rf4f5]
seite: schwarz
text: Kommt e4-e5, weichst du aus oder tauschst.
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
