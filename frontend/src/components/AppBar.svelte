<script lang="ts">
  // App-Leiste (Entwurf C): Marke links, Segment-Schalter in der Mitte, rechts Slot, Hilfe, Hell/Dunkel und Konto.
  // Weitere Bereiche: Eintrag mit `href` und `enabled: true` ergänzen bzw. freischalten.
  import type { Snippet } from 'svelte';
  import { router } from '../lib/router.svelte';
  import ThemeToggle from './ThemeToggle.svelte';
  import HelpDialog from './HelpDialog.svelte';
  import PillTabs from './PillTabs.svelte';
  import AccountMenu from './AccountMenu.svelte';
  import { progress } from '../lib/progress.svelte';
  import { dueVariations } from '../lib/progress-core';
  import { auth } from '../lib/auth.svelte';

  interface Item {
    label: string;
    href: string;
    enabled: boolean;
    /** Seiten des Routers, auf denen der Eintrag aktiv ist */
    pages: string[];
  }
  const items: Item[] = [
    { label: 'Openings', href: '#/', enabled: true, pages: ['home', 'opening', 'overview', 'train', 'mixed', 'pick', 'learn'] },
    { label: 'Wiederholen', href: '#/review', enabled: true, pages: ['review'] },
    { label: 'Perfektionieren', href: '#/perfect', enabled: true, pages: ['perfect'] },
    { label: 'Puzzles', href: '#/puzzles', enabled: true, pages: ['puzzles'] },
    { label: 'Gegen Maia', href: '#/play', enabled: true, pages: ['play', 'rating'] },
    { label: 'Insights', href: '#/insights', enabled: true, pages: ['insights', 'insight', 'analyse'] },
  ];

  let { extra }: { extra?: Snippet } = $props();
  const page = $derived(router.route.page as string);
  // gleiche gleitende Pille wie der Seiten-Filter auf der Startseite
  const active = $derived(items.find((it) => it.pages.includes(page))?.label);
  const due = $derived(dueVariations(progress).length);
  const options = $derived(items.map((it) => ({ value: it.label, label: it.label, href: it.href, disabled: !it.enabled, count: it.href === '#/review' ? due : 0 })));
  // M2: Auf der Login-Seite nur Marke und Hell/Dunkel
  const bare = $derived(page === 'login' || auth.status === 'anon');
  let helpOpen = $state(false);
  let helpBtn: HTMLButtonElement | undefined = $state();

  // Handy (< 760px): Menü-Button statt Tabs, Panel mit allen Bereichen
  let menuOpen = $state(false);
  let menuBtn: HTMLButtonElement | undefined = $state();
  let panel: HTMLElement | undefined = $state();

  function closeMenu(refocus = false) {
    menuOpen = false;
    if (refocus) menuBtn?.focus();
  }
  // beim Öffnen auf den aktiven (sonst ersten) Eintrag springen
  $effect(() => {
    if (!menuOpen || !panel) return;
    (panel.querySelector<HTMLElement>('[aria-current]') ?? panel.querySelector<HTMLElement>('a'))?.focus();
  });
  // Seitenwechsel oder breites Fenster schließen das Menü
  $effect(() => {
    page;
    menuOpen = false;
  });
  function onWindowKey(e: KeyboardEvent) {
    if (menuOpen && e.key === 'Escape') {
      e.stopPropagation();
      closeMenu(true);
    }
  }
  function onWindowPointer(e: PointerEvent) {
    if (menuOpen && !(e.target as Element).closest('.menu-wrap')) closeMenu();
  }
  function onPanelKey(e: KeyboardEvent) {
    const links = [...panel!.querySelectorAll<HTMLElement>('a, button')].filter((el) => el.offsetParent !== null);
    const i = links.indexOf(document.activeElement as HTMLElement);
    const k = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: links.length - 1 }[e.key];
    if (k === undefined) return;
    e.preventDefault();
    links[(k + links.length) % links.length].focus();
  }
  function onFocusOut(e: FocusEvent) {
    // Fokus verlässt das Menü (z. B. Tab): schließen, ohne den Fokus zu stehlen
    if (menuOpen && !(e.currentTarget as Element).contains(e.relatedTarget as Node | null) && e.relatedTarget) closeMenu();
  }
</script>

<svelte:window onkeydown={onWindowKey} onpointerdown={onWindowPointer} onresize={() => innerWidth >= 760 && (menuOpen = false)} />

<header class="appbar">
  <a class="brand" href="#/"><span class="mark" aria-hidden="true"></span>Opening-Trainer</a>

  {#if !bare}
  <div class="seg"><PillTabs nav label="Bereiche" value={active} {options} /></div>

  <div class="menu-wrap" onfocusout={onFocusOut}>
    <button
      bind:this={menuBtn}
      class="menu-btn"
      aria-expanded={menuOpen}
      aria-controls="app-menu"
      aria-haspopup="true"
      onclick={() => (menuOpen = !menuOpen)}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true">{#if menuOpen}<path d="m3.5 3.5 9 9m0-9-9 9" />{:else}<path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />{/if}</svg>
      <span>{menuOpen ? 'Schließen' : (items.find((it) => it.label === active)?.label ?? 'Menü')}</span>
    </button>
    {#if menuOpen}
      <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
      <nav id="app-menu" class="panel" aria-label="Bereiche" bind:this={panel} onkeydown={onPanelKey}>
        {#each items as it}
          <a href={it.href} aria-current={it.label === active ? 'page' : undefined} onclick={() => closeMenu()}>
            {it.label}
            {#if it.href === '#/review' && due > 0}<span class="count" aria-label="{due} fällig">{due}</span>{/if}
          </a>
        {/each}
        <!-- unter 600px liegen Streak und Hilfe hier statt in der Leiste (Platz für die Beschriftung des Menü-Buttons) -->
        <div class="panel-extra">
          <div class="panel-streak">{@render extra?.()}</div>
          <button class="ghost panel-help" onclick={() => { closeMenu(); helpOpen = true; }}>Hilfe und Kürzel</button>
        </div>
      </nav>
    {/if}
  </div>
  {/if}

  <div class="right">
    {#if !bare}
    <div class="bar-extra">{@render extra?.()}</div>
    <button
      bind:this={helpBtn}
      class="ib help"
      aria-label="Hilfe und Kürzel"
      title="Hilfe und Kürzel (?)"
      aria-haspopup="dialog"
      onclick={() => (helpOpen = true)}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.25" /><path d="M6.2 6.2a1.8 1.8 0 1 1 2.6 1.6c-.5.3-.8.7-.8 1.3M8 11.4v.1" /></svg>
    </button>
    {/if}
    <ThemeToggle />
    {#if !bare}<AccountMenu />{/if}
  </div>
</header>
<HelpDialog bind:open={helpOpen} />

<style>
  .appbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--s-5);
    flex-shrink: 0;
    height: 3.5rem;
    padding: 0 max(3vw, 1rem);
    border-bottom: 1px solid var(--line);
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    flex: none;
    font: 700 1.0625rem var(--font-head);
    color: var(--ink);
    text-decoration: none;
    border-radius: var(--r-s);
  }
  .mark {
    width: 1.125rem;
    height: 1.125rem;
    border-radius: var(--r-xs);
    background: conic-gradient(var(--acc) 0 25%, var(--accbg) 0 50%, var(--acc) 0 75%, var(--accbg) 0);
  }
  .seg {
    margin: 0 auto;
    min-width: 0;
    overflow-x: auto; /* zu schmal: Tabs scrollen, statt die Leiste zu sprengen */
    scrollbar-width: none;
  }
  .seg::-webkit-scrollbar {
    display: none;
  }
  .right {
    display: flex;
    align-items: center;
    gap: var(--s-3);
    flex: none;
    align-self: center;
  }
  .bar-extra {
    display: flex;
    align-items: center;
    gap: 0.625rem;
  }
  .bar-extra:empty {
    display: none;
  }
  .brand:focus-visible {
    outline: var(--focus-w) solid var(--focus);
    outline-offset: 2px;
  }
  .help svg {
    width: 1.25rem;
    height: 1.25rem;
    stroke-width: 1.5;
  }
  .menu-wrap {
    display: none;
    margin-right: auto;
    min-width: 0;
  }
  .menu-btn {
    max-width: 100%;
    flex: none;
  }
  .panel-extra {
    display: none;
  }
  .menu-btn span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .menu-btn svg {
    flex: none;
    width: 1.125rem;
    height: 1.125rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
  }
  .panel {
    position: absolute;
    z-index: 30;
    top: calc(100% + 0.25rem);
    left: max(3vw, 1rem);
    right: max(3vw, 1rem);
    display: flex;
    flex-direction: column;
    padding: 0.375rem;
    border-radius: var(--r-l);
    background: var(--bg);
    border: 1px solid var(--line);
    box-shadow: var(--e-2);
  }
  .panel a {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 2.75rem;
    padding: 0 0.875rem;
    border-radius: var(--r-s);
    color: var(--ink);
    text-decoration: none;
    font: 600 var(--t-s) var(--font);
  }
  .panel a:hover {
    background: color-mix(in srgb, var(--ink) 6%, transparent);
  }
  .panel a[aria-current] {
    background: color-mix(in srgb, var(--acc) 12%, transparent);
  }
  .panel a:focus-visible {
    outline: var(--focus-w) solid var(--focus);
    outline-offset: -3px;
  }
  .count {
    min-width: 1.5rem;
    padding: 0.125rem 0.5rem;
    border-radius: var(--r-pill);
    background: var(--pri-bg);
    color: var(--pri-fg);
    font-size: var(--t-xs);
    font-variant-numeric: tabular-nums;
    text-align: center;
  }
  @media (max-width: 759px) {
    .seg {
      display: none;
    }
    .menu-wrap {
      display: block;
    }
    .appbar {
      position: relative;
      gap: 0.75rem;
    }
    .right {
      gap: 0.5rem;
    }
  }
  /* Unter 600px: Streak und Hilfe wandern ins Menü-Panel. Breitenrechnung (Grundschrift 14px bis 1000px Breite):
     320px: Inhalt 288 = Marke 16 + 2 Lücken à 7 + Menü-Button ca. 151 (Padding 2×10,5 + Rahmen 2 + Icon 16 + Lücke 3,5
     + „Perfektionieren“ ca. 108) + Hell/Dunkel 45,5 + Konto 31,5 + Lücke 7 = 265 → ca. 23px Reserve.
     375px: Inhalt 343, gleiche Summe → ca. 78px Reserve. */
  @media (max-width: 599px) {
    .appbar {
      gap: var(--s-2);
    }
    .right {
      gap: var(--s-2);
    }
    .bar-extra,
    .help {
      display: none;
    }
    .menu-btn {
      --btn-px: var(--s-3);
      gap: var(--s-1);
    }
    .panel-extra {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--s-3);
      margin-top: var(--s-1);
      padding: var(--s-2) var(--s-3) var(--s-1);
      border-top: 1px solid var(--line);
    }
    .panel-streak :global(.streak) {
      margin-right: 0;
    }
  }
  @media (max-width: 1023px) {
    .appbar {
      gap: 0.75rem;
    }
    .brand {
      font-size: 0;
      gap: 0;
    }
  }
</style>
