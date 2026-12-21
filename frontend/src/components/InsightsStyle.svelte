<script lang="ts">
  // Tab „Spielweise“ (L13): Bauernstruktur und Entwicklung (L8), Zeit (L8). Struktur und Zeit kommen aus den Partien
  // selbst, brauchen also keine Engine-Analyse (nur die Fehlerquote in Zeitnot).
  import type { InsightFilters } from '../lib/insights-filters';
  import {
    COLOR_NAME,
    featureRows,
    fmtPoints,
    fmtSeconds,
    fmtShare,
    hasDevelopment,
    hasStructure,
    hasTime,
    patternsApi,
    PHASE_LABEL,
    PHASES,
    pressureText,
    trend,
    TREND_MARK,
    type DevelopmentResponse,
    type StructureResponse,
    type TimeResponse,
  } from '../lib/insights-patterns';
  import { fmtPct, isThin } from '../lib/insights-core';
  import InsightsLoad from './InsightsLoad.svelte';
  import StatTable, { type Cell } from './StatTable.svelte';

  let { filters, reload = 0 }: { filters: InsightFilters; reload?: number } = $props();

  const n = (v: number) => v.toLocaleString('de-DE');
  const dcell = (d: number | null): Cell => ({ t: fmtPoints(d), tone: trend(d), mark: TREND_MARK[trend(d)] });
  const scoreCell = (games: number, score: number | null): Cell => ({
    t: fmtPct(score),
    sub: games ? `n ${n(games)}${isThin(games) ? ', wenige' : ''}` : undefined,
  });
  const diffOf = (a: number | null, b: number | null) => (a == null || b == null ? null : a - b);

  const featRows = (s: StructureResponse) =>
    featureRows(s).map((f) => ({
      thin: isThin(f.me.games),
      cells: [{ t: f.label }, scoreCell(f.me.games, f.me.score), scoreCell(f.me.games_without, f.me.score_without), dcell(f.me.score_diff)],
    }));
  const typeRows = (s: StructureResponse) =>
    s.types.map((t) => ({
      thin: isThin(t.games),
      cells: [{ t: t.label, sub: `mit ${COLOR_NAME[t.color] ?? t.color}` }, scoreCell(t.games, t.score)],
    }));
  const devRows = (d: DevelopmentResponse) =>
    d.compare.map((c) => ({
      thin: isThin(c.with.games),
      cells: [
        { t: c.label },
        scoreCell(c.with.games, c.with.score),
        scoreCell(c.without.games, c.without.score),
        dcell(diffOf(c.with.score, c.without.score)),
      ],
    }));
  const classRows = (d: DevelopmentResponse) =>
    d.by_class.filter((c) => c.games > 0).map((c) => ({ thin: isThin(c.games), cells: [{ t: c.label }, scoreCell(c.games, c.score)] }));
  const phaseRows = (t: TimeResponse) =>
    PHASES.map((p) => ({
      cells: [
        { t: PHASE_LABEL[p] },
        { t: n(t.phases[p]?.moves ?? 0) },
        { t: fmtSeconds(t.phases[p]?.avg_seconds_per_move) },
        { t: fmtShare(t.phases[p]?.share) },
      ],
    }));
  const pressRows = (t: TimeResponse) =>
    (
      [
        ['In Zeitnot', t.pressure.pressure],
        ['Sonst', t.pressure.normal],
      ] as const
    ).map(([l, p]) => ({
      thin: isThin(p.moves),
      cells: [{ t: l }, { t: n(p.moves) }, { t: fmtShare(p.error_rate, 1) }, { t: fmtShare(p.blunder_rate, 1) }],
    }));
</script>

<div class="sty">
  <section aria-labelledby="str-h">
    <h3 id="str-h">Bauernstruktur</h3>
    <InsightsLoad load={(s) => patternsApi.structure(filters, s)} {reload} rows={4}>
      {#snippet children(s)}
        {#if !hasStructure(s)}
          <p class="hint">Noch keine Stellungen um Zug 10 bis 15 für diese Filter. Mehr Partien laden oder Filter lockern.</p>
        {:else}
          <p class="sub">Beim Verlassen des Buchs, eigene Partien: Score mit und ohne Merkmal (Gesamt {fmtPct(s.score)}).</p>
          <div class="two">
            {#if featRows(s).length}<StatTable
                caption="Struktur-Merkmale"
                cols={['Merkmal', 'Mit', 'Ohne', 'Unterschied']}
                rows={featRows(s)}
              />{/if}
            {#if s.types.length}<StatTable caption="Strukturtypen" cols={['Typ', 'Score']} rows={typeRows(s)} />{/if}
          </div>
        {/if}
      {/snippet}
    </InsightsLoad>
  </section>

  <section aria-labelledby="dev-h">
    <h3 id="dev-h">Entwicklung</h3>
    <InsightsLoad load={(s) => patternsApi.development(filters, s)} {reload} rows={3}>
      {#snippet children(d)}
        {#if !hasDevelopment(d)}
          <p class="hint">Noch keine Partien mit Entwicklungsdaten.</p>
        {:else}
          <p class="sub">
            Erste 20 Züge: Rochade in {fmtShare(d.me.castled_share)} deiner Partien bis Zug 15, Damenausflug in {fmtShare(
              d.me.early_queen_share,
            )}.
          </p>
          <div class="two">
            <StatTable caption="Entwicklung: Score" cols={['Merkmal', 'Mit', 'Ohne', 'Unterschied']} rows={devRows(d)} />
            {#if classRows(d).length}<StatTable caption="Score nach Entwicklungstempo" cols={['Tempo', 'Score']} rows={classRows(d)} />{/if}
          </div>
        {/if}
      {/snippet}
    </InsightsLoad>
  </section>

  <section aria-labelledby="time-h">
    <h3 id="time-h">Zeit</h3>
    <InsightsLoad load={(s) => patternsApi.time(filters, s)} {reload} rows={4}>
      {#snippet children(t)}
        {#if !hasTime(t)}
          <p class="hint">Keine Partien mit Uhrzeiten für diese Filter. Daily-Partien zählen nicht.</p>
        {:else}
          <p class="sub">
            Dein Zeitverbrauch in {n(t.games_with_clock)} Partien. Im Buch brauchst du Ø {fmtShare(t.book.avg_share_of_base, 1)} der Grundzeit
            ({fmtSeconds(t.book.avg_seconds_per_move)} je Zug).
          </p>
          <div class="two">
            <StatTable caption="Zeit je Phase" cols={['Phase', 'Züge', 'Ø je Zug', 'Anteil']} rows={phaseRows(t)} />
            <StatTable
              caption="Fehler je Zug, Zeitnot ({pressureText(t.threshold)})"
              cols={['Zeit', 'Züge', 'Fehler', 'Patzer']}
              rows={pressRows(t)}
            />
          </div>
          <p class="foot">
            Partien mit Zeitnot: Score {fmtPct(t.time_trouble_games.with.score)} (n {n(t.time_trouble_games.with.games)}), sonst {fmtPct(
              t.time_trouble_games.without.score,
            )} (n {n(t.time_trouble_games.without.games)}). Auf Zeit verloren: {n(t.timeouts.lost)} von {n(t.timeouts.losses)} Niederlagen ({fmtShare(
              t.timeouts.lost_share_of_losses,
            )}). Fehler: Fehler und Patzer je Zug, braucht die Engine-Analyse.
          </p>
        {/if}
      {/snippet}
    </InsightsLoad>
  </section>
</div>

<style>
  .sty {
    display: flex;
    flex-direction: column;
    gap: var(--s-6);
    min-width: 0;
  }
  h3 {
    margin: 0 0 var(--s-2);
    font-size: var(--t-m);
  }
  .sub,
  .foot {
    margin: 0 0 var(--s-3);
    font-size: var(--t-s);
    color: var(--mute);
  }
  .foot {
    margin: var(--s-3) 0 0;
    font-size: var(--t-xs);
  }
  .hint {
    margin: 0;
    font-size: var(--t-s);
  }
  .two {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--s-5) var(--s-6);
    align-items: start;
  }
  @media (max-width: 1023px) {
    .two {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
