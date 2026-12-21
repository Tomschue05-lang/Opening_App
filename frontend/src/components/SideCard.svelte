<script lang="ts">
  // Rechte Karte neben dem Brett (Training, „Gegen Maia“): eine flache Fläche, Bereiche nur durch 1px-Linien
  // getrennt (kein Box-in-Box). Von oben nach unten: Tabs, Inhalt (füllt und scrollt innen), Navigation, Aktionen.
  // Ab 1024px so hoch wie die Spalte (bündig mit dem Brett), darunter so hoch wie ihr Inhalt.
  import type { Snippet } from 'svelte';

  let { tabs, children, nav, actions }: { tabs?: Snippet; children: Snippet; nav?: Snippet; actions?: Snippet } = $props();
</script>

<div class="card">
  {#if tabs}<div class="tabbar">{@render tabs()}</div>{/if}
  <div class="body">{@render children()}</div>
  {#if nav}<div class="nav">{@render nav()}</div>{/if}
  {#if actions}<footer class="actions">{@render actions()}</footer>{/if}
</div>

<style>
  .card {
    display: flex;
    flex-direction: column;
    height: 100%;
    contain: size; /* bestimmt die Zeilenhöhe nicht mit, nimmt nur die Höhe von Brett und Kopfzeile an */
    background: var(--panel);
    border-radius: var(--r-l);
    overflow: hidden;
  }
  .tabbar {
    padding: var(--s-2) var(--s-3);
    border-bottom: 1px solid var(--line);
  }
  .body {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
  .nav {
    border-top: 1px solid var(--line);
  }
  .actions {
    display: grid;
    gap: var(--s-2);
    padding: var(--s-3);
    border-top: 1px solid var(--line);
  }
  .actions :global(:is(button, .btn)) {
    width: 100%;
  }
  .actions :global(.two) {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--s-2);
  }
  .actions :global(.sw) {
    font-size: var(--t-s);
    min-height: var(--s-6);
  }
  /* mittlere und schmale Breite: Karte so hoch wie ihr Inhalt */
  @media (max-width: 1023px) {
    .card {
      contain: none;
      height: auto;
    }
  }
</style>
