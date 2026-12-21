<script lang="ts">
  // Name der Eröffnung über der Zugliste, wie bei chess.com. Wechselt mit jedem Zug und beim Durchgehen.
  import { fetchLine, lineKey, nameAt, splitName, type BookLine } from '../lib/opening-name';

  /** Die ganze Zugfolge (SAN ab Grundstellung); `ply` ist der gezeigte Halbzug. */
  let { moves, ply, hidden = false }: { moves: string[]; ply: number; hidden?: boolean } = $props();

  let line = $state<BookLine | null>(null);
  const key = $derived(lineKey(moves));

  $effect(() => {
    const m = moves.slice();
    void key;
    if (hidden || !m.length) {
      line = null;
      return;
    }
    let live = true;
    fetchLine(m).then((l) => {
      if (live && l) line = l;
    });
    return () => (live = false);
  });

  const full = $derived(hidden ? '' : nameAt(line, ply));
  const parts = $derived(splitName(full));
</script>

<div class="oname" class:empty={!full} aria-live="polite">
  {#if full}
    <span class="txt" title={full}>
      <span class="fam">{parts.family}</span>{#if parts.variant}<span class="var">: {parts.variant}</span>{/if}
    </span>
  {/if}
</div>

<style>
  .oname {
    flex: none;
    min-height: 1.5rem;
    padding: var(--s-1) var(--s-2) var(--s-2);
    font-size: var(--t-s);
    line-height: 1.3;
    border-bottom: 1px solid var(--line);
    margin-bottom: var(--s-1);
  }
  .oname.empty {
    border-bottom-color: transparent; /* Platz bleibt reserviert, damit die Zugliste nicht springt */
  }
  .txt {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .fam {
    color: var(--ink);
    font-weight: 600;
  }
  .var {
    color: var(--mute);
  }
</style>
