<script lang="ts">
  // Ruhiger Fehlerhinweis: ein Satz, ein „Nochmal“, optional ein kleiner Zusatz (Task I15).
  let { text, onretry, hint = '', label = 'Nochmal' }: { text: string; onretry?: () => void; hint?: string; label?: string } = $props();
</script>

<div class="notice" role="status">
  <p class="txt">{text}</p>
  {#if hint}<p class="hint">{hint}</p>{/if}
  {#if onretry}<button type="button" class="again" onclick={onretry}>{label}</button>{/if}
</div>

<style>
  .notice {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-2) var(--sp-4);
    margin: var(--sp-4) 0;
    padding: var(--sp-3) var(--sp-4);
    background: var(--panel, var(--bg));
    border: 1px solid var(--line);
    border-radius: var(--r-md);
    color: var(--ink);
  }
  .txt {
    margin: 0;
    font-size: var(--fs-base);
    flex: 1 1 14rem;
  }
  .hint {
    margin: 0;
    flex-basis: 100%;
    order: 3;
    font-size: var(--fs-sm);
    color: var(--mute);
  }
  .again {
    border: 1px solid var(--line);
    background: transparent;
    color: var(--ink);
    border-radius: var(--r-pill);
    padding: var(--sp-1) var(--sp-4);
    font: inherit;
    font-size: var(--fs-md);
    cursor: pointer;
  }
  .again:hover {
    border-color: var(--acc);
    color: var(--acc);
  }
  .again:focus-visible {
    outline: 2px solid var(--acc);
    outline-offset: 2px;
  }
</style>
