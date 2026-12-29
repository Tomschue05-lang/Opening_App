> Opfere einen Bauern für Raum: Der Keil auf d4 und schnelle Figuren sind dein Gegenwert.

## Die Idee
Nach 1.d4 d5 2.c4 e5 3.dxe5 d4 steht dein Bauer auf d4. Er ist wie ein Fuß in der Tür: Weiß kann c3 und e3 kaum nutzen. Du willst schneller entwickeln und e5 zurückholen oder den König angreifen.

```brett
züge: 1.d4 d5 2.c4 e5 3.dxe5 d4 4.Nf3 Nc6
pfeile: [%cal Gc6e5,Gd4c3,Gd4e3]
seite: schwarz
text: Der Keil nimmt Weiß zwei Felder, der Sc6 greift e5 an.
```

## Dein Plan
- **Sge7-g6**: Der zweite Springer holt e5. Das ist der sicherste Plan.
- **Lange Rochade**: Turm hinter den Keil, dann ...h5-h4 und ...Lh3.
- **...a5** gegen b4: Du störst den Angriff am Damenflügel.

## Ehrlich: Praxis und Engine
Objektiv steht Weiß etwas besser, mit ...Sge7 aber nur wenig. **5.g3 Le6** macht es wild: Die Engine sieht Weiß klar vorn, am Brett muss Weiß das erst beweisen. Spiel Le6 nur, wenn du gern angreifst.

## Vorteile und Nachteile
- **Gut:** klare Pläne, viele Fallen, Weiß kennt die Theorie oft nicht.
- **Schlecht:** du bist oft einen Bauern hinten, und der Keil kann schwach werden.

## Bauernhebel und Felder
- **...e5** (Zug 2): der Gambitzug.
- **...a5** und **...h5**: Hebel an den Flügeln.
- **...f6**: nur gut vorbereitet, sonst bekommt Weiß die offenen Linien.
- **d4**: dein Keil. **e5**: dein Ziel. **g6**: Station deines Springers.

## So bestrafst du Fehler

### 4.e3: die Lasker-Falle
4...Lb4+ 5.Ld2 dxe3. Jetzt:
- **6.Lxb4?? exf2+ 7.Ke2 fxg1=S+** 8.Txg1 Lg4+ gewinnt die Dame (auf 8.Ke1 folgt 8...Dh4+).
- **6.Da4+?** Sc6 7.Lxb4 exf2+ 8.Kxf2 Dh4+ 9.g3 Dd4+ 10.Kg2 Dxb2+ gewinnt den Turm.
- **6.fxe3** ist richtig. Nach 6...Dh4+ 7.g3 De4 verliert 8.Lxb4?? den Turm h1.

```brett
züge: 1.d4 d5 2.c4 e5 3.dxe5 d4 4.e3 Bb4+ 5.Bd2 dxe3 6.Bxb4 exf2+
pfeile: [%cal Gf2e1,Gf2g1]
seite: schwarz
text: Schach! 7.Kxf2 verliert die Dame auf d1.
```

### 3.cxd5 Dxd5 4.Sf3 exd4 5.Sc3 Lb4 6.Ld2??
6...dxc3 gewinnt eine Figur: Der Bauer schlägt den Springer, der deine Dame angreift. Richtig wäre 6.Dxd4.

### 4.Lf4 g5 5.Lg3 Sc6 6.Sf3 g4 7.Lh4??
7...Lb4+ 8.Sbd2 Le7 9.Lxe7 Dxe7 10.Sg1 Sxe5, und du stehst klar besser. Richtig wäre 7.Sfd2.

## Wenn Weiß es richtig macht
- **5.a3** nimmt dir ...Lb4+. Spiel ...Sge7-g6 und ...a5.
- **3.e3** oder **3.Sf3** führt zu ruhigen, ausgeglichenen Stellungen.

## Endspiel
Werden die Damen früh getauscht, ist der Keil oft stark: Entwickle schnell und hol den Bauern zurück, dann steht es ausgeglichen.

## Risiken
- Fällt der Bauer d4, bevor du e5 zurückgeholt hast, fehlen dir zwei Bauern und dein Gegenspiel ist weg.
- Nach langer Rochade ist Weiß mit b4 oft schnell an deinem König.

## Fallen zum Bestrafen
Züge, die Spieler mit 1100 bis 1500 Elo hier oft wählen (Schätzung des Modells Maia), mit Stockfish geprüft:

- Nach 1.d4 d5 2.c4 e5 3.dxe5 d4 4.e4 Sc6 5.Sf3 Lg4 6.Ld3 Sxe5 7.Da4+ Ld7 8.Dd1 Lb4+: **9.Ld2?** Antwort: **9...Sxd3+** (+7,6 für dich, Häufigkeit etwa 83 %). Der Läufer verstellt der Dame den Schutz von Ld3.
- Nach 1.d4 d5 2.c4 e5 3.dxe5 d4 4.Lf4 g5 5.Lg3 Sc6 6.Sf3 g4: **7.Sh4?** Antwort: **7...Le7 8.f4 Lxh4** (+4,8 für dich, Häufigkeit etwa 32 %). h4 ist zweimal angegriffen und nur einmal gedeckt.
- Nach 1.d4 d5 2.c4 e5 3.dxe5 d4 4.e4 Sc6 5.Sf3 Lg4 6.Ld3 Sxe5: **7.Sbd2?** Antwort: **7...Sxd3+** (+8,0 für dich, Häufigkeit etwa 19 %). Der Springer verstellt der Dame den Schutz von Ld3.
- Nach 1.d4 d5 2.c4 e5 3.dxe5 d4 4.Lf4 g5 5.Lg3 Sc6 6.Sf3 g4 7.Lh4 Lb4+: **8.Sfd2?** Antwort: **8...Dxh4** (+7,2 für dich, Häufigkeit etwa 25 %). Der Springer deckte den Läufer auf h4.
