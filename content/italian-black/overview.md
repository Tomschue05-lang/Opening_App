> Greif e4 an, halte e5 und spiel ...d5 erst, wenn er vorbereitet ist.

## Die Idee
Weiß zielt mit dem Lc4 auf f7 und will mit c3 und d4 die Mitte bauen. Bei jedem weißen Zug fragst du: Droht Sg5 oder d4?

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5
pfeile: [%cal Rc4f7,Gc5f2,Rc2c3,Rd2d4]
seite: schwarz
text: Dein Lc5 antwortet auf f2 und bewacht d4.
```

## 1. e4 unter Druck setzen
...Sf6 greift e4 an. Kommt danach 5.Sg5, deckt die Rochade f7.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.d3 Nf6
pfeile: [%cal Gf6e4]
seite: schwarz
text: Weiß muss e4 decken.
```

## 2. e5 festhalten
...d6 und ...h6 sichern e5 und sperren g5. Erst danach wird die Mitte geöffnet.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.d3 Nf6 5.O-O d6 6.h3 h6 7.c3 O-O
pfeile: [%cal Gd6e5,Rd3d4,Rb2b4] [%csl Yg5]
seite: schwarz
text: Ruhiger Aufbau: e5 steht fest.
```

## 3. Dem Läufer ein Versteck geben
Mit ...a6 bekommt dein Lc5 das Feld a7. Dort bleibt er auf der Diagonale nach f2.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.O-O Nf6 5.d3 d6 6.h3 h6 7.c3 O-O 8.Re1 a6
pfeile: [%cal Gc5a7,Rd3d4]
seite: schwarz
text: Auf d4 weicht der Läufer nach a7.
```

## Was wäre, wenn du zu früh ...d5 spielst?
Nach 8...d5? folgt 9.exd5 Sxd5 10.Sxe5. Du verlierst den Bauern e5.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.O-O Nf6 5.d3 d6 6.h3 h6 7.c3 O-O 8.Re1 d5 9.exd5 Nxd5
pfeile: [%cal Rf3e5,Re1e5]
seite: schwarz
text: Turm und Springer zielen auf e5.
```

## Weiß stürmt mit d4
Nimm auf d4 und gib Schach auf b4. So rettest du den Läufer mit Tempo.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+
pfeile: [%cal Gb4e1]
seite: schwarz
text: Schach statt Rückzug.
```

## Was wäre, wenn du den Läufer nur zurückziehst?
Nach 5...Lb6? folgt 6.dxe5 Sxe4 7.Dd5. Matt auf f7 droht und der Springer hängt.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 Bb6 6.dxe5 Nxe4 7.Qd5
pfeile: [%cal Rd5f7,Rd5e4]
seite: schwarz
text: Darum erst schlagen, dann den Läufer retten.
```

## Der Befreiungsschlag ...d5
Sobald er Tempo bringt, spielst du ...d5. Er jagt den Lc4 und öffnet deine Figuren.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+ 7.Nc3 Nxe4 8.O-O Bxc3 9.bxc3 d5
pfeile: [%cal Gd5c4,Gd5e4] [%csl Yd5]
seite: schwarz
text: Greco: Du hast einen Bauern mehr.
```

## Welcher Plan wann?
- Weiß spielt **d3**: ...d6, ...h6 oder ...a6, rochieren.
- Weiß spielt **c3 und d4**: nehmen, Schach auf b4, dann ...d5.
- Weiß spielt **Sc3**: fesseln mit ...Lg4, Lg5 mit ...h6 befragen.
- Weiß **opfert**: nehmen, mit ...d5 oder ...d6 antworten, König sichern.

## Was der Gegner will
Weiß will d4 mit Raum oder mit Lg5 und Sd5 deinen Sf6 treffen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.Nc3 Nf6 5.O-O d6 6.d3 Bg4 7.h3 Bh5 8.Bg5
pfeile: [%cal Rc3d5,Rg5f6,Gh7h6]
seite: schwarz
text: Frag den Läufer mit ...h6, bevor du rochierst.
```

## Stärken
- Klare Entwicklung und ein fester Punkt auf e5.
- Gegen 4.Lxf7+ behältst du eine Figur mehr.

## Schwächen
- f7 ist früh das Ziel von Lc4 und Sg5.
- In den ruhigen Linien hat Weiß meist leichte Initiative.

## Langfristige Chancen
- Der Mehrbauer aus dem Greco-Gambit zählt im Endspiel.
- Nach dem Abtausch auf d4 wird der isolierte Bauer zum Ziel.

## Risiken
- Im Møller-Angriff muss jeder Zug sitzen: 9...Lf6, dann ...Se7 und ...d6.
- Fesselt Weiß nach 4.Sc3 mit 8.Lg5 deinen Sf6, frag den Läufer erst mit ...h6, statt sofort auf f3 zu tauschen.

## Praxis statt Engine
Stockfish sieht nur +0,2 für Weiß. Unter 1800 Elo entscheidet nicht der Vorteil, sondern ob du Sg5 und den Angriff auf f7 rechtzeitig siehst.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.0-0 Sf6 5.c3 Sxe4: **6.Te1?** Antwort: **6...Lxf2+ 7.Kh1 Lxe1** (+7,5 für dich, Häufigkeit etwa 13 %). Der Läufer gabelt König und Turm.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.Lxf7+ Kxf7: **5.Sg5+?** Antwort: **5...Dxg5** (+8,3 für dich, Häufigkeit etwa 11 %). Weiß hat zwei Figuren für einen Bauern gegeben.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5 4.c3 Sf6 5.d4 exd4 6.e5 d5 7.Lb5 Se4 8.cxd4 Lb4+: **9.Sc3?** Antwort: **9...Sxc3** (+2,3 für dich, Häufigkeit etwa 13 %). Auf 10.bxc3 folgt 10...Lxc3+ mit Angriff auf den Turm.
