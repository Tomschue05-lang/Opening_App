<script lang="ts">
  // Kopf der rechten Karte: Bezeichnung links, Zahl rechts, darunter optional ein Fortschrittsbalken
  // oder eigener Inhalt (z. B. die Punkte beim Perfektionieren).
  import type { Snippet } from 'svelte';

  let {
    label,
    count,
    pct,
    children,
  }: { label: string; count: string; /** 0–100; ohne Wert kein Balken */ pct?: number; children?: Snippet } = $props();
</script>

<header class="phead">
  <div class="pline">
    <span class="plabel">{label}</span>
    <span class="pcount">{count}</span>
  </div>
  {#if pct !== undefined}<div class="bar"><i style:width="{pct}%"></i></div>{/if}
  {@render children?.()}
</header>

<style>
  .phead {
    display: grid;
    gap: var(--s-2);
    padding: var(--s-3) var(--s-4);
    border-bottom: 1px solid var(--line);
  }
  .pline {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--s-3);
    font-size: var(--t-s);
    font-weight: 600;
    color: var(--ink);
  }
  .pcount {
    font-size: var(--t-m);
    font-weight: 700;
    color: var(--ink);
    font-variant-numeric: tabular-nums;
  }
  .bar {
    height: 0.375rem;
    border-radius: var(--r-pill);
    background: var(--line);
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--good);
    transition: width var(--dur-3) var(--ease-out);
  }
</style>
