> Halte d5 mit ...e6 fest. Danach zählen zwei Fragen: Wie befreist du dich und wie kommt der Lc8 ins Spiel?

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O
pfeile: [%cal Ge6d5] [%csl Yc8]
text: e6 hält d5 fest, sperrt aber den Läufer c8 ein.
```

## 1. Der feste Punkt d5
Nach 2...e6 kannst du auf d5 immer mit einem Bauern zurücknehmen. Der Preis: Dein Lc8 ist eingesperrt und du hast weniger Raum.

```brett
züge: 1.d4 d5 2.c4 e6
pfeile: [%cal Ge6d5,Rc4d5] [%csl Yc8]
text: d5 steht fest, aber der Läufer c8 schaut auf die eigenen Bauern.
```

## 2. Befreien durch Tausch
Wer wenig Raum hat, will Figuren loswerden. Der Springer auf e4 tauscht gleich zwei Paare.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 h6 7.Bh4 Ne4
pfeile: [%cal Ge7h4,Ge4c3]
text: Zwei Tausche auf einmal: Läufer gegen h4 und Springer gegen c3.
```

## 3. Dann ...c5 oder ...e5
Ist die Stellung leerer, schlägst du gegen die Mitte. Erst danach wirken deine Figuren.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 Nbd7 7.Rc1 c6 8.Bd3 dxc4 9.Bxc4 Nd5 10.Bxe7 Qxe7 11.O-O Nxc3 12.Rxc3 e5
pfeile: [%cal Ge5d4] [%csl Yc8]
text: e5 greift d4 an und macht später dem Läufer c8 den Weg frei.
```

## 4. Wohin mit dem Lc8?
Im Tartakower geht er nach b7. Dort deckt er d5 und wartet, bis die Diagonale aufgeht.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 h6 7.Bh4 b6 8.Bd3 Bb7
pfeile: [%cal Gb7d5,Gc7c5]
text: Von b7 aus deckt der Läufer d5. Danach kommt c5.
```

### Nach dem Abtausch
Hier ist er von allein frei.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5
pfeile: [%cal Gc8g4,Gc8e6]
text: Der Läufer kann jetzt nach e6 oder g4.
```

## 5. Was wäre, wenn du zu früh ...e5 spielst?
Erst muss der Sc3 weg. Sonst schlägt Weiß zweimal auf d5.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 Nbd7 7.Rc1 c6 8.Bd3 dxc4 9.Bxc4 Nd5 10.Bxe7 Qxe7 11.O-O e5 12.Bxd5 cxd5 13.Nxd5
pfeile: [%cal Rd5e7]
seite: schwarz
text: Der Springer d5 greift deine Dame an und gewinnt Material.
```

## 6. Was wäre, wenn der Springer zu früh nach e4 geht?
Im Tartakower braucht der Sprung nach e4 Vorbereitung: zuerst den Springer nach d7, dann c5.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 h6 7.Bh4 b6 8.Bd3 Ne4 9.Bxe7 Qxe7 10.Nxe4 dxe4 11.Bxe4
pfeile: [%cal Re4a8]
seite: schwarz
text: Der Bauer ist weg und der Turm a8 hängt.
```

## 7. Die Falle mit 4...Sbd7
Der Sf6 ist gefesselt und deckt d5 scheinbar nicht. Schlägt Weiß trotzdem zu, verliert er eine Figur.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Nbd7 5.cxd5 exd5 6.Nxd5 Nxd5 7.Bxd8 Bb4
pfeile: [%cal Gb4e1]
text: Schach gegen den König: Weiß muss die Dame hergeben, und du hast eine Figur mehr.
```

## 8. Welcher Plan wann?
Die Frage ist immer, wie dein Läufer auf c8 ins Spiel kommt.
### Weiß fesselt und wartet
Dann tauschst du Figuren.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 Nbd7 7.Rc1 c6 8.Bd3 dxc4 9.Bxc4 Nd5
pfeile: [%cal Gd5c3,Ge7g5]
text: Der Springer greift c3 an und gibt dem Läufer den Weg zum Tausch auf g5 frei.
```

### Weiß tauscht früh auf d5
Dann ist die Diagonale von c8 offen.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5 5.Bg5 c6 6.e3 Be7 7.Bd3 Nbd7 8.Qc2 O-O 9.Nf3 Re8 10.O-O Nf8
pfeile: [%cal Gc8g4]
text: Der Springer ist nach f8 gegangen. Jetzt kann der Läufer nach g4.
```

### Weiß schiebt c5
Dann greifst du seine Bauern von beiden Seiten an.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Nf3 Be7 5.Bf4 O-O 6.e3 Nbd7 7.c5 Nh5 8.Bd3 Nxf4 9.exf4 b6 10.b4 a5
pfeile: [%cal Ga5b4,Gb6c5]
text: a5 trifft b4, b6 trifft c5.
```

## 9. Was der Gegner will
Weiß will e4 oder im Abtausch den Minderheitsangriff mit b4-b5 gegen deine Bauern.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5 5.Bg5 c6 6.e3 Be7 7.Bd3 Nbd7 8.Qc2 O-O
pfeile: [%cal Rb2b4] [%csl Yc6]
text: Weiß läuft mit dem b-Bauern vor und will c6 schwächen.
```

## Stärken
Mit jedem Tausch wird deine Stellung leichter zu spielen.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 h6 7.Bh4 Ne4 8.Bxe7 Qxe7 9.Rc1 c6 10.Bd3 Nxc3 11.Rxc3 dxc4 12.Bxc4 Nd7 13.O-O b6
pfeile: [%cal Gc8b7]
text: Weiß hat nichts mehr zum Angreifen. Dein Läufer geht nach b7 auf die lange Diagonale.
```

## Schwächen
Wartest du zu lange, kommt dein Läufer nie heraus.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 Nbd7 7.Rc1 c6 8.Bd3
pfeile: [%csl Yc8,Yd7,Ye6]
text: Der Springer auf d7 und der Bauer e6 versperren dem Läufer c8 beide Wege.
```

## Langfristige Chancen
Nach den Tauschen kommen deine Bauern in Bewegung.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 h6 7.Bh4 b6 8.cxd5 Nxd5 9.Bxe7 Qxe7 10.Nxd5 exd5 11.Rc1 Be6 12.Qa4 c5
pfeile: [%cal Gc5d4] [%csl Yd5]
text: c5 greift d4 an. Zusammen mit d5 nimmt der Bauer viel Raum.
```

## Risiken
Weiß baut gern eine Batterie gegen deinen König.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5 5.Bg5 c6 6.e3 Be7 7.Bd3 Nbd7 8.Qc2 O-O
pfeile: [%cal Rd3h7] [%csl Yf6]
text: Läufer und Dame zielen auf h7. Der Springer auf f6 muss dort bleiben.
```

## Praxis statt Engine
Solide heißt nicht passiv: Spiel rechtzeitig c5 oder e5, sonst fehlt dir der Raum.

```brett
züge: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 h6 7.Bh4 b6 8.Bd3 Bb7
pfeile: [%cal Gc7c5] [%csl Yd4]
text: König und Läufer stehen gut. Jetzt greift c5 den Bauern d4 an und schafft Raum.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Lg5 Sbd7 5.e3 c6 6.Sf3 Da5 7.Sd2 Lb4 8.Dc2 0-0: **9.Ld3?** Antwort: **9...dxc4 10.Sxc4 Dxg5** (+6,3 für dich, Häufigkeit etwa 44 %). Der Bauernzug öffnet deiner Dame den Weg nach g5.
- Nach 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Lg5 Sbd7 5.e3 c6 6.Sf3 Da5 7.Sd2 Lb4: **8.Db3?** Antwort: **8...dxc4** (+4,9 für dich, Häufigkeit etwa 13 %). Der Bauer greift die Dame an und öffnet den Weg nach g5.
- Nach 1.d4 d5 2.c4 e6 3.Sc3 Sf6 4.Lg5 Le7 5.e3 0-0 6.Sf3 h6 7.Lh4 b6 8.cxd5 Sxd5 9.Lxe7 Dxe7 10.Sxd5 exd5 11.Tc1 Le6: **12.Lb5?** Antwort: **12...Db4+ 13.Dd2 Dxb5** (+6,3 für dich, Häufigkeit etwa 10 %). Doppelangriff auf König und Läufer.
