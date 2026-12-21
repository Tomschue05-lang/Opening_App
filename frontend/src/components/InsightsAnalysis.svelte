<script lang="ts">
  // Analyse-Bereich der Insights-Seite (L4b): Stand, Fortschritt, Start mit Umfang und Zugklassen der eigenen Züge.
  // Der Stand wird nur abgefragt, solange die Analyse wartet oder läuft; beim Verlassen der Seite hört das auf.
  import { toApiError, type ApiError } from '../lib/api';
  import { analysisApi, engineLabel, fmtEta, isActive, keepPolling, needsStart, passLine, percent, POLL_MS, progressLine, SCOPE_LABEL, SCOPES, startErrorText, type AnalysisStatus, type MoveClassesResponse, type Scope } from '../lib/insights-analysis';
  import type { InsightFilters } from '../lib/insights-filters';
  import ErrorNotice from './ErrorNotice.svelte';
  import InsightsClasses from './InsightsClasses.svelte';

  let { filters, reload = 0 }: { filters: InsightFilters; reload?: number } = $props();

  let status = $state<AnalysisStatus | null>(null);
  let err = $state<ApiError | null>(null);
  let startErr = $state('');
  let scope = $state<Scope>('latest500');
  let starting = $state(false);
  let classes = $state<MoveClassesResponse | null>(null);
  let clsErr = $state<ApiError | null>(null);
  let tick = $state(0);
  let touched = false;

  // Stand laden; solange aktiv, nach POLL_MS erneut. Aufräumen bricht Anfrage und Timer ab.
  $effect(() => {
    reload;
    tick;
    const ac = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    analysisApi
      .status(ac.signal)
      .then((s) => {
        status = s;
        err = null;
        if (!touched) scope = s.scope;
        if (keepPolling(s)) timer = setTimeout(() => tick++, POLL_MS);
      })
      .catch((e) => !ac.signal.aborted && (err = toApiError(e)));
    return () => {
      ac.abort();
      clearTimeout(timer);
    };
  });

  // Zugklassen: erst wenn Partien Klassen haben; nach jedem Stand-Wechsel der Analyse und bei Filtern neu.
  const classified = $derived(status?.games.classified ?? 0);
  $effect(() => {
    reload;
    classified;
    if (classified <= 0) {
      classes = null;
      return;
    }
    const ac = new AbortController();
    clsErr = null;
    analysisApi
      .moveClasses(filters, ac.signal)
      .then((c) => (classes = c))
      .catch((e) => !ac.signal.aborted && (clsErr = toApiError(e)));
    return () => ac.abort();
  });

  async function start() {
    starting = true;
    startErr = '';
    try {
      status = await analysisApi.start(scope);
      tick++;
    } catch (e) {
      startErr = startErrorText(toApiError(e).status);
    } finally {
      starting = false;
    }
  }

  const active = $derived(isActive(status?.state));
  const fresh = $derived(!!status && needsStart(status));
  const noEngine = $derived(!!status && !status.engine.available);
  const eta = $derived(fmtEta(status?.eta_seconds));
</script>

<section class="ana" aria-labelledby="ana-h">
  <h2 id="ana-h" class="sr-only">Engine-Analyse</h2>

  {#if err}
    <ErrorNotice text={err.message} hint={err.detail} onretry={() => tick++} />
  {:else if !status}
    <div class="skel box"></div>
  {:else}
    {#if active || (!fresh && status.games.total > 0 && status.games.analysed < status.games.total)}
      <div class="state enter">
        <div class="row">
          <strong>{progressLine(status)}</strong>
          {#if active}<span class="mute">{passLine(status)}</span>{/if}
        </div>
        <div class="track" role="progressbar" aria-label="Analyse-Fortschritt" aria-valuemin="0" aria-valuemax="100" aria-valuenow={percent(status)} aria-valuetext="{percent(status)} %">
          <i class:run={active} style:width="{percent(status)}%"></i>
        </div>
        <p class="meta mute">
          {#if active && eta}Noch {eta}.{:else if active}Läuft …{:else}Pausiert.{/if}
          {#if status.positions.critical > 0}{status.positions.critical.toLocaleString('de-DE')} kritische Stellungen.{/if}
          {#if status.engine.available}{engineLabel(status.engine)}{/if}
        </p>
        {#if !active}
          <div class="act">
            <button type="button" class="pri sm" disabled={starting || noEngine} onclick={start}>Analyse fortsetzen</button>
          </div>
        {/if}
      </div>
    {:else if fresh}
      <div class="state enter">
        <p class="lead">Die Engine prüft jeden deiner Züge. So siehst du, wo du Fehler machst.</p>
        <div class="start">
          <div class="seg" role="group" aria-label="Umfang">
            {#each SCOPES as s}
              <button type="button" class="chip" aria-pressed={scope === s} onclick={() => ((touched = true), (scope = s))}>{SCOPE_LABEL[s]}</button>
            {/each}
          </div>
          <button type="button" class="pri" disabled={starting || noEngine} onclick={start}>{starting ? 'Startet …' : 'Partien analysieren'}</button>
        </div>
        {#if noEngine}<p class="warn" role="status">Keine Engine gefunden. Stockfish muss installiert sein.</p>{/if}
      </div>
    {:else if status.games.total > 0}
      <p class="done mute">Alle {status.games.total.toLocaleString('de-DE')} Partien analysiert. {engineLabel(status.engine)}</p>
    {:else}
      <p class="mute">Lade erst Partien, dann kann die Engine sie prüfen.</p>
    {/if}

    {#if status.state === 'failed' && status.job?.error}
      <p class="warn" role="status">Die letzte Analyse brach ab. {status.job.error}</p>
    {/if}
    {#if startErr}<p class="warn" role="alert">{startErr}</p>{/if}

    {#if clsErr}
      <ErrorNotice text={clsErr.message} hint={clsErr.detail} onretry={() => tick++} />
    {:else if classes && classes.moves.me > 0}
      <InsightsClasses counts={classes.me} moves={classes.moves.me} games={classes.games} />
    {:else if classes && classified > 0}
      <p class="mute">Für diese Filter gibt es noch keine bewerteten Züge.</p>
    {/if}
  {/if}
</section>

<style>
  .ana {
    display: flex;
    flex-direction: column;
    gap: var(--s-5);
    max-width: 60rem;
  }
  .state {
    display: flex;
    flex-direction: column;
    gap: var(--s-3);
    padding: var(--s-4);
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    background: var(--panel);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--s-2) var(--s-4);
  }
  .track {
    height: 0.5rem;
    border-radius: var(--r-pill);
    background: var(--line);
    overflow: hidden;
  }
  .track i {
    display: block;
    height: 100%;
    min-width: 0.25rem;
    border-radius: inherit;
    background: var(--acc);
    transition: width var(--dur-2) var(--ease-out);
  }
  .track i.run {
    background-image: linear-gradient(90deg, transparent, color-mix(in srgb, var(--bg) 35%, transparent), transparent);
    background-size: 200% 100%;
    background-color: var(--acc);
    animation: sweep 1.8s linear infinite;
  }
  @keyframes sweep {
    from { background-position: 200% 0; }
    to { background-position: -100% 0; }
  }
  .meta,
  .lead,
  .done {
    margin: 0;
    font-size: var(--t-s);
  }
  .lead {
    font-size: var(--t-base);
  }
  .mute {
    color: var(--mute);
  }
  .start {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s-3) var(--s-4);
  }
  .seg {
    display: inline-flex;
    gap: var(--s-1);
    padding: var(--s-1);
    border-radius: var(--r-pill);
    background: color-mix(in srgb, var(--ink) 7%, var(--bg));
  }
  .chip {
    min-height: 0;
    height: 2rem;
    padding: 0 var(--s-4);
    border: 0;
    background: none;
    color: var(--mute);
    font-size: var(--t-s);
    white-space: nowrap;
  }
  .chip:hover:not(:disabled) {
    color: var(--ink);
  }
  .chip[aria-pressed='true'] {
    background: var(--bg);
    color: var(--ink);
    box-shadow: var(--e-1);
  }
  .warn {
    margin: 0;
    font-size: var(--t-s);
    color: var(--bad);
  }
  .skel.box {
    height: 6rem;
  }
  @media (prefers-reduced-motion: reduce) {
    .track i,
    .track i.run {
      animation: none;
      transition: none;
    }
  }
</style>
