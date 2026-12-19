<script lang="ts">
  // Kopf der rechten Karte beim Perfektionieren: „Perfekt 7 / 11“ und ein Punkt je Variante
  // (gefüllt = in dieser Sitzung perfekt, Ring = schon früher perfekt, grau = offen).
  // Die aktuelle Variante wird bewusst nicht markiert, sonst verriete ihre Stelle den Titel.
  import type { DotState } from '../lib/perfect-core';

  let { dots, fresh }: { dots: { key: string; state: DotState }[]; fresh?: string } = $props();
  const done = $derived(dots.filter((d) => d.state === 'now').length);
</script>

<header class="phead">
  <div class="pline">
    <span>Perfekt</span>
    <span class="pcount">{done} / {dots.length}</span>
  </div>
  <ol class="dots" aria-label="{done} von {dots.length} Varianten in dieser Sitzung perfekt">
    {#each dots as d (d.key)}
      <li class={d.state} class:fresh={d.key === fresh && d.state === 'now'} aria-hidden="true"></li>
    {/each}
  </ol>
</header>

<style>
  .phead {
    display: grid;
    gap: 0.5rem;
    padding: 0.875rem 1rem 0.75rem;
    border-bottom: 1px solid var(--line);
  }
  .pline {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: 0.8125rem;
    color: var(--mute);
  }
  .pcount {
    font-weight: 600;
    color: var(--ink);
    font-variant-numeric: tabular-nums;
  }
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
      background 0.3s ease,
      box-shadow 0.3s ease;
  }
  .dots li.before {
    background: transparent;
    box-shadow: inset 0 0 0 0.125rem var(--good);
  }
  .dots li.now {
    background: var(--good);
  }
  .dots li.fresh {
    animation: dot-pop 0.45s var(--spring);
  }
  @keyframes dot-pop {
    from {
      scale: 0.3;
    }
  }
</style>
