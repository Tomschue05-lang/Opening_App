> Sc3 deckt e4, darum darf f4 sofort kommen. Nimmt Schwarz, jagt e5 den Sf6 und d4 holt die Mitte.

## 1. Erst Sc3, dann f4
Sc3 deckt e4. Deshalb kannst du e5 sofort mit dem f-Bauern angreifen.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4
pfeile: [%cal Gc3e4,Gf4e5]
text: e4 ist gedeckt, f4 greift e5 an.
```

## 2. Nimmt Schwarz: e5 jagt den Springer
Ohne den Bauern e5 rückt dein e-Bauer vor, der Sf6 muss weg.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5
pfeile: [%cal Ge5f6]
text: Der Sf6 hat kein gutes Feld.
```

## 3. d4 nimmt die Mitte
Der Bauer f4 läuft nicht weg. Erst die Mitte, dann holst du ihn.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 exf4 4.e5 Ng8 5.Nf3 d6 6.d4
pfeile: [%cal Gc1f4] [%csl Gd4,Ge5]
text: d4 stützt e5 und öffnet dem Lc1 den Weg.
```

## 4. Die beste Antwort: 3...d5
Du bekommst Raum mit e5 und die halb offene f-Linie, Schwarz einen starken Springer auf e4.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3
pfeile: [%cal Gf3h4] [%csl Ge5,Re4]
text: Sf3 verhindert ...Dh4+ und stützt e5.
```

## 5. Befrag den Se4
Je nach Antwort helfen Ld3, De2 oder Lb5 mit De1.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3 Be7 6.d4 O-O 7.Bd3
pfeile: [%cal Gd3e4]
text: Ld3 befragt den starken Springer.
```

## Was wäre, wenn du auf e4 nimmst, bevor d4 steht?
Dann vertreibt der zurücknehmende Bauer deinen Sf3.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3 Be7 6.Nxe4 dxe4
pfeile: [%cal Re4f3]
text: Der Sf3 muss nach g1 zurück.
```

## Was wäre, wenn du Sf3 weglässt und d4 spielst?
Schwarz kann ...Dh4+ geben. Deshalb kommt zuerst Sf3.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.d4 Qh4+
pfeile: [%cal Rh4e1]
text: Das Schach stört deinen König.
```

## Welcher Plan wann?
- **3...d5:** Sf3, dann d4 und den Se4 befragen. Gegen ...Lg4 De2, gegen ...Sc6 Lb5.
- **3...exf4:** e5, gegen ...De7 De2, sonst Sf3, d4 und den Bauern f4 zurückholen.
- **3...d6:** Sf3, d4, ruhig entwickeln, später f5.
- **Ohne 2...Sf6:** erst Lc4 oder Sf3, f4 oder d4 im richtigen Moment.

## Die Bauernkette c3, d4, e5
Tauscht Schwarz sofort auf c3, schlägst du mit dem b-Bauern. Gegen ...c5 hält c3 dein d4.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3 Nxc3 6.bxc3 Be7 7.d4 c5
pfeile: [%cal Rc5d4,Gc3d4] [%csl Gc3,Gd4,Ge5]
text: Die Basis d4 ist angegriffen und gedeckt.
```

## Was der Gegner will
Er will mit ...c5 oder ...Lg4 deine Stützen für e5 angreifen.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Nf3 Bg4
pfeile: [%cal Rg4d1] [%csl Ge5]
text: Die Fesselung trifft den Verteidiger von e5.
```

## Stärken
- Schnelle Entwicklung und ein klarer Plan: f-Linie, e5, Angriff auf den König.
- Viele Fallen für unvorbereitete Gegner, etwa nach 3...exf4 4.e5 Sh5?.
- Der Bauer e5 gibt dir dauerhaft Raum, die schwarzen Figuren haben wenig Platz.

## Schwächen
- f4 schwächt deinen eigenen König, besonders auf der Diagonale a7-g1.
- Der Bauer e5 kann zum Ziel werden, wenn er nicht mit d4 gestützt wird.
- Gegen genaues Spiel mit 3...d5 ist der Vorteil gering.

## Langfristige Chancen
- Nach der kurzen Rochade nutzen Turm und Dame die f-Linie, etwa mit De1-g3.
- d4 und e5 geben dir Raum, oft bis ins Endspiel.

## Risiken
- Rochiere früh: Ein Schach auf h4 oder ein Läufer auf c5 kann schnell gefährlich werden.
- Nach 3...exf4 musst du den Bauern zurückholen, sonst fehlt dir am Ende Material.
- Nicht auf den Angriff verlassen, wenn das Zentrum offen ist: erst Entwicklung, dann f-Linie.

## Praxis statt Engine
Stockfish sieht dich nach dem richtigen 3...d5 minimal hinten (−0,1). Unter 1800 Elo nehmen aber viele mit 3...exf4, und nach 4.e5 stehst du klar besser.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sc3 Sf6 3.f4 exf4 4.e5 De7 5.De2 Sg8 6.d4 Sc6 7.Sf3: **7...d6?** Antwort: **8.Sd5** (+7,3 für dich, Häufigkeit etwa 53 %). Der Springer greift die Dame und c7 an.
- Nach 1.e4 e5 2.Sc3 Lc5 3.Sf3: **3...Df6?** Antwort: **4.Sd5** (+3,0 für dich, Häufigkeit etwa 15 %). Der Springer greift die Dame und c7 an.
- Nach 1.e4 e5 2.Sc3 Sf6 3.f4 Sc6 4.fxe5 Sxe5 5.d4: **5...Seg4?** Antwort: **6.e5** (+6,0 für dich, Häufigkeit etwa 11 %). Der Springer f6 ist angegriffen, der auf g4 steht unsicher.
- Nach 1.e4 e5 2.Sc3 Sf6 3.f4 exf4 4.e5 Sg8 5.Sf3 d6 6.d4 dxe5 7.De2: **7...f6?** Antwort: **8.dxe5** (+5,0 für dich, Häufigkeit etwa 16 %). ...f6 öffnet die Linien zum eigenen König.
