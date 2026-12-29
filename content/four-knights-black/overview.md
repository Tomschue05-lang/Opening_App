> Gegen 4.Lc4 gibst du den Springer auf e4 kurz her: Die Gabel ...d5 holt ihn sofort zurück.

## Die Idee
Vier Springer, symmetrische Entwicklung. Spielt Weiß 4.Lc4, schlägst du auf e4 und setzt mit ...d5 nach. Gegen 4.Lb5 spielst du 4...Sd4 und greifst den Läufer an. So bekommst du früh aktives Spiel.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bc4 Nxe4 5.Nxe4 d5
pfeile: [%cal Gd5c4,Gd5e4]
seite: schwarz
text: Die Gabel: Der d-Bauer greift Läufer und Springer an.
```

## Bauernhebel
- **...d5**: dein Kernzug, öffnet das Spiel für dich.
- **...f5**: nimmt dem Springer e4 die Ruhe.
- Weiß spielt **d3** und **h3**, um die Fesselung zu lösen.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bc4 Nxe4 5.Nxe4 d5 6.Bxd5 Qxd5 7.Nc3 Qd6 8.O-O Bg4
pfeile: [%cal Gg4f3,Ge8c8] [%csl Yd4]
seite: schwarz
text: Lg4 fesselt Sf3, dann lange Rochade und Druck auf der d-Linie.
```

## Wichtige Felder
- **d4**: Vorposten für deinen Springer, besonders in Rubinstein.
- **d6**: Hier steht deine Dame sicher und aktiv.
- **e4**: Der Gegner darf dort keine Ruhe bekommen.

## Stärken
- Läuferpaar nach dem Gabeltrick.
- Nach 4.Lc4 Sxe4 5.Sxe4 d5 stehst du mindestens gleich gut.

## Schwächen
- Die Dame kommt früh heraus und kann angegriffen werden.
- Dein König braucht nach 0-0-0 Aufsicht am Damenflügel.

```brett
züge: 1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bb5 Nd4
pfeile: [%cal Gd4b5,Gf6e4] [%csl Yd4]
seite: schwarz
text: Rubinstein: Der Springer greift den Läufer an und lässt e5 ungedeckt.
```

## Langfristige Chancen
- Offene d-Linie und halboffene e-Linie für deine Türme.
- Gegen 5.Lxf7+ bekommst du mit ...d5 ein starkes Zentrum.

## Risiken
- Achte nach der langen Rochade auf Sb5.
- Nach 4.d3 oder 4.d4 gibt es keinen Gabeltrick, und das Spiel ist ausgeglichen.

## Praxis statt Engine
Stockfish sieht +0,2, gut die Hälfte der Meisterpartien endet remis. Unter 1800 Elo entscheidet, wer die Gabeltricks auf e4 und d5 kennt.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.Sf3 Sc6 3.Sc3 Sf6 4.Lc4 Sxe4 5.Lxf7+ Kxf7 6.Sxe4 d5 7.Seg5+ Kg8: **8.0-0?** Antwort: **8...h6** (+6,2 für dich, Häufigkeit etwa 16 %). Der Springer hat kein sicheres Feld.
- Nach 1.e4 e5 2.Lc4 Sf6 3.Sc3 Sxe4 4.Sxe4 d5 5.Lxd5 Dxd5 6.d3 Sc6 7.Sf3 Lf5: **8.c4?** Antwort: **8...Dd7** (+3,9 für dich, Häufigkeit etwa 18 %). Der Bauer d3 bleibt schwach auf der offenen Linie.
