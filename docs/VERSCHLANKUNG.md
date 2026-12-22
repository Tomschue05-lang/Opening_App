# Verschlankung: App auf das Nötige kürzen, Tab für Tab

Stand: 21.12.2026 · Status: ✅ umgesetzt · 🟡 teilweise · ⬜ offen · ❓ Entscheidung des Nutzers nötig

## Systemprompt für die Umsetzung

> Du bist Claude Code im Repo Opening-Trainer. Diese Datei ist die Arbeitsliste für die Verschlankung der App. Der Nutzer hat sie Tab für Tab mit dir festgelegt; sie ist verbindlich und hat Vorrang vor älteren Aussagen in `docs/ANFORDERUNGEN.md` und `docs/anforderungen/`, wo sie ihnen widerspricht.
>
> **Ziel:** Die App wird schlanker. Was hier als „entfernen“ steht, wird aus dem Repo gelöscht (Markup, CSS, Logik, Tests, tote Imports, nicht mehr erreichbare Routen und Helfer), nicht nur ausgeblendet. Was bleibt, rückt nach und wird neu ausgerichtet, damit keine Lücken entstehen.
>
> **So arbeitest du die Liste ab:**
> 1. Lies `CLAUDE.md`, die Abschnitte der Anforderungen, die ein Eintrag nennt, und die genannten Dateien. Prüfe mit `grep`, ob eine zu löschende Funktion noch anderswo benutzt wird, bevor du sie löschst.
> 2. Arbeite die Tabs in der Reihenfolge dieser Datei ab, innerhalb eines Tabs die Einträge von oben nach unten. Einträge mit ❓ setzt du erst um, wenn der Nutzer entschieden hat; frag dann gezielt.
> 3. Ein Branch pro Tab: `feature/v<nr>-<tab>` vom aktuellen `origin/main` (z. B. `feature/v1-openings`). Nie auf `main` committen, nicht eigenmächtig mergen.
> 4. Regeln aus `CLAUDE.md` gelten weiter: Antworten auf Deutsch, Größen in `rem`, Farben und Schriften aus `frontend/src/app.css`, Design nach `docs/anforderungen/design.md`, Design-Skills nutzen, Subagenten nach dem dort beschriebenen Ablauf (Sonnet setzt um, `helfer`/Haiku testet, baut, prüft).
> 5. Nach jedem Tab: `cd frontend && npm test && npm run check && npm run lint && npm run knip && npm run build` (`knip` findet übrig gebliebenen toten Code), bei Inhaltsänderungen `uv run trainer validate`. Vorschau auf Port 8000 aktualisieren und dem Nutzer zeigen, bevor committet wird.
> 6. Danach den Status hier auf 🟡 (auf Feature-Branch) bzw. ✅ (in `main`) setzen und die betroffenen Anforderungen (gesammelt auf diesem Doku-Branch `feature/doku-verschlanken`) nachziehen: Abgelöstes als „abgelöst durch Verschlankung V<nr>“ kennzeichnen, nicht stillschweigend stehen lassen.
> 7. Neue Wünsche des Nutzers zu weiteren Tabs trägst du unten im passenden Abschnitt ein, im selben Format.

## Reihenfolge der Tabs

Heute (aus [AppBar.svelte](../frontend/src/components/AppBar.svelte)): **Openings · Wiederholen · Perfektionieren · Puzzles · Gegen Maia · Insights**.
Besprochen wird in dieser Reihenfolge. ❓ Die Reihenfolge der Tabs und was in welchem Tab liegt, kann sich in dieser Runde noch ändern; das wird am Ende festgehalten (Abschnitt „Tab-Folge“).

---

## V1 · Tab „Openings“ (Startseite `#/`) ✅ (V1.1, V1.2; V1.3 offen)

**Zweck (Nutzer, 21.12.2026):** Die Startseite dient nur dazu, ein Opening zu **suchen**, das man lernen oder zu dem man Puzzles machen will. Kennzahlen und Einstiege in andere Modi gehören nicht hierher.

### V1.1 KPI-Leiste entfernen ✅
- Die gesamte obere Leiste mit den vier Feldern **„Heute fällig“, „Weiter mit“, „Opening-Elo“, „Neu lernen“** fällt weg, komplett und aus dem Repo.
- Betroffen in [Home.svelte](../frontend/src/pages/Home.svelte):
  - Markup `<section class="kpis">…</section>`,
  - CSS `.kpis`, `.kpi*`, `.trend*` und die Media-Query-Regeln dazu (760px, reduzierte Bewegung),
  - Script: `today`, `resume`, `resumeOpening`, `resumeTitle` samt `$effect`, `learnN`, `trendText`, Imports `todaySummary`, `learnOffer`.
- Danach nicht mehr benutzte Helfer löschen, wenn `grep` keine weiteren Nutzer findet (Stand 21.12.: nur Home.svelte und die eigenen Tests):
  - `todaySummary` und Typ `Today` in [home-core.ts](../frontend/src/lib/home-core.ts) plus `describe('todaySummary')` in `home-core.test.ts`; prüfen, ob `lastPlayedVariation` dann noch gebraucht wird,
  - `learnOffer` in [learn-core.ts](../frontend/src/lib/learn-core.ts) plus seine Tests in `learn-core.test.ts`.
- **Nicht** entfernen: die Funktionen dahinter. Wiederholen (`#/review`, eigener Tab), Rating-Seite (`#/rating`, über „Gegen Maia“) und „Neu lernen“ (`#/lernen/<id>`, Button auf der Opening-Seite) bleiben erreichbar; über sie wird bei ihren Tabs entschieden.

### V1.2 Rest der Seite nachrücken und neu ausrichten ✅
- Werkzeugzeile (Suche, Filter Alle/Weiß/Schwarz) wird die oberste Zeile; das Kachelraster rückt direkt darunter.
- Abstände oben neu setzen, damit die Seite ohne die Leiste nicht leer oder verrutscht wirkt: Suche als klarer Einstieg oben, bündig mit dem Raster (gleiche linke und rechte Kante). Ab Desktop scrollt weiter nur das Raster.
- Mit den Design-Skills prüfen und eine Vorschau zeigen (hell und dunkel, Breiten 375 / 768 / 1280 / 1440).
- Umgesetzt 21.12.2026: Leiste samt `todaySummary`, `lastPlayedVariation`, `learnOffer`, `newCount` und Tests gelöscht; Werkzeugzeile oben, bündig mit dem Raster; Vorschau bei 1440/1024/768/375 geprüft.

### V1.3 Offene Fragen zum Tab ❓
- Button **„Alle gemischt üben“** rechts in der Werkzeugzeile: bleibt er, oder passt er nach der neuen Zweckbestimmung (nur suchen) nicht mehr auf die Startseite?
- Zeigen die Kacheln weiter „x fällig“ und `gelöst/gesamt` mit Balken, oder wird auch die Kachel schlanker?

### Anforderungen nachziehen (Doku-Branch)
- `docs/anforderungen/seiten-und-modi.md` 3.1: KPI-Leiste als abgelöst kennzeichnen, neue Zweckbestimmung eintragen.
- 4.x „Die Startseite zeigt, wie viele Linien heute fällig sind“: abgelöst; Fälligkeit nur noch im Tab „Wiederholen“ (und ggf. Kachel, je nach V1.3).
- `docs/anforderungen/design.md` / `docs/DESIGN.md`: KPI-Leiste der Startseite (J4) als abgelöst kennzeichnen.

---

## V2 · Tab „Wiederholen“ (`#/review`) ⬜
_Noch nicht besprochen._

## V3 · Tab „Perfektionieren“ (`#/perfect`) ⬜
_Noch nicht besprochen._

## V4 · Tab „Puzzles“ (`#/puzzles`) ⬜
_Noch nicht besprochen._

## V5 · Tab „Gegen Maia“ (`#/play`, `#/rating`) ⬜
_Noch nicht besprochen._

## V6 · Tab „Insights“ (`#/insights`) ⬜
_Noch nicht besprochen._

## Tab-Folge und Zuordnung ❓
**Entschieden (Tom, 21.12.2026):** Hauptleiste **Openings · Train · Tools · Insights** (gleiche Komponente). Train: Perfektionieren, Puzzles. Tools: Gegen Maia, Analyse. **Wiederholen entfällt.** Openings: ohne „Alle gemischt üben“ (V1.3 entschieden), Kacheln ohne Fälligkeit. Meisterung: einmal fehlerfrei im Perfektionieren = dauerhaft Gold; Perfektionieren zeigt nur Ungemeistertes, bei allem gemeistert wieder alles; goldene Opening-Kachel, wenn alle Varianten gemeistert sind. Umsetzung: Tasks W1–W4 in TASKS.md.
