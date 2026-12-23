> Nimm den Bauern, dann gib ihn mit ...d5 zurück und entwickle schneller als Weiß.

## Die Idee
Du schlägst mit 2...exf4 und antwortest auf 3.Sf3 mit ...d5. Damit öffnest du Linien für deine Läufer und greifst e4 an. Du klammerst dich nicht an den Bauern. Rückt Weiß mit 4.e5 vor, antwortest du mit ...g5 und greifst an.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Nf3 d5 4.exd5 Nf6
pfeile: [%cal Gf6d5,Gf8d6]
seite: schwarz
text: Hole d5 zurück und entwickle den Königsläufer schnell.
```

## Bauernhebel
- **...d5**: sofort gegen e4.
- **...c6**: greift den Bauern d5 an und öffnet Felder.
- **...g5**: stützt f4 und gewinnt Tempo, wenn Weiß e5 spielt.
- Weiß spielt **d4** und **c4** fürs Zentrum.

```brett
züge: 1.e4 e5 2.f4 exf4 3.Nf3 d5 4.e5 g5 5.d4 g4 6.Ng1
pfeile: [%cal Gd8h4,Gf8h6]
seite: schwarz
text: 4.e5 ist ein Fehler: Schach auf h4, Läufer deckt von h6.
```

## Wichtige Felder
- **d5**: Hier steht dein Springer gut und deckt den Bauern f4.
- **b4**: Schach mit dem Läufer stört die weiße Entwicklung.
- **h4**: dort gibt deine Dame Schach.
- **f4**: dein Bauer, um den sich die Partie dreht.

## Stärken
- Schnelle Entwicklung und offene Linien.
- Nach 4.e5 stehst du klar besser.
- Der weiße König ist nach f4 schwach.

## Schwächen
- Weiß holt den Bauern f4 oft zurück.
- Ein Zentrumsbauer auf d4 kann dich einengen.
- ...g5 lockert deinen Königsflügel.

## Langfristige Chancen
- Die offene e-Linie gehört deinen Türmen.
- Holt Weiß den Bauern f4 nicht zurück, behältst du einen Mehrbauern.

## Risiken
- In der ...g5-Variante drohen Springergabeln auf c7.
- Rochiere früh, die offenen Linien treffen auch dich.

## Praxis statt Engine
Stockfish sieht dich nach 2...exf4 rund 0,5 Bauern vorn. Praktisch ist es gefährlich, denn Weiß greift über die f-Linie an. Gib den Bauern lieber zurück, als im Rückstand zu bleiben.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e5 2.f4 exf4 3.Sf3 d5 4.e5 g5 5.d4 g4: **6.Sfd2?** Antwort: **6...Dh4+** (+6,0 für dich, Häufigkeit etwa 23 %). Der weiße König muss in die Mitte.
- Nach 1.e4 e5 2.f4 exf4 3.Sf3 d5 4.e5 g5 5.d4 g4 6.Sg1 Dh4+: **7.g3?** Antwort: **7...fxg3** (+6,1 für dich, Häufigkeit etwa 41 %). Auf 8.hxg3 schlägt die Dame den Turm h1.
- Nach 1.e4 e5 2.f4 exf4 3.Sf3 d5 4.exd5 Sf6 5.Sc3 Sxd5 6.Lc4 Sxc3 7.bxc3 De7+: **8.Kf2?** Antwort: **8...Dc5+ 9.d4 Dxc4** (+6,0 für dich, Häufigkeit etwa 20 %). Doppelangriff auf König und Läufer.
- Nach 1.e4 e5 2.f4 exf4 3.Sf3 d5 4.e5 g5 5.d4 g4 6.Sg1 Dh4+ 7.Ke2 Lh6: **8.De1?** Antwort: **8...f3+ 9.gxf3 Dxe1+ 10.Kxe1 Lxc1** (+8,0 für dich, Häufigkeit etwa 12 %). Nach dem Damentausch hängt der Läufer c1.
