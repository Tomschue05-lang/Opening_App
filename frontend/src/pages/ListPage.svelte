<script module lang="ts">
  // Seitenfilter und Scrollstand halten, bis die App neu geladen wird: Zurück aus einem Opening steht die Liste wie zuvor
  import type { Side } from '../lib/api';

  let side = $state<'all' | Side>('all');
  let scrolled = 0;

  const SIDES: { value: 'all' | Side; label: string }[] = [
    { value: 'all', label: 'Alle' },
    { value: 'w', label: 'Weiß' },
    { value: 'b', label: 'Schwarz' },
  ];
</script>

<script lang="ts">
  // Alle Openings als Liste mit Lernstand: die Startseite (#/).
  import { toApiError, type ApiError, type OpeningOverview } from '../lib/api';
  import { loadOverview, peekOverview, prefetchOpening } from '../lib/opening-cache';
  import { shortName } from '../lib/opening-name';
  import ErrorNotice from '../components/ErrorNotice.svelte';
  import { progress } from '../lib/progress.svelte';
  import { searchOpenings, sideName, tileStatus } from '../lib/home-core';
  import SearchBar from '../components/SearchBar.svelte';
  import PillTabs from '../components/PillTabs.svelte';
  import PerfectMark from '../components/PerfectMark.svelte';
  import SideDot from '../components/SideDot.svelte';

  const known = peekOverview();
  let openings = $state.raw<OpeningOverview[]>(known?.openings ?? []);
  let loading = $state(!known);
  let query = $state('');
  let failed = $state<ApiError | null>(null);

  function load() {
    failed = null;
    loading = true;
    loadOverview()
      .then((r) => (openings = r.openings))
      .catch((e) => (failed = toApiError(e)))
      .finally(() => (loading = false));
  }
  if (!known) load();

  // Der Filter schränkt auf eine Seite ein, die Suche geht über Openings und Variationen
  const shown = $derived(
    searchOpenings(
      openings.filter((o) => side === 'all' || o.side === side),
      query,
    ),
  );
</script>

<div class="home">
  {#if failed}
    <ErrorNotice text={failed.message} hint={failed.kind === 'offline' ? 'Starte ihn mit „uv run trainer“.' : ''} onretry={load} />
  {/if}

  <div class="tools">
    <SearchBar bind:value={query} placeholder="Opening, Variation …" label="Openings suchen" />
    <PillTabs label="Seite" options={SIDES} bind:value={side} />
  </div>

  <div class="grid" {@attach (el) => el.scrollTo(0, scrolled)} onscroll={(e) => (scrolled = e.currentTarget.scrollTop)}>
    {#if loading}
      {#each { length: 4 }, i (i)}
        <div class="card skeleton" aria-hidden="true">
          <span class="skel" style:width="60%" style:height="1.25rem"></span>
          <span class="skel" style:width="100%" style:height="0.25rem"></span>
        </div>
      {/each}
    {/if}
    {#each shown as { opening: o, hit }, i (o.id)}
      {@const t = tileStatus(progress, o.id, o.variation_count)}
      <a
        class="card handoff"
        class:gold={t.gold}
        style:animation-delay="{Math.min(i, 12) * 20}ms"
        href="#/o/{o.id}"
        onpointerenter={() => prefetchOpening(o.id)}
      >
        <div class="top">
          <SideDot side={o.side} />
          <h2 title={o.name}>{shortName(o.name)}</h2>
        </div>
        <div class="meta">
          <span class="count num" class:zero={t.kind === 'new'}>
            {#if t.mastered}<PerfectMark label="{t.mastered} gemeistert" />{/if}{t.solved}/{t.total}
          </span>
          {#if hit}<span class="hit" title={hit}>{hit}</span>{/if}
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

  .tools :global(.search) {
    margin-right: auto;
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
  .hit {
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .count {
    flex-shrink: 0;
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
