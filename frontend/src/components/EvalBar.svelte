<script lang="ts">
  import { fmtScore, scoreNum, whiteShare, type Score } from '../lib/engine';

  let { score, turn, flipped }: { score?: Score; turn: 'w' | 'b'; flipped: boolean } = $props();

  const share = $derived(whiteShare(score, turn));
  const whiteBetter = $derived(score ? scoreNum(score) >= 0 : true);
</script>

<div class="evbar" class:flipped title="Bewertung aus Sicht von Weiß">
  <div class="white" style:height="{share}%"></div>
  <div class="mid"></div>
  {#if score}
    <span class="label" class:top={whiteBetter === flipped} class:dark={whiteBetter}>{fmtScore(score)}</span>
  {/if}
</div>

<style>
  .evbar {
    position: relative;
    border-radius: 0.375rem;
    overflow: hidden;
    background: #2b2b2b;
    box-shadow: 0 0 0 1px var(--line);
  }
  .white {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    background: #f4f4f0;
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
    background: #c33;
    opacity: 0.6;
  }
  .label {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    text-align: center;
    font: 600 0.625rem/1 Inter, system-ui, sans-serif;
    padding: 0.3125rem 0;
    color: #eee;
  }
  .label.top {
    top: 0;
    bottom: auto;
  }
  .label.dark {
    color: #222;
  }
  @media (prefers-reduced-motion: reduce) {
    .white {
      transition: none;
    }
  }
</style>
