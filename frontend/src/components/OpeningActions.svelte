<script lang="ts">
  // Das ganze Opening üben: eine Hauptaktion, der Rest als ruhige Zeilen. Einzelne Linien startet die Liste links.
  import type { Opening, Variation } from '../lib/api';
  import { canLearnNew, neverPlayed, playMaia, practiceWeak, weakSpots } from '../lib/opening-practice';
  import { isNeverPlayed } from '../lib/progress-core';
  import { progress, variationPath } from '../lib/progress.svelte';

  let {
    opening,
    only,
  }: {
    opening: Opening;
    /** Auf dem Brett bis zu dieser einen Variation gespielt: Sie wird die Hauptaktion */
    only?: Variation;
  } = $props();

  const fresh = $derived(neverPlayed(opening));
  const started = $derived(fresh < opening.variations.length);
  const canLearn = $derived(canLearnNew(opening));
  const weak = $derived(weakSpots(opening));
</script>

<div class="acts">
  {#if only}
    <a class="btn pri" href="#{variationPath(opening.id, only.id)}">
      Diese Variation {isNeverPlayed(progress, opening.id, only.id) ? 'lernen' : 'üben'}
    </a>
  {:else if canLearn && !started}
    <a class="btn pri" href="#/lernen/{opening.id}">Neu lernen</a>
  {:else}
    <a class="btn pri" href="#/mixed/{opening.id}">Gemischt üben</a>
  {/if}
  {#if only || (canLearn && !started)}<a class="way" href="#/mixed/{opening.id}">Gemischt üben</a>{/if}
  {#if canLearn && (only || started)}
    <a class="way" href="#/lernen/{opening.id}">Neu lernen<span class="num">{fresh}</span></a>
  {/if}
  {#if weak.length}
    <button class="plain way" onclick={() => practiceWeak(opening)}>Schwachstellen üben<span class="num">{weak.length}</span></button>
  {/if}
  <a class="way" href="#/perfect/{opening.id}">Perfektionieren</a>
  <a class="way" href="#/puzzles/go/{opening.id}">Puzzles</a>
  <button class="plain way" onclick={() => playMaia(opening)}>Gegen Maia</button>
  {#if opening.guide.length || opening.stats?.lines}<a class="way" href="#/o/{opening.id}/uebersicht">Konzepte und Pläne</a>{/if}
</div>

<style>
  .acts {
    display: grid;
  }
  .pri {
    margin-bottom: var(--s-2);
  }
  .way {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 2.5rem;
    padding: 0 var(--s-2);
    border-bottom: 1px solid var(--line);
    border-radius: 0;
    color: var(--ink);
    font: 500 var(--t-base) / 1.3 var(--font);
    text-align: left;
    text-decoration: none;
    transition: background-color var(--dur-1) var(--ease-out);
  }
  .way:last-child {
    border-bottom: 0;
  }
  .way:hover {
    background: var(--panel);
  }
  .way:active {
    scale: none;
  }
  .num {
    color: var(--mute);
    font-size: var(--t-s);
  }
  @media (max-width: 1023px) {
    .acts {
      grid-template-columns: 1fr 1fr;
      column-gap: var(--s-4);
    }
    .pri {
      grid-column: 1 / -1;
    }
    .way {
      min-height: var(--ctl-m);
      border-bottom: 1px solid var(--line);
    }
  }
</style>
