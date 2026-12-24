> Du tauschst den d-Bauern gegen den c-Bauern. Nutze deinen Vorsprung, bevor Schwarz auf der c-Linie ankommt.

## Die Idee
Mit 3.d4 gibst du deinen Mittelbauern für seinen Flügelbauern. Dafür sind deine Figuren schneller und du hast mehr Raum.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3
pfeile: [%cal Gc1e3,Gd1d2] [%csl Yd5,Rc2]
text: Deine Figuren kommen schnell heraus, Schwarz hofft auf die c-Linie.
```

## Schritt 1: Der Springer in der Mitte
Du schlägst auf d4 mit dem Springer. Kein Bauer vertreibt ihn leicht, und deine Dame bleibt zu Hause.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4
pfeile: [%cal Gd4c6,Gd4b5]
text: Von d4 zielt der Springer in beide Richtungen.
```

## Schritt 2: e4 decken, dann aufstellen
Schwarz greift e4 an, Sc3 deckt ihn. Danach wählst du je nach Aufbau Angriff, Feld d5 oder Bindung.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3
pfeile: [%cal Ge3d4,Gd1d2,Ge1c1]
text: Le3, Dd2 und lange Rochade sind der Aufbau für den Angriff.
```

## Welcher Plan wann?
Gegen Drache, Najdorf und Keres stürmst du am Königsflügel. Gegen ...e5 spielst du auch um d5. Wartet Schwarz, klemmst du mit c4.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3 e5 7.Nb3 Be6 8.f3 Be7 9.Qd2 O-O 10.O-O-O Nbd7 11.g4
pfeile: [%cal Gg4g5,Rb7b5]
text: Wettrennen: Dein g-Bauer läuft, Schwarz kommt mit ...b5.
```

## Das Feld d5
Spielt Schwarz ...e5, bleibt d5 ohne Bauernschutz. Setz einen Springer hin und tausch seine Verteidiger.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 e5 5.Nb5 d6 6.N1c3 a6 7.Na3 b5 8.Nd5 Nf6 9.Bg5 Be7
pfeile: [%cal Gg5f6,Ga3c2] [%csl Yd5]
text: Erst Lxf6, später kehrt der Randspringer über c2 zurück.
```

## Die Bindung mit c4
Gegen ...g6 oder ...a6 nehmen c4 und e4 Schwarz die Befreiung ...d5.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.c4 Bg7 6.Be3 Nf6 7.Nc3 O-O 8.Be2 d6 9.O-O Bd7 10.Qd2
pfeile: [%cal Gc4d5,Ge4d5,Rc6d4] [%csl Yd5]
text: Die Maróczy-Bindung: Du hast Zeit, Schwarz sucht Tausch.
```

## Bauernhebel
- **g4-g5**: vertreibt nach langer Rochade den Springer von f6.
- **h4-h5**: öffnet gegen den Drachen die h-Linie.
- **e4-e5**: jagt den Sf6, wenn kein Sc6 mehr e5 bewacht.
- **c2-c4**: bremst ...d5.
- **a2-a4**: greift im Sweschnikow ...b5 an.

```brett
züge: 1.e4 c5 2.Nf3 e6 3.d4 cxd4 4.Nxd4 Nc6 5.Nc3 Nf6 6.Nxc6 bxc6 7.e5
pfeile: [%cal Ge5f6] [%csl Yd6]
text: Erst tauschen, dann e5.
```

## Was wäre, wenn du auf d4 nur eine Deckung hast?
Gegen ...g6 greifen Lg7 und Sc6 den Sd4 an. Ohne Le3 geht er verloren.

```brett
züge: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.c4 Bg7
pfeile: [%cal Rg7d4,Rc6d4,Gc1e3]
text: 6.Sc3?? verliert den Springer, 6.Le3 hält ihn.
```

## Was wäre, wenn du zu früh g4 spielst?
Steht dein König noch auf e1, schlägt Schwarz mit ...d5 im Zentrum zurück.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3 e5 7.Nb3 Be6 8.f3 Be7 9.Qd2 O-O
pfeile: [%cal Ge1c1,Rd6d5]
text: Erst lang rochieren, dann g4.
```

## Was der Gegner will
Er will auf der c-Linie drücken und mit ...b5 oder ...d5 ausbrechen. Lass ihm dafür keine Zeit.

```brett
züge: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.Bc4 Bd7 10.O-O-O Rc8
pfeile: [%cal Rc8c4,Gc4b3]
text: Der Läufer geht nach b3, bevor die c-Linie aufgeht.
```

## Stärken
- Du bist schnell entwickelt.
- Im Zentrum und am Königsflügel hast du mehr Platz.

## Schwächen
- Schwarz hat die c-Linie gegen deinen König nach 0-0-0.
- Mit einem Zentralbauern weniger wird ein planloses Endspiel unangenehm.

## Risiken
- Bei entgegengesetzter Rochade zählt jedes Tempo.
- Gegen 2...g6 mit frühem ...d5 ist die Stellung nur ausgeglichen.

## Praxis statt Engine
Stockfish gibt dir rund +0,2, Weiß gewinnt in Meisterpartien 31 %, Schwarz 25 %. Offenes Sizilianisch ist scharf: Du brauchst mehr Wissen als im Alapin, bekommst aber echte Angriffe.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 Sxd4 5.Dxd4 e6 6.Sc3 Sf6 7.e5: **7...Sh5?** Antwort: **8.g4** (+6,7 für dich, Häufigkeit etwa 26 %). Der Springer am Rand ist gefangen.
- Nach 1.e4 c5 2.Sf3 g6 3.d4 cxd4 4.Sxd4 Lg7 5.Sc3 Sc6 6.Le3: **6...e6?** Antwort: **7.Sdb5** (+2,8 für dich, Häufigkeit etwa 20 %). Der Springer nutzt das Loch auf d6.
- Nach 1.e4 c5 2.Sf3 e6 3.d4: **3...Sc6?** Antwort: **4.d5** (+2,4 für dich, Häufigkeit etwa 20 %). Der Springer muss an den Rand oder zurück.
- Nach 1.e4 c5 2.Sf3 Sc6 3.d4 cxd4 4.Sxd4 g6 5.Sc3 Lg7 6.Le3 Sf6 7.Lc4 0-0 8.Lb3 Sa5 9.e5: **9...Sg4?** Antwort: **10.Dxg4** (+6,0 für dich, Häufigkeit etwa 19 %). Auf 10...Sxb3 schlägst du zurück und hast eine Figur mehr.
