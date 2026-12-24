> Greif e4 an, statt e5 zu decken. Nimm aber erst, wenn der Springer e5 vertrieben ist.

## 1. Gegenangriff statt Verteidigung
Mit 2...Sf6 drehst du den Spieß um: Weiß muss sich auch um e4 kümmern.

```brett
züge: 1.e4 e5 2.Nf3 Nf6
pfeile: [%cal Gf6e4,Rf3e5]
seite: schwarz
text: Beide Seiten greifen einen Bauern an.
```

## 2. Erst ...d6, dann ...Sxe4
Vertreib zuerst den Springer e5. Danach ist der Bauer e4 ohne Risiko zu holen.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6
pfeile: [%cal Gd6e5,Gf6e4]
seite: schwarz
text: ...d6 jagt den Springer, dann fällt e4.
```

## Was wäre, wenn du sofort nimmst?
Die Dame stellt sich auf die e-Linie. Mit 4...De7 bleibst du im Spiel, 4...Sf6 kostet die Dame.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 Nxe4 4.Qe2 Nf6 5.Nc6+
pfeile: [%cal Re2e8,Rc6d8]
seite: schwarz
text: Abzugsschach: Der Springer greift deine Dame an.
```

## 3. Den Springer e4 stützen
Mit ...d5 bleibt dein Springer stehen. Er ist der Angelpunkt deiner Stellung.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4 5.d4 d5 6.Bd3 Nc6
pfeile: [%cal Gd5e4,Gc6d4,Rd3e4]
seite: schwarz
text: ...d5 stützt e4, der Sc6 drückt auf d4.
```

## 4. Weiß greift die Stütze an
Nach c4 störst du den Läufer d3, den Angreifer von e4.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4 5.d4 d5 6.Bd3 Nc6 7.O-O Be7 8.c4 Nb4
pfeile: [%cal Gb4d3,Rc4d5]
seite: schwarz
text: Der Springer b4 greift den Läufer an.
```

## 5. Die offene e-Linie
Die Stellung ist fast symmetrisch: Rochiere schnell und stell einen Turm auf die e-Linie.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4 5.d4 d5 6.Bd3 Nc6 7.O-O Be7 8.c4 Nb4 9.Be2 O-O 10.Nc3 Bf5 11.a3 Nxc3 12.bxc3 Nc6 13.Re1 Re8
pfeile: [%cal Ge8e1,Re1e8]
seite: schwarz
text: Dein Turm stellt sich dem weißen entgegen.
```

## Was wäre, wenn e4 an den König gefesselt ist?
Nach 5.De2 darf der Springer nicht weg. Deck ihn mit ...De7.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4 5.Qe2 d5 6.d3
pfeile: [%cal Re2e8,Rd3e4]
seite: schwarz
text: 5...d5 reicht nicht: Der Springer ist verloren.
```

## Welcher Plan wann?
Schau, was Weiß nach 3.Sxe5 d6 4.Sf3 Sxe4 macht:

- **5.d4 oder 5.c4:** e4 stützen oder tauschen, dann die weiße Mitte angreifen.
- **5.Ld3 oder 5.d3:** Springer nach f6 zurück, Läufer raus, rochieren.
- **5.Sc3:** tauschen, kurz rochieren und dort angreifen, wo der weiße König steht.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nf3 Nxe4 5.Nc3 Nxc3 6.dxc3 Be7 7.Be3 O-O 8.Qd2 Nd7 9.O-O-O Nf6 10.Bd3 c5
pfeile: [%cal Gc5c4,Rd3h7]
seite: schwarz
text: Entgegengesetzte Rochaden: Du kommst am Damenflügel.
```

## Wenn Weiß 3.d4 spielt
Wieder geht es um den Springer auf e4. Du stützt ihn mit ...d5.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.d4 Nxe4 4.Bd3 d5
pfeile: [%cal Gd5e4,Rd3e4]
seite: schwarz
text: Dasselbe Bild: ...d5 stützt den Springer.
```

## Was der Gegner will: das Cochrane-Gambit
Mit 4.Sxf7 holt Weiß deinen König heraus und setzt auf seine Bauern. Greif sie mit ...c5 an.

```brett
züge: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 4.Nxf7 Kxf7 5.d4 c5
pfeile: [%cal Gc5d4]
seite: schwarz
text: Stoppe die Bauern, dann zählt deine Mehrfigur.
```

## Stärken
- Sehr solide: viele Partien enden mit Remis.
- Du hast auf die weißen Hauptzüge klare Antworten.

## Schwächen
- Wenig Gewinnchancen gegen starke Spieler.
- Weiß kann früh Figuren tauschen und auf Remis spielen.

## Risiken
- Nach 5.Sc3 Sxc3 6.dxc3 rochiert Weiß oft lang und stürmt mit h4 und g4. Suche dann schnell Gegenspiel am Damenflügel.
- Spiel nach 3.Sxe5 besser nicht sofort ...Sxe4. Nach 4.De2 musst du genau sein, und 4...Sf6?? verliert wegen 5.Sc6+ die Dame.

## Praxis statt Engine
Stockfish gibt Weiß rund +0,4, und 62 % der Meisterpartien enden remis. Unter Amateuren entscheiden oft Fehler auf der offenen e-Linie. Lerne deshalb zuerst 3...d6 4.Sf3 Sxe4 5.d4 d5.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sf6 3.d4 exd4 4.e5 Se4 5.Dxd4 d5: **6.Ld3?** Antwort: **6...Lc5** (+2,1 für dich, Häufigkeit etwa 26 %). Die Dame muss weichen, danach fällt f2.
- Nach 1.e4 e5 2.Sf3 Sf6 3.d4 Sxe4 4.Ld3 Sc6 5.Lxe4 d5 6.Lg5 Dd7: **7.dxe5?** Antwort: **7...dxe4 8.Sfd2 Df5** (+2,8 für dich, Häufigkeit etwa 20 %). Der Läufer g5 verliert seine Deckung.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sf3 Sxe4 5.c4 Le7 6.d4 0-0 7.Ld3 Sg5 8.Sxg5 Lxg5 9.Dh5 Te8+: **10.Le2?** Antwort: **10...Lxc1** (+8,9 für dich, Häufigkeit etwa 15 %). Die Dame steht auf h5 und deckt c1 nicht mehr.
- Nach 1.e4 e5 2.Sf3 Sf6 3.Sxe5 d6 4.Sxf7 Kxf7 5.d4 c5: **6.e5?** Antwort: **6...dxe5** (+3,9 für dich, Häufigkeit etwa 17 %). Nach 7.dxe5 Dxd1+ sind die Damen weg und der Angriff vorbei.
