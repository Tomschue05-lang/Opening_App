<script lang="ts">
  import { api, toApiError, type ApiError, type OpeningOverview } from '../lib/api';
  import ErrorNotice from '../components/ErrorNotice.svelte';
  import SideDot from '../components/SideDot.svelte';
  import { progress } from '../lib/progress.svelte';
  import { isOpeningMastered, masteredCount } from '../lib/mastery-core';

  // initial: Auswahl aus der Adresse (#/mixed/s/pirc,danish-gambit); mit IDs filtert sie die Liste
  let { initial }: { initial?: string[] } = $props();

  let openings = $state<OpeningOverview[]>([]);
  let loading = $state(true);
  let failed = $state<ApiError | null>(null);

  function load() {
    failed = null;
    loading = true;
    api
      .openings()
      .then((r) => (openings = r.openings))
      .catch((e) => (failed = toApiError(e)))
      .finally(() => (loading = false));
  }
  load();

  const shown = $derived(openings.filter((o) => o.variation_count > 0 && (!initial?.length || initial.includes(o.id))));
  // Kartentitel wie auf der Startseite: bei „Caro-Kann Defense: Alien Gambit“ nur der Teil nach dem Doppelpunkt
  const shortName = (name: string) => {
    const i = name.indexOf(':');
    return i > 0 && name.slice(i + 1).trim() ? name.slice(i + 1).trim() : name;
  };
</script>

<h1 class="sr-only">Perfektionieren</h1>

{#if failed}
  <ErrorNotice text={failed.message} hint={failed.kind === 'offline' ? 'Starte ihn mit „uv run trainer“.' : ''} onretry={load} />
{:else if loading}
  <div class="grid" aria-hidden="true">
    {#each { length: 4 }, i (i)}
      <div class="card skeleton">
        <span class="skel" style:width="60%" style:height="1.25rem"></span>
        <span class="skel" style:width="40%" style:height="1rem"></span>
      </div>
    {/each}
  </div>
{:else}
  <div class="grid">
    {#each shown as o (o.id)}
      {@const n = masteredCount(progress.variations, o.id, o.variation_count)}
      <a
        class="card"
        class:gold={isOpeningMastered(progress.variations, o.id, o.variation_count)}
        href="#/perfect/{encodeURIComponent(o.id)}"
      >
        <div class="top">
          <SideDot side={o.side} />
          <h2 title={o.name}>{shortName(o.name)}</h2>
        </div>
        <span class="count num" class:zero={n === 0}>{n}/{o.variation_count} gemeistert</span>
      </a>
    {/each}
  </div>
{/if}

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-auto-rows: 5rem;
    align-content: start;
    gap: var(--s-3);
    min-width: 0;
  }
  .card {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: var(--s-2);
    min-width: 0;
    min-height: 0;
    padding: var(--s-3) var(--s-4);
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
  .count {
    font-size: var(--t-xs);
    font-weight: 600;
    color: var(--ink);
  }
  .count.zero {
    color: var(--mute);
    font-weight: 400;
  }
  .card.gold .count {
    color: var(--gold-ink);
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
