<script lang="ts">
  import { openAnalysis } from '../lib/analysis-game';
  import { api } from '../lib/api';
  import { progress } from '../lib/progress.svelte';
  import { relDay } from '../lib/progress-core';
  import { cellTitle, dueWithin, thisWeek, weekGrid } from '../lib/activity-core';
  import { analysisGame, chartScale, gameDelta, hasRating, lastPoints, openingRows, recentGames, trend } from '../lib/rating-view';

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
  // Aktivität (I14): Raster der letzten 12 Wochen
  const grid = $derived(weekGrid(progress.activity ?? {}, 12));
  const week = $derived(thisWeek(progress.activity ?? {}));
  const activeDays = $derived(grid.flat().filter((c) => !c.future && (c.lines || c.maia)).reverse());
  const due = $derived(dueWithin(progress, 7));
  const total = $derived(grid.flat().reduce((n, c) => n + c.lines, 0));
  const weekdays = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  const monthOf = (day: string) => new Date(day + 'T12:00:00').toLocaleDateString('de-DE', { month: 'short' });
  const monthLabel = (i: number) => ((i === 0 && monthOf(grid[1].at(0)!.day) === monthOf(grid[0][0].day)) || (i > 0 && monthOf(grid[i][0].day) !== monthOf(grid[i - 1][0].day)) ? monthOf(grid[i][0].day) : '');
  const gridLabel = $derived(`Aktivität der letzten 12 Wochen: ${total} Linien. Diese Woche ${week.lines} Linien${week.cleanPct === null ? '' : `, ${week.cleanPct} % fehlerfrei`}.`);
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
  <p class="sub">Dein Üben auf einen Blick und deine Opening-Elo aus den Partien gegen Maia.</p>
</header>

<section class="act" aria-labelledby="act-h">
  <h2 id="act-h">Aktivität</h2>
  <p class="week">
    <span>Diese Woche: <strong>{week.lines} {week.lines === 1 ? 'Linie' : 'Linien'}</strong>{#if week.cleanPct !== null}, <strong>{week.cleanPct} %</strong> fehlerfrei{/if}</span>
    <span class="mute">In den nächsten 7 Tagen fällig: <strong>{due}</strong></span>
  </p>
  <p class="sr-only">{gridLabel}</p>
  <ul class="sr-only" aria-label="Aktivität je Tag">
    {#each activeDays as c}<li>{cellTitle(c)}</li>{/each}
    {#if !activeDays.length}<li>Keine Aktivität in den letzten 12 Wochen.</li>{/if}
  </ul>
  <div class="heat" aria-hidden="true">
    <span></span>
    {#each grid as col, i}<span class="mon" aria-hidden="true">{monthLabel(i)}</span>{/each}
    {#each weekdays as wd, r}
      <span class="wd" aria-hidden="true">{r % 2 === 0 ? wd : ''}</span>
      {#each grid as col}
        {@const c = col[r]}
        <span class="cell l{c.level}" class:future={c.future} title={c.future ? undefined : cellTitle(c)}></span>
      {/each}
    {/each}
  </div>
  <div class="legend mute" aria-hidden="true">weniger <i class="cell l0"></i><i class="cell l1"></i><i class="cell l2"></i><i class="cell l3"></i><i class="cell l4"></i> mehr</div>
</section>

{#if !any}
  <div class="empty">
    <p>Noch keine Partie gegen Maia. Sobald du gespielt hast, erscheint hier deine Elo.</p>
    <a class="btn" href="#/play">Gegen Maia spielen</a>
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
        {#each games as g}
          {@const d = gameDelta(g)}
          {@const ag = analysisGame(g)}
          <li>
            <span class="gd mute">{relDay(g.date)}</span>
            <span class="gn">{nameOf(g.opening)}</span>
            {#if d !== undefined}<span class="gdelta" class:up={d > 0} class:down={d < 0}>{sign(d)}</span>{:else}<span></span>{/if}
            {#if ag}<button type="button" class="link ga" onclick={() => openAnalysis(ag)}>Analyse</button>{:else}<span></span>{/if}
          </li>
        {/each}
      </ul>
    </section>
  {/if}
{/if}

<style>
  section {
    margin-bottom: var(--s-5);
  }
  h2 {
    margin: 0 0 var(--s-3);
  }
  .mute {
    color: var(--mute);
  }
  .empty {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--s-3);
    padding: var(--s-2) 0;
    color: var(--mute);
  }
  .empty p {
    margin: 0;
    max-width: 38ch;
  }
  .week {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-1) var(--s-5);
    margin: 0 0 var(--s-3);
    font-variant-numeric: tabular-nums;
  }
  .week strong {
    font-weight: 600;
    color: var(--ink);
  }
  .heat {
    --cell: 1.625rem;
    display: grid;
    grid-template-columns: 1.5rem repeat(12, minmax(0, var(--cell)));
    gap: var(--s-1);
    max-width: 100%;
    width: fit-content;
  }
  .mon,
  .wd {
    font-size: var(--t-xs);
    color: var(--mute);
    line-height: 1;
    align-self: center;
    white-space: nowrap;
    overflow: visible;
  }
  .mon {
    padding-bottom: var(--s-1);
  }
  .cell {
    display: block;
    aspect-ratio: 1;
    border-radius: var(--r-xs);
    box-shadow: var(--ring-line-in);
    background: var(--panel);
  }
  .l1 {
    background: color-mix(in srgb, var(--acc) 22%, var(--panel));
  }
  .l2 {
    background: color-mix(in srgb, var(--acc) 45%, var(--panel));
  }
  .l3 {
    background: color-mix(in srgb, var(--acc) 70%, var(--panel));
  }
  .l4 {
    background: var(--acc);
  }
  .l1,
  .l2,
  .l3,
  .l4 {
    box-shadow: none;
  }
  .cell.future {
    background: none;
    box-shadow: none;
  }
  .legend {
    display: flex;
    align-items: center;
    gap: var(--s-1);
    margin-top: var(--s-2);
    font-size: var(--t-xs);
  }
  .legend .cell {
    width: 0.75rem;
    aspect-ratio: 1;
  }
  @media (max-width: 600px) {
    .heat {
      --cell: 1.5rem;
      gap: 0.1875rem;
    }
  }
  .hero {
    display: flex;
    align-items: baseline;
    gap: var(--s-4);
    flex-wrap: wrap;
    margin-bottom: var(--s-5);
  }
  .num {
    font: 700 clamp(3rem, 8vw, 4.5rem) / 1 var(--font-head);
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.02em;
  }
  .meta {
    display: flex;
    flex-direction: column;
    gap: var(--s-1);
  }
  .trend {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .trend small {
    font-weight: 400;
    color: var(--mute);
    font-size: var(--t-s);
  }
  .up {
    color: var(--good);
  }
  .down {
    color: var(--bad);
  }
  .chart {
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    background: var(--panel);
    padding: var(--s-2) 0;
    min-height: 8rem;
  }
  .chart svg {
    display: block;
    touch-action: pan-y;
  }
  .pad {
    padding: var(--s-5);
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
    font-size: var(--t-s);
    color: var(--mute);
  }
  th,
  td {
    padding: var(--s-3);
    border-bottom: 1px solid var(--line);
  }
  .n {
    text-align: right;
  }
  td a {
    color: var(--acc);
  }
  .ga {
    justify-self: end;
  }
  td a:hover {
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
    gap: var(--s-3);
    align-items: baseline;
    padding: var(--s-3);
    border-bottom: 1px solid var(--line);
  }
  .gdelta {
    text-align: right;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  @media (max-width: 600px) {
    .games li {
      grid-template-columns: 1fr auto;
    }
    .gd {
      grid-column: 1 / -1;
      font-size: var(--t-xs);
    }
    .ga {
      grid-column: 1 / -1;
      justify-self: start;
    }
  }
</style>
