# P12 Spike: Engine-Durchsatz und Kosten

Messung vom 21.12.2026, Skript `scripts/engine_spike.py`, Rohdaten nicht eingecheckt. Rechner: Apple Silicon arm64, 10 Kerne, 16 GB. Warehouse nur lesend (Kopie): 921 Partien, 54.338 Züge, 47.093 verschiedene Stellungen (`hash_before`).

**Engines:** (a) heute: `stockfish-19-lite-single` (WASM, Paket `stockfish` 19.0.2) über Node; (b) natives Stockfish 19, offizielles Release `sf_19`, `stockfish-macos-universal.tar.gz`, SHA-256 `a1f0e3bcc5a6927a11fe6fc8e54a779754645f3c2bae2cf13420fd1957adaa77` (im Scratchpad, nichts installiert); (c) beide über python-chess 2.0.0 (`SimpleEngine`) getrieben, Hash 32 MB, `ucinewgame` vor jeder Stellung, Threads = 1, keine Zeitgrenze.
**Stichprobe:** 400 zufällige Stellungen (Seed 1) für Tiefe 12; 40 davon für Tiefe 18 mit MultiPV 3; 59 Zugpaare (Ply 6–30) für den Anteil kritischer Stellungen.

## Messergebnisse

| Messwert | WASM lite (Node) | Natives SF19 (volles Netz) |
|---|---|---|
| d12, MultiPV 1, 1 Prozess | 52 Stellungen/s | 70 Stellungen/s |
| d12, 8 Prozesse | 171 Stellungen/s | 221 Stellungen/s |
| Skalierung 8 Prozesse | 3,3× | 3,2× (inkl. Prozessstart, 400 Stellungen, Effizienzkerne) |
| d18, MultiPV 3, je Stellung (Median / Mittel / Max) | 0,96 / 1,24 / 3,1 s | 0,62 / 0,68 / 2,5 s |
| d18 MultiPV 3, nativ mit 4 Threads | – | Median 0,99 s (langsamer als 1 Thread, Startkosten dominieren) |
| Speicher je Prozess (RSS, Hash 32 MB) | 142 MB | 394 MB |
| Determinismus Threads = 1 (gleiche Eingabe, neuer Prozess: cp und Zug gleich) | 100 % | 100 % |
| Gleiches Ergebnis bei 1 Prozess und bei 8 Prozessen (Verteilung egal) | 100 % | 100 % |

**Übereinstimmung WASM lite gegen nativ (volles Netz):**

| | cp-Differenz Median | Mittel | 90. Perzentil | Gewinnchance-Differenz Mittel | gleicher bester Zug |
|---|---|---|---|---|---|
| d12 (400 Stellungen) | 41 | 122 | 177 | 2,3 % | 64 % |
| d18 MultiPV 3 (40 Stellungen) | 32 | 80 | 128 | 1,5 % | 63 % |

Der Unterschied kommt vom kleineren Netz (lite) und nicht von WASM gegen nativ; ein Vergleich nativ-lite gegen WASM-lite wurde nicht gemessen (kein natives Lite-Binary im Release).

**Anteil kritischer Stellungen:** Sprung der Gewinnchance ≥ 10 % in 20 % der Zugpaare (12 von 59), ≥ 5 % in 31 %. Kleine Stichprobe, Spanne grob 10–30 %; für die Hochrechnung 20 %.

## Hochrechnung (nativ, 8 Prozesse, Durchgang 2 mit 20 % kritisch und Skalierung 3,2×)

| Umfang | Stellungen (nach Dedupe) | Durchgang 1 (d12) | Durchgang 2 (d18, MultiPV 3) | Summe |
|---|---|---|---|---|
| 500 Partien | ~30.000 | 2,3 min | 6.000 × 0,21 s ≈ 21 min | ≈ 23 min |
| alle 921 Partien (heute) | 47.000 | 3,5 min | 9.400 → ≈ 33 min | ≈ 37 min |
| 4.600 Partien | ~200.000 (Dedupe bei mehr Partien nicht gemessen) | 15 min | 40.000 → ≈ 2,4 h | ≈ 2,6 h |

Mit WASM (8 Prozesse): Durchgang 1 = 2,9 / 4,6 / 19 min; Durchgang 2 = 38 min / 59 min / 4,2 h. Mit nur 1 Prozess nativ: Durchgang 1 = 7 / 11 / 48 min. Durchgang 1 mit MultiPV 2 (so in L4 vorgesehen) wurde nicht gemessen und kostet etwas mehr.

## Empfehlung für L4

1. **Natives Stockfish 19 (volles Netz) als Server-Worker**, über python-chess (`SimpleEngine`) getrieben statt der handgeschriebenen `UciEngine`-Schleife aus `accuracy.py`: MultiPV, Mate-Werte und `ucinewgame` sind dort fertig. Es ist 35 % (d12) bis 55 % (d18) schneller, hat das stärkere Netz und braucht kein Node. Mehr Speicher (394 statt 142 MB je Prozess) ist bei ≤ 8 Prozessen unkritisch.
2. **Parallelität über Prozesse, nicht über Threads:** je Prozess Threads = 1 und Hash 32 MB, Zahl der Prozesse = Kerne − 2 (mindestens 1). Threads = 1 ist reproduzierbar, Mehr-Threads-Suche ist es nicht. Der Gewinn von 8 Prozessen ist nur etwa 3×; mehr Prozesse als Leistungskerne bringen wenig.
3. **Version-String für `fact_eval`:** `sf19-native-d12-mpv2-f1` bzw. `sf19-native-d18-mpv3-f1` (Engine, Netz, Tiefe, MultiPV, Formelstand). Die Binary-Quelle (Release-Tag und SHA-256) wird im Worker geloggt. Ob Binaries für andere Architekturen (x86-64 mit AVX2) dieselben Zahlen liefern, ist nicht geprüft; bei einem Wechsel des Servers daher mit einer Referenzmenge gegenprüfen.
4. **Browser-Bewertungen (WASM lite) sind nicht mit nativen mischbar:** Median 41 cp Abweichung, bester Zug nur in 64 % gleich. Das bestätigt die Regel aus dem Architektur-Review (Browser nur in `fact_eval_contrib`, in `fact_eval` nur Serverwerte). Auch `accuracy.py` (`sf19lite-d12-f2`) und neue Server-Werte bekommen verschiedene Versionen; die Genauigkeit der Partien darf pro Partie nicht aus beiden gemischt werden.
5. **Fallback ohne natives Binary:** WASM über Node bleibt als Version `sf19lite-d12-f2` bestehen (Nutzer ohne Download); es ist ~25 % langsamer, aber Durchgang 1 für alle Partien dauert auch so unter 5 min. Die Entscheidung, wo das native Binary herkommt (Download beim Start, Docker-Image), gehört in L4/P3.
6. **Durchgang 2** bleibt auf 20 % der Stellungen begrenzt; bei 4.600 Partien lohnt eine Obergrenze (z. B. nur die größten Sprünge) und Fortsetzen nach Neustart, da es über 2 h dauert.

## Grenzen

- Eine Maschine, 400 Stellungen, 40 für d18; Zeiten schwanken je Stellung stark (Max 3 s).
- Skalierung und Dedupe-Rate für 4.600 Partien sind geschätzt, nicht gemessen.
- Das Skript misst d12 mit MultiPV 1, nicht MultiPV 2.
