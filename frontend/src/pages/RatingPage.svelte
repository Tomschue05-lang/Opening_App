<script lang="ts">
  import { api } from '../lib/api';
  import { progress } from '../lib/progress.svelte';
  import { relDay } from '../lib/progress-core';
  import { analysisHref, chartScale, gameDelta, hasRating, lastPoints, openingRows, recentGames, trend } from '../lib/rating-view';

  let names = $state<Record<string, string>>({});
  api
    .openings()
    .then((r) => (names = Object.fromEntries(r.openings.map((o) => [o.id, o.name]))))
    .catch(() => {});

  const overall = $derived(progress.rating?.overall);
  const points = $derived(lastPoints(overall?.history, 50));
  const tr = $derived(trend(overall?.history, 10));
  const rows = $derived(openingRows(progress.rating?.perOpening, progress.games));
  const games = $derived(recentGames(progress.games, 10));
  const any = $derived(hasRating(progress));
  const nameOf = (id?: string) => (id ? (names[id] ?? id) : 'Ohne Opening');
  const sign = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '±0');

  // Liniengrafik: Breite folgt dem Container, Höhe fest
  let w = $state(640);
  const H = 220;
  const m = { l: 44, r: 16, t: 14, b: 26 };
  const sc = $derived(chartScale(points));
  const x = (i: number) => m.l + (points.length < 2 ? (w - m.l - m.r) / 2 : (i * (w - m.l - m.r)) / (points.length - 1));
  const y = (r: number) => m.t + ((sc.max - r) / (sc.max - sc.min)) * (H - m.t - m.b);
  const path = $derived(points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.rating).toFixed(1)}`).join(' '));
  const ticks = $derived.by(() => {
    const step = sc.max - sc.min > 200 ? 100 : sc.max - sc.min > 80 ? 50 : 20;
    const t: number[] = [];
    for (let v = Math.ceil(sc.min / step) * step; v <= sc.max; v += step) t.push(v);
    return t;
  });
  let hover = $state<number | null>(null);
  function move(e: PointerEvent) {
    if (!points.length) return;
    const r = (e.currentTarget as SVGElement).getBoundingClientRect();
    const px = e.clientX - r.left;
    let best = 0;
    for (let i = 1; i < points.length; i++) if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i;
    hover = best;
  }
  const fmtDate = (d: string) => new Date(d).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
</script>

<header class="page-head">
  <div class="row"><h1>Rating</h1></div>
  <p class="sub">Deine Opening-Elo aus den Partien gegen Maia.</p>
</header>

{#if !any}
  <div class="empty">
    <p>Noch keine Partie gespielt. Sobald du gegen Maia gespielt hast, erscheint hier dein Verlauf.</p>
    <a class="btn pri" href="#/play">Gegen Maia spielen <span class="arrow" aria-hidden="true">→</span></a>
  </div>
{:else}
  <section class="hero" aria-label="Aktuelle Elo">
    <div class="num">{overall?.rating ?? 1200}</div>
    <div class="meta">
      <span class="trend" class:up={tr > 0} class:down={tr < 0}>{sign(tr)} <small>in den letzten 10 Partien</small></span>
      <span class="mute">{overall?.games ?? 0} {(overall?.games ?? 0) === 1 ? 'Partie' : 'Partien'}</span>
    </div>
  </section>

  <section>
    <h2>Verlauf</h2>
    <div class="chart" bind:clientWidth={w}>
      {#if points.length}
        <svg width={w} height={H} role="img" aria-label="Elo-Verlauf der letzten {points.length} Partien, aktuell {points.at(-1)?.rating}" onpointermove={move} onpointerleave={() => (hover = null)}>
          {#each ticks as t}
            <line class="grid" x1={m.l} x2={w - m.r} y1={y(t)} y2={y(t)} />
            <text class="ax" x={m.l - 8} y={y(t) + 4} text-anchor="end">{t}</text>
          {/each}
          {#if points.length > 1}<path class="ln" d={path} />{/if}
          {#each points as p, i}
            {#if points.length <= 25 || i === points.length - 1}<circle class="dot" cx={x(i)} cy={y(p.rating)} r="4" />{/if}
          {/each}
          <text class="ax" x={m.l} y={H - 6}>{fmtDate(points[0].date)}</text>
          {#if points.length > 1}<text class="ax" x={w - m.r} y={H - 6} text-anchor="end">{fmtDate(points.at(-1)!.date)}</text>{/if}
          {#if hover !== null}
            {@const p = points[hover]}
            <line class="cross" x1={x(hover)} x2={x(hover)} y1={m.t} y2={H - m.b} />
            <circle class="dot big" cx={x(hover)} cy={y(p.rating)} r="5.5" />
            <g transform="translate({Math.min(Math.max(x(hover), m.l + 44), w - m.r - 44)} {Math.max(y(p.rating) - 14, 12)})">
              <rect class="tip" x="-44" y="-17" width="88" height="22" rx="6" />
              <text class="tipt" text-anchor="middle" y="-2">{p.rating} · {fmtDate(p.date)}</text>
            </g>
          {/if}
        </svg>
      {:else}
        <p class="mute pad">Noch kein Verlauf gespeichert.</p>
      {/if}
    </div>
    {#if points.length}
      <table class="sr"><caption>Elo-Verlauf</caption><tbody>{#each points as p}<tr><td>{p.date}</td><td>{p.rating}</td></tr>{/each}</tbody></table>
    {/if}
  </section>

  {#if rows.length}
    <section>
      <h2>Je Opening</h2>
      <div class="tbl">
        <table>
          <thead><tr><th>Opening</th><th class="n">Elo</th><th class="n">Partien</th><th>Zuletzt</th></tr></thead>
          <tbody>
            {#each rows as r}
              <tr>
                <td><a href="#/o/{r.id}">{nameOf(r.id)}</a></td>
                <td class="n">{r.rating}</td>
                <td class="n">{r.games}</td>
                <td class="mute">{r.lastPlayed ? relDay(r.lastPlayed) : '–'}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>
  {/if}

  {#if games.length}
    <section>
      <h2>Letzte Partien</h2>
      <ul class="games">
        {#each games as g, i}
          {@const d = gameDelta(g)}
          {@const href = analysisHref(g, i)}
          <li>
            <span class="gd mute">{relDay(g.date)}</span>
            <span class="gn">{nameOf(g.opening)}</span>
            {#if d !== undefined}<span class="gdelta" class:up={d > 0} class:down={d < 0}>{sign(d)}</span>{:else}<span></span>{/if}
            {#if href}<a href={href}>Zur Analyse →</a>{:else}<span></span>{/if}
          </li>
        {/each}
      </ul>
    </section>
  {/if}
{/if}

<style>
  section {
    margin-bottom: 2rem;
  }
  h2 {
    margin: 0 0 0.75rem;
  }
  .mute {
    color: var(--mute);
  }
  .empty {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
    padding: 1.5rem 0;
    color: var(--mute);
  }
  .empty p {
    margin: 0;
    max-width: 38ch;
  }
  .hero {
    display: flex;
    align-items: baseline;
    gap: 1.25rem;
    flex-wrap: wrap;
    margin-bottom: 2rem;
  }
  .num {
    font: 700 clamp(3rem, 8vw, 4.5rem) / 1 var(--font-head);
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.02em;
  }
  .meta {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
  }
  .trend {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .trend small {
    font-weight: 400;
    color: var(--mute);
    font-size: var(--fs-md);
  }
  .up {
    color: var(--good);
  }
  .down {
    color: var(--bad);
  }
  .chart {
    border: 1px solid var(--line);
    border-radius: var(--r-md);
    background: var(--panel);
    padding: 0.5rem 0;
    min-height: 8rem;
  }
  .chart svg {
    display: block;
    touch-action: pan-y;
  }
  .pad {
    padding: 1.5rem;
    margin: 0;
  }
  .grid {
    stroke: var(--line);
    stroke-width: 1;
  }
  .ax {
    fill: var(--mute);
    font: 0.75rem var(--font);
    font-variant-numeric: tabular-nums;
  }
  .ln {
    fill: none;
    stroke: var(--acc);
    stroke-width: 2;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .dot {
    fill: var(--acc);
    stroke: var(--panel);
    stroke-width: 2;
  }
  .cross {
    stroke: var(--mute);
    stroke-width: 1;
    stroke-dasharray: 3 3;
  }
  .tip {
    fill: var(--ink);
  }
  .tipt {
    fill: var(--bg);
    font: 600 0.6875rem var(--font);
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .tbl {
    overflow-x: auto;
  }
  table:not(.sr) {
    width: 100%;
    border-collapse: collapse;
    font-variant-numeric: tabular-nums;
  }
  th {
    text-align: left;
    font-weight: 600;
    font-size: var(--fs-md);
    color: var(--mute);
  }
  th,
  td {
    padding: 0.625rem 0.75rem;
    border-bottom: 1px solid var(--line);
  }
  .n {
    text-align: right;
  }
  td a,
  .games a {
    color: var(--acc);
    text-decoration: none;
    font-weight: 500;
  }
  td a:hover,
  .games a:hover {
    text-decoration: underline;
  }
  .games {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .games li {
    display: grid;
    grid-template-columns: 8rem 1fr 4rem 9rem;
    gap: 0.75rem;
    align-items: baseline;
    padding: 0.625rem 0.75rem;
    border-bottom: 1px solid var(--line);
  }
  .gdelta {
    text-align: right;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .games a {
    text-align: right;
  }
  @media (max-width: 600px) {
    .games li {
      grid-template-columns: 1fr auto;
    }
    .gd {
      grid-column: 1 / -1;
      font-size: var(--fs-sm);
    }
    .games a {
      grid-column: 1 / -1;
      text-align: left;
    }
  }
</style>
