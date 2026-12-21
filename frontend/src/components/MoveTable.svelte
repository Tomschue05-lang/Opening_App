<script lang="ts" module>
  /** Ein Halbzug in der Tabelle: `san` schon in deutscher Notation, `i` der Index (0 = erster Halbzug). */
  export interface MoveCell {
    san: string;
    i: number;
    /** Vorgegebener Zug (vor dem Start der Linie): grau und dünn */
    pre?: boolean;
  }
  export interface MoveRow<C extends MoveCell = MoveCell> {
    no: number;
    w?: C;
    b?: C;
  }
</script>

<script lang="ts" generics="C extends MoveCell">
  // Zugliste als Tabelle (Nummer, Weiß, Schwarz), gemeinsam für Training, Analyse und „Gegen Maia“.
  // Mit `onpick` sind die Züge Buttons (Klick springt zur Stellung), sonst nur Text.
  import type { Snippet } from 'svelte';

  let {
    rows,
    cur,
    onpick,
    empty,
    after,
    label = 'Gespielte Züge',
  }: {
    rows: MoveRow<C>[];
    /** Gezeigter Halbzug (1 = nach dem ersten Zug); dieser Zug wird hervorgehoben */
    cur?: number;
    onpick?: (ply: number) => void;
    /** Text, solange es noch keinen Zug gibt (z. B. „Weiß beginnt“) */
    empty: string;
    /** Zusatz hinter dem Zug, z. B. Symbol oder Bewertung */
    after?: Snippet<[C]>;
    label?: string;
  } = $props();
</script>

<ol class="mtable" aria-label={label}>
  {#each rows as r, ri (ri)}
    <li>
      <span class="no">{r.no}.</span>
      {#each [r.w, r.b] as m, j (j)}
        {#if m && onpick}
          <button
            class="plain mv"
            class:pre={m.pre}
            class:on={m.i + 1 === cur}
            aria-current={m.i + 1 === cur ? 'true' : undefined}
            onclick={() => onpick(m.i + 1)}
          >
            {m.san}{@render after?.(m)}
          </button>
        {:else if m}
          <span class="mv" class:pre={m.pre} class:on={m.i + 1 === cur}>{m.san}{@render after?.(m)}</span>
        {:else}
          <span class="mv empty">{r === rows[0] && !r.w ? '…' : ''}</span>
        {/if}
      {/each}
    </li>
  {:else}
    <li class="none">
      <span class="no">1.</span>
      <span class="wait">{empty}</span>
    </li>
  {/each}
</ol>

<style>
  .mtable {
    list-style: none;
    margin: 0;
    padding: 0;
    font-variant-numeric: tabular-nums;
  }
  .mtable li {
    display: grid;
    grid-template-columns: 2.5rem 1fr 1fr;
    align-items: center;
    min-height: 2.5rem;
    font-size: var(--t-l);
    border-radius: var(--r-s);
  }
  .mtable li.none {
    grid-template-columns: 2.5rem 1fr;
    color: var(--mute);
    font-size: var(--t-s);
  }
  .no {
    color: var(--mute);
    padding-left: var(--s-2h);
    font-size: var(--t-xs);
  }
  .mv {
    justify-self: start;
    display: inline-flex;
    align-items: center;
    gap: var(--s-1h);
    padding: 0.1875rem var(--s-2);
    border-radius: var(--r-s);
    font-weight: 600;
    font-size: var(--t-l);
  }
  button.mv {
    cursor: pointer;
    transition:
      background-color var(--dur-1) var(--ease-out),
      color var(--dur-1) var(--ease-out);
  }
  button.mv:hover {
    background: var(--accbg);
  }
  .mv.pre {
    color: var(--mute);
    font-weight: 400;
  }
  .mv.on,
  button.mv.on:hover {
    background: var(--acc);
    color: var(--bg);
  }
  .mv.empty {
    color: var(--mute);
  }
</style>
