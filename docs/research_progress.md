# Research-Fortschritt Openings

126 Openings im Repertoire. Iteration = Durchlauf aus Recherche, Engine-Prüfung, Didaktik-Review und Commit.

Ablauf je Opening: 1. jeder Halbzug mit Idee und Drohung, 2. häufige Amateurfehler mit Widerlegung, 3. Übersicht (Plan, Vor- und Nachteile, Hebel, Felder, Fallen, Praxis gegen Engine), 4. Prüfung mit Stockfish 19 aus der App, `uv run trainer validate` und Review.

## Was in den Iterationen geschah

- **Iteration 1:** jeder Halbzug kommentiert. Viele Texte waren aus der Stellung erzeugt und klangen gleich.
- **Iteration 2:** je Opening bis zu 3 naheliegende Gegnerfehler mit Widerlegung in `overview.md` („Fallen zum Bestrafen“).
- **Iteration 3:** erzeugte Texte von Hand neu geschrieben, alle Drohungen mit Stockfish abgeglichen, fehlende Tipps ergänzt, „Praxis statt Engine“ und Risiken in den Übersichten. Rund 60 eigene Fehlzüge und rund 55 unmögliche Fortsetzungen korrigiert. „Fertig“ aus Iteration 1 war bei diesen Linien also zu früh.
- **Iteration 4:** Fehler nach dem Zugmodell Maia (1100 bis 1500 Elo) statt nach der Engine ausgewählt: 514 eigene Fehlzüge in den Linien erklärt, 236 Gegnerfehler ersetzen die alten, unrealistischen „Fallen zum Bestrafen“. Alle Übersichten und die Zusammenfassungen der Linien von `albin` bis `nimzowitsch-defense` von einem zweiten Prüfer gelesen.
- **Iteration 5:** `ruy-lopez` um 6 praktische Linien erweitert (3...Sd4, 3...g6, 4...d6, 5...b5 mit ...Lb7 oder ...Lc5, 5...Lg4), Zusammenfassungen beider Ruy-Lopez-Seiten geprüft, die weißen neu geschrieben.
- **Iteration 6:** Zusammenfassungen der restlichen 29 Openings geprüft. Zusätzlich hat Stockfish über alle Openings gerechnet: Fortsetzungen mit Verlustzügen (z. B. Damenverlust in `slav/dc2`), falsche Urteile, unmögliche Pläne und Pläne, die Material kosten, sind ersetzt. 444 Pläne ohne Begründung haben jetzt einen kurzen Grund.
- **Iteration 7:** Alle Erklärungen von Fehlzügen gegengelesen. 94 empfahlen einen anderen Zug als die Linie, 82 erklärten Fehler des Gegners so, als hätte der Lernende sie gemacht; beides ist behoben. Alle 1.450 Zugfolgen in den Erklärungen sind nachgespielt, 586 Widerlegungen mit Stockfish bestätigt. Alle 239 Fallen der Übersichten zum zweiten Mal gelesen (eine Begründung korrigiert). Kasparows Partie in `pirc/m2` erklärt jetzt auch die späten Fehler.
- **Phase 4:** neu sind `kings-indian-attack` (16 Linien), `jobava-london` (17), `vienna-game` mit 3.Lc4 (18), `scotch-gambit` (21), `stafford-gambit` (23), `latvian-gambit` (28), `fried-liver` (34), `evans-gambit` (38), `sicilian-dragon` (37), `sicilian-accelerated-dragon` (41), `sicilian-sveshnikov` (43), `sicilian-taimanov` (47), `ruy-lopez-berlin` (61), `french-winawer` (61), `queens-gambit-accepted` (72), `semi-slav` (70), `caro-kann-botvinnik-carls` (70), `caro-kann-tartakower` (67), `chigorin` (72), `bogo-indian` (61), `scandinavian-gambits` (65), `shilling-rousseau` (56), `sicilian-grand-prix` (60), `sicilian-rossolimo` (54), `caro-kann-fantasy` (55), `caro-kann-two-knights` (59), `tennison-gambit` (55), `hippopotamus` (48), `old-indian` (41), `veresov` (52), `ruy-lopez-schliemann` (58), `english-defense` (57), `ragozin` (57), `torre-attack` (69), `sicilian-wing-gambit` (57), `halloween-gambit` (44), `caro-kann-panov` (51), `french-tarrasch` (66), `cochrane-gambit` (42), `sokolsky` (61), `van-geet` (62) und `grob` (61), jeweils mit eigener Fallenliste. Alle geprüft im Rollenwechsel, nicht von einem getrennten Prüfer.

**Offen:**

- Ohne Fallen-Abschnitt, weil kein häufiger Gegnerfehler gefunden wurde: `d4-systems-black`, `gruenfeld`, `gruenfeld-white`, `kings-indian-saemisch`, `philidor`.
- Phase 4 läuft: Neue Openings kommen einzeln dazu, jedes in einem eigenen Commit. Die Kandidaten stehen in `docs/recherche/opening-vorschlaege.md` (Schritte 6 und 7). Entscheidung vom 23.12.2026: Alle Kandidaten kommen in den Trainer, auch die Nischen, beliebte zuerst. Danach wird nach weiteren fehlenden Openings gesucht.

**Approved** heißt: ein zweiter Prüfer in der Rolle eines Großmeisters hat das ganze Opening gelesen, seine Funde sind eingearbeitet.

| # | Opening | Seite | Linien | Iteration | Review |
|---|---|---|---|---|---|
| 1 | Albin Countergambit (`albin`) | Schwarz | 15 | 4 | Approved (5 Funde eingearbeitet) |
| 2 | Alekhine's Defense (`alekhine-white`) | Weiß | 8 | 4 | Approved (1 Funde eingearbeitet) |
| 3 | Alekhine's Defense (`alekhine`) | Schwarz | 17 | 4 | Approved (1 Funde eingearbeitet) |
| 4 | Caro-Kann Defense: Alien Gambit (`alien-gambit`) | Weiß | 14 | 4 | Approved (9 Funde eingearbeitet) |
| 5 | Benko Gambit (`benko`) | Schwarz | 14 | 4 | Approved (28 Funde eingearbeitet) |
| 6 | Benoni Defense and Benko Gambit (`benoni-white`) | Weiß | 9 | 4 | Approved (3 Funde eingearbeitet) |
| 7 | Modern Benoni (`benoni`) | Schwarz | 11 | 4 | Approved (13 Funde eingearbeitet) |
| 8 | Bird's Opening (`bird`) | Weiß | 19 | 4 | Approved (19 Funde eingearbeitet) |
| 9 | Bishop's Opening (`bishops-opening-black`) | Schwarz | 8 | 4 | Approved (7 Funde eingearbeitet) |
| 10 | Bishop's Opening (`bishops-opening`) | Weiß | 27 | 4 | Approved (12 Funde eingearbeitet) |
| 11 | Blackmar-Diemer Gambit (`blackmar-diemer`) | Weiß | 15 | 4 | Approved (17 Funde eingearbeitet) |
| 12 | Bogo-Indian Defense (`bogo-indian`) | Schwarz | 61 | 4 | Approved |
| 13 | Budapest Gambit (`budapest-white`) | Weiß | 5 | 4 | Approved (2 Funde eingearbeitet) |
| 14 | Budapest Gambit (`budapest`) | Schwarz | 10 | 4 | Approved (24 Funde eingearbeitet) |
| 15 | Caro-Kann Defense (`caro-kann-advance`) | Weiß | 12 | 4 | Approved (6 Funde eingearbeitet) |
| 16 | Caro-Kann Defense: Advance, Botvinnik-Carls Defense (`caro-kann-botvinnik-carls`) | Schwarz | 70 | 4 | Approved |
| 17 | Caro-Kann Defense: Fantasy Variation (`caro-kann-fantasy`) | Weiß | 55 | 4 | Approved |
| 18 | Caro-Kann Defense: Panov Attack (`caro-kann-panov`) | Weiß | 51 | 4 | Approved |
| 19 | Caro-Kann Defense: Tartakower Variation (`caro-kann-tartakower`) | Schwarz | 67 | 4 | Approved |
| 20 | Caro-Kann Defense: Two Knights Attack (`caro-kann-two-knights`) | Weiß | 59 | 4 | Approved |
| 21 | Caro-Kann Defense (`caro-kann`) | Schwarz | 41 | 4 | Approved (33 Funde eingearbeitet) |
| 22 | Catalan Opening (`catalan`) | Weiß | 10 | 4 | Approved (16 Funde eingearbeitet) |
| 23 | Center Game and Danish Gambit (`center-danish-black`) | Schwarz | 7 | 4 | Approved (1 Funde eingearbeitet) |
| 24 | Center Game (`center-game`) | Weiß | 9 | 4 | Approved (3 Funde eingearbeitet) |
| 25 | Queen's Gambit: Chigorin Defense (`chigorin`) | Schwarz | 72 | 4 | Approved |
| 26 | Closed Sicilian (`closed-sicilian`) | Weiß | 10 | 4 | Approved (11 Funde eingearbeitet) |
| 27 | Petrov's Defense: Cochrane Gambit (`cochrane-gambit`) | Weiß | 42 | 4 | Approved |
| 28 | Colle System (`colle`) | Weiß | 15 | 4 | Approved (3 Funde eingearbeitet) |
| 29 | Rare Defenses to 1.d4 (`d4-sidelines-white`) | Weiß | 9 | 4 | Approved (3 Funde eingearbeitet) |
| 30 | Colle, Torre, Trompowsky and Veresov (`d4-systems-black`) | Schwarz | 11 | 4 | Approved |
| 31 | Danish Gambit (`danish-gambit`) | Weiß | 12 | 4 | Approved (14 Funde eingearbeitet) |
| 32 | Dutch Defense (`dutch-white`) | Weiß | 9 | 4 | Approved (6 Funde eingearbeitet) |
| 33 | Dutch Defense (`dutch`) | Schwarz | 12 | 4 | Approved (7 Funde eingearbeitet) |
| 34 | Owen, Nimzowitsch and St. George (`e4-sidelines-white`) | Weiß | 7 | 4 | Approved |
| 35 | Wayward Queen Attack (`early-queen-black`) | Schwarz | 9 | 4 | Approved |
| 36 | Elephant Gambit (`elephant-gambit`) | Schwarz | 17 | 4 | Approved (36 Funde eingearbeitet) |
| 37 | English Opening (`english-black`) | Schwarz | 10 | 4 | Approved (1 Funde eingearbeitet) |
| 38 | English Defense (`english-defense`) | Schwarz | 57 | 4 | Approved |
| 39 | English Opening (`english`) | Weiß | 19 | 4 | Approved (12 Funde eingearbeitet) |
| 40 | Englund Gambit (`englund-gambit-white`) | Weiß | 6 | 4 | Approved (3 Funde eingearbeitet) |
| 41 | Englund Gambit (`englund-gambit`) | Schwarz | 8 | 4 | Approved (5 Funde eingearbeitet) |
| 42 | Evans Gambit (`evans-gambit`) | Weiß | 38 | 4 | Approved |
| 43 | Flank Openings (`flank-black`) | Schwarz | 15 | 4 | Approved (2 Funde eingearbeitet) |
| 44 | Four Knights Game (`four-knights-black`) | Schwarz | 8 | 4 | Approved (1 Funde eingearbeitet) |
| 45 | Four Knights Game (`four-knights`) | Weiß | 13 | 4 | Approved (12 Funde eingearbeitet) |
| 46 | French Defense (`french-advance`) | Weiß | 10 | 4 | Approved (3 Funde eingearbeitet) |
| 47 | French Defense: Tarrasch Variation (`french-tarrasch`) | Weiß | 66 | 4 | Approved |
| 48 | French Defense: Winawer Variation (`french-winawer`) | Schwarz | 61 | 4 | Approved |
| 49 | French Defense (`french`) | Schwarz | 16 | 4 | Approved (8 Funde eingearbeitet) |
| 50 | Fried Liver Attack (`fried-liver`) | Weiß | 34 | 4 | Approved |
| 51 | Grob Opening (`grob`) | Weiß | 61 | 4 | Approved |
| 52 | Grünfeld Defense (`gruenfeld-white`) | Weiß | 5 | 4 | Approved |
| 53 | Grünfeld Defense (`gruenfeld`) | Schwarz | 7 | 4 | Approved (9 Funde eingearbeitet) |
| 54 | Four Knights Game: Halloween Gambit (`halloween-gambit`) | Weiß | 47 | 4 | Approved |
| 55 | Hippopotamus Defense (`hippopotamus`) | Schwarz | 48 | 4 | Approved |
| 56 | Italian Game (`italian-black`) | Schwarz | 12 | 4 | Approved (1 Funde eingearbeitet) |
| 57 | Italian Game (`italian`) | Weiß | 20 | 4 | Approved (3 Funde eingearbeitet) |
| 58 | Jobava London (`jobava-london`) | Weiß | 17 | 4 | Approved |
| 59 | King's Gambit (`kings-gambit-black`) | Schwarz | 8 | 4 | Approved |
| 60 | King's Gambit (`kings-gambit`) | Weiß | 15 | 4 | Approved (5 Funde eingearbeitet) |
| 61 | King's Indian Attack (`kings-indian-attack`) | Weiß | 16 | 4 | Approved |
| 62 | King's Indian Defense (`kings-indian-saemisch`) | Weiß | 7 | 4 | Approved (2 Funde eingearbeitet) |
| 63 | King's Indian Defense (`kings-indian`) | Schwarz | 11 | 4 | Approved (5 Funde eingearbeitet) |
| 64 | Damiano, Elephant and Latvian (`kings-knight-sidelines`) | Weiß | 13 | 4 | Approved (3 Funde eingearbeitet) |
| 65 | Nimzo-Larsen Attack (`larsen`) | Weiß | 15 | 4 | Approved (11 Funde eingearbeitet) |
| 66 | Latvian Gambit (`latvian-gambit`) | Schwarz | 28 | 4 | Approved |
| 67 | London System (`london-black`) | Schwarz | 11 | 4 | Approved (2 Funde eingearbeitet) |
| 68 | London System (`london`) | Weiß | 16 | 4 | Approved (7 Funde eingearbeitet) |
| 69 | Modern Defense (`modern-defense`) | Schwarz | 19 | 4 | Approved (6 Funde eingearbeitet) |
| 70 | Nimzo-Indian Defense (`nimzo-indian-white`) | Weiß | 7 | 4 | Approved |
| 71 | Nimzo-Indian Defense (`nimzo-indian`) | Schwarz | 12 | 4 | Approved (8 Funde eingearbeitet) |
| 72 | Nimzowitsch Defense (`nimzowitsch-defense`) | Schwarz | 15 | 4 | Approved (7 Funde eingearbeitet) |
| 73 | Old Indian Defense (`old-indian`) | Schwarz | 42 | 4 | Approved |
| 74 | Owen's Defense (`owen`) | Schwarz | 16 | 4 | Approved (10 Funde eingearbeitet) |
| 75 | Petrov's Defense (`petrov-white`) | Weiß | 10 | 4 | Approved (3 Funde eingearbeitet) |
| 76 | Petrov's Defense (`petrov`) | Schwarz | 11 | 4 | Approved (3 Funde eingearbeitet) |
| 77 | Philidor Defense (`philidor-white`) | Weiß | 10 | 4 | Approved (3 Funde eingearbeitet) |
| 78 | Philidor Defense (`philidor`) | Schwarz | 14 | 4 | Approved (20 Funde eingearbeitet) |
| 79 | Pirc and Modern Defense (`pirc-modern-white`) | Weiß | 10 | 4 | Approved |
| 80 | Pirc Defense (`pirc`) | Schwarz | 43 | 4 | Approved (56 Funde eingearbeitet) |
| 81 | Ponziani Opening (`ponziani-black`) | Schwarz | 5 | 4 | Approved (4 Funde eingearbeitet) |
| 82 | Ponziani Opening (`ponziani`) | Weiß | 10 | 4 | Approved (10 Funde eingearbeitet) |
| 83 | Queen's Gambit Accepted (`queens-gambit-accepted`) | Schwarz | 72 | 4 | Approved |
| 84 | Queen's Gambit Declined (`queens-gambit-declined`) | Schwarz | 8 | 4 | Approved (8 Funde eingearbeitet) |
| 85 | Queen's Gambit (`queens-gambit`) | Weiß | 16 | 4 | Approved (10 Funde eingearbeitet) |
| 86 | Queen's Indian Defense (`queens-indian`) | Schwarz | 10 | 4 | Approved (8 Funde eingearbeitet) |
| 87 | Queen's Pawn Game (`queens-pawn`) | Schwarz | 13 | 4 | Approved (6 Funde eingearbeitet) |
| 88 | Queen's Gambit Declined: Ragozin Defense (`ragozin`) | Schwarz | 57 | 4 | Approved |
| 89 | Réti Opening and King's Indian Attack (`reti-black`) | Schwarz | 9 | 4 | Approved (2 Funde eingearbeitet) |
| 90 | Réti Opening (`reti`) | Weiß | 18 | 4 | Approved (10 Funde eingearbeitet) |
| 91 | Ruy Lopez: Berlin Defense (`ruy-lopez-berlin`) | Schwarz | 61 | 4 | Approved |
| 92 | Ruy Lopez (`ruy-lopez-black`) | Schwarz | 16 | 4 | Approved (3 Funde eingearbeitet) |
| 93 | Ruy Lopez: Schliemann Defense (`ruy-lopez-schliemann`) | Schwarz | 58 | 4 | Approved |
| 94 | Ruy Lopez (`ruy-lopez`) | Weiß | 19 | 4 | Approved (14 Funde eingearbeitet) |
| 95 | Scandinavian Defense: Portuguese and Icelandic Gambit (`scandinavian-gambits`) | Schwarz | 65 | 4 | Approved |
| 96 | Scandinavian Defense (`scandinavian-white`) | Weiß | 8 | 4 | Approved (1 Funde eingearbeitet) |
| 97 | Scandinavian Defense (`scandinavian`) | Schwarz | 26 | 4 | Approved (13 Funde eingearbeitet) |
| 98 | Scotch Game (`scotch-black`) | Schwarz | 11 | 4 | Approved (5 Funde eingearbeitet) |
| 99 | Scotch Gambit (`scotch-gambit`) | Weiß | 21 | 4 | Approved |
| 100 | Scotch Game (`scotch`) | Weiß | 12 | 4 | Approved (9 Funde eingearbeitet) |
| 101 | Semi-Slav Defense (`semi-slav`) | Schwarz | 70 | 4 | Approved |
| 102 | Italian Game: Blackburne-Shilling and Rousseau Gambit (`shilling-rousseau`) | Schwarz | 56 | 4 | Approved |
| 103 | Sicilian Defense: Accelerated Dragon (`sicilian-accelerated-dragon`) | Schwarz | 41 | 4 | Approved |
| 104 | Sicilian Defense: Alapin Variation (`sicilian-alapin`) | Weiß | 14 | 4 | Approved (6 Funde eingearbeitet) |
| 105 | Sicilian Defense: Dragon Variation (`sicilian-dragon`) | Schwarz | 37 | 4 | Approved |
| 106 | Sicilian Defense: Grand Prix Attack (`sicilian-grand-prix`) | Weiß | 60 | 4 | Approved |
| 107 | Open Sicilian (`sicilian-open`) | Weiß | 13 | 4 | Approved (2 Funde eingearbeitet) |
| 108 | Sicilian Defense: Rossolimo and Moscow (`sicilian-rossolimo`) | Weiß | 54 | 4 | Approved |
| 109 | Sicilian Defense: Sveshnikov Variation (`sicilian-sveshnikov`) | Schwarz | 43 | 4 | Approved |
| 110 | Sicilian Defense: Taimanov Variation (`sicilian-taimanov`) | Schwarz | 47 | 4 | Approved |
| 111 | Sicilian Defense: Wing Gambit (`sicilian-wing-gambit`) | Weiß | 58 | 4 | Approved |
| 112 | Sicilian Defense (`sicilian`) | Schwarz | 21 | 4 | Approved (9 Funde eingearbeitet) |
| 113 | Slav Defense (`slav`) | Schwarz | 20 | 4 | Approved (7 Funde eingearbeitet) |
| 114 | Smith-Morra Gambit (`smith-morra`) | Weiß | 10 | 4 | Approved |
| 115 | Polish Opening (`sokolsky`) | Weiß | 61 | 4 | Approved |
| 116 | Stafford Gambit (`stafford-gambit`) | Schwarz | 23 | 4 | Approved |
| 117 | Tarrasch Defense (`tarrasch`) | Schwarz | 7 | 4 | Approved (15 Funde eingearbeitet) |
| 118 | Scandinavian Defense: Tennison Gambit (`tennison-gambit`) | Weiß | 55 | 4 | Approved |
| 119 | Torre Attack (`torre-attack`) | Weiß | 69 | 4 | Approved |
| 120 | Trompowsky Attack (`trompowsky`) | Weiß | 11 | 4 | Approved (11 Funde eingearbeitet) |
| 121 | Two Knights Defense (`two-knights`) | Schwarz | 8 | 4 | Approved (12 Funde eingearbeitet) |
| 122 | Van Geet Opening (`van-geet`) | Weiß | 62 | 4 | Approved |
| 123 | Queen's Pawn Game: Veresov Attack (`veresov`) | Weiß | 52 | 4 | Approved |
| 124 | Vienna Game (`vienna-black`) | Schwarz | 9 | 4 | Approved |
| 125 | Vienna Gambit (`vienna-gambit`) | Weiß | 15 | 4 | Approved (5 Funde eingearbeitet) |
| 126 | Vienna Game (`vienna-game`) | Weiß | 18 | 4 | Approved |

## Bewusst so gelassen

- Gambits und Fallen, die objektiv schlecht sind, aber zum Opening gehören: Alien Gambit, Blackmar-Diemer, Englund, Traxler und Fried Liver. Die Übersichten sagen das offen.
- In `pirc` werden einige Linien aus Sicht von Weiß gespielt (a5, k6, m2, o8, t1).
