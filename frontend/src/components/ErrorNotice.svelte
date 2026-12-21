<script lang="ts">
  // Ruhiger Fehlerhinweis: ein Satz, ein „Nochmal“, optional ein kleiner Zusatz (Task I15).
  let { text, onretry, hint = '', label = 'Nochmal' }: { text: string; onretry?: () => void; hint?: string; label?: string } = $props();
</script>

<div class="notice" role="status">
  <p class="txt">{text}</p>
  {#if hint}<p class="hint">{hint}</p>{/if}
  {#if onretry}<button type="button" class="sm" onclick={onretry}>{label}</button>{/if}
</div>

<style>
  .notice {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s-2) var(--s-4);
    margin: var(--s-4) 0;
    padding: var(--s-3) var(--s-4);
    background: var(--panel, var(--bg));
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    color: var(--ink);
  }
  .txt {
    margin: 0;
    font-size: var(--t-base);
    flex: 1 1 14rem;
  }
  .hint {
    margin: 0;
    flex-basis: 100%;
    order: 3;
    font-size: var(--t-xs);
    color: var(--mute);
  }
</style>
