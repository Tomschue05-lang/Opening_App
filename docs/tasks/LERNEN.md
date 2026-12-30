# Lernen mit Kapiteln: zwei parallele Tasklisten

Stand 30.12.2026: **alle Tasks Z1 bis Z12 sind fertig ✅.** Der Plan ist mit segudy abgestimmt. **Liste 1 (segudy)** baut die Lernseite, **Liste 2 (Tom)** baut Liste, Opening-Seite und Namen. Beide haben 6 Tasks und 14 Punkte (S = 1, M = 2, L = 3).

## Zielbild
- Start ist nur noch die Liste der Openings. Den Repertoire-Baum gibt es nicht mehr.
- Klick auf ein Opening: Das Brett gleitet einmal von rechts herein (ca. 0,4 s, kein Zoom), dann spielen sich die ersten Züge vor. Daneben Name, ein Satz, großer Knopf „Lernen“, klein darunter Gemischt, Puzzles, Gegen Maia, Konzepte.
- „Lernen“ (`#/lernen/<id>`): links Kapitel und Linien mit einfachen Namen, Brett an derselben Stelle, rechts ein kurzer Satz. Ablauf: zeigen, nachspielen, allein. Danach Partie gegen Maia, dann Vertiefen.
- Alle 126 Openings, je 4 Kapitel, Partie und 7 Linien zum Vertiefen. Die alten Variationen stehen unter dem passenden Kapitel, der Rest unter „Seltene Antworten“.
- Aufbau wie im Prototyp, Schriften, Farben und Pfeile aus der App, in allen vier Designs. Dunkel ist Standard, solange niemand selbst gewählt hat.

Vorlage: `frontend/public/prototyp/` auf `origin/feature/partie-analyse` (`lektion.js`, `lektion.css`, `lektionen.js`, `handlektionen.js`, `weitere.js`, `grund.js`, `gegner.js`). Der Prototyp selbst kommt nicht nach `main`.

## Wer welche Dateien ändert
Keine Datei gehört beiden. Braucht jemand etwas aus der anderen Spalte, wird es in der Übergabe notiert statt selbst geändert.

| Liste 1 (segudy) | Liste 2 (Tom) |
|---|---|
| `content/`, `backend/`, `tests/` | `pages/ListPage.svelte`, neue `pages/OpeningPage.svelte` |
| `pages/LessonPage.svelte` und neue Lektions-Komponenten | `pages/TreePage.svelte` und alle Baum-Teile (löschen) |
| `lib/lessons/`, außer den Dateien rechts | `lib/lessons/extra.ts`, `extra-names.ts` und Tests dazu |
| `components/lesson-layout.css` | `App.svelte`, `AppBar.svelte`, Router, `page-transition.ts` |
| `Board.svelte`, `shapes.ts` | `app.css`, `index.html`, `theme.svelte.ts` |
| `TrainPage.svelte`, `learn-core.ts`, `progress-core.ts`, `backup.ts` | `home-core.ts`, `opening-name.ts`, `e2e/smoke.spec.ts` |

Ausnahme: In Z1 hängt segudy die Lernseite einmal in `App.svelte` ein. Danach gehört die Datei Tom.
Neue e2e-Tests der Lernseite kommen in eine eigene Datei `e2e/lesson.spec.ts` (Liste 1).

## Vertrag zwischen den Listen (kommt mit Z1)
```ts
// frontend/src/lib/lessons/types.ts
export interface LessonPart {
  titel: string; name: string; merk: string;
  wege: string[];                                  // Zugfolgen in SAN, mit Leerzeichen getrennt
  w: Record<string, [string, string]>;             // Satz und Pfeil je eigenem Zug
  fragen: Record<number, [string, string]>;
  falsch: Record<number, Record<string, [string, string?]>>;
  zu?: number;                                     // nur bei Vertiefen: Kapitel 0–3
}
export interface Lesson {
  side: 'w' | 'b'; kapitel: LessonPart[]; vertiefen: LessonPart[];
  partie: [number, string][]; plan: string;
}
export interface ExtraLine {
  id: string;            // Variations-ID
  zu: number | null;     // Kapitel 0–3, null = „Seltene Antworten“
  titel: string;         // einfacher Name
  zuege: string;         // deutsche Notation, steht klein darunter
  weg: string;           // Zugfolge in SAN
  custom: boolean;       // selbst angelegt, eigene Gruppe
}

// frontend/src/lib/lessons/load.ts (lädt die Kapiteltexte erst bei Bedarf)
export function loadLesson(openingId: string): Promise<Lesson | undefined>;

// frontend/src/lib/lessons/extra.ts: in Z1 nur ein Platzhalter, der [] liefert. Tom füllt ihn in Z10.
export function extraLines(opening: Opening, lesson: Lesson): ExtraLine[];

// frontend/src/lib/progress-core.ts, neues Feld im Store, fehlt es in alten Ständen, gilt {}
lessons: Record<string, { parts: number[]; lines: string[] }>;
// parts: 0–3 Kapitel, 4 Partie, ab 5 Vertiefen. lines: IDs gelernter alter Variationen.
export function chaptersDone(store: Pick<Store, 'lessons'>, openingId: string): number; // 0–4
```
Dazu kommen mit Z1: `lib/lessons/reason.ts` (Portierung von `grund.js`, Tom braucht `absicht` für die Namen) und `components/lesson-layout.css` mit den Klassen `lesson-stage`, `lesson-left`, `lesson-board`, `lesson-right`. Opening-Seite und Lernseite nutzen beide dieses Raster, damit das Brett beim Klick auf „Lernen“ stehen bleibt.

---

## Liste 1 (segudy): Lernseite · Branch `feature/lernen-seite`

| ID | Task | Größe | Subagents |
|---|---|---|---|
| Z1 | Gemeinsame Basis | M | 2: `bauer`, `helfer` (Sonnet) |
| Z2 | Ablauf der Lektion als reine Logik | L | 1: `helfer` (Sonnet) |
| Z3 | Brett: Markierungen, Vormachen, Feld anklicken | M | 1: `general-purpose` (Opus) |
| Z4 | Lernseite | L | 1: `helfer` (Sonnet) |
| Z5 | Partie gegen Maia | M | 1: `general-purpose` (Opus) |
| Z6 | Aufräumen und Feinschliff | M | 1: `helfer` (Sonnet) |

**7 Subagents: 2 Opus, 5 Sonnet.** Hauptchat: Opus. Nie mehr als 2 zugleich. Parallel laufen Z2 (Hauptchat) mit Z3 und Z4 (Hauptchat) mit Z5.

**Z1 Gemeinsame Basis** (zuerst, eigener Branch `feature/lernen-basis` von `origin/main`)
- Aus Commit `ec9cb7bd` übernehmen: `content/`, `backend/opening_trainer/content.py`, `custom_lines.py`, `chesscom.py`, `tests/test_content.py`, `tests/test_chesscom.py`, `frontend/src/lib/api.ts`, `frontend/src/lib/trainer.test.ts`, `components/CoachBubble.svelte`, `pages/TrainPage.svelte`. Nicht übernehmen: `prototyp/`, `design-vorschau/`, Handy-App, Partie-Analyse.
- Kapiteltexte nach `lib/lessons/` als TypeScript (`bauer`, Texte unverändert), dazu alles aus dem Vertrag. `frontend/src/lib/lektion.test.ts` aus demselben Commit mitnehmen und umstellen. `reason.ts` und `opponent.ts` (Z5) nach dem neueren Stand auf `origin/feature/partie-analyse`.
- `LessonPage.svelte` als einfache Seite mit Kapitelliste, eingehängt auf `#/lernen/<id>`.
- **Fertig, wenn** 126 Openings je 4 Kapitel und 7 Vertiefungen laden, `uv run trainer validate` fehlerfrei ist, alle Prüfungen grün sind und der Branch gepusht ist. Danach `feature/lernen-seite` davon abzweigen und Tom Bescheid geben.

**Z2 Ablauf der Lektion als reine Logik**
- `lib/lessons/lesson-run.ts` nach `lektion.js`, ohne Svelte und DOM: erst drei neue Züge, dann je zwei, am Ende alles allein. Hilfe nach zwei Fehlern. Ein falscher Zug zeigt seine Folge und geht dann zurück.
- **Fertig, wenn** vitest alle Kapitel aller Openings durchspielt und Fehler, Hilfe, Frage und Abbruch einzeln geprüft sind.

**Z3 Brett**
- `Board.svelte` bekommt optional: Rahmen um die eigene Figur, Zielfeld, rote Ecken für Gefahr, einmal vormachen (hin und zurück), Klick auf ein Feld als Antwort. Pfeile bleiben die der App.
- **Fertig, wenn** Training, Puzzles, Maia und Analyse unverändert aussehen und die Markierungen in allen vier Designs erkennbar sind.

**Z4 Lernseite**
- Links Kapitel und Linien, aufgeklappt ist nur das aktuelle Kapitel. Linien erscheinen, sobald ihr Kapitel sitzt. Danach „Seltene Antworten“ und „Eigene Linien“ (löschen bleibt möglich). Eine alte Variation mit 3 Sternen gilt als gelernt.
- Über dem Brett die Kette der eigenen Züge, rechts Satz und Knopf an fester Stelle. „Verstanden“ nur am Ende eines Häppchens. Tastatur wie im Prototyp (Enter, h, Esc). Fortschritt über `progress.lessons`.
- **Fertig, wenn** ein Kapitel und eine alte Variation von Anfang bis Ende laufen, der Stand das Neuladen übersteht und bei 360 px nichts überläuft.

**Z5 Partie gegen Maia**
- `lib/lessons/opponent.ts` nach `gegner.js` und dem Teil `partie()` aus `lektion.js`: erst Eröffnung nach Häufigkeit, dann Maia mit 1100. Fehlt Maia oder antwortet sie 4 Sekunden nicht, zieht der Ersatz. „Was droht?“ und „Zug zurück“.
- **Fertig, wenn** die Partie mit und ohne Maia bis zum Ende läuft. Der Hauptchat bindet sie in Z4 ein.

**Z6 Aufräumen und Feinschliff**
- Den alten Modus „Neu lernen“ aus `TrainPage.svelte` entfernen, gespeicherte Daten bleiben lesbar. `learn-core.ts` bleibt so weit stehen, wie `OpeningActions.svelte` es noch braucht. Der Rest fällt beim Zusammenführen weg, denn diese Komponente löscht Tom. Backup und Import mit `lessons` testen.
- `unslop` auf der Lernseite wirklich durchgehen, Firefox prüfen, `e2e/lesson.spec.ts`.
- **Fertig, wenn** alle Prüfungen und e2e grün sind.

---

## Liste 2 (Tom): Liste, Opening-Seite, Namen · Branch `feature/lernen-liste`

| ID | Task | Größe | Subagents |
|---|---|---|---|
| Z7 | Opening-Seite mit einfliegendem Brett | L | 1: `helfer` (Haiku) |
| Z8 | Liste als Start, Baum entfernen | L | 2: `general-purpose` (Sonnet), `helfer` (Haiku) |
| Z9 | Dunkel als Standard | S | 0 |
| Z10 | Alte Variationen zuordnen (braucht Z1) | M | 1: `helfer` (Haiku) |
| Z11 | Einfache Namen (braucht Z1) | L | 1: `general-purpose` (Opus) |
| Z12 | Kapitel auf der Kachel, Tests, Feinschliff | M | 2: `general-purpose` (Sonnet), `helfer` (Haiku) |

**7 Subagents: 1 Opus, 2 Sonnet, 4 Haiku.** Hauptchat: Opus. Nie mehr als 2 zugleich. Z7 bis Z9 brauchen die Basis nicht, Tom kann also sofort anfangen. Parallel laufen Z10 (Hauptchat) mit Z11 (Opus schreibt die 168 Namen).

**Z7 Opening-Seite**
- Neue `OpeningPage.svelte` auf `#/o/<id>` nach dem Zielbild. Züge aus `line`, Satz aus `description`, Brett ist `Board.svelte` ohne Änderung daran. Bei reduzierter Bewegung steht alles sofort da. „Schwachstellen“ nur, wenn es welche gibt.
- Toms Stand `2026-12-24/liste-und-gold` (`ListOpeningPage.svelte`) wird davon abgelöst; Brauchbares daraus darf übernommen werden.
- Bis Z1 da ist, eigenes Raster. Danach auf `lesson-layout.css` umstellen.
- **Fertig, wenn** das Brett einmal einfliegt, die Züge laufen und das Brett beim Wechsel zu „Lernen“ nicht springt.

**Z8 Liste als Start, Baum entfernen**
- `#/` zeigt die Liste, der Umschalter „Baum/Liste“ fällt weg. `#/liste` und `#/z/…` führen zur Liste, `#/o/<id>/v/<vid>` funktioniert weiter (Insights und Schwachstellen nutzen es).
- Löschen, sobald nichts mehr darauf zugreift: `TreePage`, `TreeBoard`, `TreeCard`, `TreeSearch`, `VariationList`, `OpeningActions`, `tree-*`, `branch-line` und ihre Tests. Weiter genutzte Helfer wie `shortName` nach `opening-name.ts` verschieben.
- Die Suche der Liste findet auch Variationen (Titel, Buchname) und führt dann zum Opening.
- **Fertig, wenn** `npm run knip` nichts Ungenutztes meldet und alle alten Adressen ankommen.

**Z9 Dunkel als Standard**
- Ohne eigene Wahl gilt Dunkel statt der Systemeinstellung (`index.html`, `theme.svelte.ts`, `app.css`). Eine gespeicherte Wahl bleibt.
- **Fertig, wenn** beim Laden nichts hell aufblitzt.

**Z10 Alte Variationen zuordnen**
- Vorher `origin/feature/lernen-basis` in den Branch mergen. `extraLines` in `lib/lessons/extra.ts` füllen: Eine Variation gehört zu dem Kapitel, mit dem sie die meisten Anfangszüge teilt. Bei Gleichstand `null`. Steckt eine Linie schon in einem Kapitel oder einer Vertiefung, fällt sie weg.
- Richtwert vor dem Entfernen der Doppelten: 3210 Variationen, 2240 eindeutig, 970 nicht. 5 weitere spielen die andere Farbe und kommen nicht in die Liste.
- **Fertig, wenn** ein Test alle 126 Openings prüft und keine Variation unbemerkt verschwindet.

**Z11 Einfache Namen**
- Automatisch: Der erste abweichende Zug wird zum Namen („Er greift deinen Läufer an“), mit `absicht` aus `reason.ts`. Höchstens 6 Wörter, keine Notation, innerhalb eines Kapitels eindeutig.
- Von Hand in `extra-names.ts` (Opus): die 168 Variationen von Caro-Kann, Italian, London, Scandinavian, Vienna, French, Scotch und Ruy Lopez. Jeder Name muss zur Stellung passen.
- **Fertig, wenn** Tests Länge, Eindeutigkeit und fehlende Notation prüfen und Tom eine Stichprobe von 40 Namen gesehen hat.

**Z12 Kapitel auf der Kachel, Tests, Feinschliff**
- Kachel zeigt „2/4 Kapitel“ über `chaptersDone`, Gold wie bisher. Baum-Tests in `smoke.spec.ts` durch Tests für Liste und Opening-Seite ersetzen.
- `unslop` auf Liste und Opening-Seite durchgehen, Firefox und 360 px prüfen.
- **Fertig, wenn** alle Prüfungen und e2e grün sind.

---

## Git: so kommt alles zusammen
```
origin/main ──┬── feature/lernen-basis (Z1) ── feature/lernen-seite (Z2–Z6) ──┐
              │              └────── merge vor Z10 ──────┐                    ├── vorschau/<datum> ── PR ── main
              └── feature/lernen-liste (Z7–Z9) ──────────┴── (Z10–Z12) ───────┘
```
1. Jeder arbeitet nur auf seinem Branch, in einem eigenen Worktree. Nach jeder Task ein Commit und Push, sobald die Prüfungen grün sind.
2. `feature/lernen-basis` ändert nach Z1 niemand mehr. Fehlt etwas im Vertrag, sprecht ihr euch ab. Dann ändert es segudy dort, und beide mergen erneut.
3. Sind beide Listen fertig, führt **segudy** zusammen: `vorschau/<datum>` von `origin/main`, erst `feature/lernen-seite`, dann `feature/lernen-liste` mergen. Kein Rebase, kein Squash, sonst erkennt Git die gemeinsame Basis nicht wieder.
4. Reste löschen, die erst jetzt niemand mehr nutzt (`learn-core.ts`, `npm run knip` zeigt sie). Dann laufen auf dem Vorschau-Branch alle Prüfungen und e2e, dann kommt die Vorschau auf Port 8000. Beide schauen sie an: ein Kapitel, eine alte Linie, eine Partie, Zurück-Taste, vier Designs.
5. Nach der Freigabe ein Pull Request nach `main` und `gh pr merge --merge`, sobald die Pflichtprüfungen grün sind. Danach werden die drei Feature-Branches gelöscht.
6. Anforderungen (3.1, 3.2, 4.10, 10.16) und TASKS werden auf `feature/doku-lernen` nachgezogen und im selben Durchgang gemergt.

Die nicht committeten Änderungen in segudys Hauptordner gehören nicht dazu. Sie bleiben liegen und kommen später auf einen eigenen Branch.

## Prüfungen vor jedem Push
- Wurzel: `uv run ruff check . && uv run ruff format --check . && uv run mypy backend && uv run pytest -n 3 && uv run trainer validate`
- `frontend/`: `npm run lint && npm run format:check && npm run knip && npm run check && npm test -- --maxWorkers=3 && npm run build`. Einige Tests brauchen das laufende Backend, siehe `.github/workflows/ci.yml`.
- `npm run e2e` startet einen eigenen Server mit leeren Daten. Prüfskripte nie gegen Port 8000 laufen lassen, sie können den echten Lernstand überschreiben.

## Startprompts
**Segudy, neuer Chat in `Opening_App`, Modell Opus:**
```text
Setz Liste 1 (Z1 bis Z6) aus docs/tasks/LERNEN.md um. Die Datei liegt auf GitHub:
git fetch, dann git show origin/feature/doku-lernen:docs/tasks/LERNEN.md
Lies sie ganz, dazu CLAUDE.md und die Anforderungen 4 und 10. Der Plan ist freigegeben, du musst mich nicht noch einmal fragen.

- Arbeite in einem eigenen Worktree. Im Hauptordner liegen nicht committete Änderungen, die fasst du nicht an.
- Fang mit Z1 auf feature/lernen-basis an und push es, sobald die Prüfungen grün sind. Sag mir dann sofort Bescheid, denn Tom wartet darauf. Danach geht es auf feature/lernen-seite weiter.
- Nimm Subagents und Modelle genau wie in der Tabelle, höchstens 2 gleichzeitig. Gib jedem die nötigen Regeln und Dateien mit. Prüf ihre Ergebnisse selbst am Diff.
- Ändere nur die Dateien aus der Spalte „Liste 1“. Brauchst du etwas aus Toms Spalte, schreib es in die Übergabe.
- Halte dich beim Ablauf und bei den Texten an den Prototyp, bei Farben, Schriften und Pfeilen an die App.
- Nach jeder Task: Prüfungen, Commit, Push, zwei Sätze Stand an mich. Dann direkt weiter mit der nächsten.
- Nicht nach main mergen. Halte nur an, wenn eine Entscheidung fehlt, die nur ich treffen kann.

Am Ende: Vorschau aus deinem Worktree auf Port 8000, dazu eine Übergabe mit dem, was fertig ist, was offen ist und was Tom wissen muss.
```

**Tom, neuer Chat in `Opening_App`, Modell Opus:**
```text
Setz Liste 2 (Z7 bis Z12) aus docs/tasks/LERNEN.md um. Die Datei liegt auf GitHub:
git fetch, dann git show origin/feature/doku-lernen:docs/tasks/LERNEN.md
Lies sie ganz, dazu CLAUDE.md und die Anforderungen 3 und 10. Der Plan ist freigegeben, du musst mich nicht noch einmal fragen.

- Arbeite in einem eigenen Worktree auf feature/lernen-liste, abgezweigt von origin/main.
- Fang sofort mit Z7 bis Z9 an, sie brauchen nichts von segudy. Vor Z10 holst du origin/feature/lernen-basis per Merge in deinen Branch. Gibt es den Branch noch nicht, sag mir Bescheid und warte. Bau die Basis nicht selbst nach.
- Nimm Subagents und Modelle genau wie in der Tabelle, höchstens 2 gleichzeitig. Fehlt der Agent helfer, nimm general-purpose mit model haiku. Gib jedem die nötigen Regeln und Dateien mit. Prüf ihre Ergebnisse selbst am Diff.
- Ändere nur die Dateien aus der Spalte „Liste 2“. Brauchst du etwas aus segudys Spalte, schreib es in die Übergabe.
- Das Brett fliegt genau einmal von rechts herein, ohne Zoom. Danach bewegen sich nur noch die Figuren.
- Zeig mir in Z11 40 Namen als Stichprobe, bevor du die Task abschließt.
- Nach jeder Task: Prüfungen, Commit, Push, zwei Sätze Stand an mich. Dann direkt weiter mit der nächsten.
- Nicht nach main mergen. Halte sonst nur an, wenn eine Entscheidung fehlt, die nur ich treffen kann.

Am Ende: Vorschau aus deinem Worktree auf Port 8000, dazu eine Übergabe mit dem, was fertig ist, was offen ist und was segudy wissen muss.
```

**Zusammenführen, wenn beide fertig sind (segudy, neuer Chat, Modell Opus, 1 Subagent `helfer` für die Prüfungen):**
```text
Führ die beiden Lernen-Branches zusammen, wie es in docs/tasks/LERNEN.md unter „Git“ steht:
git fetch, dann git show origin/feature/doku-lernen:docs/tasks/LERNEN.md

- Eigener Worktree, Branch vorschau/<heutiges Datum> von origin/main. Erst origin/feature/lernen-seite mergen, dann origin/feature/lernen-liste. Kein Rebase, kein Squash.
- Lös Konflikte so, dass beide Funktionen erhalten bleiben. Bei einem Widerspruch im Design frag mich.
- Lies beide Übergaben und arbeite offene Punkte zwischen den Listen ab.
- Lass alle Prüfungen und e2e laufen. Spiel danach im Browser den ganzen Weg durch: Liste, Opening, Lernen, ein Kapitel, eine alte Linie, Partie, zurück. Nutze dafür den e2e-Server, nicht Port 8000.
- Zieh Anforderungen und TASKS auf feature/doku-lernen nach und merge den Branch mit.
- Zeig mir die Vorschau auf Port 8000 und warte auf mein Okay. Erst dann Pull Request nach main, mergen, sobald die Pflichtprüfungen grün sind, und die drei Feature-Branches löschen.
- Lass die Worktrees stehen, das Entfernen lässt VS Code abstürzen.
```
