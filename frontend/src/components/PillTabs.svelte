<script lang="ts" generics="T extends string">
  // „Tap pill glide“: Segment-Auswahl, bei der die weiße Pille zur gewählten Option gleitet.
  // Mit `tabs` (ID-Präfix) als echte Tabs (role="tablist"), sonst als Auswahl (role="radiogroup").
  // Pfeiltasten wechseln die Option; das Panel zu den Tabs hat die ID `${tabs}-panel`.
  // Mit `nav` als Navigation: Optionen mit `href` werden Links (aria-current), `disabled` graut aus.
  let {
    options,
    value = $bindable(),
    label,
    tabs,
    full = false,
    nav = false,
    size = 's',
  }: {
    options: { value: T; label: string; href?: string; disabled?: boolean; count?: number }[];
    value: T | undefined;
    label: string;
    tabs?: string;
    full?: boolean;
    nav?: boolean;
    /** s: 2rem hohe Optionen (Leisten, Tabs), m: 2.5rem (Einstellungen) */
    size?: 's' | 'm';
  } = $props();

  import { untrack } from 'svelte';

  // bind:this unten füllt die Liste; die Regel sieht das nicht
  /* eslint-disable sonarjs/no-empty-collection */
  let buttons: HTMLElement[] = [];
  let pill = $state({ x: 0, w: 0 });
  let ready = $state(false);

  function measure() {
    const b = buttons[options.findIndex((o) => o.value === value)];
    const next = b ? { x: b.offsetLeft, w: b.offsetWidth } : { x: pill.x, w: 0 };
    // nur bei echter Änderung setzen: sonst startet eine laufende Bewegung neu und die Pille wackelt nach
    if (Math.abs(next.x - pill.x) > 0.5 || Math.abs(next.w - pill.w) > 0.5) pill = next;
  }

  // Neu messen, wenn sich die Auswahl ändert (nur „value“ wird beobachtet)
  $effect(() => {
    void value;
    options.map((o) => o.count); // Zähler ändert die Breite
    untrack(() => requestAnimationFrame(measure));
  });
  // Nachladende Schriften verschieben die Optionen: dann noch einmal messen
  $effect(() => {
    document.fonts?.ready.then(() => requestAnimationFrame(measure));
  });
  // erst nach der ersten Messung animieren, damit die Pille nicht von links hereinfliegt
  $effect(() => {
    requestAnimationFrame(() => (ready = true));
  });

  function onkeydown(e: KeyboardEvent) {
    const i = options.findIndex((o) => o.value === value);
    const n = options.length;
    const k = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
    if (k === undefined) return;
    e.preventDefault();
    e.stopPropagation(); // nicht zusätzlich durch die Züge blättern
    const j = (k + n) % n;
    value = options[j].value;
    buttons[j]?.focus();
  }
</script>

<svelte:window onresize={measure} />

<svelte:element
  this={nav ? 'nav' : 'div'}
  class="tabs"
  class:nav
  class:full
  class:m={size === 'm'}
  role={nav ? undefined : tabs ? 'tablist' : 'radiogroup'}
  aria-label={label}
>
  <span class="pill" class:ready style:transform="translateX({pill.x}px)" style:width="{pill.w}px" aria-hidden="true"></span>
  {#each options as o, i (o.value)}
    {#if nav}
      {#if o.disabled || !o.href}
        <span bind:this={buttons[i]} class="opt off" aria-disabled="true" title="kommt bald">{o.label}</span>
      {:else}
        <a
          bind:this={buttons[i]}
          class="opt"
          class:on={value === o.value}
          href={o.href}
          aria-current={value === o.value ? 'page' : undefined}
        >
          {o.label}{#if o.count}<span class="count" aria-label="{o.count} fällig">{o.count}</span>{/if}
        </a>
      {/if}
    {:else if tabs}
      <button
        bind:this={buttons[i]}
        role="tab"
        id="{tabs}-tab-{o.value}"
        aria-selected={value === o.value}
        aria-controls="{tabs}-panel"
        tabindex={value === o.value ? 0 : -1}
        class:on={value === o.value}
        onclick={() => (value = o.value)}
        {onkeydown}
      >
        {o.label}
      </button>
    {:else}
      <button
        bind:this={buttons[i]}
        role="radio"
        aria-checked={value === o.value}
        class:on={value === o.value}
        onclick={() => (value = o.value)}
      >
        {o.label}
      </button>
    {/if}
  {/each}
</svelte:element>

<style>
  .count {
    min-width: 1.5rem;
    margin-left: var(--s-2);
    padding: var(--s-0) var(--s-2);
    border-radius: var(--r-pill);
    background: var(--pri-bg);
    color: var(--pri-fg);
    font-size: var(--t-xs);
    font-variant-numeric: tabular-nums;
    text-align: center;
  }
  .tabs {
    position: relative;
    display: inline-flex;
    padding: var(--s-1);
    border-radius: var(--r-pill);
    background: color-mix(in srgb, var(--ink) 7%, var(--bg));
  }
  .tabs.full {
    display: flex;
  }
  .tabs.full button {
    flex: 1;
    justify-content: center;
  }
  .pill {
    position: absolute;
    top: 0.25rem;
    bottom: 0.25rem;
    left: 0;
    border-radius: var(--r-pill);
    background: var(--bg);
    box-shadow: var(--e-1);
  }
  .pill.ready {
    transition:
      transform var(--dur-3) var(--spring-soft),
      width var(--dur-3) var(--spring-soft);
  }
  /* Hauptnavigation: gleichzeitig läuft der Seitenwechsel (View Transition); ohne Überschwingen,
     sonst schwingt die Pille nach dem Morph sichtbar nach */
  .nav .pill.ready {
    transition:
      transform var(--dur-3) var(--ease-out),
      width var(--dur-3) var(--ease-out);
  }
  button,
  .opt {
    display: inline-flex;
    align-items: center;
    white-space: nowrap;
    text-decoration: none;
    font-weight: 600;
    position: relative;
    z-index: 1;
    min-height: 0;
    height: 2rem;
    padding: 0 var(--s-4);
    border: 0;
    background: none;
    box-shadow: none;
    color: var(--mute);
    font-size: var(--t-s);
    border-radius: var(--r-pill);
    transition: color var(--dur-1) var(--ease-out);
  }
  button:hover,
  a.opt:hover {
    color: var(--ink);
  }
  button.on,
  .opt.on {
    color: var(--ink);
  }
  .tabs.m :is(button, .opt) {
    height: 2.5rem;
    font-size: var(--t-m);
  }
  .opt.off {
    opacity: 0.55;
    cursor: default;
  }
  a.opt:focus-visible {
    outline: var(--focus-w) solid var(--focus);
    outline-offset: 0.125rem;
  }
  /* Handy: lange Beschriftungen umbrechen, statt aus dem Kasten zu laufen */
  @media (max-width: 599px) {
    .tabs {
      display: flex;
      max-width: 100%;
    }
    .tabs button {
      flex: 1 1 auto;
      justify-content: center;
      text-align: center;
      white-space: normal;
      height: auto;
      min-height: 2rem;
      padding: var(--s-1) var(--s-3);
      line-height: 1.2;
    }
  }
</style>
