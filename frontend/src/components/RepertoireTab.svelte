<script lang="ts">
  // Insights, Abschnitt „Repertoire“: die chess.com-Partien gegen das eigene Repertoire (H7, I1, I5, I6, I9, I18).
  import { untrack } from 'svelte';
  import type { OpeningOverview } from '../lib/api';
  import type { InsightFilters } from '../lib/insights-filters';
  import { getAccuracy } from '../lib/partien-accuracy';
  import { aggregateOpenings, autoAnalyse, deviations, gamesFor, LOAD_MONTHS, weakGames } from '../lib/partien-core';
  import { analysePartien, loadGames, partien } from '../lib/partien-store.svelte';
  import { bookWeak } from '../lib/partien-weak-sync';
  import { profile } from '../lib/profile.svelte';
  import { progress } from '../lib/progress.svelte';
  import ErrorNotice from './ErrorNotice.svelte';
  import RepertoireDevs from './RepertoireDevs.svelte';
  import RepertoireGames from './RepertoireGames.svelte';
  import RepertoireOpenings from './RepertoireOpenings.svelte';

  let { filters, openings }: { filters: InsightFilters; openings: OpeningOverview[] } = $props();

  const user = $derived(profile.chesscom);
  const mine = $derived(!!user && partien.user.toLowerCase() === user.toLowerCase());
  const all = $derived(mine ? partien.games : []);
  const loaded = $derived(mine && partien.loaded);
  const games = $derived(gamesFor(all, filters));
  const accOf = (id: string) => {
    void partien.accTick; // Neuberechnung, wenn eine Analyse fertig wird
    return getAccuracy(id)?.accuracy;
  };
  const rows = $derived(aggregateOpenings(games, accOf));
  const nameOf = (id: string) => openings.find((o) => o.id === id)?.name ?? id;
  const devs = $derived(deviations(games, nameOf));
  const classGames = $derived(weakGames(all, filters.tc));
  const reload = () => user && loadGames(user, LOAD_MONTHS[filters.period], true);

  // Stellen buchen, sobald Partien da sind oder der Schalter im Konto-Menü angeht
  $effect(() => {
    const list = classGames;
    if (progress.settings.partienWeak) untrack(() => bookWeak(list));
  });

  // Stockfish rechnet still im Hintergrund, sobald das Laden durch ist (letzte 6 Monate, siehe autoAnalyse)
  $effect(() => {
    const [name, list, ready] = [user, autoAnalyse(games, filters.tc), loaded && !partien.loading];
    if (name && ready) untrack(() => analysePartien(name, list));
  });
</script>

{#if !profile.ready}
  <div class="skel sk"></div>
{:else if !user}
  <p class="empty">Trag deinen chess.com-Namen oben rechts beim Konto-Symbol ein, dann siehst du hier dein Repertoire in deinen Partien.</p>
{:else}
  <div class="rp">
    {#if mine && partien.error}<ErrorNotice text={partien.error} onretry={reload} />{/if}

    {#if !all.length && (!loaded || partien.loading)}
      <div class="skel sk" role="status" aria-label="Lade Partien"></div>
    {:else if loaded && !partien.loading && !partien.error && !games.length}
      <p class="empty">In diesem Zeitraum gibt es keine Partien. Wähle einen längeren Zeitraum oder eine andere Zeitkontrolle.</p>
    {:else if games.length}
      <h2>Wo du aus dem Repertoire fällst</h2>
      <RepertoireDevs {devs} {nameOf} />

      <h2>Genauigkeit im Opening</h2>
      <RepertoireOpenings {rows} />

      <h2>Letzte Partien</h2>
      <RepertoireGames {games} />
    {/if}
  </div>
{/if}

<style>
  .rp {
    display: flex;
    flex-direction: column;
    gap: var(--s-3);
    min-width: 0;
  }
  h2 {
    margin: var(--s-4) 0 0;
    font-size: var(--t-l);
  }
  h2:first-of-type {
    margin-top: var(--s-2);
  }
  .empty {
    margin: 0;
    color: var(--mute);
    padding: var(--s-5) 0;
  }
  .sk {
    height: 12rem;
  }
</style>
