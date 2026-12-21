<script lang="ts">
  // Kopf der rechten Karte beim Perfektionieren: „Perfekt 7 / 11“ und ein Punkt je Variante
  // (gefüllt = in dieser Sitzung perfekt, Ring = schon früher perfekt, grau = offen).
  // Die aktuelle Variante wird bewusst nicht markiert, sonst verriete ihre Stelle den Titel.
  import type { DotState } from '../lib/perfect-core';
  import CardHead from './CardHead.svelte';

  let { dots, fresh }: { dots: { key: string; state: DotState }[]; fresh?: string } = $props();
  const done = $derived(dots.filter((d) => d.state === 'now').length);
</script>

<CardHead label="Perfekt" count="{done} / {dots.length}">
  <ol class="dots" aria-label="{done} von {dots.length} Varianten in dieser Sitzung perfekt">
    {#each dots as d (d.key)}
      <li class={d.state} class:fresh={d.key === fresh && d.state === 'now'} aria-hidden="true"></li>
    {/each}
  </ol>
</CardHead>

<style>
  .dots {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.3125rem;
  }
  .dots li {
    width: 0.625rem;
    height: 0.625rem;
    border-radius: 50%;
    background: var(--line);
    transition:
      background-color var(--dur-3) var(--ease-out),
      box-shadow var(--dur-3) var(--ease-out);
  }
  .dots li.before {
    background: transparent;
    box-shadow: var(--ring-good-in);
  }
  .dots li.now {
    background: var(--good);
  }
  .dots li.fresh {
    animation: dot-pop var(--dur-4) var(--spring);
  }
  @keyframes dot-pop {
    from {
      scale: 0.3;
    }
  }
</style>
