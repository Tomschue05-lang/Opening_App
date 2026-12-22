<script lang="ts">
  import { api, toApiError, type ApiError, type OpeningOverview } from '../lib/api';
  import ErrorNotice from '../components/ErrorNotice.svelte';
  import { progress } from '../lib/progress.svelte';
  import { matches } from '../lib/motion';
  import { tileStatus } from '../lib/home-core';
  import SearchBar from '../components/SearchBar.svelte';
  import PillTabs from '../components/PillTabs.svelte';
  import PerfectMark from '../components/PerfectMark.svelte';
  import SideDot from '../components/SideDot.svelte';

  let openings = $state<OpeningOverview[]>([]);
  let loading = $state(true);
  let query = $state('');
  let side = $state<'all' | 'w' | 'b'>('all');
  let errors = $state<string[]>([]);
  let failed = $state<ApiError | null>(null);

  function load() {
    failed = null;
    loading = true;
    api
      .openings()
      .then((r) => {
        openings = r.openings;
        errors = r.errors;
      })
      .catch((e) => (failed = toApiError(e)))
      .finally(() => (loading = false));
  }
  load();

  const sideName = (s: string) => (s === 'w' ? 'Weiß' : 'Schwarz');

  // Suche über Name, Beschreibung, Seite und Gruppen; der Filter schränkt auf eine Seite ein
  const shown = $derived(
    openings.filter(
      (o) =>
        (side === 'all' || o.side === side) &&
        matches(query, o.name, o.description, o.parent_name, sideName(o.side), ...o.groups.map((g) => g.name)),
    ),
  );
  // Kartentitel: bei „Caro-Kann Defense: Alien Gambit“ nur den Teil nach dem Doppelpunkt zeigen (voller Name im Tooltip)
  const shortName = (name: string) => {
    const i = name.indexOf(':');
    return i > 0 && name.slice(i + 1).trim() ? name.slice(i + 1).trim() : name;
  };
</script>

<div class="home">
  {#if failed}
    <ErrorNotice text={failed.message} hint={failed.kind === 'offline' ? 'Starte ihn mit „uv run trainer“.' : ''} onretry={load} />
  {/if}
  {#if errors.length}
    <details class="fb bad">
      <summary>{errors.length} Fehler in den Inhalten</summary>
      <ul>
        {#each errors as e, ei (ei)}<li>{e}</li>{/each}
      </ul>
    </details>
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
      {#each { length: 4 }, i (i)}
        <div class="card skeleton" aria-hidden="true">
          <span class="skel" style:width="60%" style:height="1.25rem"></span>
          <span class="skel" style:width="100%" style:height="0.25rem"></span>
        </div>
      {/each}
    {/if}
    {#each shown as o, i (o.id)}
      {@const t = tileStatus(progress, o.id, o.variation_count)}
      <a class="card handoff" class:gold={t.gold} style:animation-delay="{i * 40}ms" href="#/o/{o.id}">
        <div class="top">
          <SideDot side={o.side} />
          <h2 title={o.name}>{shortName(o.name)}</h2>
        </div>
        <div class="meta">
          <span class="count num" class:zero={t.kind === 'new'}>
            {#if t.mastered}<PerfectMark label="{t.mastered} gemeistert" />{/if}{t.solved}/{t.total}
          </span>
          {#if t.stale}
            <span class="st stale">auffrischen</span>
          {/if}
        </div>
        <div class="bar" role="presentation"><i style:width="{t.pct}%"></i></div>
      </a>
    {/each}
    {#if !loading && !failed && !shown.length}
      <p class="empty handoff">Kein Opening{side !== 'all' ? ` mit ${sideName(side)}` : ''}{query ? ` passt zu „${query}“` : ''}.</p>
    {/if}
  </div>
</div>

<style>
  /* Ab Desktop: Seite füllt .main, nur das Kartenraster scrollt intern (DESIGN 5.1/5.5). */
  .home {
    display: flex;
    flex-direction: column;
    gap: var(--s-4);
    min-width: 0;
    min-height: 0;
  }
  .home > :not(.grid) {
    flex-shrink: 0;
  }
  @media (min-width: 1024px) {
    :global(.band:has(> .home)) {
      height: 100%;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
    }
    .home {
      flex: 1;
      height: 100%;
    }
    .grid {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      scrollbar-width: thin;
      scrollbar-color: color-mix(in srgb, var(--ink) 25%, transparent) transparent;
    }
  }

  .tools {
    display: flex;
    align-items: center;
    gap: var(--s-2) var(--s-3);
    flex-wrap: wrap;
    min-width: 0;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-auto-rows: 5rem;
    align-content: start;
    gap: var(--s-3);
    min-width: 0;
    padding-bottom: var(--s-1);
  }
  .card {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: var(--s-2);
    min-width: 0;
    min-height: 0;
    padding: var(--s-2) var(--s-4) var(--s-3);
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    background: var(--panel);
    color: inherit;
    text-decoration: none;
    transition:
      border-color var(--dur-1) var(--ease-out),
      background-color var(--dur-1) var(--ease-out);
  }
  .card:hover,
  .card:focus-visible {
    border-color: color-mix(in srgb, var(--ink) 28%, var(--line));
    background: var(--surface-2);
  }
  /* Gemeistert (W3b): Liquid-Glass-Gold, Form wie jede Kachel */
  .card.gold {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    background: var(--gold-fill);
    backdrop-filter: blur(0.875rem) saturate(1.5);
    border-color: var(--gold-line);
    box-shadow:
      inset 0 1px 0 var(--gold-edge),
      inset 0 -1px 0 rgb(160 110 0 / 0.2),
      0 0.5rem 1.25rem -0.5rem var(--gold-shadow);
  }
  /* Glanz: heller Verlauf oben und diagonaler Streifen */
  .card.gold::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background:
      linear-gradient(105deg, transparent 38%, var(--gold-sheen) 50%, transparent 62%),
      linear-gradient(180deg, var(--gold-sheen-top), transparent 55%);
  }
  .card.gold:hover,
  .card.gold:focus-visible {
    border-color: var(--gold);
    background: var(--gold-fill);
    box-shadow:
      inset 0 1px 0 var(--gold-edge),
      inset 0 -1px 0 rgb(160 110 0 / 0.2),
      0 0.625rem 1.5rem -0.5rem var(--gold-shadow);
  }
  .card.skeleton {
    pointer-events: none;
    justify-content: center;
  }
  .top {
    display: flex;
    align-items: center;
    gap: var(--s-2);
    min-width: 0;
  }
  .card h2 {
    margin: 0;
    flex: 1;
    min-width: 0;
    font: 600 var(--t-m) / 1.25 var(--font);
    letter-spacing: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-2);
    min-height: var(--s-4);
    font-size: var(--t-xs);
    color: var(--mute);
  }
  .count {
    display: inline-flex;
    align-items: center;
    gap: var(--s-1);
    color: var(--ink);
    font-weight: 600;
  }
  .count.zero {
    color: var(--mute);
    font-weight: 400;
  }
  .st {
    white-space: nowrap;
    font-weight: 600;
  }
  .st.stale {
    color: var(--warn);
  }
  .bar {
    height: var(--s-1);
    border-radius: var(--r-pill);
    background: var(--line);
    overflow: hidden;
  }
  .card:hover .bar,
  .card:focus-visible .bar {
    background: color-mix(in srgb, var(--ink) 18%, var(--line));
  }
  .bar i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--acc);
  }
  .card.gold .bar,
  .card.gold:hover .bar,
  .card.gold:focus-visible .bar {
    background: color-mix(in srgb, var(--gold-ink) 22%, transparent);
  }
  .card.gold .bar i {
    background: linear-gradient(90deg, var(--gold-mark), var(--gold-ink), var(--gold-mark));
  }
  .card.gold .meta,
  .card.gold .count {
    color: var(--gold-ink);
  }
  .empty {
    grid-column: 1 / -1;
    color: var(--mute);
    text-align: center;
    padding: var(--s-6) 0;
  }

  @media (max-width: 1100px) {
    .grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
  @media (max-width: 760px) {
    .grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 599px) {
    .grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .card {
      transition: none;
    }
  }
</style>
