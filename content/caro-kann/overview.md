> Erst ...c6, dann ...d5: ein solides Zentrum wie im Französischen, aber dein weißfeldriger Läufer kommt vor ...e6 heraus.

## Die Idee
Nach 3.Sc3 dxe4 4.Sxe4 entwickelst du den Läufer nach f5. Erst danach folgt ...e6. So bleibt kein Läufer eingesperrt. Dann kommen ...Sd7, ...Sgf6, der Königsläufer und die Rochade, und mit ...c5 greifst du d4 an.

```brett
züge: 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5
pfeile: [%cal Gf5e4,Rh2h4] [%csl Yf5]
seite: schwarz
text: Klassische Variante: Der Läufer kommt mit Tempo heraus. Weiß jagt ihn später mit h4-h5.
```

## Bauernhebel
- **...c5** gegen d4: dein wichtigster Bruch.
- **...f6** gegen e5: wenn d4 zu fest steht.
- **...e5**: in offenen Linien, wenn Weiß das Feld nicht genug bewacht.

## Vorstoß: dein Fahrplan
1. **...Lf5**: raus, bevor ...e6 ihn einsperrt.
2. **...e6**: stützt d5.
3. **...c5**: greift d4 an, denn d4 stützt e5.

Der Sg8 geht über e7 nach f5 oder c6, auf f6 würde ihn e5 schlagen.

**Im Mittelspiel** richtest du alles auf d4: Bauer c5, Springer c6 und f5, Dame b6. Dann rochierst du und stellst einen Turm auf die c-Linie.

- **4.Ld3**: tauschen, er wäre der beste weiße Angreifer.
- **4.g4**: Läufer nach d7. Der weiße Königsflügel ist gelockert, also öffne mit ...c5 die Mitte.
- **4.Sc3 e6 5.g4**: ...Lg6 und ...c5. Gegen h4 hilft ...h5, sonst wird der Läufer gefangen.
- **4.h4**: ...h5. Das gewohnte 4...e6?? verliert den Läufer, siehe unten.
- **4.f4**: ...c5 und ...Db6 gegen b2 und d4.
- **4.Le3**: d4 steht fest, also ...f6 gegen e5.

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6 5.Be2
pfeile: [%cal Gc6c5,Gf7f6,Rh2h4] [%csl Yd4]
seite: schwarz
text: Vorstoßvariante: Läufer draußen, dann ...c5 gegen die Basis d4.
```

```brett
züge: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.h4 e6 5.g4 Be4 6.f3 Bg6 7.h5
pfeile: [%cal Rh5g6] [%csl Rg6]
seite: schwarz
text: So geht es nach 4.h4 e6?? schief: g4, f3 und h5 jagen den Läufer, bis er kein Feld mehr hat.
```

## Abtausch-Struktur
Nach 3.exd5 cxd5 gehören die Springer nach c6 und f6, der Damenläufer vor ...e6 nach g4 oder f5, der andere nach d6. Die Türme kommen nach c8 oder b8, gute Springerfelder sind e4 und c4.

**Minoritätsangriff:** Mit ...b5 und ...b4 greifst du die drei weißen Bauern am Damenflügel an. Nach dem Tausch auf c3 bleibt dort ein schwacher Bauer, den du belagerst.

```brett
züge: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.Bd3 Nc6 5.c3 Nf6 6.Bf4 Bg4 7.Qb3 Qd7 8.Nd2 e6 9.Ngf3 Bxf3 10.Nxf3 Bd6 11.Bxd6 Qxd6 12.O-O O-O
pfeile: [%cal Gb7b5,Gf6e4,Gc6a5]
text: Abtausch: ...b5-b4 am Damenflügel, die Springer streben nach e4 und c4.
seite: schwarz
```

## Wenn Weiß vom Buch abweicht
- Spiel fast immer ...d5 und schau, ob e4 gedeckt ist: Sonst nimm den Bauern.
- Nach dem Tausch auf d5: erst Springer, dann Damenläufer, dann ...e6.
- Gambit mit f3: e4 stützen, nicht auf f3 nehmen. Weiß will offene Linien.
- Kommt eine weiße Figur früh, entwickle dich mit Angriff darauf und schau, ob sie gedeckt ist.

## Wichtige Felder
- **d5**: Fundament deiner Stellung.
- **e4** im Abtausch und **f5** im Vorstoß: deine Springerfelder.

## Langfristige Chancen
- Wenig Schwächen, gute Endspiele.
- Nach dem Tausch auf e4 hast du am Königsflügel vier Bauern gegen drei.

## Risiken
- Wer nur abwartet, lässt Weiß ungestört angreifen: Spiel rechtzeitig ...c5.
- Nach 4...Sd7 5.De2 ist 5...Sgf6?? 6.Sd6 matt, denn dein e-Bauer darf nicht schlagen: Hinter ihm steht der König, vor ihm auf der e-Linie die De2. Spiel zuerst ...Sdf6 oder ...e6.
- Achte auf Opfer auf e6 und f7.

## Praxis statt Engine
Caro-Kann ist solide: Weiß hat selten mehr als +0,3. Auf 500–1800 Elo gewinnst du über die bessere Struktur, nicht über Angriff.

## Fallen zum Bestrafen
Züge, die naheliegen und verlieren (mit Stockfish geprüft):

- Nach 1.e4 c6 2.Sf3 d5: **3.Lb5?** Antwort: **3...dxe4 4.Le2 exf3 5.Lxf3 Sf6** (+7,8 für dich).
- Nach 1.e4 c6 2.Lc4 d5: **3.Sf3?** Antwort: **3...dxc4 4.h3 c5 5.Sa3 Sc6** (+6,4 für dich).
- Nach 1.e4 c6 2.f4 d5: **3.f5?** Antwort: **3...dxe4 4.Sc3 Lxf5 5.g4 Le6** (+3,0 für dich).
