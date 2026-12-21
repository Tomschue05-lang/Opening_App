<script lang="ts">
  // App-Leiste (Entwurf C): Marke links, Segment-Schalter in der Mitte, rechts Slot, Hilfe und Hell/Dunkel.
  // Weitere Bereiche: Eintrag mit `href` und `enabled: true` ergänzen bzw. freischalten.
  import type { Snippet } from 'svelte';
  import { router } from '../lib/router.svelte';
  import ThemeToggle from './ThemeToggle.svelte';
  import HelpDialog from './HelpDialog.svelte';
  import PillTabs from './PillTabs.svelte';
  import { progress } from '../lib/progress.svelte';
  import { dueVariations } from '../lib/progress-core';
  import { auth, logout } from '../lib/auth.svelte';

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
    { label: 'Gegen Maia', href: '#/play', enabled: true, pages: ['play'] },
    { label: 'Meine Partien', href: '#/partien', enabled: true, pages: ['partien', 'analyse'] },
    { label: 'Insights', href: '#/insights', enabled: true, pages: ['insights', 'insight'] },
    { label: 'Rating', href: '#/rating', enabled: true, pages: ['rating'] },
  ];

  let { extra }: { extra?: Snippet } = $props();
  const page = $derived(router.route.page as string);
  // gleiche gleitende Pille wie der Seiten-Filter auf der Startseite
  const active = $derived(items.find((it) => it.pages.includes(page))?.label);
  const due = $derived(dueVariations(progress).length);
  const options = $derived(items.map((it) => ({ value: it.label, label: it.label, href: it.href, disabled: !it.enabled, count: it.href === '#/review' ? due : 0 })));
  // M2: Auf der Login-Seite nur Marke und Hell/Dunkel; Abmelden nur im Server-Modus mit Sitzung
  const bare = $derived(page === 'login' || auth.status === 'anon');
  let acctOpen = $state(false);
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
  function onAcctFocusOut(e: FocusEvent) {
    if (acctOpen && e.relatedTarget && !(e.currentTarget as Element).contains(e.relatedTarget as Node)) acctOpen = false;
  }
  function onWindowKey(e: KeyboardEvent) {
    if (acctOpen && e.key === 'Escape') {
      e.stopPropagation();
      acctOpen = false;
    }
    if (menuOpen && e.key === 'Escape') {
      e.stopPropagation();
      closeMenu(true);
    }
  }
  function onWindowPointer(e: PointerEvent) {
    if (acctOpen && !(e.target as Element).closest('.acct')) acctOpen = false;
    if (menuOpen && !(e.target as Element).closest('.menu-wrap')) closeMenu();
  }
  function onPanelKey(e: KeyboardEvent) {
    const links = [...panel!.querySelectorAll<HTMLElement>('a')];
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
    {#if auth.status === 'authed'}
      <div class="acct" onfocusout={onAcctFocusOut}>
        <button class="ib logout" aria-label="Konto" title={auth.user?.email ?? 'Konto'} aria-haspopup="true" aria-expanded={acctOpen} aria-controls="acct-menu" onclick={() => (acctOpen = !acctOpen)}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 2.75h-3v10.5h3M10 5l3 3-3 3M13 8H6.5" /></svg>
        </button>
        {#if acctOpen}
          <div id="acct-menu" class="acct-panel" role="group" aria-label="Konto">
            {#if auth.user?.email}<p class="acct-mail">{auth.user.email}</p>{/if}
            <button class="ghost sm" onclick={() => logout()}>Abmelden</button>
            <button class="ghost sm" onclick={() => logout(true)}>Überall abmelden</button>
          </div>
        {/if}
      </div>
    {/if}
    <ThemeToggle />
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
  .help svg,
  .logout svg {
    width: 1.25rem;
    height: 1.25rem;
    stroke-width: 1.5;
  }
  .acct {
    position: relative;
  }
  .acct-panel {
    position: absolute;
    z-index: 30;
    top: calc(100% + 0.25rem);
    right: 0;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 0.125rem;
    min-width: 12rem;
    padding: 0.375rem;
    border-radius: var(--r-l);
    background: var(--bg);
    border: 1px solid var(--line);
    box-shadow: var(--e-2);
  }
  .acct-mail {
    margin: 0;
    padding: 0.375rem 0.875rem;
    color: var(--mute);
    font: var(--t-xs) var(--font);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .acct-panel button {
    justify-content: flex-start;
  }
  .menu-wrap {
    display: none;
    margin-right: auto;
    min-width: 0;
  }
  .menu-btn {
    max-width: 100%;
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
  @media (max-width: 900px) {
    .appbar {
      gap: 0.75rem;
    }
    .brand {
      font-size: 0;
      gap: 0;
    }
  }
</style>
