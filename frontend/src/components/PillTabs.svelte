<script lang="ts" generics="T extends string">
  // „Tap pill glide“: Segment-Auswahl, bei der die weiße Pille zur gewählten Option gleitet.
  // Mit `tabs` (ID-Präfix) als echte Tabs (role="tablist"), sonst als Auswahl (role="radiogroup").
  // Pfeiltasten wechseln die Option; das Panel zu den Tabs hat die ID `${tabs}-panel`.
  let {
    options,
    value = $bindable(),
    label,
    tabs,
    full = false,
  }: { options: { value: T; label: string }[]; value: T; label: string; tabs?: string; full?: boolean } = $props();

  import { untrack } from 'svelte';

  let buttons: HTMLButtonElement[] = [];
  let pill = $state({ x: 0, w: 0 });
  let ready = $state(false);

  function measure() {
    const b = buttons[options.findIndex((o) => o.value === value)];
    if (b) pill = { x: b.offsetLeft, w: b.offsetWidth };
  }

  // Neu messen, wenn sich die Auswahl ändert (nur „value“ wird beobachtet)
  $effect(() => {
    value;
    untrack(measure);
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

<div class="tabs" class:full role={tabs ? 'tablist' : 'radiogroup'} aria-label={label}>
  <span class="pill" class:ready style:transform="translateX({pill.x}px)" style:width="{pill.w}px" aria-hidden="true"></span>
  {#each options as o, i}
    {#if tabs}
      <button
        bind:this={buttons[i]}
        role="tab"
        id="{tabs}-tab-{o.value}"
        aria-selected={value === o.value}
        aria-controls="{tabs}-panel"
        tabindex={value === o.value ? 0 : -1}
        class:on={value === o.value}
        onclick={() => (value = o.value)}
        {onkeydown}>{o.label}</button
      >
    {:else}
      <button
        bind:this={buttons[i]}
        role="radio"
        aria-checked={value === o.value}
        class:on={value === o.value}
        onclick={() => (value = o.value)}>{o.label}</button
      >
    {/if}
  {/each}
</div>

<style>
  .tabs {
    position: relative;
    display: inline-flex;
    padding: 0.25rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--ink) 6%, var(--bg));
    border: 1px solid var(--line);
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
    border-radius: 999px;
    background: var(--bg);
    box-shadow:
      0 1px 2px rgb(0 0 0 / 0.08),
      0 0.25rem 0.75rem -0.25rem rgb(0 0 0 / 0.18);
  }
  .pill.ready {
    transition:
      transform 0.4s cubic-bezier(0.34, 1.3, 0.64, 1),
      width 0.4s cubic-bezier(0.34, 1.3, 0.64, 1);
  }
  button {
    position: relative;
    z-index: 1;
    min-height: 0;
    height: 2rem;
    padding: 0 1rem;
    border: 0;
    background: none;
    box-shadow: none;
    color: var(--mute);
    font-size: 0.875rem;
    border-radius: 999px;
    transition: color 0.2s;
  }
  button:hover {
    color: var(--ink);
  }
  button.on {
    color: var(--ink);
  }
  button:active {
    transform: none;
  }
</style>
