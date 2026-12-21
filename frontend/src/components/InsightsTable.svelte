<script lang="ts">
  // Openings-Tabelle der Insights-Seite (L9): sortierbar, jede Zeile führt zum Opening (Drill-down).
  // Werte unter 10 Partien grau (Nachtrag L3), n steht als Zahl daneben bzw. im Titel.
  import { navigate } from '../lib/router.svelte';
  import { insightsPath, type InsightFilters } from '../lib/insights-filters';
  import {
    fmtPct,
    isThin,
    nextSort,
    pct,
    signed,
    sortRows,
    type AfterBook,
    type OpeningRow,
    type SortDir,
    type SortKey,
  } from '../lib/insights-core';

  let { rows, filters }: { rows: OpeningRow[]; filters: InsightFilters } = $props();

  let sort = $state<{ key: SortKey; dir: SortDir }>({ key: 'games', dir: 'desc' });
  const sorted = $derived(sortRows(rows, sort.key, sort.dir));
  const cols: { key: SortKey; label: string; title?: string; cls: string }[] = [
    { key: 'opening', label: 'Opening', cls: 'name' },
    { key: 'games', label: 'Partien', cls: 'n' },
    { key: 'score', label: 'Score', cls: 'score' },
    { key: 'elo', label: 'Ø Elo', title: 'Durchschnittlicher Elo-Abstand zum Gegner', cls: 'n wide' },
    { key: 'exit', label: 'Buch bis', title: 'Durchschnittlicher Zug, in dem die Partie das Buch verlässt', cls: 'n wide' },
    { key: 'own', label: 'Ich weiche ab', title: 'Score, wenn du zuerst vom Buch abweichst', cls: 'n wide' },
    { key: 'opp', label: 'Gegner weicht ab', title: 'Score, wenn der Gegner zuerst vom Buch abweicht', cls: 'n wide' },
  ];
  const href = (r: OpeningRow) => '#' + insightsPath(filters, { name: r.opening, color: r.color });
  const games = (n: number) => `${n} ${n === 1 ? 'Partie' : 'Partien'}`;

  function rowClick(e: MouseEvent, r: OpeningRow) {
    if ((e.target as Element).closest('a, button')) return;
    navigate(insightsPath(filters, { name: r.opening, color: r.color }));
  }
</script>

{#snippet dev(a: AfterBook)}
  {#if a.games}
    <span class:thin={isThin(a.games)} title="{fmtPct(a.score)} aus {games(a.games)}{isThin(a.games) ? ' (unter 10, unsicher)' : ''}">
      {fmtPct(a.score)}
    </span><small>{a.games}</small>
  {:else}<span class="thin">–</span>{/if}
{/snippet}

<div class="wrap">
  <table>
    <caption class="sr-only">Openings mit Partien und Score, sortiert nach {cols.find((c) => c.key === sort.key)?.label}</caption>
    <thead>
      <tr>
        {#each cols as c (c.key)}
          <th class={c.cls} aria-sort={sort.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined} scope="col">
            <button type="button" class="plain sortb" title={c.title} onclick={() => (sort = nextSort(sort, c.key))}>
              {c.label}<svg
                viewBox="0 0 10 10"
                aria-hidden="true"
                class:on={sort.key === c.key}
                class:up={sort.key === c.key && sort.dir === 'asc'}
              >
                <path d="M2.5 4 5 6.5 7.5 4" />
              </svg>
            </button>
          </th>
        {/each}
      </tr>
    </thead>
    <tbody>
      {#each sorted as r (r.opening + r.color)}
        {@const p = pct(r.score)}
        <tr onclick={(e) => rowClick(e, r)}>
          <td class="name">
            <span class="dot {r.color}" aria-hidden="true"></span>
            <a href={href(r)}><span class="sr-only">{r.color === 'w' ? 'Weiß' : 'Schwarz'}: </span>{r.opening}</a>
          </td>
          <td class="n">{r.games}</td>
          <td class="score" class:thin={isThin(r.games)} title={isThin(r.games) ? 'Unter 10 Partien, unsicher' : undefined}>
            <span class="sbar" aria-hidden="true"><i style:width="{p ?? 0}%"></i><b></b></span>
            <span class="pv">{fmtPct(r.score)}</span>
          </td>
          <td class="n wide">{signed(r.avg_elo_diff)}</td>
          <td class="n wide">
            {r.avg_book_exit_move == null ? '–' : r.avg_book_exit_move.toLocaleString('de-DE', { maximumFractionDigits: 1 })}
          </td>
          <td class="n wide">{@render dev(r.after_book.own_deviation)}</td>
          <td class="n wide">{@render dev(r.after_book.opponent_deviation)}</td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  .wrap {
    min-height: 0;
    min-width: 0;
  }
  table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    font-variant-numeric: tabular-nums;
    font-size: var(--t-s);
  }
  thead th {
    position: sticky;
    top: 0;
    z-index: 1;
    background: var(--bg);
    border-bottom: 1px solid var(--line);
    font-weight: 600;
    color: var(--mute);
    text-align: left;
    padding: 0;
  }
  .sortb {
    display: inline-flex;
    align-items: center;
    gap: var(--s-1);
    width: 100%;
    min-height: 2.5rem;
    padding: 0 var(--s-3);
    font-size: var(--t-xs);
    color: var(--mute);
    border-radius: var(--r-xs);
    white-space: nowrap;
  }
  th.n .sortb {
    justify-content: flex-end;
  }
  .sortb:hover {
    color: var(--ink);
  }
  .sortb svg {
    width: 0.625rem;
    height: 0.625rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    opacity: 0;
    transition: rotate var(--dur-1) var(--ease-out);
  }
  .sortb svg.on {
    opacity: 1;
  }
  .sortb svg.up {
    rotate: 180deg;
  }
  th[aria-sort] .sortb {
    color: var(--ink);
  }
  td {
    padding: 0 var(--s-3);
    height: 2.75rem;
    border-bottom: 1px solid var(--line);
    white-space: nowrap;
  }
  tbody tr {
    cursor: pointer;
    transition: background-color var(--dur-1) var(--ease-out);
  }
  tbody tr:hover {
    background: var(--panel);
  }
  .n {
    text-align: right;
  }
  .name {
    width: 100%;
    max-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  td.name {
    display: table-cell;
  }
  .name a {
    color: var(--ink);
    font-weight: 600;
    text-decoration: none;
    border-radius: var(--r-xs);
  }
  .name a:hover {
    text-decoration: underline;
  }
  .dot {
    display: inline-block;
    width: 0.625rem;
    height: 0.625rem;
    margin-right: var(--s-2);
    border-radius: 50%;
    vertical-align: 0.05em;
    box-shadow: var(--ring-soft-in);
  }
  .dot.w {
    background: var(--pc-white);
  }
  .dot.b {
    background: var(--pc-black);
  }
  .score {
    min-width: 9rem;
  }
  .sbar {
    position: relative;
    display: inline-block;
    width: 5rem;
    height: 0.375rem;
    margin-right: var(--s-2);
    border-radius: var(--r-xs);
    background: var(--line);
    vertical-align: middle;
    overflow: hidden;
  }
  .sbar i {
    display: block;
    height: 100%;
    background: var(--acc);
    border-radius: var(--r-xs);
  }
  /* Markierung bei 50 % */
  .sbar b {
    position: absolute;
    left: 50%;
    top: 0;
    bottom: 0;
    width: 1px;
    background: var(--bg);
  }
  .pv {
    display: inline-block;
    min-width: 2.75rem;
    text-align: right;
  }
  .thin,
  td.thin .pv {
    color: var(--mute);
  }
  td.thin .sbar i {
    background: var(--mute);
    opacity: 0.5;
  }
  small {
    margin-left: var(--s-1);
    font-size: 0.75rem;
    color: var(--mute);
    display: inline-block;
    min-width: 1.75rem;
    text-align: left;
  }
  @media (max-width: 1023px) {
    .wide {
      display: none;
    }
  }
  @media (max-width: 599px) {
    .sbar {
      width: 3rem;
    }
    .score {
      min-width: 0;
    }
  }
</style>
