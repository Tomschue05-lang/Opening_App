> ...e6 stützt ...d5. Schiebt Weiß vor, greifst du seine Kette an: unten mit ...c5, oben mit ...f6. Der Preis ist dein Lc8.

## 1. Erst stützen, dann fragen
Weil e6 schon steht, kann d5 den Bauern e4 angreifen. Weiß muss schieben, tauschen oder decken.

```brett
züge: 1.e4 e6 2.d4 d5
pfeile: [%cal Ge6d5,Gd5e4]
seite: schwarz
text: e6 deckt d5, d5 fragt e4.
```

## 2. Die Kette an der Basis
Nach e5 steht d4-e5. d4 trägt e5, also zielst du auf d4.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6
pfeile: [%cal Gc5d4,Gc6d4,Gb6d4] [%csl Yd4]
seite: schwarz
text: Bauer, Springer und Dame gegen die Basis.
```

## 3. Dann die Spitze
Ist d4 gebunden, schlägst du mit ...f6 gegen e5. Nach der Rochade öffnet sich dabei die f-Linie.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Nf6 4.e5 Nfd7 5.Nce2 c5 6.c3 Nc6 7.f4 Qb6 8.Nf3
pfeile: [%cal Gf7f6,Rf4e5] [%csl Ye5]
seite: schwarz
text: ...f6 greift die Spitze an.
```

## Was wäre, wenn du d4 sofort nimmst?
Steht Weiß' Läufer auf d3, wartet ein Schach auf b5. Erst ...Ld7, dann schlagen.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.Bd3 cxd4 7.cxd4
pfeile: [%cal Gc8d7,Rd3b5]
seite: schwarz
text: ...Ld7 deckt b5, erst danach gehört d4 dir.
```

## Was wäre, wenn Weiß tauscht?
Nach exd5 gibt es keine Kette. Dafür ist dein Lc8 frei, und du entwickelst einfach aktiv.

```brett
züge: 1.e4 e6 2.d4 d5 3.exd5 exd5
pfeile: [%cal Gc8f5,Gf8d6]
seite: schwarz
text: Beide Läufer haben freie Bahn.
```

## Was wäre, wenn Weiß nur d3 spielt?
Weiß will später am Königsflügel angreifen. Du bist am Damenflügel schneller.

```brett
züge: 1.e4 e6 2.d3 d5 3.Nd2 c5 4.Ngf3 Nc6 5.g3 Nf6 6.Bg2 Be7 7.O-O O-O 8.Re1
pfeile: [%cal Gb7b5]
seite: schwarz
text: Der Wettlauf beginnt mit ...b5.
```

## Welcher Plan wann?
- **Vorstoß 3.e5:** ...c5, ...Sc6, ...Db6 gegen d4.
- **3.Sc3 Sf6:** erst e4 bedrängen, nach e5 dann ...c5 und ...f6.
- **Winawer 3...Lb4:** Läufer für Doppelbauern geben.
- **Rubinstein 3...dxe4:** tauschen, dann ...c5 und ...b6.
- **Tarrasch 3.Sd2:** sofort ...c5.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3
pfeile: [%cal Gg8f6,Gf8b4,Gd5e4]
seite: schwarz
text: Drei Antworten auf 3.Sc3: alle drücken auf e4.
```

## Was der Gegner will
Weiß nutzt seinen Raum für f4-f5 und den Angriff auf deinen König. Deine Hebel kommen ihm zuvor.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Nf6 4.e5 Nfd7 5.f4 c5 6.Nf3 Nc6 7.Be3
pfeile: [%cal Rf4f5,Gc5d4]
seite: schwarz
text: Weiß will f5, du schlägst auf d4.
```

## Stärken
- Solides Zentrum, klare Hebel und wenig Risiko eines schnellen Mattangriffs.
- Viele unausgeglichene Stellungen mit Gewinnchancen für Schwarz.
- Die Pläne gelten in fast allen Varianten.

## Schwächen
- Der Läufer c8 ist hinter e6 und d5 eingesperrt („schlechter Läufer").
- Weiß hat mehr Raum, deine Figuren stehen manchmal eng.
- Mit der kurzen Rochade läuft dein König in den weißen Angriff am Königsflügel.

## Risiken
- Spiel nicht zu passiv: Ohne ...c5 und ...f6 erdrückt dich Weiß.
- Achte auf das klassische Läuferopfer Lxh7+ mit Sg5+ und Dh5, wenn dein König auf g8 steht.
- Steht der weiße Läufer auf d3, nimm d4 nicht blind: Nach ...Sxd4, Sxd4 Dxd4 gewinnt Lb5+ deine Dame.

## Praxis statt Engine
Stockfish gibt Weiß rund +0,4, mehr als nach 1...e5. Dafür kennst du die Pläne immer: c5, Druck auf d4, später f6. Der Lc8 bleibt dein Sorgenkind.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.e5 c5 5.a3 Lxc3+ 6.bxc3 Se7 7.Dg4 Dc7 8.Dxg7 Tg8 9.Dxh7 cxd4: **10.cxd4?** Antwort: **10...Dc3+** (+6,3 für dich, Häufigkeit etwa 52 %). Doppelangriff auf König und Turm a1.
- Nach 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Sc6 5.Sf3 Db6 6.Le2 cxd4 7.cxd4 Sh6 8.Sc3 Sf5 9.Sa4 Da5+ 10.Ld2 Lb4: **11.0-0?** Antwort: **11...Lxd2 12.Sxd2 Sfxd4** (+3,7 für dich, Häufigkeit etwa 37 %). Auf 12.Dxd2 folgt 12...Dxa4.
- Nach 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Sc6 5.Sf3 Db6 6.Ld3 cxd4 7.cxd4 Ld7: **8.Le3?** Antwort: **8...Dxb2** (+4,1 für dich, Häufigkeit etwa 15 %). Der Läufer deckt b2 nicht mehr.
