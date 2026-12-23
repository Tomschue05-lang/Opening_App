> Erst ...e6, dann ...d5: Du überlässt Weiß Raum und greifst die Bauernkette an ihrer Basis mit ...c5 und an der Spitze mit ...f6 an.

## Die Idee
Französisch ist eine Gegenangriffs-Eröffnung. Nach 1.e4 e6 2.d4 d5 entsteht oft eine geschlossene Bauernkette d4-e5 gegen d5-e6. Weiß hat mehr Raum am Königsflügel, du spielst am Damenflügel und gegen das Zentrum. Die zwei wichtigsten Hebel sind ...c5 gegen d4 und ...f6 gegen e5.

```brett
züge: 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6
pfeile: [%cal Gc5d4,Gc6d4,Gb6b2] [%csl Yd4]
seite: schwarz
text: Vorstoßvariante: Bauer und Springer greifen d4 an, die Basis der weißen Kette. Die Dame hilft mit, sobald der c-Bauer schlägt.
```

## Bauernhebel
- **...c5**: der Hauptplan gegen d4. Fast in jeder Variante kommt dieser Zug früh.
- **...f6**: greift die Spitze e5 an und öffnet die f-Linie für deinen Turm.
- **...dxe4**: In der Rubinstein- und Burn-Variante gibst du das Zentrum auf und entwickelst frei.
- Weiß spielt **f4-f5** zum Angriff am Königsflügel.

```brett
züge: 1.e4 e6 2.d4 d5 3.Nc3 Nf6 4.e5 Nfd7 5.f4 c5 6.Nf3 Nc6 7.Be3
pfeile: [%cal Gf7f6,Gc5d4,Rf4f5] [%csl Yd4,Ye5]
seite: schwarz
text: Steinitz-Variante: ...c5 gegen die Basis, später ...f6 gegen die Spitze. Weiß will f4-f5.
```

## Wichtige Felder
- **d4**: Basis der weißen Kette und dein wichtigstes Ziel.
- **e5**: Spitze der Kette, mit ...f6 angreifen.
- **f5 und f4**: Felder für deine Springer (z. B. ...Sf5 gegen d4).
- **a6 und b5**: Mit ...b6 und ...La6 oder mit ...Ld7-b5 tauschst du deinen schlechten Läufer.

## Stärken
- Solides Zentrum, klare Hebel und wenig Risiko eines schnellen Mattangriffs.
- Viele unausgeglichene Stellungen mit Gewinnchancen für Schwarz.
- Die Pläne gelten in fast allen Varianten.

## Schwächen
- Der Läufer c8 ist hinter e6 und d5 eingesperrt („schlechter Läufer").
- Weiß hat mehr Raum, deine Figuren stehen manchmal eng.
- Mit der kurzen Rochade läuft dein König in den weißen Angriff am Königsflügel.

## Langfristige Chancen
- Gegen eine überdehnte Kette gewinnst du d4 oder e5.
- Nach dem Abtausch des schlechten Läufers sind die Endspiele für Schwarz gut.
- Die halb offene c-Linie und Druck mit ...Db6 gegen b2 und d4.

## Risiken
- Spiel nicht zu passiv: Ohne ...c5 und ...f6 erdrückt dich Weiß.
- Achte auf das klassische Läuferopfer Lxh7+ mit Sg5+ und Dh5, wenn dein König auf g8 steht.
- Steht der weiße Läufer auf d3, nimm d4 nicht blind: Nach ...Sxd4, Sxd4 Dxd4 gewinnt Lb5+ deine Dame.

## Praxis statt Engine
Stockfish gibt Weiß rund +0,4, mehr als nach 1...e5. Dafür kennst du die Pläne immer: c5, Druck auf d4, später f6. Der Lc8 bleibt dein Sorgenkind.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.e4 e6 2.d4 d5 3.Sc3 Lb4 4.e5 c5 5.a3 Lxc3+ 6.bxc3 Se7 7.Dg4 Dc7 8.Dxg7 Tg8 9.Dxh7 cxd4: **10.cxd4?** Antwort: **10...Dc3+** (+6,3 für dich, Häufigkeit etwa 52 %). Doppelangriff auf König und Turm a1.
- Nach 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Sc6 5.Sf3 Db6 6.Le2 cxd4 7.cxd4 Sh6 8.Sc3 Sf5 9.Sa4 Da5+ 10.Ld2 Lb4: **11.0-0?** Antwort: **11...Lxd2 12.Sxd2 Sfxd4** (+3,7 für dich, Häufigkeit etwa 37 %). Auf 12.Dxd2 folgt 12...Dxa4.
- Nach 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Sc6 5.Sf3 Db6 6.Ld3 cxd4 7.cxd4 Ld7: **8.Le3?** Antwort: **8...Dxb2** (+4,1 für dich, Häufigkeit etwa 15 %). Der Läufer deckt b2 nicht mehr.
