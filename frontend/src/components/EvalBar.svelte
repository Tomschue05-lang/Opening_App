<script lang="ts">
  import { fmtScore, scoreNum, whiteShare, type Score } from '../lib/engine';

  let { score, turn, flipped = false, horizontal = false }: { score?: Score; turn: 'w' | 'b'; flipped?: boolean; horizontal?: boolean } = $props();

  const share = $derived(whiteShare(score, turn));
  const whiteBetter = $derived(score ? scoreNum(score) >= 0 : true);
</script>

{#if horizontal}
  <div class="hbar" title="Bewertung aus Sicht von Weiß">
    <span>Weiß</span>
    <div class="track" role="img" aria-label="Bewertung {score ? fmtScore(score) : 'offen'}"><i style:width="{share}%"></i></div>
    <span>Schwarz</span>
    <span class="num">{score ? fmtScore(score) : '–'}</span>
  </div>
{:else}
<div class="evbar" class:flipped title="Bewertung aus Sicht von Weiß">
  <div class="white" style:height="{share}%"></div>
  <div class="mid"></div>
  {#if score}
    <span class="label" class:top={whiteBetter === flipped} class:dark={whiteBetter}>{fmtScore(score)}</span>
  {/if}
</div>
{/if}

<style>
  .hbar {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    font: 600 var(--fs-sm)/1 var(--font);
    color: var(--mute);
  }
  .track {
    flex: 1;
    height: 0.375rem;
    border-radius: var(--r-pill);
    overflow: hidden;
    background: var(--pc-black);
    box-shadow: var(--ring-line);
  }
  .track i {
    display: block;
    height: 100%;
    background: var(--pc-white);
    transition: width 0.35s ease;
  }
  .num {
    min-width: 3rem;
    color: var(--ink);
    font-variant-numeric: tabular-nums;
  }
  .evbar {
    position: relative;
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
    transition: height 0.35s ease;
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
    font: 600 var(--t-xs)/1 var(--font);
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
    .white,
    .track i {
      transition: none;
    }
  }
</style>
