<script lang="ts">
  // Design wählen: Hell, Dunkel, Modern, Neon. Die Farben breiten sich vom Knopf aus wie Wasser aus (theme.svelte.ts).
  import { setTheme, theme, THEMES, type Theme } from '../lib/theme.svelte';

  let open = $state(false);
  let root: HTMLElement | undefined = $state();
  let btn: HTMLButtonElement | undefined = $state();

  function pick(value: Theme, e: MouseEvent) {
    // Tastatur (e.detail === 0): von der Mitte der Zeile aus
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setTheme(value, e.detail ? { x: e.clientX, y: e.clientY } : { x: r.left + r.width / 2, y: r.top + r.height / 2 });
  }
  function onkeydown(e: KeyboardEvent) {
    if (!open) return;
    const items = [...root!.querySelectorAll<HTMLElement>('[role="menuitemradio"]')];
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'Escape') {
      open = false;
      btn?.focus();
    } else if (e.key === 'ArrowDown') items[(i + 1) % items.length].focus();
    else if (e.key === 'ArrowUp') items[(i - 1 + items.length) % items.length].focus();
    else return;
    e.preventDefault();
    e.stopPropagation();
  }
  const outside = (e: Event) => open && !root?.contains(e.target as Node) && (open = false);
</script>

<svelte:window onpointerdown={outside} onfocusin={outside} />

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="design" bind:this={root} {onkeydown}>
  <button
    bind:this={btn}
    class="ib sm"
    aria-label="Design"
    title="Design"
    aria-haspopup="menu"
    aria-expanded={open}
    onclick={() => (open = !open)}
  >
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="6" /><path class="half" d="M8 2a6 6 0 0 1 0 12z" />
    </svg>
  </button>
  {#if open}
    <div class="menu" role="menu" aria-label="Design">
      {#each THEMES as t (t.value)}
        <button class="plain" role="menuitemradio" aria-checked={theme.current === t.value} onclick={(e) => pick(t.value, e)}>
          <span class="swatch {t.value}" aria-hidden="true"><i></i><i></i><i></i></span>
          {t.label}
        </button>
      {/each}
    </div>
  {/if}
</div>

<style>
  .design {
    position: relative;
  }
  svg {
    width: 1.125rem;
    height: 1.125rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
  }
  .half {
    fill: currentColor;
    stroke: none;
  }
  .menu {
    position: absolute;
    right: 0;
    top: calc(100% + var(--s-2));
    z-index: 40;
    width: 12rem;
    padding: var(--s-1);
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    background: var(--bg);
    box-shadow: var(--e-2);
    animation: enter var(--dur-2) var(--ease-out);
  }
  .menu button {
    display: flex;
    justify-content: flex-start;
    gap: var(--s-3);
    width: 100%;
    min-height: 2.75rem;
    padding: 0 var(--s-2);
    border-radius: var(--r-s);
    color: var(--mute);
    font: 600 var(--t-base) / 1.2 var(--font);
  }
  .menu button:hover,
  .menu [aria-checked='true'] {
    color: var(--ink);
    background: var(--panel);
  }
  /* Farbmuster: Fläche, Brettfeld und Akzent des jeweiligen Designs (feste Werte, weil sie alle zugleich zeigen) */
  .swatch {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    width: 2.25rem;
    height: 1.25rem;
    overflow: hidden;
    border-radius: var(--r-xs);
    box-shadow: 0 0 0 1px var(--line);
  }
  .light :nth-child(1) {
    background: #fbfbf8;
  }
  .light :nth-child(2) {
    background: #739552;
  }
  .light :nth-child(3) {
    background: #1d5c43;
  }
  .dark :nth-child(1) {
    background: #141a17;
  }
  .dark :nth-child(2) {
    background: #688549;
  }
  .dark :nth-child(3) {
    background: #5fae8a;
  }
  .modern :nth-child(1) {
    background: #17181a;
  }
  .modern :nth-child(2) {
    background: #9b9ca1;
  }
  .modern :nth-child(3) {
    background: #ff7d5c;
  }
  .neon :nth-child(1) {
    background: #070812;
  }
  .neon :nth-child(2) {
    background: #3a4894;
  }
  .neon :nth-child(3) {
    background: #22e6ff;
  }
</style>
