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
  const activeDays = $derived(
    grid
      .flat()
      .filter((c) => !c.future && (c.lines || c.maia))
      .reverse(),
  );
  const due = $derived(dueWithin(progress, 7));
  const total = $derived(grid.flat().reduce((n, c) => n + c.lines, 0));
  const weekdays = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  const monthOf = (day: string) => new Date(day + 'T12:00:00').toLocaleDateString('de-DE', { month: 'short' });
  const monthLabel = (i: number) =>
    (i === 0 && monthOf(grid[1].at(0)!.day) === monthOf(grid[0][0].day)) ||
    (i > 0 && monthOf(grid[i][0].day) !== monthOf(grid[i - 1][0].day))
      ? monthOf(grid[i][0].day)
      : '';
  const weekClean = $derived(week.cleanPct === null ? '' : `, ${week.cleanPct} % fehlerfrei`);
  const gridLabel = $derived(`Aktivität der letzten 12 Wochen: ${total} Linien. Diese Woche ${week.lines} Linien${weekClean}.`);
  const sign = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '±0');

  // Liniengrafik: Breite und Höhe folgen dem Container (die Seite füllt genau das Fenster)
  let w = $state(640);
  let H = $state(200);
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

{#snippet activity()}
  <section class="card act" aria-labelledby="act-h">
    <h2 id="act-h">Aktivität</h2>
    <p class="sr-only">{gridLabel}</p>
    <ul class="sr-only" aria-label="Aktivität je Tag">
      {#each activeDays as c, ci (ci)}<li>{cellTitle(c)}</li>{/each}
      {#if !activeDays.length}<li>Keine Aktivität in den letzten 12 Wochen.</li>{/if}
    </ul>
    <div class="act-row">
      <div class="heat" aria-hidden="true">
        <span></span>
        {#each { length: grid.length }, i (i)}<span class="mon">{monthLabel(i)}</span>{/each}
        {#each weekdays as wd, r (wd)}
          <span class="wd">{r % 2 === 0 ? wd : ''}</span>
          {#each grid as col, ci (ci)}
            {@const c = col[r]}
            <span class="cell l{c.level}" class:future={c.future} title={c.future ? undefined : cellTitle(c)}></span>
          {/each}
        {/each}
      </div>
      <div class="week">
        <dl>
          <dt>Diese Woche</dt>
          <dd>{week.lines} {week.lines === 1 ? 'Linie' : 'Linien'}</dd>
          {#if week.cleanPct !== null}<dt>Fehlerfrei</dt>
            <dd>{week.cleanPct} %</dd>{/if}
          <dt>In 7 Tagen fällig</dt>
          <dd>{due}</dd>
        </dl>
        <div class="legend mute" aria-hidden="true">
          weniger <i class="cell l0"></i><i class="cell l1"></i><i class="cell l2"></i><i class="cell l3"></i><i class="cell l4"></i> mehr
        </div>
      </div>
    </div>
  </section>
{/snippet}

<div class="rpage" class:none={!any}>
  <header class="top">
    <h1>Rating</h1>
    <a class="btn sm" href="#/play">Gegen Maia spielen</a>
  </header>

  {#if !any}
    <p class="empty">Noch keine Partie gegen Maia. Sobald du gespielt hast, erscheint hier deine Elo.</p>
    {@render activity()}
  {:else}
    <div class="body">
      <div class="col">
        <section class="card elo" aria-label="Elo und Verlauf">
          <div class="hero">
            <div class="num">{overall?.rating ?? 1200}</div>
            <span class="trend" class:up={tr > 0} class:down={tr < 0}>{sign(tr)} <small>in den letzten 10 Partien</small></span>
            <span class="mute count">{overall?.games ?? 0} {(overall?.games ?? 0) === 1 ? 'Partie' : 'Partien'}</span>
          </div>
          <div class="chart" bind:clientWidth={w} bind:clientHeight={H}>
            {#if points.length}
              <svg
                width={w}
                height={H}
                role="img"
                aria-label="Elo-Verlauf der letzten {points.length} Partien, aktuell {points.at(-1)?.rating}"
                onpointermove={move}
                onpointerleave={() => (hover = null)}
              >
                {#each ticks as t (t)}
                  <line class="grid" x1={m.l} x2={w - m.r} y1={y(t)} y2={y(t)} />
                  <text class="ax" x={m.l - 8} y={y(t) + 4} text-anchor="end">{t}</text>
                {/each}
                {#if points.length > 1}<path class="ln" d={path} />{/if}
                {#each points as p, i (i)}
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
              <p class="mute">Noch kein Verlauf gespeichert.</p>
            {/if}
          </div>
          {#if points.length}
            <div class="sr-only">
              <table>
                <caption>Elo-Verlauf</caption><tbody>
                  {#each points as p, pi (pi)}<tr><td>{p.date}</td><td>{p.rating}</td></tr>{/each}
                </tbody>
              </table>
            </div>
          {/if}
        </section>
        {@render activity()}
      </div>

      <div class="col">
        {#if rows.length}
          <section class="card list" aria-labelledby="op-h">
            <h2 id="op-h">Je Opening</h2>
            <div class="scroll">
              <table>
                <thead><tr><th>Opening</th><th class="n">Elo</th><th class="n">Partien</th><th class="n">Zuletzt</th></tr></thead>
                <tbody>
                  {#each rows as r (r.id)}
                    <tr>
                      <td><a href="#/o/{r.id}">{nameOf(r.id)}</a></td>
                      <td class="n">{r.rating}</td>
                      <td class="n">{r.games}</td>
                      <td class="n mute">{r.lastPlayed ? relDay(r.lastPlayed) : '–'}</td>
                    </tr>
                  {/each}
                </tbody>
              </table>
            </div>
          </section>
        {/if}

        {#if games.length}
          <section class="card list" aria-labelledby="games-h">
            <h2 id="games-h">Letzte Partien</h2>
            <ul class="scroll games">
              {#each games as g, gi (gi)}
                {@const d = gameDelta(g)}
                {@const ag = analysisGame(g)}
                <li>
                  <span class="gn">{nameOf(g.opening)} <span class="mute gd">{relDay(g.date)}</span></span>
                  {#if d !== undefined}<span class="gdelta" class:up={d > 0} class:down={d < 0}>{sign(d)}</span>{:else}<span></span>{/if}
                  {#if ag}<button type="button" class="link" onclick={() => openAnalysis(ag)}>Analyse</button>{:else}<span></span>{/if}
                </li>
              {/each}
            </ul>
          </section>
        {/if}
      </div>
    </div>
  {/if}
</div>

<style>
  .rpage {
    display: flex;
    flex-direction: column;
    gap: var(--s-4);
    min-width: 0;
    min-height: 0;
  }
  .rpage.none {
    max-width: 40rem;
    margin: 0 auto;
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-3);
  }
  h1 {
    margin: 0;
    font-size: 1.375rem;
  }
  h2 {
    margin: 0 0 var(--s-3);
    font-size: var(--t-l);
  }
  .mute {
    color: var(--mute);
  }
  .empty {
    margin: 0;
    color: var(--mute);
  }
  .body,
  .col {
    display: flex;
    flex-direction: column;
    gap: var(--s-4);
    min-width: 0;
    min-height: 0;
  }
  .card {
    min-width: 0;
    min-height: 0;
    padding: var(--s-4);
    border-radius: var(--r-l);
    background: var(--panel);
  }
  .elo,
  .list {
    display: flex;
    flex-direction: column;
  }
  .hero {
    display: flex;
    align-items: baseline;
    gap: var(--s-4);
    flex-wrap: wrap;
  }
  .num {
    font: 700 3rem / 1 var(--font-head);
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.02em;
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
  .count {
    margin-left: auto;
    font-size: var(--t-s);
  }
  .up {
    color: var(--good);
  }
  .down {
    color: var(--bad);
  }
  .chart {
    position: relative;
    flex: 1;
    min-height: 9rem;
    margin-top: var(--s-3);
  }
  .chart svg {
    position: absolute;
    inset: 0;
    display: block;
    touch-action: pan-y;
  }
  .act-row {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--s-4);
  }
  .heat {
    --cell: 1.125rem;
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
  .week dl {
    display: grid;
    grid-template-columns: auto auto;
    gap: var(--s-1) var(--s-4);
    margin: 0 0 var(--s-3);
    font-size: var(--t-s);
  }
  .week dt {
    color: var(--mute);
  }
  .week dd {
    margin: 0;
    font-weight: 600;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .legend {
    display: flex;
    align-items: center;
    gap: var(--s-1);
    font-size: var(--t-xs);
  }
  .legend .cell {
    width: 0.75rem;
    aspect-ratio: 1;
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
  .scroll {
    flex: 1;
    min-height: 0;
    overflow: auto;
    scrollbar-width: thin;
  }
  .scroll table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--t-s);
    font-variant-numeric: tabular-nums;
  }
  th {
    position: sticky;
    top: 0;
    background: var(--panel);
    text-align: left;
    font-weight: 600;
    color: var(--mute);
  }
  th,
  td {
    padding: var(--s-2) var(--s-2) var(--s-2) 0;
    border-bottom: 1px solid var(--line);
  }
  .n {
    text-align: right;
    white-space: nowrap;
  }
  td a {
    color: var(--ink);
    text-decoration: none;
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
    grid-template-columns: minmax(0, 1fr) 3rem auto;
    gap: var(--s-3);
    align-items: center;
    padding: var(--s-1) 0;
    border-bottom: 1px solid var(--line);
    font-size: var(--t-s);
  }
  .gd {
    display: block;
    font-size: var(--t-xs);
  }
  .gdelta {
    text-align: right;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  /* Ab 1024px: genau eine Fensterhöhe, nur die Listen scrollen innen (DESIGN.md 5) */
  @media (min-width: 1024px) {
    :global(.band:has(> .rpage)) {
      display: flex;
      flex-direction: column;
      height: 100%;
      box-sizing: border-box;
    }
    .rpage {
      flex: 1;
    }
    .rpage.none {
      flex: none;
      width: 100%;
    }
    .body {
      flex: 1;
      display: grid;
      grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
      grid-template-rows: minmax(0, 1fr);
    }
    .elo,
    .list {
      flex: 1;
    }
  }
</style>
