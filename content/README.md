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
# position = "1.d4 d5 2.Bf4"    # optional: Platz im Repertoire-Baum (siehe unten)
# parent = "sicilian"          # nur bei Unter-Openings: id des Eltern-Openings
# parent_group = "anti"        # Gruppe des Eltern-Openings, in der es erscheint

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
# quiz = "Wohin springt dein Sg3? [%cal Gg3f5]"   # optional: Plan-Quiz am Ende der Linie (siehe unten)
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

**Unter-Openings:** Hat eine Variation selbst viele Linien (z. B. die Alapin unter Sizilianisch), bekommt sie einen
eigenen Ordner mit `parent` und `parent_group`. Sie erscheint dann als eigene Kachel auf der Startseite („Teil von …“)
und auf der Seite des Eltern-Openings als Eintrag in der genannten Gruppe. Die Seite (`side`) darf abweichen:
Sizilianisch lernt man mit Schwarz, die Alapin mit Weiß. Nur eine Ebene ist erlaubt.

`uv run trainer validate` prüft die Pfeile der Pläne gegen die Endstellung: Der Pfeil muss auf einer Figur der
richtigen Seite beginnen (`my_ideas` = deine Figuren, `opponent_ideas` = die des Gegners), und die Figur muss in diese
Richtung ziehen können (Figuren dazwischen sind erlaubt). Farben: `G` grün = dein Plan, `R` rot = Gegner,
`Y` orange = wichtig, `B` blau.

**Plan-Quiz (`quiz`, optional):** Am Ende der Linie zeichnet man zuerst selbst einen Pfeil (Rechtsklick), dann zeigt die App den Plan.
Das Feld ist ein kurzer Fragesatz (höchstens ca. 14 Wörter, die Lösung nicht verraten) mit der Lösung als `[%cal …]`, genau wie bei den Plänen
(Pfeile zur **Endstellung**, von einer Figur deiner Seite). Richtig ist ein gezeichneter Pfeil mit gleichem Start- und Zielfeld wie ein
Lösungspfeil; mehrere Lösungspfeile (`[%cal Gb7b5,Ge7e6]`) sind alle richtig. Nur eindeutige, typische Pläne wählen (Läufer auf die Diagonale,
Bauernhebel, Springer auf ein Vorpostenfeld). `validate` prüft Frage, Pfeil und Endstellung; das Quiz erscheint nur im normalen Training einer Linie.

### Platz im Repertoire-Baum (`position`)

Im Baum auf der Startseite steht ein Opening dort, wo die gemeinsamen Züge aller seiner Variationen enden (Caro-Kann
nach 1.e4 c6). Bei Aufbau-Systemen ist das zu früh: Alle Londoner Linien haben nur 1.d4 gemeinsam. Dann legt
`position = "1.d4 d5 2.Bf4"` die Stellung fest, unter der man das Opening im Baum findet. Mindestens eine Variation muss
mit diesen Zügen beginnen, sonst meldet `validate` einen Fehler. Jeder Platz gehört genau einem Opening:
Gibt es eine Eröffnung für Weiß und für Schwarz, steht die zweite Sicht einen Zug tiefer. Auf Training und Statistik hat die Angabe keinen Einfluss.

## overview.md: die Übersichtsseite

Jedes Opening hat eine `overview.md`. Sie erscheint auf der Opening-Seite als erster Eintrag „Übersicht“ und
erklärt Konzepte, Bauernhebel, wichtige Felder, Stärken, Schwächen, langfristige Chancen und Risiken.
Erlaubt ist einfaches Markdown: `## Abschnitt`, `### Unterabschnitt`, Absätze, Listen mit `- `,
`**fett**`, `*kursiv*` und `> Merksatz` (erscheint hervorgehoben).

Diagramme stehen als eigener Block im Text und erscheinen rechts neben ihrem Abschnitt:

````markdown
```brett
züge: 1.e4 e5 2.Nc3 Nf6 3.f4
pfeile: [%cal Gf4e5,Rd8h4] [%csl Ye5]
text: Bildunterschrift
seite: schwarz
```
````

- `züge`: SAN ab der Grundstellung (englisch, wie in der PGN). Der letzte Zug wird hervorgehoben.
- `pfeile`: `G` grün = Figur deiner Seite, `R` rot = Figur des Gegners, `Y` orange / `B` blau = beliebig.
  `validate` prüft, dass jeder Pfeil auf einer passenden Figur beginnt und die Figur in diese Richtung ziehen kann.
- `seite`: Blickrichtung, Standard ist die Seite des Openings.

## stats.json: meistgespielte Züge

`uv run trainer stats [id …]` lädt aus der Lichess-Eröffnungsdatenbank (JSON-API), was ab der gemeinsamen
Anfangsstellung aller Variationen eines Openings gespielt wird: die häufigsten Züge und die acht häufigsten Linien
(6 Halbzüge) mit Siegen für Weiß, Remis und Siegen für Schwarz. Ohne Umgebungsvariable `LICHESS_TOKEN` werden
Meisterpartien verwendet; mit einem Lichess-API-Token die Online-Partien (Blitz bis Klassisch, Elo 1600 bis 2200).
Mit `stats_from = "1.e4 e5 2.Nc3 Nf6 3.f4"` in der `opening.toml` lässt sich die Ausgangsstellung festlegen
(z. B. ab dem Gambitzug). Die Datei wird erzeugt, nicht von Hand gepflegt. Nach neuen Variationen den Befehl erneut ausführen.
