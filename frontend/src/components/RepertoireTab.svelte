<script lang="ts">
  // Insights, Abschnitt „Repertoire“: die chess.com-Partien gegen das eigene Repertoire (H7, I1, I5, I6, I9, I18).
  import { untrack } from 'svelte';
  import type { OpeningOverview } from '../lib/api';
  import type { InsightFilters } from '../lib/insights-filters';
  import { getAccuracy } from '../lib/partien-accuracy';
  import { aggregateOpenings, autoAnalyse, deviations, gamesFor, LOAD_MONTHS, weakGames } from '../lib/partien-core';
  import { analysePartien, cancelAnalysis, loadGames, partien } from '../lib/partien-store.svelte';
  import { bookedCount } from '../lib/partien-weak';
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
  const weakBooked = $derived(progress.settings.partienWeak ? bookedCount(progress, classGames) : 0);
  const reload = () => user && loadGames(user, LOAD_MONTHS[filters.period], true);

  // Stellen buchen, sobald Partien da sind oder der Schalter im Konto-Menü angeht
  $effect(() => {
    const list = classGames;
    if (progress.settings.partienWeak) untrack(() => bookWeak(list));
  });

  // Stockfish rechnet erst, wenn das Laden durch ist; ältere und Daily-Partien nur auf Knopfdruck
  let withOlder = $state(false);
  const auto = $derived(autoAnalyse(games, filters.tc));
  const toAnalyse = $derived(withOlder ? games : auto);
  const skipped = $derived(games.length - toAnalyse.length);
  $effect(() => {
    const [name, list, ready] = [user, toAnalyse, loaded && !partien.loading];
    if (name && ready) untrack(() => analysePartien(name, list));
  });
</script>

{#if !profile.ready}
  <div class="skel sk"></div>
{:else if !user}
  <p class="empty">Trag deinen chess.com-Namen oben rechts beim Konto-Symbol ein, dann siehst du hier dein Repertoire in deinen Partien.</p>
{:else}
  <div class="rp">
    <div class="tools">
      <b>{user}</b>
      <button class="sm" disabled={!mine || partien.loading} onclick={reload} title="Neue Partien bei chess.com abholen">Aktualisieren</button>
    </div>

    {#if weakBooked}
      <p class="progress weak">{weakBooked === 1 ? '1 Stelle aus deinen Partien ist' : `${weakBooked} Stellen aus deinen Partien sind`} jetzt in <a href="#/review">Wiederholen</a>.</p>
    {/if}

    {#if mine && partien.error}<ErrorNotice text={partien.error} onretry={reload} />{/if}

    {#if all.length && partien.loading}
      <p class="progress quiet" role="status">Aktualisiere …{partien.syncMsg ? ` ${partien.syncMsg}` : ''}</p>
    {:else if !all.length && (!loaded || partien.loading)}
      <p class="progress" role="status"><span class="spin" aria-hidden="true"></span>{mine && partien.syncMsg ? `Lade Partien: ${partien.syncMsg}` : 'Lade Partien …'}</p>
    {/if}

    {#if loaded && !partien.loading && !partien.error && !games.length}
      <p class="empty">In diesem Zeitraum gibt es keine Partien. Wähle einen längeren Zeitraum oder eine andere Zeitkontrolle.</p>
    {:else if games.length}
      {#if partien.accRunning && partien.acc.done < partien.acc.total}
        <p class="progress" role="status">
          <span class="spin" aria-hidden="true"></span>{partien.acc.done} von {partien.acc.total} Partien analysiert
          <button class="link" onclick={cancelAnalysis}>Abbrechen</button>
        </p>
      {:else if partien.acc.total && partien.acc.done >= partien.acc.total}
        <p class="progress">Alle {partien.acc.total} Partien im Opening analysiert und gespeichert.</p>
      {:else if partien.acc.total && !partien.accRunning}
        <p class="progress">{partien.acc.done} von {partien.acc.total} Partien im Opening analysiert.</p>
      {/if}

      {#if skipped}
        <p class="progress quiet">
          Analysiert werden die letzten 6 Monate.
          <button class="link" onclick={() => (withOlder = true)}>Auch {skipped === 1 ? '1 weitere Partie' : `${skipped.toLocaleString('de-DE')} weitere Partien`} analysieren</button>
        </p>
      {/if}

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
  .tools {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-3);
  }
  .progress {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s-2);
    color: var(--mute);
    margin: 0;
  }
  .progress.weak {
    display: block;
  }
  .progress.quiet {
    font-size: var(--t-s);
  }
  .progress.weak a {
    color: var(--acc);
    text-underline-offset: 0.2em;
  }
  .spin {
    width: 0.875rem;
    height: 0.875rem;
    border: 0.125rem solid var(--line);
    border-top-color: var(--acc);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin {
    to {
      rotate: 360deg;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .spin {
      animation: none;
    }
  }
  h2 {
    margin: var(--s-4) 0 0;
    font-size: var(--t-l);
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
