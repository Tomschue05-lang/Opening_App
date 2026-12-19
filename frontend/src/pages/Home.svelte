<script lang="ts">
  import { api, type OpeningOverview } from '../lib/api';
  import { lastSeen, progress } from '../lib/progress.svelte';
  import { dueVariations } from '../lib/progress-core';
  import { matches } from '../lib/motion';
  import SearchBar from '../components/SearchBar.svelte';
  import PillTabs from '../components/PillTabs.svelte';
  import PerfectMark from '../components/PerfectMark.svelte';
  import { countPerfect } from '../lib/perfect-core';

  let openings = $state<OpeningOverview[]>([]);
  let loading = $state(true);
  let query = $state('');
  let side = $state<'all' | 'w' | 'b'>('all');
  let errors = $state<string[]>([]);
  let failed = $state('');

  api
    .openings()
    .then((r) => {
      openings = r.openings;
      errors = r.errors;
    })
    .catch((e) => (failed = String(e)))
    .finally(() => (loading = false));

  const solved = (o: OpeningOverview) => Object.entries(progress.variations).filter(([k, r]) => r.stars > 0 && k.startsWith(o.id + '/')).length;
  const due = $derived(dueVariations(progress).length);
  const perfectN = (o: OpeningOverview) => Math.min(o.variation_count, countPerfect(progress.variations, o.id + '/'));
  const sideName = (s: string) => (s === 'w' ? 'Weiß' : 'Schwarz');

  // Suche über Name, Beschreibung, Seite und Gruppen; der Filter schränkt auf eine Seite ein
  const shown = $derived(
    openings.filter(
      (o) =>
        (side === 'all' || o.side === side) &&
        matches(query, o.name, o.description, o.parent_name, sideName(o.side), ...o.groups.map((g) => g.name)),
    ),
  );
</script>

<header class="page-head">
  <div class="row">
    <h1>Opening-Trainer</h1>
    <a class="btn pri" href="#/mixed">Alle Openings gemischt üben <span class="arrow" aria-hidden="true">→</span></a>
  </div>
  <p class="sub">Spiel die Zugfolgen deines Repertoires selbst, Zug für Zug. Danach analysierst du die Stellung mit Stockfish.</p>
</header>

{#if failed}
  <p class="fb bad">Das Backend ist nicht erreichbar ({failed}). Läuft <code>uv run trainer</code>?</p>
{/if}
{#if errors.length}
  <details class="fb bad"><summary>{errors.length} Fehler in den Inhalten</summary><ul>{#each errors as e}<li>{e}</li>{/each}</ul></details>
{/if}

{#if due}
  <p class="due">
    <span>{due} {due === 1 ? 'Linie' : 'Linien'} fällig</span>
    <a class="btn pri" href="#/review">Wiederholen <span class="arrow" aria-hidden="true">→</span></a>
  </p>
{/if}

<div class="tools">
  <SearchBar bind:value={query} placeholder="Openings suchen …" label="Openings suchen" />
  <PillTabs
    label="Seite"
    bind:value={side}
    options={[
      { value: 'all', label: 'Alle' },
      { value: 'w', label: 'Weiß' },
      { value: 'b', label: 'Schwarz' },
    ]}
  />
</div>

<div class="grid">
  {#if loading}
    {#each [0, 1, 2] as _}
      <div class="card skeleton" aria-hidden="true">
        <span class="skel" style:width="4rem" style:height="1.5rem" style:border-radius="var(--r-pill)"></span>
        <span class="skel" style:width="70%" style:height="1.625rem"></span>
        <span class="skel" style:width="100%" style:height="0.875rem" style:margin-top="0.75rem"></span>
        <span class="skel" style:width="100%" style:height="0.25rem"></span>
      </div>
    {/each}
  {/if}
  {#each shown as o, i (o.id)}
    <a class="card handoff" style:animation-delay="{i * 60}ms" href="#/o/{o.id}">
      <div class="top">
        <span class="piece" title={sideName(o.side)} role="img" aria-label={sideName(o.side)}>{o.side === 'w' ? '♔' : '♚'}</span>
        {#if perfectN(o)}<span class="perf"><PerfectMark label="perfekt" /> {perfectN(o)} / {o.variation_count} perfekt</span>{/if}
      </div>
      <h2 title={o.name}>{o.name}</h2>
      {#if true}
        {@const ls = lastSeen(o.id + '/')}
        <div class="foot">
          <div class="meta">
            <span>{o.variation_count} Variationen · {solved(o)} gelöst</span>
            <span class="seen" class:stale={ls.stale}>{ls.stale ? 'auffrischen' : ls.never ? 'noch nie geübt' : `zuletzt ${ls.text}`}</span>
          </div>
          <div class="bar"><i style:width="{o.variation_count ? (100 * solved(o)) / o.variation_count : 0}%"></i></div>
        </div>
      {/if}
    </a>
  {/each}
</div>
{#if !loading && !failed && !shown.length}
  <p class="empty handoff">Kein Opening{side !== 'all' ? ` mit ${sideName(side)}` : ''}{query ? ` passt zu „${query}“` : ''}.</p>
{/if}

<style>
  .due {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin: 0 0 1.25rem;
    font-weight: 600;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(17.5rem, 1fr));
    gap: 1rem;
  }
  .card {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
    padding: 1.125rem;
    border: 1px solid var(--line);
    border-radius: var(--r-lg);
    background: var(--panel);
    color: inherit;
    text-decoration: none;
    transition:
      border-color 0.2s,
      box-shadow 0.25s,
      translate 0.25s var(--spring);
  }
  .card:hover,
  .card:focus-visible {
    border-color: color-mix(in srgb, var(--ink) 22%, var(--line));
    box-shadow: var(--shadow-lg);
    translate: 0 -0.125rem;
  }
  .card.skeleton {
    pointer-events: none;
  }
  .tools {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem 1rem;
    flex-wrap: wrap;
    margin-bottom: 1.25rem;
  }
  .empty {
    color: var(--mute);
    text-align: center;
    padding: 2rem 0;
  }
  .card h2 {
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  /* Zahlen, „zuletzt“ und Balken sitzen in jeder Kachel gleich weit unten */
  .foot {
    margin-top: auto;
    padding-top: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 0.5rem;
  }
  .top .piece {
    font-size: var(--fs-xl);
    line-height: 1;
    color: var(--ink);
  }
  .perf {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    font-size: var(--fs-sm);
    color: var(--mute);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .seen {
    white-space: nowrap;
  }
  .seen.stale {
    color: var(--warn);
    font-weight: 600;
  }
  .meta {
    display: flex;
    justify-content: space-between;
    font-size: var(--fs-md);
    gap: 0.75rem;
    color: var(--mute);
  }
</style>
