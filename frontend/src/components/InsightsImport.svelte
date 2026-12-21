<script lang="ts">
  // Partien ins Warehouse holen (L2) für die Insights-Seite (L9): Lichess abrufen oder PGN-Datei hochladen.
  import { ApiError, toApiError } from '../lib/api';
  import { insightsApi } from '../lib/insights-api';
  import type { WarehouseAccount } from '../lib/insights-api';
  import InsightsSync from './InsightsSync.svelte';
  import ErrorNotice from './ErrorNotice.svelte';

  let { onimported, accounts = [] }: { onimported: () => void; accounts?: WarehouseAccount[] } = $props();

  let lichess = $state('');
  let player = $state('');
  let busy = $state<'' | 'lichess' | 'pgn'>('');
  let msg = $state('');
  let err = $state<ApiError | null>(null);
  let fileInput: HTMLInputElement;
  const LICHESS_RE = /^[A-Za-z0-9_-]{2,30}$/;

  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const games = (n = 0) => `${n} ${n === 1 ? 'neue Partie' : 'neue Partien'}`;

  async function syncLichess(e: Event) {
    e.preventDefault();
    const name = lichess.trim();
    err = null;
    msg = '';
    if (!LICHESS_RE.test(name)) {
      msg = 'Lichess-Namen haben 2 bis 30 Zeichen: Buchstaben, Ziffern, „_“ oder „-“.';
      return;
    }
    busy = 'lichess';
    try {
      let s = await insightsApi.lichessSync(name);
      msg = 'Lade Partien von Lichess …';
      while (s.state === 'running') {
        await sleep(1500);
        s = await insightsApi.lichessStatus(name);
      }
      if (s.state === 'error') throw new ApiError(502, s.message ?? '', s.message || undefined);
      msg = `Fertig: ${games(s.result?.games_new)}.`;
      onimported();
    } catch (e2) {
      msg = '';
      err = toApiError(e2);
    } finally {
      busy = '';
    }
  }

  async function upload() {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (!file) return;
    err = null;
    msg = '';
    if (!player.trim()) {
      msg = 'Erst deinen Spielernamen aus der PGN eingeben.';
      return;
    }
    busy = 'pgn';
    try {
      const r = await insightsApi.upload(player.trim(), file);
      const skipped = r.skipped ? `, ${r.skipped} übersprungen` : '';
      msg = `Fertig: ${games(r.games_new)}${skipped}.`;
      onimported();
    } catch (e2) {
      err = toApiError(e2);
    } finally {
      busy = '';
    }
  }
</script>

<div class="imp">
  <form class="src" onsubmit={syncLichess}>
    <label for="ins-lichess">Lichess</label>
    <div class="line">
      <input id="ins-lichess" bind:value={lichess} placeholder="Lichess-Name" autocomplete="off" spellcheck="false" disabled={!!busy} />
      <button class="pri" disabled={!!busy || !lichess.trim()}>{busy === 'lichess' ? 'Lädt …' : 'Abrufen'}</button>
    </div>
  </form>
  <InsightsSync {accounts} {onimported} />
  <div class="src">
    <label for="ins-player">PGN-Datei</label>
    <div class="line">
      <input
        id="ins-player"
        bind:value={player}
        placeholder="Dein Name in der PGN"
        autocomplete="off"
        spellcheck="false"
        disabled={!!busy}
      />
      <button disabled={!!busy || !player.trim()} onclick={() => fileInput.click()}>{busy === 'pgn' ? 'Lädt …' : 'Datei wählen'}</button>
      <input
        bind:this={fileInput}
        class="sr-only"
        type="file"
        accept=".pgn,text/plain,application/x-chess-pgn"
        tabindex="-1"
        aria-hidden="true"
        onchange={upload}
      />
    </div>
  </div>
  <p class="msg" role="status">{msg}</p>
  {#if err}<ErrorNotice text={err.message} hint={err.detail} />{/if}
</div>

<style>
  .imp {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--s-3) var(--s-5);
  }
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
  input:not([type='file']) {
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
  .msg,
  .imp > :global(.notice) {
    grid-column: 1 / -1;
    margin: 0;
  }
  .msg {
    font-size: var(--t-s);
    color: var(--mute);
  }
  .msg:empty {
    display: none;
  }
  @media (max-width: 599px) {
    .imp {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
