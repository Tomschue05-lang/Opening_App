<script lang="ts">
  import { fmtScore, scoreNum, whiteShare, type Score } from '../lib/engine';

  /** Senkrechte Bewertungsleiste, bündig links am Brett: füllt die Höhe des Elternelements. */
  let { score, turn, flipped = false }: { score?: Score; turn: 'w' | 'b'; flipped?: boolean } = $props();

  const share = $derived(whiteShare(score, turn));
  const whiteBetter = $derived(score ? scoreNum(score) >= 0 : true);

  /** Kurzer Wert fürs schmale Balkenende: Betrag mit einer Nachkommastelle, Matt als „M3“. Das Vorzeichen zeigt das Balkenende. */
  function short(s: Score): string {
    if ('mate' in s) return 'M' + Math.abs(s.mate);
    const v = Math.abs(s.cp) / 100;
    return (v >= 10 ? Math.round(v).toString() : v.toFixed(1)).replace('.', ',');
  }
</script>

<div
  class="evbar"
  class:flipped
  role="img"
  aria-label="Bewertung aus Sicht von Weiß: {score ? fmtScore(score) : 'offen'}"
  title="Bewertung aus Sicht von Weiß: {score ? fmtScore(score) : 'offen'}"
>
  <div class="white" style:height="{share}%"></div>
  <div class="mid"></div>
  {#if score}
    <span class="label" class:top={whiteBetter === flipped} class:dark={whiteBetter}>{short(score)}</span>
  {/if}
</div>

<style>
  .evbar {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: var(--r-xs);
    overflow: hidden;
    background: var(--pc-black);
    box-shadow: var(--ring-line);
  }
  .white {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    background: var(--pc-white);
    transition: height var(--dur-3) var(--ease-out);
  }
  .flipped .white {
    top: 0;
    bottom: auto;
  }
  .mid {
    position: absolute;
    left: 0;
    right: 0;
    top: 50%;
    height: 1px;
    background: var(--eval-mid);
    opacity: 0.6;
  }
  .label {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    text-align: center;
    font: 700 0.6875rem/1 var(--font);
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
    padding: var(--s-1) 0;
    color: var(--pc-white);
  }
  .label.top {
    top: 0;
    bottom: auto;
  }
  .label.dark {
    color: var(--pc-black);
  }
  @media (prefers-reduced-motion: reduce) {
    .white {
      transition: none;
    }
  }
</style>
