> Spiel c4, besetze mit e4 die Mitte, wenn es geht, und nimm b7 ins Visier, wenn der Läufer c8 früh zieht.

## Die Idee
Gegen 1...c6, 1...d6, 1...g6, 1...b6 und 1...Sc6 spielst du d4 und c4. Lässt Schwarz es zu, folgt e4 mit drei Bauern in der Mitte. Gegen den Slawen mit ...d5 baust du ruhig mit e3 und Ld3 auf.

```brett
züge: 1.d4 c6 2.c4 d5 3.Nc3 Bf5 4.cxd5 cxd5 5.Qb3
pfeile: [%cal Gb3b7,Gb3d5]
text: Der Läufer fehlt am Damenflügel: Db3 greift b7 und d5 an.
```

## Bauernhebel
- **e2-e4**: gegen ...b6 und ...g6 sofort das volle Zentrum.
- **d4-d5**: vertreibt den Springer von c6.
- **b2-b4**: Raum am Damenflügel nach d5.
- Schwarz spielt **...e5**, **...c5** oder **...dxc4**.

```brett
züge: 1.d4 d6 2.c4 Nf6 3.Nc3 g6 4.e4 Bg7 5.Nf3 O-O 6.Be2 e5 7.O-O Nc6 8.d5
pfeile: [%cal Gb2b4,Gc4c5,Rc6e7,Rf6e8]
text: Du greifst am Damenflügel an. Schwarz zieht den Sf6 weg und spielt dann ...f5 am Königsflügel.
```

## Wichtige Felder
- **b7**: offen, sobald der Läufer c8 gezogen ist.
- **d5**: hier gewinnst du Raum.
- **c7**: nach Damentausch im Slawen Ziel deines Springers auf b5.

## Stärken
- Viel Raum und ein einfacher Plan.
- Früher Druck auf den Damenflügel.

## Schwächen
- Nach ...Lb4 und ...Lxc3 bekommst du Doppelbauern.
- Das Zentrum braucht Deckung.

## Langfristige Chancen
- Raumvorteil bis ins Endspiel.
- Angriff auf schwache Bauern in der c-Linie.

## Risiken
- Nach 2...e5 3.dxe5 steht Schwarz trotz Königszug gut.
- In der Tschigorin-Verteidigung (...d5 und ...Sc6) drücken die schwarzen Figuren schnell auf d4.

## Praxis statt Engine
Gegen seltene Züge zeigt Stockfish meist +0,5 bis +1 für dich. Du musst dafür nichts auswendig wissen: Mitte besetzen, entwickeln, rochieren.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 Sc6 2.c4 d5 3.Sc3 dxc4 4.d5 Se5 5.f4 Sg6 6.e4 e6 7.Lxc4: **7...Lb4?** Antwort: **8.Da4+ c6 9.Dxb4** (+6,4 für dich, Häufigkeit etwa 23 %). Doppelangriff auf König und Läufer.
- Nach 1.d4 c6 2.c4 d5 3.Sc3 Sf6 4.Sf3 Lf5 5.cxd5 cxd5 6.Db3: **6...b6?** Antwort: **7.e4 dxe4 8.Se5** (+3,5 für dich, Häufigkeit etwa 36 %). Es drohen Lb5+ und Dxf7#.
