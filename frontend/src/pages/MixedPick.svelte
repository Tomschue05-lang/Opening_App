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
  .card.gold {
    background: var(--gold-bg);
    border-color: color-mix(in srgb, var(--gold) 45%, var(--line));
  }
  .card.gold:hover,
  .card.gold:focus-visible {
    border-color: var(--gold);
    background: var(--gold-bg);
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
    color: var(--gold);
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
