<script lang="ts">
  // Openings der chess.com-Partien: Häufigkeit, Gewinnquote, Genauigkeit im Opening, Repertoire (sortierbar).
  import { pct, sortRows, type OpeningRow, type SortKey } from '../lib/partien-core';
  import { openingPath } from '../lib/router.svelte';
  import SideDot from './SideDot.svelte';
  import './partien-table.css';

  let { rows }: { rows: OpeningRow[] } = $props();

  let sortKey = $state<SortKey>('games');
  let sortDir = $state<'asc' | 'desc'>('desc');
  const sorted = $derived(sortRows(rows, sortKey, sortDir));

  function sortBy(k: SortKey) {
    if (sortKey === k) sortDir = sortDir === 'desc' ? 'asc' : 'desc';
    else {
      sortKey = k;
      sortDir = k === 'name' ? 'asc' : 'desc';
    }
  }
  const aria = (k: SortKey) => (sortKey === k ? (sortDir === 'desc' ? 'descending' : 'ascending') : 'none');
  const arrow = (k: SortKey) => (sortKey === k ? (sortDir === 'desc' ? '↓' : '↑') : '');
  const fmt = (n: number) => Math.round(n).toLocaleString('de-DE');
</script>

<div class="pt">
  <table>
    <thead>
      <tr>
        <th aria-sort={aria('name')}><button class="plain" onclick={() => sortBy('name')}>Opening {arrow('name')}</button></th>
        <th class="num" aria-sort={aria('games')}>
          <button class="plain" onclick={() => sortBy('games')}>Partien {arrow('games')}</button>
        </th>
        <th aria-sort={aria('score')}><button class="plain" onclick={() => sortBy('score')}>Gewinnquote {arrow('score')}</button></th>
        <th class="num" aria-sort={aria('accuracy')}>
          <button class="plain" onclick={() => sortBy('accuracy')} title="Genauigkeit der eigenen Züge in der Eröffnungsphase">
            Genauigkeit {arrow('accuracy')}
          </button>
        </th>
        <th>Repertoire</th>
      </tr>
    </thead>
    <tbody>
      {#each sorted as r (r.key)}
        {@const n = r.win + r.draw + r.loss}
        <tr>
          <td data-label="Opening" class="name">
            <SideDot side={r.side} />
            {#if r.id}<a href="#{openingPath(r.id)}">{r.name}</a>{:else}<span>{r.name}</span>{/if}
          </td>
          <td data-label="Partien" class="num">{fmt(r.games)} <small>{fmt(r.share * 100)} %</small></td>
          <td data-label="Gewinnquote">
            <span class="wq">
              <span class="wdl" role="img" aria-label="{r.win} Siege, {r.draw} Remis, {r.loss} Niederlagen">
                <i class="w" style:width="{pct(r.win, n)}%"></i><i class="d" style:width="{pct(r.draw, n)}%"></i><i
                  class="l"
                  style:width="{pct(r.loss, n)}%"
                ></i>
              </span>
              <small>{fmt(r.score)} %</small>
            </span>
          </td>
          <td data-label="Genauigkeit" class="num">
            {#if r.accuracy !== undefined}{fmt(r.accuracy)} %{#if r.analyzed < r.games}<small>
                  {r.analyzed} von {r.games}
                </small>{/if}{:else}<span class="mute">–</span>{/if}
          </td>
          <td data-label="Repertoire" class="rep">
            {#if r.inRepertoire}
              <span class="yes">im Repertoire</span>
              {#if r.id}<a class="btn sm" href="#{openingPath(r.id)}">Üben</a>{/if}
            {:else if r.suggest}
              <span class="suggest">nicht im Repertoire</span>
            {:else}
              <span class="mute">nein</span>
            {/if}
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  .wq {
    display: flex;
    align-items: center;
    gap: var(--s-2);
    min-width: 9rem;
  }
  .wq small {
    margin: 0;
    min-width: 2.25rem;
    text-align: right;
  }
  .wdl {
    display: flex;
    width: 100%;
    min-width: 5rem;
    height: 0.625rem;
    border-radius: var(--r-xs);
    overflow: hidden;
    background: var(--line);
    margin: var(--s-2) 0;
  }
  .wdl i {
    display: inline-block;
    height: 100%;
  }
  .wdl i + i {
    border-left: 1px solid var(--panel);
  }
  .wdl .w {
    background: var(--good);
  }
  .wdl .d {
    background: var(--pc-draw);
  }
  .wdl .l {
    background: var(--bad);
  }
  .rep {
    white-space: nowrap;
  }
  .yes {
    margin-right: var(--s-3);
  }
  .yes,
  .suggest {
    color: var(--mute);
  }
  @media (max-width: 760px) {
    .wq {
      min-width: 0;
    }
  }
</style>
