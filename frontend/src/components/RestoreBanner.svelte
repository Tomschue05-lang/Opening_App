<script lang="ts">
  // Ruhiger Hinweis, wenn der Browser leer ist, das Backend aber einen Fortschritt kennt (I10).
  import { onMount } from 'svelte';
  import { allowMirror, fetchRestorable, replaceProgress } from '../lib/progress.svelte';
  import { shortDate } from '../lib/backup';
  import type { Store } from '../lib/progress-core';

  let found = $state<{ store: Store; savedAt?: string } | null>(null);

  onMount(async () => {
    found = await fetchRestorable();
  });

  let confirming = $state(false);

  function yes() {
    if (found) replaceProgress(found.store);
    allowMirror();
    found = null;
  }
  // „Nein“ überschreibt nichts: Der Backend-Stand bleibt, bis der Nutzer das Überschreiben bestätigt.
  function overwrite() {
    allowMirror();
    found = null;
  }
</script>

{#if found}
  <div class="restore" role="status">
    {#if confirming}
      <span>Gesicherten Stand überschreiben?</span>
      <button class="pri" onclick={() => (found = null)}>Behalten</button>
      <button onclick={overwrite}>Überschreiben</button>
    {:else}
      <span>Fortschritt{shortDate(found.savedAt) ? ` vom ${shortDate(found.savedAt)}` : ''} wiederherstellen?</span>
      <button class="pri" onclick={yes}>Ja</button>
      <button onclick={() => (confirming = true)}>Nein</button>
    {/if}
  </div>
{/if}

<style>
  /* schlanke Zeile (~2.5rem) mit kleinen Buttons */
  .restore {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--s-2);
    min-height: 2.5rem;
    padding: var(--s-1) var(--s-4);
    border-bottom: 1px solid var(--line);
    background: var(--panel);
    font-size: var(--t-s);
  }
  .restore button {
    min-height: 1.75rem;
    padding: 0 var(--s-3);
    font-size: var(--t-xs);
  }
</style>
