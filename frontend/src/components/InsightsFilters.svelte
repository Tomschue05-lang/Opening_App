<script lang="ts">
  // Filterleiste der Insights-Seite (L9): Zeitklassen und Konten mehrfach, Zeitraum und Farbe einfach.
  // Mehrfachauswahl: nichts gewählt = alle (alle Chips an); der letzte abgewählte Chip schaltet wieder alle an.
  import PillTabs from './PillTabs.svelte';
  import {
    PERIODS,
    PERIOD_LABEL,
    TC_LABEL,
    TIME_CLASSES,
    toggle,
    type Color,
    type InsightFilters,
    type Period,
  } from '../lib/insights-filters';
  import { accountKey, type WarehouseAccount } from '../lib/insights-api';

  let { filters, accounts, onchange }: { filters: InsightFilters; accounts: WarehouseAccount[]; onchange: (f: InsightFilters) => void } =
    $props();

  /** Umschalten mit „nichts = alle“: gibt die neue Liste zurück (leer, wenn alle oder keiner gewählt ist). */
  function flip<T>(all: readonly T[], cur: readonly T[], v: T): T[] {
    const next = toggle(cur.length ? cur : all, v);
    return next.length === 0 || next.length === all.length ? [] : all.filter((x) => next.includes(x));
  }
  const on = <T,>(cur: readonly T[], v: T) => !cur.length || cur.includes(v);

  const accKeys = $derived(accounts.map(accountKey));
  const PLATFORM: Record<string, string> = { chesscom: 'chess.com', lichess: 'Lichess', pgn: 'PGN' };
  const colorVal = $derived<'all' | Color>(filters.color ?? 'all');
</script>

<div class="fbar" role="group" aria-label="Filter">
  <div class="chips" role="group" aria-label="Zeitklassen">
    {#each TIME_CLASSES as t (t)}
      <button
        type="button"
        class="chip"
        aria-pressed={on(filters.tc, t)}
        onclick={() => onchange({ ...filters, tc: flip(TIME_CLASSES, filters.tc, t) })}
      >
        {TC_LABEL[t]}
      </button>
    {/each}
  </div>
  <PillTabs
    label="Zeitraum"
    options={PERIODS.map((p) => ({ value: p, label: PERIOD_LABEL[p] }))}
    bind:value={() => filters.period, (v: Period | undefined) => v && v !== filters.period && onchange({ ...filters, period: v })}
  />
  <PillTabs
    label="Farbe"
    options={[
      { value: 'all', label: 'Alle' },
      { value: 'w', label: 'Weiß' },
      { value: 'b', label: 'Schwarz' },
    ]}
    bind:value={
      () => colorVal, (v: 'all' | Color | undefined) => v && v !== colorVal && onchange({ ...filters, color: v === 'all' ? null : v })
    }
  />
  {#if accounts.length > 1}
    <div class="chips" role="group" aria-label="Konten">
      {#each accounts as a, i (accKeys[i])}
        <button
          type="button"
          class="chip"
          aria-pressed={on(filters.accounts, accKeys[i])}
          title="{PLATFORM[a.platform] ?? a.platform}: {a.username}"
          onclick={() => onchange({ ...filters, accounts: flip(accKeys, filters.accounts, accKeys[i]) })}
        >
          {a.username}
        </button>
      {/each}
    </div>
  {/if}
</div>

<style>
  .fbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s-2) var(--s-3);
    min-width: 0;
  }
  /* Mehrfachauswahl im gleichen Gehäuse wie PillTabs: gewählte Chips liegen hell auf der getönten Schiene */
  .chips {
    display: inline-flex;
    flex-wrap: wrap;
    padding: var(--s-1);
    border-radius: var(--r-pill);
    background: color-mix(in srgb, var(--ink) 7%, var(--bg));
    max-width: 100%;
  }
  .chip {
    min-height: 0;
    height: 2rem;
    padding: 0 var(--s-4);
    border: 0;
    background: none;
    color: var(--mute);
    font-size: var(--t-s);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 12rem;
    transition:
      color var(--dur-1) var(--ease-out),
      background-color var(--dur-1) var(--ease-out),
      box-shadow var(--dur-1) var(--ease-out);
  }
  .chip:hover:not(:disabled) {
    color: var(--ink);
  }
  .chip[aria-pressed='true'] {
    background: var(--bg);
    color: var(--ink);
    box-shadow: var(--e-1);
  }
  @media (max-width: 599px) {
    .fbar > :global(*) {
      flex: 1 1 100%;
    }
    .chips {
      display: flex;
    }
    .chip {
      flex: 1 1 auto;
      padding: 0 var(--s-3);
    }
  }
</style>
