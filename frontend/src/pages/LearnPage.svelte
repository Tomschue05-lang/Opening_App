<script lang="ts">
  // Neu lernen eines Openings: erst das Konzept auf dem Brett (Idee, Hebel, Felder, Fallen), dann die neuen Linien.
  import type { Opening } from '../lib/api';
  import type { Key } from '@lichess-org/chessground/types';
  import Board from '../components/Board.svelte';
  import { conceptSteps } from '../lib/guide';
  import { loadOpening } from '../lib/opening-cache';
  import { isEditableTarget } from '../lib/shortcuts';
  import TrainPage from './TrainPage.svelte';

  let { openingId }: { openingId: string } = $props();
  let opening = $state<Opening | null>(null);
  let lines = $state(false);
  let i = $state(0);
  $effect(() => {
    // Fehler zeigt die Trainingsseite samt „Nochmal“
    loadOpening(openingId).then(
      (o) => (opening = o),
      () => (lines = true),
    );
  });
  const steps = $derived(opening ? conceptSteps(opening.guide, opening.side) : []);
  const step = $derived(steps[i]);
  const last = $derived(i === steps.length - 1);

  function go(n: number) {
    if (n >= steps.length) lines = true;
    else i = Math.max(0, n);
  }
  function onkey(e: KeyboardEvent) {
    if (lines || !step || isEditableTarget(e.target as HTMLElement) || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft') go(i - 1);
    else if (e.key === 'ArrowRight' && !last) go(i + 1);
    else return;
    e.preventDefault();
  }
  const noDests = new Map<Key, Key[]>();
</script>

<svelte:window onkeydown={onkey} />

{#if lines || (opening && !steps.length)}
  <TrainPage learn {openingId} />
{:else if opening && step}
  <section class="concept" class:solo={!step.board}>
    <div class="text" aria-live="polite">
      <p class="where">
        <a href="#/o/{opening.id}">{opening.name}</a>
        <span>Konzept {i + 1} / {steps.length}</span>
      </p>
      <h1>{step.title}</h1>
      <!-- step.html kommt aus renderMarkdown (escaped zuerst, siehe markdown.ts) -->
      <!-- eslint-disable-next-line svelte/no-at-html-tags -->
      {@html step.html}
      {#if step.board?.caption}<p class="cap">{step.board.caption}</p>{/if}
      <div class="ctrl">
        {#if i > 0}<button onclick={() => go(i - 1)}>Zurück</button>{/if}
        <button class="pri" onclick={() => go(i + 1)}>{last ? 'Erste Linie lernen' : 'Weiter'}</button>
        {#if !last}<button class="ghost" onclick={() => (lines = true)}>Direkt zu den Linien</button>{/if}
      </div>
    </div>
    {#if step.board}
      <div class="bd">
        <Board
          fen={step.board.fen}
          orientation={step.board.orientation}
          turnColor={step.board.turn}
          dests={noDests}
          lastMove={step.board.lastMove}
          shapes={step.board.shapes}
          onmove={() => {}}
        />
      </div>
    {/if}
  </section>
{/if}

<style>
  .concept {
    display: grid;
    grid-template-columns: minmax(0, 32rem) minmax(0, min(44rem, 100vh - 10rem));
    justify-content: center;
    align-items: center;
    gap: var(--s-5) var(--s-7);
    padding: var(--s-5) 0;
  }
  .concept.solo {
    grid-template-columns: minmax(0, 42rem);
  }
  .where {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: var(--s-2);
    margin: 0 0 var(--s-3);
    color: var(--mute);
    font-size: var(--t-s);
  }
  .where a {
    color: inherit;
  }
  h1 {
    margin: 0 0 var(--s-3);
  }
  .text :global(p) {
    max-width: 60ch;
  }
  .text :global(ul) {
    margin: 0 0 var(--s-3);
    padding-left: var(--s-4);
    display: grid;
    gap: var(--s-2);
  }
  .text :global(li::marker) {
    color: var(--acc);
  }
  .text :global(p.key) {
    box-shadow: var(--bar-acc);
    padding: var(--s-1) 0 var(--s-1) var(--s-3);
    font-weight: 500;
  }
  .cap {
    color: var(--mute);
  }
  .ctrl {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-2);
    margin-top: var(--s-5);
  }
  .bd {
    border-radius: var(--r-s);
    overflow: hidden;
    box-shadow: var(--ring-line);
  }
  @media (max-width: 760px) {
    .concept {
      grid-template-columns: minmax(0, 1fr);
      align-items: start;
      padding: var(--s-3) 0;
    }
    .bd {
      order: -1;
    }
  }
</style>
