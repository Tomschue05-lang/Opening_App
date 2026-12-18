<script lang="ts">
  // Schachbrett auf Basis von chessground (dem Brett von Lichess, GPLv3).
  import { onDestroy, onMount } from 'svelte';
  import { Chessground } from '@lichess-org/chessground';
  import type { Api } from '@lichess-org/chessground/api';
  import type { DrawShape } from '@lichess-org/chessground/draw';
  import type { Color, Key } from '@lichess-org/chessground/types';
  import '@lichess-org/chessground/assets/chessground.base.css';
  import '@lichess-org/chessground/assets/chessground.brown.css';
  import '@lichess-org/chessground/assets/chessground.cburnett.css';

  interface Props {
    fen: string;
    orientation: Color;
    turnColor: Color;
    /** Wer ziehen darf. undefined = niemand. */
    movable?: Color | 'both';
    dests: Map<Key, Key[]>;
    lastMove?: [Key, Key];
    check?: boolean;
    shapes?: DrawShape[];
    /** Erzwingt ein Neusetzen der Stellung, auch wenn sich die FEN nicht geändert hat. */
    version?: number;
    premove?: boolean;
    onmove: (from: Key, to: Key) => void;
  }

  let { fen, orientation, turnColor, movable, dests, lastMove, check = false, shapes = [], version = 0, premove = false, onmove }: Props = $props();

  let el: HTMLDivElement;
  let cg: Api | undefined;

  onMount(() => {
    cg = Chessground(el, {
      fen,
      orientation,
      coordinates: true,
      animation: { enabled: true, duration: 180 },
      highlight: { lastMove: true, check: true },
      movable: { free: false, showDests: true, events: { after: (o, d) => onmove(o, d) } },
      premovable: { enabled: true },
      drawable: { enabled: true, visible: true },
    });
  });

  onDestroy(() => cg?.destroy());

  $effect(() => {
    void version;
    if (!cg) return;
    cg.set({
      fen,
      orientation,
      turnColor,
      lastMove,
      check: check ? turnColor : false,
      movable: {
        color: movable,
        dests: movable === 'both' || movable === turnColor ? dests : new Map(),
      },
      premovable: { enabled: premove },
    });
    cg.setAutoShapes(shapes);
    if (premove && movable === turnColor) cg.playPremove();
  });
</script>

<div class="board" bind:this={el}></div>

<style>
  .board {
    width: 100%;
    aspect-ratio: 1;
  }
</style>
