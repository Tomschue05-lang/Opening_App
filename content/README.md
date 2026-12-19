# Inhalte pflegen

Jedes Opening ist ein Ordner, z. B. `content/danish-gambit/`, mit:

- `opening.toml`: Name, Seite, Gruppen, Liste der Variationen mit Titel, Einleitung und Zusammenfassung
- einer PGN-Datei pro Variation, z. B. aus der Analyse von chess.com exportiert („Download PGN“)

Nach jeder Änderung prüfen: `uv run trainer validate`. Der laufende Server zeigt Änderungen sofort an (Seite neu laden).

## PGN: was wo hingehört

```pgn
1. e4 { Idee zu e4 – erscheint, wenn der Zug richtig gespielt wurde. [%hint Text für Tipp 1] }
1... e5 { Kommentar zu einem Zug des Gegners – erscheint, wenn er ihn spielt. }
2. d4 { Idee. [%cal Gd4e5] [%csl Ye5] Tipp: Alternative Schreibweise für den Tipp. }
( 2. Nf3 { Auch gut, aber nicht unser Repertoire. } )
( 2. Bc4?! { Erklärung, warum das hier schwächer ist. } )
2... exd4 *
```

| Element | Bedeutung |
|---|---|
| **Hauptlinie** | die Zugfolge, die gelernt wird |
| **Kommentar nach einem Zug** | die Idee des Zuges |
| `[%hint …]` oder `Tipp: …` am Ende des Kommentars | Text für Tipp 1. Tipp 2 markiert die Figur, Tipp 3 zeigt den Pfeil. |
| `[%cal Gd4e5]` | Pfeil: **G**rün = dein Plan, **R**ot = Idee des Gegners, **Y**ellow = wichtig, **B**lau |
| `[%csl Ye5]` | markiertes Feld |
| **Nebenvariante** zum eigenen Zug | eine Alternative. Mit `?`, `??` oder `?!` gilt sie als Fehler, sonst als „auch spielbar“. Ihr Kommentar erscheint, wenn sie gespielt wird. |
| Nebenvarianten tiefer als ein Zug | werden ignoriert |

**chess.com:** Ob chess.com beim Export Befehle wie `[%hint …]` und Pfeile behält, müssen wir mit einem echten Export testen.
Deshalb gibt es `Tipp: …` als Schreibweise in reinem Text. Schick am besten einmal eine exportierte PGN-Datei, dann passe ich den Import an.

## opening.toml

```toml
name = "Danish Gambit"
side = "white"                 # Seite des Lernenden: white | black
description = "Kurzbeschreibung für die Startseite"
draft = false                  # true = als Entwurf markiert

[[groups]]                     # optional: Abschnitte auf der Opening-Seite
id = "angenommen"
name = "Angenommen"
description = "…"

[[variations]]
id = "schlechter"              # Standard: Dateiname ohne .pgn
file = "schlechter.pgn"
group = "angenommen"
title = "Schlechter-Verteidigung 5...d5"
intro = "Wird vor dem Start angezeigt."
start = 0                      # so viele Halbzüge werden vorgespielt
# side = "black"               # nur wenn abweichend vom Opening

[variations.summary]           # im Aufklapp-Menü links, klappt am Ende automatisch auf
why = "Ein Satz: warum man diese Züge spielt."
my_ideas = ["Lb2 drückt auf f6 und g7 [%cal Gb2f6]"]   # max. 3, kurz, Pfeile zur Endstellung
opponent_ideas = ["Kf7 ist Ziel für Sg5+ [%csl Rg5]"]
continuation = "10...c5 11.Sgf3 Sc6 12.Ke2: ausgeglichenes Endspiel."
```

**Kurz halten:** Man soll lernen, ohne viel zu lesen. `intro` und `why` je ein Satz, Pläne als Stichpunkte
(höchstens 3, je ca. 8 Wörter), das Warum lieber als Pfeil. Pfeile und Felder in den Plänen (`[%cal …]`, `[%csl …]`)
beziehen sich auf die **Endstellung** der Linie und erscheinen auf dem Brett, wenn man über den Plan fährt.

`uv run trainer validate` prüft die Pfeile der Pläne gegen die Endstellung: Der Pfeil muss auf einer Figur der
richtigen Seite beginnen (`my_ideas` = deine Figuren, `opponent_ideas` = die des Gegners), und die Figur muss in diese
Richtung ziehen können (Figuren dazwischen sind erlaubt). Farben: `G` grün = dein Plan, `R` rot = Gegner,
`Y` orange = wichtig, `B` blau.
