> Gegen 3.f4 nicht schlagen: erst ...d5, dann holst du dir das Zentrum.

## Die Idee
Gegen 2.Sc3 spielst du ...Sf6. Greift Weiß mit 3.f4 an, konterst du mit ...d5 in der Mitte und setzt den Springer nach e4. Bleibt Weiß ruhig, entwickelst du mit ...Sc6, ...Lc5 und ...d6.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 d5
pfeile: [%cal Gd5e4,Gf6e4]
seite: schwarz
text: 3...d5 greift e4 an. Nach 4.fxe5 springt dein Springer dorthin.
```

## Bauernhebel
- **...d5**: die Antwort auf 3.f4 und 3.d3.
- **...c5**: gegen d4 nach 5.Sf3.
- **...g5**: vertreibt nach ...h6 den fesselnden Läufer in ruhigen Linien.
- Weiß spielt **f4** und öffnet die f-Linie.

```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4 d5 4.fxe5 Nxe4 5.Qf3 Nc6 6.Nxe4 Nd4
pfeile: [%cal Gd4f3,Gd4c2] [%csl Yf3]
seite: schwarz
text: Falle: Dein Springer greift die Dame an und droht auf c2 zu gabeln.
```

## Wichtige Felder
- **e4**: Vorposten für deinen Springer.
- **h4**: Schach der Dame im Paulsen-Angriff mit 5.Df3 Sc6.
- **d4**: Sprungfeld gegen die weiße Dame.
- **f2**: Nach 3.Sf3 Sc6 4.Lb5 Lc5 5.Lxc6 dxc6 6.Sxe5 schlägst du mit ...Lxf2+ und holst dir nach 7.Kxf2 mit ...Dd4+ den Springer e5 zurück.

## Stärken
- Gegen 3.f4 hast du schnelles Figurenspiel.
- Die ruhigen Linien sind etwa ausgeglichen.
- Weiße Fehler nach 3.f4 bringen dir viel Material.

## Schwächen
- Nach 3.d3 d5 kommt deine Dame früh heraus und kann gejagt werden.
- Gedoppelte c-Bauern nach Lxc6 in manchen Linien.

## Langfristige Chancen
- Nach ...0-0-0 drückst du auf der d-Linie.
- Die halboffene b-Linie dient deinem Turm in den Vierspringer-Linien.

## Risiken
- Schlag nie mit ...exf4 nach 2...Sf6: e5 vertreibt deinen Springer.
- Nach 4.fxe5 Sxe4 kenne 5.Df3 genau.

## Praxis statt Engine
Stockfish sieht +0,2 für Weiß. Der wichtigste Zug ist ...d5: Wer ihn gegen 3.f4 kennt, steht sofort gut. Wer dagegen ...exf4 spielt, gerät nach e5 in Not.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sc3 Sf6 3.f4 d5 4.fxe5 Sxe4 5.Sf3 Lc5: **6.Sxe4?** Antwort: **6...dxe4** (+2,9 für dich, Häufigkeit etwa 24 %). Der Bauer greift sofort den Springer f3 an.
- Nach 1.e4 e5 2.Sc3 Sf6 3.f4 d5 4.fxe5 Sxe4 5.Df3 Sc6: **6.d3?** Antwort: **6...Sd4** (+5,4 für dich, Häufigkeit etwa 11 %). Der Springer greift die Dame und c2 an.
