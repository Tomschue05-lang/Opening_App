# Product

<!-- impeccable:product-schema 1 -->

Abgeleitet aus [docs/ANFORDERUNGEN.md](docs/ANFORDERUNGEN.md) und Antworten des Nutzers (20.12.2026). Visuelle Regeln stehen in [docs/DESIGN.md](docs/DESIGN.md), nicht hier.

## Platform

web

## Users
Schachspieler, die ein festes Eröffnungsrepertoire lernen und behalten wollen. Sie üben allein am Desktop (teils am Handy), meist in kurzen Sitzungen: fällige Linien wiederholen, neue Linien lernen, Fehler aus eigenen chess.com-Partien nacharbeiten.

## Product Purpose
Eröffnungen aktiv lernen, indem man die Züge selbst spielt statt sie zu lesen. Der Trainer spielt den Gegner, korrigiert, gibt Tipps und erklärt das Warum kurz und mit Pfeilen. Erfolg heißt: Linien sitzen aus dem Gedächtnis, auch gemischt und gegen einen menschenähnlichen Gegner (Maia).

## Positioning
Kuratierte, kommentierte Repertoire-Linien statt Datenbank; lernen ohne viel lesen (ein Satz plus Pfeil); verbunden mit den eigenen Partien und lokaler Stockfish-/Maia-Analyse.

## Operating Context
Läuft lokal mit `uv run trainer` auf http://127.0.0.1:8000, Fortschritt im `localStorage`. Modi: Openings, Wiederholen, Perfektionieren, Gegen Maia, Meine Partien, Rating; Analyse mit Stockfish, KI-Chat.

## Capabilities and Constraints
- Oberfläche und Inhalte auf Deutsch, Züge in deutscher Notation (K D T L S, 0-0).
- Nur für lokale, private Nutzung; es wird nichts veröffentlicht (Nutzer, 20.12.2026). Deshalb sind auch nicht-kommerzielle Lizenzen (z. B. Figurensatz `staunty`, CC BY-NC-SA 4.0) zulässig.
- Lizenz der App: GPLv3 (Stockfish, chessground).
- Inhalte werden im Repo gepflegt (PGN/TOML) und mit `uv run trainer validate` geprüft.

## Product Principles
1. Brett und nächster Zug zuerst, alles andere leise.
2. Lernen ohne viel lesen: ein Satz, das Warum über Pfeile.
3. Selbst spielen statt zuschauen; Fehler sofort und knapp erklären.
4. Desktop ohne Seiten-Scrollen; jede Seite passt in ein Fenster.

## Accessibility & Inclusion
Tastaturfokus überall sichtbar, Schalter als `role="switch"`, bei „Bewegung reduzieren“ keine Animationen, Tippflächen am Handy mindestens 2.75rem.
