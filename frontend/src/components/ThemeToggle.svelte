<script lang="ts">
  import { theme, toggleTheme } from '../lib/theme.svelte';

  const dark = $derived(theme.current === 'dark');

  function onclick(e: MouseEvent) {
    // Tastatur (e.detail === 0): Kreis vom Schalter aus starten
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const from = e.detail ? { x: e.clientX, y: e.clientY } : { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    toggleTheme(from);
  }
</script>

<!-- „Toggle squash“: der Knopf staucht sich beim Drücken in die Länge und gleitet dann rüber -->
<button
  class="switch theme"
  role="switch"
  aria-checked={dark}
  aria-label="Dunkler Modus"
  title={dark ? 'Heller Modus' : 'Dunkler Modus'}
  {onclick}
>
  <span class="knob" aria-hidden="true">
    {#if dark}
      <svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></svg>
    {:else}
      <svg viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    {/if}
  </span>
</button>

<style>
  .theme {
    --sw-w: 3.25rem;
    --sw-h: 1.875rem;
  }
  .theme[aria-checked='true'] {
    background: color-mix(in srgb, var(--ink) 16%, var(--bg));
  }
  svg {
    width: 0.875rem;
    height: 0.875rem;
    fill: none;
    stroke: var(--knob-ink);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .theme[aria-checked='true'] svg {
    fill: var(--knob-ink);
    stroke: none;
  }
</style>
