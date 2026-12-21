<script lang="ts">
  // chess.com-Abruf für die Insights-Seite (L9b): startet den Sync, zeigt den Fortschritt (Monate) per Abfrage des Stands.
  import { onDestroy } from 'svelte';
  import { toApiError } from '../lib/api';
  import { insightsApi, type WarehouseAccount } from '../lib/insights-api';
  import { CC_NAME_RE, pollSync, syncErrorText, syncLabel, syncPercent, type CcStatus } from '../lib/insights-games';
  import { profile } from '../lib/profile.svelte';

  let { accounts = [], onimported }: { accounts?: WarehouseAccount[]; onimported: () => void } = $props();

  let name = $state('');
  let typed = false;
  // Vorbelegt mit dem Namen aus dem Konto-Menü, sonst mit dem schon importierten Konto
  $effect(() => {
    const known = profile.chesscom ?? accounts.find((a) => a.platform === 'chesscom')?.username;
    if (known && !typed) name = known;
  });

  let busy = $state(false);
  let status = $state<CcStatus | null>(null);
  let error = $state('');
  let dead = false;
  onDestroy(() => (dead = true));
  const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
  const pct = $derived(status ? syncPercent(status) : null);

  async function start(e: Event) {
    e.preventDefault();
    const n = name.trim();
    error = '';
    status = null;
    if (!CC_NAME_RE.test(n)) {
      error = 'Der chess.com-Name ist ungültig.';
      return;
    }
    busy = true;
    try {
      status = await insightsApi.chesscomSync(n);
      const out = await pollSync(
        () => insightsApi.chesscomStatus(n),
        (s) => (status = s),
        { sleep, stop: () => dead },
      );
      if (out?.kind === 'error') error = out.message;
      else if (out?.kind === 'done') onimported();
    } catch (e2) {
      error = syncErrorText(toApiError(e2).status);
      status = null;
    } finally {
      busy = false;
    }
  }
</script>

<form class="src" onsubmit={start}>
  <label for="ins-cc">chess.com</label>
  <div class="line">
    <input
      id="ins-cc"
      bind:value={name}
      oninput={() => (typed = true)}
      placeholder="chess.com-Name"
      autocomplete="off"
      spellcheck="false"
      disabled={busy}
    />
    <button class="pri" disabled={busy || !name.trim()}>{busy ? 'Lädt …' : 'Abrufen'}</button>
  </div>
  {#if busy && pct !== null}
    <div class="bar" role="progressbar" aria-label="Fortschritt chess.com" aria-valuemin="0" aria-valuemax="100" aria-valuenow={pct}>
      <i style:width="{pct}%"></i>
    </div>
  {/if}
  <p class="msg" role="status">{error ? '' : status ? syncLabel(status) : ''}</p>
  {#if error}<p class="err" role="alert">{error}</p>{/if}
</form>

<style>
  .src label {
    display: block;
    font-weight: 600;
    font-size: var(--t-s);
    margin-bottom: var(--s-2);
  }
  .line {
    display: flex;
    gap: var(--s-2);
  }
  input {
    flex: 1;
    min-width: 0;
    height: var(--ctl-m);
    padding: 0 var(--s-4);
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--bg);
    color: var(--ink);
    font: 500 var(--t-base) var(--font);
    transition:
      border-color var(--dur-1) var(--ease-out),
      box-shadow var(--dur-1) var(--ease-out);
  }
  input:focus {
    outline: none;
    border-color: var(--acc);
    box-shadow: var(--ring-acc);
  }
  .bar {
    height: 0.25rem;
    margin-top: var(--s-2);
    border-radius: var(--r-xs);
    background: var(--line);
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
    background: var(--acc);
    transition: width var(--dur-2) var(--ease-out);
  }
  .msg,
  .err {
    margin: var(--s-2) 0 0;
    font-size: var(--t-s);
    color: var(--mute);
  }
  .msg:empty {
    display: none;
  }
  .err {
    color: var(--bad);
  }
  @media (prefers-reduced-motion: reduce) {
    .bar i {
      transition: none;
    }
  }
</style>
