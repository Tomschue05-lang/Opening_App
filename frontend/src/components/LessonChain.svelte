<script lang="ts">
  // Die eigenen Züge der Linie als Kette über dem Brett: gespielt, dran, kommt noch. Was neu ist, bleibt ein Punkt.
  import type { Bild } from '../lib/lessons/lesson-run';

  let { kette, ich }: { kette: Bild['kette']; ich: 'w' | 'b' } = $props();
  const da = $derived(kette.filter((g) => g.stand === 'da').length);
</script>

{#if kette.length}
  <div class="chain" role="img" aria-label="{da} von {kette.length} Zügen gespielt">
    {#each kette as { figur, stand }, i (i)}
      <span class={stand}><i data-piece={figur && ich + figur}></i></span>
    {/each}
  </div>
{/if}

<style>
  .chain {
    position: absolute;
    inset: 0 0 auto;
    height: var(--lesson-top);
    display: flex;
  }
  span {
    position: relative;
    flex: 1 1 0;
    min-width: 0;
    display: grid;
    place-items: center;
  }
  /* Verbindung zum Zug davor */
  span + span::before {
    content: '';
    position: absolute;
    inset: calc(50% - 1px) 50% auto -50%;
    height: 2px;
    background: var(--line);
  }
  span.da::before {
    background: var(--acc);
  }
  i {
    position: relative;
    z-index: 1; /* über der Verbindung zum nächsten Zug */
    width: 0.5rem;
    aspect-ratio: 1;
    border-radius: 50%;
    background-color: var(--mute); /* keine Kurzform: Die löschte das Figurenbild */
    background-position: center;
    background-size: 88%;
  }
  .jetzt i {
    width: 0.75rem;
    background-color: var(--arrow-default);
  }
  i[data-piece] {
    width: min(2.125rem, 100%);
    border-radius: var(--r-xs);
    background-color: var(--board-light);
  }
  .kommt i[data-piece] {
    opacity: 0.5;
  }
  .jetzt i[data-piece] {
    outline: 0.1875rem solid var(--arrow-default);
  }
</style>
