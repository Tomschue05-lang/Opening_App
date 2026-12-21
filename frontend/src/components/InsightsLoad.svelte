<script lang="ts" generics="T">
  // Lädt eine Auswertung zu den Seitenfiltern (L13): Skelett beim Laden, Fehler mit „Nochmal“, sonst der Inhalt.
  // Filter und `reload` werden in `load` gelesen, so lädt jede Änderung neu und bricht die alte Anfrage ab.
  import type { Snippet } from 'svelte';
  import { toApiError, type ApiError } from '../lib/api';
  import ErrorNotice from './ErrorNotice.svelte';

  let {
    load,
    reload = 0,
    rows = 4,
    children,
  }: { load: (signal: AbortSignal) => Promise<T>; reload?: number; rows?: number; children: Snippet<[T]> } = $props();

  let data = $state<T | null>(null);
  let err = $state<ApiError | null>(null);
  let loading = $state(true);
  let retry = $state(0);

  $effect(() => {
    void reload;
    void retry;
    const ac = new AbortController();
    loading = true;
    err = null;
    load(ac.signal)
      .then((d) => (data = d))
      .catch((e) => !ac.signal.aborted && (err = toApiError(e)))
      .finally(() => !ac.signal.aborted && (loading = false));
    return () => ac.abort();
  });
</script>

{#if err}
  <ErrorNotice text={err.message} hint={err.detail} onretry={() => retry++} />
{:else if data === null}
  <div class="sk" aria-busy="true" aria-label="Lädt">
    {#each { length: rows }, i (i)}<span class="skel row"></span>{/each}
  </div>
{:else}
  <div class="ok" class:dim={loading}>{@render children(data)}</div>
{/if}

<style>
  .sk {
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
  }
  .row {
    height: 2.25rem;
  }
  .ok {
    transition: opacity var(--dur-1) var(--ease-out);
  }
  .dim {
    opacity: 0.6;
  }
</style>
