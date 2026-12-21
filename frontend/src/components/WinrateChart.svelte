<script lang="ts">
  // Winrate je Stufe (L9): kleine Balkengrafik, selbst gezeichnet. Höhe = Score (0–100 %), Linie bei 50 %.
  // Stufen unter 10 Partien grau; Textalternative als Tabelle für Screenreader.
  import { bars, extremes, fmtPct, tickEvery, WINRATE_TITLE, type Bucket, type WinrateBy } from '../lib/insights-core';

  let {
    by,
    title,
    buckets,
    loading = false,
    games,
  }: {
    by?: WinrateBy;
    title?: string;
    buckets: Bucket[];
    loading?: boolean;
    /** Partienzahl oben rechts, wenn sich Stufen überschneiden */ games?: number;
  } = $props();
  const name = $derived(title ?? (by ? WINRATE_TITLE[by] : ''));

  let w = $state(0);
  let h = $state(0);
  const m = { l: 50, r: 4, t: 8, b: 20 };
  const iw = $derived(Math.max(0, w - m.l - m.r));
  const ih = $derived(Math.max(0, h - m.t - m.b));
  const rows = $derived(bars(by, buckets, tickEvery(buckets.length, iw, by === 'elo_diff' ? 44 : 26)));
  const slot = $derived(rows.length ? iw / rows.length : 0);
  const gap = $derived(Math.min(6, slot * 0.25));
  const y = (v: number) => m.t + ih * (1 - v);
  const ex = $derived(extremes(buckets));
  const total = $derived(games ?? buckets.reduce((n, b) => n + b.games, 0));
  const id = $props.id();
</script>

<figure class="chart" aria-labelledby="{id}-t">
  <figcaption id="{id}-t"><span class="t">{name}</span><span class="n num">{total.toLocaleString('de-DE')} Partien</span></figcaption>
  <div class="plot" bind:clientWidth={w} bind:clientHeight={h} aria-hidden="true">
    {#if loading}
      <span class="skel fill"></span>
    {:else if w && h}
      <svg width={w} height={h}>
        {#each [0, 0.5, 1] as v (v)}
          <line class="grid" class:mid={v === 0.5} x1={m.l} x2={w - m.r} y1={y(v)} y2={y(v)} />
          <text class="ax" x={m.l - 6} y={y(v) + 4} text-anchor="end">{v * 100} %</text>
        {/each}
        {#each rows as b, i (b.key)}
          {@const bw = Math.min(56, Math.max(1, slot - gap))}
          {@const x = m.l + i * slot + (slot - bw) / 2}
          <g>
            <title>
              {b.label}: {b.games ? `${fmtPct(b.score)} aus ${b.games} ${b.games === 1 ? 'Partie' : 'Partien'}` : 'keine Partien'}
            </title>
            <rect class="hit" x={m.l + i * slot} y={m.t} width={slot} height={ih} />
            {#if b.games}
              <rect class="col" class:thin={b.thin} {x} y={y(b.h)} width={bw} height={Math.max(1.5, ih * b.h)} rx="2" />
            {/if}
            {#if b.tick}<text class="ax" x={m.l + i * slot + slot / 2} y={h - 5} text-anchor="middle">{b.tick}</text>{/if}
          </g>
        {/each}
      </svg>
    {/if}
  </div>
  <p class="cap">
    {#if ex.best && ex.worst}Stark: <strong>{ex.best.label}</strong> <span class="num">{fmtPct(ex.best.score)}</span> · schwach:
      <strong>{ex.worst.label}</strong> <span class="num">{fmtPct(ex.worst.score)}</span>{:else if !loading}<span class="mute">
        Zu wenige Partien je Stufe.
      </span>{/if}
  </p>
  <div class="sr-only">
    <table>
      <caption>Score nach {name}</caption>
      <thead><tr><th>Stufe</th><th>Partien</th><th>Score</th></tr></thead>
      <tbody>
        {#each buckets as b (b.key)}<tr><td>{b.label}</td><td>{b.games}</td><td>{fmtPct(b.score)}</td></tr>{/each}
      </tbody>
    </table>
  </div>
</figure>

<style>
  .chart {
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
    min-width: 0;
    min-height: 0;
    margin: 0;
  }
  figcaption {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--s-2);
  }
  .t {
    font-weight: 600;
    font-size: var(--t-s);
  }
  .n {
    font-size: var(--t-xs);
    color: var(--mute);
  }
  .plot {
    position: relative;
    flex: 1;
    min-height: 8rem;
  }
  .plot svg {
    position: absolute;
    inset: 0;
    display: block;
  }
  .fill {
    position: absolute;
    inset: 0;
  }
  .grid {
    stroke: var(--line);
    stroke-width: 1;
  }
  .grid.mid {
    stroke: color-mix(in srgb, var(--ink) 30%, transparent);
    stroke-dasharray: 3 3;
  }
  .ax {
    fill: var(--mute);
    font: 0.75rem var(--font);
    font-variant-numeric: tabular-nums;
  }
  .hit {
    fill: transparent;
  }
  g:hover .hit {
    fill: color-mix(in srgb, var(--ink) 5%, transparent);
  }
  .col {
    fill: var(--acc);
    transition:
      y var(--dur-2) var(--ease-out),
      height var(--dur-2) var(--ease-out);
  }
  .col.thin {
    fill: var(--mute);
    opacity: 0.35;
  }
  .cap {
    margin: 0;
    min-height: 1.4em;
    font-size: var(--t-xs);
    color: var(--mute);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .cap strong {
    color: var(--ink);
    font-weight: 600;
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
</style>
