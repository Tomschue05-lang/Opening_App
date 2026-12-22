<script lang="ts">
  // Karte im Repertoire-Baum: kleines Brett mit der nächsten Stellung. Führt sie zu einem Opening, steht dessen Name vorn,
  // sonst der Zug. Beim Klick wächst das kleine Brett zum großen (lib/tree-scene.ts).
  import TreeBoard from './TreeBoard.svelte';
  import PerfectMark from './PerfectMark.svelte';
  import type { Position } from '../lib/position';
  import type { Side } from '../lib/api';

  let {
    id,
    href,
    position,
    side,
    title,
    sub,
    opening,
    solved,
    total,
    gold,
    active,
    onactive,
  }: {
    id: string;
    href: string;
    position: Position;
    side: Side;
    title: string;
    sub: string;
    /** Karte führt direkt zu einem Opening */
    opening: boolean;
    solved: number;
    total: number;
    /** alles gemeistert */
    gold: boolean;
    active: boolean;
    onactive: () => void;
  } = $props();
</script>

<a
  class="tcard"
  class:active
  class:opening
  {href}
  data-card={id}
  onpointerenter={(e) => e.pointerType === 'mouse' && onactive()}
  onfocus={onactive}
>
  <span class="mini" data-mini><TreeBoard {position} {side} /></span>
  <span class="text">
    <span class="title">{title}</span>
    <span class="sub">
      <span class="what">{sub}</span>
      {#if solved}
        <span class="count num" aria-label="{solved} von {total} gelöst">
          {#if gold}<PerfectMark label="alles gemeistert" />{/if}{solved}/{total}
        </span>
      {/if}
    </span>
  </span>
  <!-- Unter 5 % wäre die Linie nur ein Punkt -->
  {#if solved / total >= 0.05}<span class="done" aria-hidden="true" style:--done={solved / total}></span>{/if}
</a>

<style>
  .tcard {
    position: relative;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: var(--s-3);
    height: var(--card-h, 4.75rem);
    padding: 0 var(--s-3) 0 var(--s-2);
    border-radius: var(--r-l);
    background: var(--bg);
    box-shadow: var(--ring-line-in);
    color: inherit;
    text-decoration: none;
    transition:
      background-color var(--dur-1) var(--ease-out),
      box-shadow var(--dur-1) var(--ease-out);
  }
  .tcard.active {
    background: var(--panel);
    box-shadow: inset 0 0 0 1px var(--acc);
  }
  .tcard:active {
    background: var(--surface-2);
  }
  .mini {
    display: block;
    width: calc(var(--card-h, 4.75rem) - 1rem);
    z-index: 1;
  }
  .text {
    display: grid;
    gap: var(--s-0);
  }
  .title,
  .what {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .title {
    font: 650 1.1875rem / 1.25 var(--font-head);
    letter-spacing: -0.005em;
  }
  .opening .title {
    font-size: 1.0625rem;
    line-height: 1.2;
    white-space: normal;
    text-wrap: balance;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
  }
  .sub {
    display: flex;
    align-items: end;
    justify-content: space-between;
    gap: var(--s-2);
    margin: 0;
    font-size: var(--t-xs);
    line-height: 1.35;
  }
  /* Am Opening ist die Spalte schmal, dafür stehen dort nur wenige Karten: Die Züge dürfen umbrechen */
  :global(.at-opening) .what {
    white-space: normal;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
  }
  .count {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: var(--s-1);
  }
  /* Lernstand als Linie am unteren Rand der Karte */
  .done {
    position: absolute;
    inset: auto var(--s-3) 0 calc(var(--card-h, 4.75rem) + var(--s-1));
    height: 0.125rem;
    background: var(--acc);
    transform: scaleX(var(--done));
    transform-origin: 0 0;
  }
</style>
