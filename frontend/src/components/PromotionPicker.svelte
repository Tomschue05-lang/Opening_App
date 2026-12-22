<script lang="ts">
  // Auswahl der Umwandlungsfigur wie bei chess.com: senkrechte Leiste mit vier Figuren auf dem Zielfeld,
  // von der Brettkante zur Mitte. Klick daneben oder Escape bricht ab. Pfeiltasten und Enter wählen.
  import { onMount } from 'svelte';
  import { PROMOTION_NAMES, PROMOTION_PIECES, nextIndex, pickerLayout, type PromotionPiece } from '../lib/promotion';

  interface Props {
    /** Zielfeld der Umwandlung, z. B. "e8" */
    to: string;
    color: 'w' | 'b';
    orientation: 'white' | 'black';
    onpick: (piece: PromotionPiece) => void;
    oncancel: () => void;
  }
  let { to, color, orientation, onpick, oncancel }: Props = $props();

  // dieselben Figurenbilder wie auf dem Brett (staunty)
  const url = (name: string) => new URL(`../assets/pieces/staunty/${name}.svg`, import.meta.url).href;
  const IMG = {
    w: { q: url('wQ'), r: url('wR'), b: url('wB'), n: url('wN') },
    b: { q: url('bQ'), r: url('bR'), b: url('bB'), n: url('bN') },
  };
  const layout = $derived(pickerLayout(to, orientation));
  let active = $state(0);
  let buttons = $state<HTMLButtonElement[]>([]);

  onMount(() => buttons[0]?.focus());

  function onkeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      oncancel();
      return;
    }
    const i = nextIndex(active, e.key);
    if (i !== active || ['Home', 'End'].includes(e.key)) {
      e.preventDefault();
      active = i;
      buttons[i]?.focus();
    }
  }
</script>

<!-- Der Hintergrund fängt den Klick daneben ab und bricht ab; Escape gilt für die ganze Seite -->
<svelte:window {onkeydown} />
<div class="dim" role="presentation" onpointerdown={oncancel}></div>
<div class="bar" class:bottom={layout.edgeRow === 7} style:left="{layout.col * 12.5}%" role="group" aria-label="Umwandlungsfigur wählen">
  {#each PROMOTION_PIECES as p, i (p)}
    <button
      type="button"
      class="pc"
      bind:this={buttons[i]}
      tabindex={i === active ? 0 : -1}
      aria-label={PROMOTION_NAMES[p]}
      title={PROMOTION_NAMES[p]}
      onclick={() => onpick(p)}
      onfocus={() => (active = i)}
    >
      <img src={IMG[color][p]} alt="" draggable="false" />
    </button>
  {/each}
</div>

<style>
  .dim {
    position: absolute;
    inset: 0;
    z-index: 5;
    background: color-mix(in srgb, var(--bg) 55%, transparent);
    animation: fade var(--dur-1) var(--ease-out);
  }
  .bar {
    position: absolute;
    top: 0;
    z-index: 6;
    width: 12.5%;
    height: 50%; /* vier Felder; aspect-ratio in der Flex-Spalte ergab Höhe 0 */
    display: flex;
    flex-direction: column;
    background: var(--board-light); /* in beiden Modi hell, damit schwarze und weiße Figuren erkennbar bleiben */
    border: 1px solid var(--line);
    border-radius: 0.5rem;
    box-shadow: var(--e-3);
    overflow: hidden;
    animation: pop var(--dur-2) var(--spring);
    transform-origin: top center;
  }
  /* Ziel am unteren Rand: Leiste von unten nach oben, Dame direkt am Zielfeld */
  .bar.bottom {
    top: auto;
    bottom: 0;
    flex-direction: column-reverse;
    transform-origin: bottom center;
  }
  .pc {
    all: unset;
    box-sizing: border-box;
    flex: 1 1 0; /* vier gleich hohe Felder in der Leiste */
    min-height: 0;
    display: grid;
    place-items: center;
    cursor: pointer;
    transition: background-color var(--dur-1) var(--ease-out);
  }
  .pc img {
    width: 88%;
    height: 88%;
    pointer-events: none;
    transition: scale var(--dur-1) var(--spring);
  }
  .pc:hover,
  .pc:focus-visible {
    background: color-mix(in srgb, var(--board-dark) 30%, var(--board-light));
  }
  .pc:hover img,
  .pc:focus-visible img {
    scale: 1.08;
  }
  .pc:focus-visible {
    outline: var(--focus-w) solid var(--focus);
    outline-offset: calc(var(--focus-w) * -1);
  }
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
  @keyframes pop {
    from {
      opacity: 0;
      scale: 0.92;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .dim,
    .bar,
    .pc img {
      animation: none;
      transition: none;
    }
  }
</style>
