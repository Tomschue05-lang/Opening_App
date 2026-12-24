> Ein Schlag gegen e4 im dritten Zug. Du öffnest die f-Linie und spielst auf f2, statt dich spanisch einschnüren zu lassen.

## Die Idee
Weiß greift mit **Lb5** den Wächter von e5 an. Du antwortest nicht passiv, sondern mit **...f5**. Nach **...fxe4** gehört dir die f-Linie. Dann kommen **...Sf6, ...Lc5 und ...0-0**: Turm und Läufer zielen beide auf **f2**.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 f5 4.d3 fxe4 5.dxe4 Nf6 6.O-O Bc5 7.Nc3 d6 8.Bg5 O-O
seite: schwarz
pfeile: [%cal Gc5f2,Gf8f3,Gc8g4]
text: Der Grundaufbau: Läufer c5 und Turm f8 zielen auf den weißen Königsflügel.
```

## Welche Antwort, welcher Plan
- **4.d3:** ...fxe4, ...Sf6, ...Lc5, ...d6 und kurze Rochade.
- **4.Sc3:** ...fxe4 5.Sxe4 **...Sf6** jagt den Springer.
- **4.exf5:** **...e4** jagt den Springer f3, auf De2 folgt ...De7.
- **4.d4:** **...fxe4**, nach dem Tausch auf e5 jagt ...c6 den Läufer.
- **4.Lxc6:** ...dxc6, auf Sxe5 kommt **...Dd4** mit Doppelangriff.
- **4.0-0:** ...fxe4, dann ebenfalls ...Dd4.
- **5.Lxc6 mit 6.Sxe5** nach 4.Sc3: **...Dg5** greift e5 und g2 an.

## Bauernhebel
- **...f5xe4** öffnet deine wichtigste Linie.
- **...d5** nimmt die Mitte, sobald Weiß den Springer von e4 ziehen muss.
- **...e4** jagt den Springer f3, wenn Weiß auf f5 genommen hat.
- **...dxc6** öffnet dem Läufer c8 den Weg.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 f5 4.d3 fxe4 5.dxe4 Nf6 6.O-O Bc5 7.Bxc6 bxc6 8.Nxe5 O-O 9.Nc3 d5
seite: schwarz
pfeile: [%cal Gd5e4,Gc8a6,Gc5f2]
text: Nimmt Weiß e5, öffnest du mit ...d5 die Mitte für beide Läufer.
```

## Wohin die Figuren gehören
- **Königsläufer** nach **c5**, nach Lxc6 dxc6 oft nach **d6**.
- **Königsspringer** nach **f6**, er greift e4 an.
- **Damenläufer** nach **g4** oder **e6**.
- **Turm** bleibt auf **f8**, dort arbeitet er sofort.
- **König** kurz. Steht ein weißer Läufer auf c4, geht er nach **h8** oder lang.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 f5 4.Nc3 fxe4 5.Nxe4 Nf6 6.d3 d5 7.Ng3 Bd6 8.O-O O-O
seite: schwarz
pfeile: [%cal Gd5d4,Gf8f3,Gc8g4]
text: Zielstellung gegen ein passives Weiß: volle Mitte und offene f-Linie.
```

## Wichtige Felder
- **f2**: hier treffen sich Läufer c5 und Turm f8.
- **e4**: diesen Bauern greifst du von Anfang an an.
- **e5**: dein Bauer hier braucht immer einen Wächter, meist ...d6.
- **h5**: prüfe vor jedem Zug, ob Weiß dort mit Dame und Schach kommt.

## Stärken
- Weiß muss ab Zug 4 deine Partie spielen, nicht den gewohnten Spanier.
- Klarer Angriffsplan auf der f-Linie.
- Viele natürliche weiße Züge verlieren Material.

## Schwächen
- Die Diagonale **a2–g8** ist offen.
- Gegen genaues **4.d3** oder **4.Sc3** hat Weiß einen kleinen Vorteil.
- Der König steht etwas offener als im normalen Spanier.

## Langfristige Chancen
- Nach Lxc6 hast du das Läuferpaar, das im Endspiel zählt.
- Die halboffene f-Linie bleibt dir bis ins Endspiel.
- Der weiße Bauer e4 steht allein und ist oft ein Ziel.

## Risiken
- Nimm nach 4.Lxc6 dxc6 5.Sxe5 nicht auf e4: **Dh5+** gewinnt dann.
- Rochiere nicht in ein Schach auf **c4**, wenn dort Material hängt.
- Spiel ...d6 rechtzeitig, sonst hängt e5 ohne Ersatz.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Bb5 f5 4.d3 fxe4 5.dxe4 Nf6 6.O-O Bc5 7.Nc3 d6 8.Bg5 O-O 9.Nd5 Kh8
seite: schwarz
pfeile: [%cal Rd5f6,Rg5f6,Rf3h4,Gg7f6]
text: Der Plan des Gegners: Druck auf f6 mit Lg5, Sd5 und Sh4. Dein König steht in der Ecke sicherer.
```

## Praxis statt Engine
- Lern zuerst **4.d3** und **4.Lxc6**, dann **4.Sc3** und **4.exf5**.
- Merk dir die Frage: Hängt nach meinem Zug etwas auf e5 oder droht Dh5+?
- Stockfish sieht Weiß leicht im Vorteil. Unter 1800 Elo kennen die wenigsten Spanischspieler die Antworten.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 f5 4.Sc3 fxe4 5.Lxc6 dxc6 6.Sxe5 Dg5 7.d4 Dxg2: **8.Tf1?** Antwort: **8...Lh3** (+4,2 für dich, Häufigkeit etwa 61 %). Du greifst den Turm an, der König sitzt fest.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 f5 4.Lc4 fxe4 5.Sxe5 d5: **6.Dh5+?** Antwort: **6...g6** (+3,9 für dich, Häufigkeit etwa 52 %). Nach 7.Sxg6 jagt ...Sf6 die Dame, c4 hängt auch.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 f5 4.Lxc6 dxc6 5.Sxe5 Dd4: **6.Dh5+?** Antwort: **6...g6** (+3,1 für dich, Häufigkeit etwa 50 %). Der Springer e5 hängt, das Opfer auf g6 reicht nicht.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 f5 4.d4 fxe4 5.Sxe5 Sxe5 6.dxe5 c6 7.Sc3 cxb5: **8.Sxb5?** Antwort: **8...Da5+** (+4,2 für dich, Häufigkeit etwa 47 %). Das Schach gewinnt auch noch e5.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 f5 4.0-0 fxe4 5.Lxc6 dxc6 6.Sxe5 Dd4 7.Dh5+ g6: **8.Sxg6?** Antwort: **8...hxg6** (+2,8 für dich, Häufigkeit etwa 40 %). Nimmt die Dame den Turm h8, schlägt deine Dame d4 sie.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 f5 4.exf5 e4 5.Lxc6 dxc6 6.Se5 Lxf5 7.Dh5+ g6: **8.Sxg6?** Antwort: **8...Lxg6** (+5,8 für dich, Häufigkeit etwa 39 %). Auf 9.De5+ geht der König ruhig nach f7.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 f5 4.exf5 e4 5.De2 De7: **6.Sg1?** Antwort: **6...Sd4** (+3,1 für dich, Häufigkeit etwa 35 %). Der Springer greift Dame, Läufer und c2 an.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 f5 4.d3 fxe4 5.dxe4 Sf6 6.Lc4 Lc5: **7.Lg5?** Antwort: **7...Lxf2+** (+1,8 für dich, Häufigkeit etwa 26 %). Nach 8.Kxf2 gewinnt ...Sxe4+ die Figur zurück.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 f5 4.Lc4 fxe4 5.Sxe5 d5 6.Lb5 Df6 7.d4 exd3: **8.Dxd3?** Antwort: **8...Dxe5+** (+6,2 für dich, Häufigkeit etwa 21 %). Der Springer war nur vom Bauern d4 gedeckt.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 f5 4.Lxc6 dxc6 5.exf5 e4 6.De2 Lxf5 7.d3 De7: **8.Lg5?** Antwort: **8...exf3** (+4,8 für dich, Häufigkeit etwa 18 %). Nach dem Damentausch hast du eine Figur mehr.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 f5 4.Sc3 fxe4 5.Lxc6 dxc6: **6.Sxe5?** Antwort: **6...Dg5** (+3,0 für dich, Häufigkeit etwa 17 %). Doppelangriff auf e5 und g2.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 f5 4.Sc3 fxe4 5.Sxe4 Sf6 6.Lxc6 dxc6: **7.Sxe5?** Antwort: **7...De7** (+2,5 für dich, Häufigkeit etwa 15 %). Beide Springer stehen auf der e-Linie.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 f5 4.exf5 e4 5.De2 De7 6.Lxc6 dxc6 7.Sd4 De5: **8.Dh5+?** Antwort: **8...g6** (+4,6 für dich, Häufigkeit etwa 12 %). Danach hängt der Springer d4.
- Nach 1.e4 e5 2.Sf3 Sc6 3.Lb5 f5 4.Sc3 fxe4 5.Sxe4 Sf6 6.De2 d5 7.Sxf6+ gxf6: **8.Sxe5?** Antwort: **8...fxe5** (+3,2 für dich, Häufigkeit etwa 9 %). Auf 9.Dh5+ läuft der König nach d7.
