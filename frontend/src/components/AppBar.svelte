<script lang="ts">
  // App-Leiste (Entwurf C): Marke links, Segment-Schalter in der Mitte, rechts Slot, Hilfe und Hell/Dunkel.
  // Weitere Bereiche: Eintrag mit `href` und `enabled: true` ergänzen bzw. freischalten.
  import type { Snippet } from 'svelte';
  import { router } from '../lib/router.svelte';
  import ThemeToggle from './ThemeToggle.svelte';
  import HelpDialog from './HelpDialog.svelte';

  interface Item {
    label: string;
    href: string;
    enabled: boolean;
    /** Seiten des Routers, auf denen der Eintrag aktiv ist */
    pages: string[];
  }
  const items: Item[] = [
    { label: 'Openings', href: '#/', enabled: true, pages: ['home', 'opening', 'overview', 'train', 'mixed', 'pick'] },
    { label: 'Wiederholen', href: '#/wiederholen', enabled: false, pages: ['review'] },
    { label: 'Perfektionieren', href: '#/perfektionieren', enabled: false, pages: ['perfect'] },
    { label: 'Gegen Maia', href: '#/maia', enabled: false, pages: ['maia'] },
    { label: 'Rating', href: '#/rating', enabled: false, pages: ['rating'] },
  ];

  let { extra }: { extra?: Snippet } = $props();
  const page = $derived(router.route.page as string);
  let helpOpen = $state(false);
  let helpBtn: HTMLButtonElement;
</script>

<header class="appbar">
  <a class="brand" href="#/"><span class="mark" aria-hidden="true"></span>Opening-Trainer</a>

  <nav class="seg" aria-label="Bereiche">
    {#each items as it}
      {#if it.enabled}
        <a href={it.href} class:on={it.pages.includes(page)} aria-current={it.pages.includes(page) ? 'page' : undefined}>{it.label}</a>
      {:else}
        <span class="off" aria-disabled="true" title="kommt bald">{it.label}</span>
      {/if}
    {/each}
  </nav>

  <div class="right">
    <div class="bar-extra">{@render extra?.()}</div>
    <button
      bind:this={helpBtn}
      class="help"
      aria-label="Hilfe und Kürzel"
      title="Hilfe und Kürzel (?)"
      aria-haspopup="dialog"
      onclick={() => (helpOpen = true)}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.25" /><path d="M6.2 6.2a1.8 1.8 0 1 1 2.6 1.6c-.5.3-.8.7-.8 1.3M8 11.4v.1" /></svg>
    </button>
    <ThemeToggle />
  </div>
</header>
<HelpDialog bind:open={helpOpen} />

<style>
  .appbar {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    height: 3rem;
    padding: 0 max(3vw, 1rem);
    margin-top: 0.5rem;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    flex: none;
    font: 700 1.0625rem var(--font-head);
    color: var(--ink);
    text-decoration: none;
    border-radius: 0.5rem;
  }
  .mark {
    width: 1.125rem;
    height: 1.125rem;
    border-radius: 0.3rem;
    background: conic-gradient(var(--sq-dark) 0 25%, var(--sq-light) 0 50%, var(--sq-dark) 0 75%, var(--sq-light) 0);
  }
  .seg {
    display: flex;
    gap: 0.125rem;
    padding: 0.25rem;
    margin: 0 auto;
    border-radius: 999px;
    background: color-mix(in srgb, var(--panel) 80%, var(--line));
    min-width: 0;
  }
  .seg a,
  .seg .off {
    flex: none;
    padding: 0.375rem 0.9375rem;
    border-radius: 999px;
    font: 600 0.875rem/1.2 var(--font);
    color: var(--mute);
    text-decoration: none;
    white-space: nowrap;
  }
  .seg a:hover {
    color: var(--ink);
  }
  .seg a.on {
    background: var(--bg);
    color: var(--ink);
    box-shadow: var(--shadow-sm);
  }
  .seg .off {
    opacity: 0.55;
    cursor: default;
  }
  .right {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex: none;
  }
  .bar-extra {
    display: flex;
    align-items: center;
    gap: 0.625rem;
  }
  .bar-extra:empty {
    display: none;
  }
  .help {
    all: unset;
    box-sizing: border-box;
    display: grid;
    place-items: center;
    width: 2.25rem;
    height: 2.25rem;
    border-radius: 0.5rem;
    cursor: pointer;
    color: var(--ink);
  }
  .help:hover {
    background: color-mix(in srgb, var(--ink) 8%, transparent);
  }
  .help:focus-visible,
  .brand:focus-visible,
  .seg a:focus-visible {
    outline: 3px solid var(--plan);
    outline-offset: 2px;
  }
  .help svg {
    width: 1.25rem;
    height: 1.25rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  @media (max-width: 760px) {
    .appbar {
      gap: 0.75rem;
    }
    .brand {
      font-size: 0;
      gap: 0;
    }
    .seg {
      overflow-x: auto;
      scrollbar-width: none;
    }
  }
</style>
