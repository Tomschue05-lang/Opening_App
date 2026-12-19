<script lang="ts">
  // Statisches Mini-Brett für die Kacheln: nur Figuren aus den chessground-Stilen, ohne Skript und ohne Zeichenfläche.
  import '@lichess-org/chessground/assets/chessground.base.css';
  import '@lichess-org/chessground/assets/chessground.cburnett.css';
  import { START_FEN } from '../lib/chess';
  import { fenPieces, pieceSpot } from '../lib/home-core';

  let { fen, flipped = false }: { fen?: string; flipped?: boolean } = $props();
  const pieces = $derived(fenPieces(fen || START_FEN));
</script>

<div class="mini cg-wrap" aria-hidden="true">
  {#each pieces as p}
    {@const s = pieceSpot(p, flipped)}
    <piece class="{p.color} {p.role}" style:left="{s.left}%" style:top="{s.top}%"></piece>
  {/each}
</div>

<style>
  .mini {
    width: 100%;
    aspect-ratio: 1;
    border-radius: var(--r-xs);
    overflow: hidden;
    background: repeating-conic-gradient(var(--sq-dark) 0 25%, var(--sq-light) 0 50%) 0 0 / 25% 25%;
    box-shadow: var(--shadow-xs);
  }
  .mini :global(piece) {
    will-change: auto;
  }
</style>
