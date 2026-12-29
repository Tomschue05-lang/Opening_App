> Dein Springer lockt die weißen Bauern nach vorn. Was weit vorn steht, braucht Schutz, und genau dort greifst du mit ...d6 und den Figuren an.

```brett
züge: 1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.c4 Nb6 5.f4 dxe5 6.fxe5 Nc6
pfeile: [%cal Gc6d4,Gb6c4] [%csl Yd4]
text: Weiß hat viele Bauernzüge gemacht. Dafür greifen deine Springer jetzt d4 und c4 an.
```

## 1. Den e-Bauern hervorlocken
Der Springer greift e4 an und lädt den Bauern nach e5 ein. Danach geht er in die Mitte nach d5.

```brett
züge: 1.e4 Nf6 2.e5
pfeile: [%cal Re5f6,Gf6d5]
text: e5 vertreibt den Springer. Auf d5 steht er gut, und der Bauer hat seinen Platz auf e4 verlassen.
```

### Warum nicht nach e4?
Dort gerät der Springer nach d4 in Gefahr, weil alle Fluchtfelder bewacht sind.

```brett
züge: 1.e4 Nf6 2.e5 Ne4 3.d4
pfeile: [%cal Rf2f3] [%csl Ye4]
text: Weiß droht f3. Der Springer auf e4 fände dann kein sicheres Feld mehr.
```

## 2. Sofort mit ...d6 angreifen
e5 ist jetzt weit von zu Hause entfernt. Darum greifst du ihn an, bevor Weiß seine Figuren dahinter aufstellt.

```brett
züge: 1.e4 Nf6 2.e5 Nd5 3.d4 d6
pfeile: [%cal Gd6e5,Rd4e5]
text: d6 greift e5 an. Den Bauern hält nur d4, also wird auch d4 bald dein Ziel.
```

### Was wäre, wenn du stattdessen ...e6 spielst?
Dann bleibt e5 unberührt, und Weiß baut in Ruhe weiter.

```brett
züge: 1.e4 Nf6 2.e5 Nd5 3.d4 e6 4.c4 Nb6
pfeile: [%csl Yd4,Ye5,Yc8]
text: d4 und e5 stehen fest. Dein Läufer c8 ist zusätzlich hinter e6 eingesperrt.
```

## 3. Auf b6 ausweichen
Weiß jagt den Springer mit c4. Du weichst aus, und auf d4 fehlt nun der c-Bauer als Stütze.

```brett
züge: 1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.c4
pfeile: [%cal Rc4d5,Gd5b6] [%csl Yd4]
text: c4 greift den Springer an. Von b6 aus greift er c4 an, und d4 kann kein Bauer von c3 aus mehr decken.
```

### Was wäre, wenn Weiß mit c5 weiterjagt?
Dann gehst du zurück nach d5. Dort kann dich kein c-Bauer mehr vertreiben.

```brett
züge: 1.e4 Nf6 2.e5 Nd5 3.c4 Nb6 4.c5 Nd5 5.d4 d6
pfeile: [%cal Gd6c5,Gd6e5]
text: Dein Bauer d6 greift beide vorgerückten Bauern an. Der Springer d5 steht jetzt fest.
```

## 4. Die Figuren auf d4 richten
Nach dem Tausch auf e5 ist die d-Linie für deine Dame frei. Der Damenläufer kommt vor ...e6 heraus, dann stört ihn der Bauer nicht.

```brett
züge: 1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.c4 Nb6 5.f4 dxe5 6.fxe5 Nc6 7.Be3 Bf5 8.Nc3 e6
pfeile: [%cal Gd8d4,Gc6d4] [%csl Yf5]
text: Dame und Springer greifen d4 an. Der Läufer steht schon auf f5, darum durfte e6 kommen.
```

### Was wäre, wenn du zu früh auf e5 tauschst?
Steht der weiße Springer auf f3, landet er nach dem Tausch auf e5. Greifst du ihn dort mit dem Springer von d7 aus an, opfert er sich auf f7.

```brett
züge: 1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.Nf3 dxe5 5.Nxe5 Nd7 6.Nxf7 Kxf7 7.Qh5+
pfeile: [%cal Rh5f7,Rh5d5]
text: Die Dame gibt Schach und greift den Springer d5 an. Dein König muss nach e6 und steht dort offen.
```

## Welcher Plan wann?
Schau, wie Weiß seinen Bauern e5 behandelt: stützen, tauschen oder gar nicht erst vorziehen.
### Er stützt ihn mit f4
Dann hat er vier Bauern vorn. Entwickle dich zuerst und greif danach e5 mit ...f6 an.

```brett
züge: 1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.c4 Nb6 5.f4 dxe5 6.fxe5 Nc6 7.Be3 Bf5 8.Nc3 e6 9.Nf3 Be7 10.Be2 O-O
pfeile: [%cal Gf7f6] [%csl Ye5]
text: Dein König ist rochiert. Jetzt greift f6 den Bauern e5 an und öffnet deinem Turm die f-Linie.
```

### Er tauscht auf d6
Nimm mit dem c-Bauern zurück, dann behältst du mehr Bauern für die Mitte. Der Läufer kommt nach g7.

```brett
züge: 1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.c4 Nb6 5.exd6 cxd6 6.Nc3 g6 7.Be3 Bg7 8.Rc1 O-O 9.b3 e5
pfeile: [%cal Ge5d4,Gd6e5]
text: e5 greift d4 an, und d6 deckt den Bauern. So nimmst du dir deinen Teil der Mitte zurück.
```

### Er deckt ihn mit dem Springer f3
Dann greifst du den Verteidiger an.

```brett
züge: 1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.Nf3 Bg4 5.Be2 e6
pfeile: [%cal Gg4f3,Rf3e5,Rf3d4]
text: Der Springer f3 deckt e5 und d4. Dein Läufer greift ihn an. Er kam heraus, bevor e6 die Diagonale schloss.
```

### Er deckt e4 mit dem Springer c3
Der Bauer ist stehen geblieben. Dann greifst du ihn direkt mit ...d5 an.

```brett
züge: 1.e4 Nf6 2.Nc3 d5
pfeile: [%cal Gd5e4,Gf6e4]
text: Bauer und Springer greifen e4 an. Rückt der Bauer nach e5, weicht dein Springer nach d7 aus.
```

## Bauernstruktur und Hebel
Deine Hebel sind ...d6 und später ...f6. Hält Weiß e5 fest, schließt du mit ...d5 und wartest auf c5.

```brett
züge: 1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.Nf3 Bg4 5.Be2 e6 6.O-O Be7 7.h3 Bh5 8.c4 Nb6 9.Nc3 O-O 10.Be3 d5 11.c5 Bxf3 12.Bxf3 Nc4
pfeile: [%cal Gc4e3,Gc4b2]
text: Nach c5 ist das Feld c4 frei geworden. Der Springer greift dort e3 und b2 an.
```

## Was Weiß will
Er will vorrücken, bevor deine Figuren d4 belagern. Der Durchbruch heißt d5.

```brett
züge: 1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.c4 Nb6 5.f4 dxe5 6.fxe5 Nc6 7.Be3 Bf5 8.Nc3 e6 9.Nf3 Be7 10.d5
pfeile: [%cal Rd5c6,Ge6d5]
text: d5 greift den Springer c6 an. Nimm sofort mit dem e-Bauern, dann verliert Weiß seine Bauernfront.
```

## Stärken
Weiß greift oft zu früh an. Auch das frühe Läuferopfer auf f7 scheitert: Nimm es an, und schlag den Bauern auf e6 danach mit deinem Läufer.

```brett
züge: 1.e4 Nf6 2.e5 Nd5 3.Bc4 Nb6 4.Bb3 c5
pfeile: [%cal Gc5c4] [%csl Yb3]
text: Du drohst c4. Der Bauer sperrt den Läufer b3 ein, denn a4 bewacht dein Springer.
```

## Schwächen
Dein Springer steht auf b6 abseits und kann erneut vertrieben werden.

```brett
züge: 1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.Nf3 Nb6 5.a4
pfeile: [%cal Ra4a5,Ga7a5]
text: Weiß will a5 ziehen und den Springer verjagen. Dein eigener Bauer auf a5 verhindert das.
```

## Langfristige Chancen
Nimmst du auf d6 mit dem c-Bauern zurück, hast du in der Mitte einen Bauern mehr als Weiß.

```brett
züge: 1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.c4 Nb6 5.exd6 cxd6
pfeile: [%csl Yd6,Ye7,Yd4]
text: Deine Bauern d6 und e7 stehen gegen den einen Bauern d4. Das hilft dir auch im Endspiel.
```

## Risiken
Weiß kann den Bauern e5 opfern, um deine Entwicklung zu blockieren. Das trifft dich, wenn dein Springer nach c6 geht, bevor dein Läufer auf g4 steht.

```brett
züge: 1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.Nf3 Nc6 5.c4 Nb6 6.e6 fxe6
pfeile: [%cal Rf3g5] [%csl Ye6,Ye7]
text: Deine Bauern e6 und e7 versperren den Läufern den Weg. Der Springer will nach g5 und greift dann e6 an.
```

## Praxis statt Engine
Stockfish gibt Weiß etwa +0,6. Viele Gegner weichen dem Vorstoß e5 aus und stehen dann schnell schlechter.

```brett
züge: 1.e4 Nf6 2.Nf3 Nxe4 3.Bc4 d5 4.Bb3 Bg4
pfeile: [%cal Gd5e4,Gg4f3]
text: Weiß hat e4 nicht gedeckt, du hast einen Bauern mehr. d5 hält den Springer, der Läufer fesselt f3 an die Dame.
```

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 Sf6 2.e5 Sd5 3.Lc4 Sb6 4.Lb3 c5: **5.Df3?** Antwort: **5...c4 6.d4 cxb3** (+4,6 für dich, Häufigkeit etwa 32 %). Dein c-Bauer sperrt die Diagonale nach f7 und fängt den Läufer.
- Nach 1.e4 Sf6 2.e5 Sd5 3.d4 d6 4.Sf3 g6 5.Lc4 Sb6: **6.Lxf7+?** Antwort: **6...Kxf7** (+2,8 für dich, Häufigkeit etwa 10 %). Auf das Springerschach geht dein König nach g8. Dort steht er sicher genug, und Weiß fehlt eine Figur.
- Nach 1.e4 Sf6 2.e5 Sd5 3.d4 d6 4.c4 Sb6 5.f4 dxe5 6.fxe5 Sc6: **7.d5?** Antwort: **7...Sxe5** (+2,1 für dich, Häufigkeit etwa 15 %). Der Bauer d4 hat e5 gedeckt, jetzt fällt er.
