<script lang="ts">
  // Tab „Taktik“ (L13): Motive, die ich verpasst oder zugelassen habe (L6), und Endspiele je Typ (L7).
  // Beides braucht die Engine-Analyse; ohne sie ein Hinweis mit Link zum Tab „Engine-Analyse“.
  import type { InsightFilters } from '../lib/insights-filters';
  import {
    barWidth,
    endgameLabel,
    endgameRows,
    fmtPer100,
    fmtPoints,
    fmtRate,
    maxPer100,
    motifRows,
    patternsApi,
    trend,
    TREND_MARK,
    type EndgamesResponse,
    type TacticsResponse,
  } from '../lib/insights-patterns';
  import { fmtPct } from '../lib/insights-core';
  import InsightsLoad from './InsightsLoad.svelte';
  import StatTable, { type Cell } from './StatTable.svelte';

  let { filters, reload = 0, onanalysis }: { filters: InsightFilters; reload?: number; onanalysis: () => void } = $props();

  const lists = (t: TacticsResponse) => {
    const missed = motifRows(t, 'missed');
    const allowed = motifRows(t, 'allowed');
    return { missed, allowed, max: maxPer100(missed, allowed) };
  };
  const diff = (d: number | null): Cell => ({ t: fmtPoints(d), tone: trend(d), mark: TREND_MARK[trend(d)] });
  const rate = (r: { n: number; rate: number | null; low_n: boolean }): Cell => ({
    t: fmtRate(r),
    sub: r.n ? `n ${r.n}${r.low_n ? ', wenige' : ''}` : undefined,
  });
  const endRows = (e: EndgamesResponse) =>
    endgameRows(e.types).map((r) => ({
      thin: r.low_n,
      cells: [
        { t: endgameLabel(r.type) },
        { t: String(r.games), sub: r.games && r.low_n ? 'wenige Partien' : undefined },
        { t: fmtPct(r.score) },
        diff(r.vs_overall),
        rate(r.conversion),
        rate(r.holding),
      ],
    }));
</script>

{#snippet noAnalysis()}
  <p class="hint">
    Dafür muss die Engine deine Partien erst prüfen. <button type="button" class="link" onclick={onanalysis}>Zur Engine-Analyse</button>
  </p>
{/snippet}

<div class="tac">
  <section aria-labelledby="tac-h">
    <h3 id="tac-h">Taktische Motive</h3>
    <InsightsLoad load={(s) => patternsApi.tactics(filters, s)} {reload} rows={5}>
      {#snippet children(t)}
        {@const l = lists(t)}
        {#if !t.games}
          {@render noAnalysis()}
        {:else if !l.missed.length && !l.allowed.length}
          <p class="hint">In {t.games} analysierten Partien keine Motive gefunden. Weitere Partien analysieren oder Filter lockern.</p>
        {:else}
          <p class="sub">Eigene Züge, je 100 Partien ({t.games.toLocaleString('de-DE')} analysiert)</p>
          <div class="cols">
            {#each [{ k: 'Verpasst', d: 'Das Motiv lag auf dem Brett, du hast es nicht gespielt.', rows: l.missed, c: 'm' }, { k: 'Zugelassen', d: 'Dein Zug hat dem Gegner das Motiv erlaubt.', rows: l.allowed, c: 'a' }] as col (col.k)}
              <div class="list">
                <h4>{col.k}</h4>
                <p class="d">{col.d}</p>
                {#if col.rows.length}
                  <ul>
                    {#each col.rows as r (r.key)}
                      <li>
                        <span class="nm">{r.label}</span>
                        <span class="bar" aria-hidden="true"><i class={col.c} style:width="{barWidth(r.per100, l.max)}%"></i></span>
                        <span class="v">{fmtPer100(r.per100)}</span>
                      </li>
                    {/each}
                  </ul>
                {:else}
                  <p class="d">Keine.</p>
                {/if}
              </div>
            {/each}
          </div>
        {/if}
      {/snippet}
    </InsightsLoad>
  </section>

  <section aria-labelledby="end-h">
    <h3 id="end-h">Endspiele</h3>
    <InsightsLoad load={(s) => patternsApi.endgames(filters, s)} {reload} rows={5}>
      {#snippet children(e)}
        {#if !e.games_analysed}
          {@render noAnalysis()}
        {:else if !e.games_with_endgame}
          <p class="hint">Keine Partie mit Endspiel für diese Filter.</p>
        {:else}
          <StatTable
            quiet
            caption="Endspiele nach Typ"
            cols={['Typ', 'Partien', 'Score', 'Zum Gesamt-Score', 'Verwertung', 'Halten']}
            rows={endRows(e)}
          />
          <p class="foot">
            Gesamt-Score {fmtPct(e.overall.score)} in {e.overall.games.toLocaleString('de-DE')} Partien. Verwertung: gewonnen aus besserer Stellung.
            Halten: nicht verloren aus schlechterer. „wenige“: unter 10 Partien, noch unsicher.
          </p>
        {/if}
      {/snippet}
    </InsightsLoad>
  </section>
</div>

<style>
  .tac {
    display: flex;
    flex-direction: column;
    gap: var(--s-6);
    min-width: 0;
  }
  h3 {
    margin: 0 0 var(--s-2);
    font-size: var(--t-m);
  }
  h4 {
    margin: 0;
    font-size: var(--t-s);
  }
  .sub,
  .d,
  .foot {
    margin: 0;
    font-size: var(--t-s);
    color: var(--mute);
  }
  .foot {
    margin-top: var(--s-2);
    font-size: var(--t-xs);
  }
  .hint {
    margin: 0;
    font-size: var(--t-s);
  }
  .link {
    all: unset;
    cursor: pointer;
    color: var(--acc-ink, var(--acc));
    text-decoration: underline;
    text-underline-offset: 0.15em;
    border-radius: var(--r-xs);
  }
  .link:focus-visible {
    outline: 0.125rem solid var(--acc);
    outline-offset: 0.125rem;
  }
  .cols {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--s-5) var(--s-6);
    margin-top: var(--s-3);
  }
  .list {
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
    min-width: 0;
  }
  ul {
    list-style: none;
    margin: var(--s-1) 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
  }
  li {
    display: grid;
    grid-template-columns: minmax(6.5rem, 9rem) 1fr 3rem;
    align-items: center;
    gap: var(--s-3);
    font-size: var(--t-s);
  }
  .bar {
    height: 0.5rem;
    border-radius: var(--r-xs);
    background: var(--line);
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
  }
  .bar .m {
    background: var(--acc);
  }
  .bar .a {
    background: var(--warn);
  }
  .v {
    text-align: right;
    font-variant-numeric: tabular-nums;
    font-weight: 600;
  }
  @media (max-width: 760px) {
    .cols {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
