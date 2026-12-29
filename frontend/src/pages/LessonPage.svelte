<script lang="ts">
  // Lernen mit Kapiteln (#/lernen/<id>, docs/tasks/LERNEN.md): links Kapitel und Linien, in der Mitte das Brett, rechts ein kurzer Satz.
  import { Chess } from 'chess.js';
  import Board from '../components/Board.svelte';
  import ErrorNotice from '../components/ErrorNotice.svelte';
  import '../components/lesson-layout.css';
  import { toApiError, type Opening } from '../lib/api';
  import { extraLines } from '../lib/lessons/extra';
  import { loadLesson } from '../lib/lessons/load';
  import type { Lesson } from '../lib/lessons/types';
  import { loadOpening } from '../lib/opening-cache';
  import { progress } from '../lib/progress.svelte';

  let { openingId }: { openingId: string } = $props();

  let opening = $state.raw<Opening | null>(null);
  let lesson = $state.raw<Lesson | null>(null);
  let error = $state('');
  const done = $derived(new Set(progress.lessons[openingId]?.parts));

  const extra = $derived(opening && lesson ? extraLines(opening, lesson) : []);

  async function load() {
    error = '';
    try {
      const [o, l] = await Promise.all([loadOpening(openingId), loadLesson(openingId)]);
      opening = o;
      lesson = l ?? null;
    } catch (e) {
      const ae = toApiError(e);
      error = ae.kind === 'not_found' ? 'Dieses Opening gibt es nicht (mehr).' : ae.message;
    }
  }
  $effect(() => void load());
</script>

{#if error}
  <ErrorNotice text={error} onretry={load} />
{:else if opening && !lesson}
  <p class="sub">Für dieses Opening gibt es noch keine Kapitel. <a href="#/o/{openingId}">Zum Opening</a></p>
{:else if opening && lesson}
  <div class="lesson-stage">
    <nav class="lesson-left" aria-label="Kapitel">
      <ol>
        {#each lesson.kapitel as k, i (i)}
          <li class:done={done.has(i)}>
            <b>{i + 1}</b><span>
              {done.has(i) ? k.merk : k.titel}{#if k.name}<small>{k.name}</small>{/if}
            </span>
          </li>
        {/each}
        {#each extra as x (x.id)}
          <li><span class="extra">{x.titel}<small>{x.zuege}</small></span></li>
        {/each}
      </ol>
    </nav>
    <div class="lesson-board">
      <Board
        fen={new Chess().fen()}
        orientation={lesson.side === 'b' ? 'black' : 'white'}
        turnColor="white"
        dests={new Map()}
        onmove={() => {}}
      />
    </div>
    <div class="lesson-right">
      <h1>{opening.name}</h1>
      <p class="sub">{lesson.kapitel.length} Kapitel, dann eine Partie und {lesson.vertiefen.length} Linien zum Vertiefen.</p>
    </div>
  </div>
{/if}

<style>
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  li {
    display: grid;
    grid-template-columns: 1.5rem 1fr;
    padding: var(--s-3);
    border-bottom: 1px solid var(--line);
    color: var(--mute);
  }
  li.done,
  li.done b {
    color: var(--ink);
  }
  b {
    font-weight: 500;
  }
  .extra {
    grid-column: 2;
  }
  small {
    display: block;
    font-size: var(--t-s);
    color: var(--mute);
  }
</style>
