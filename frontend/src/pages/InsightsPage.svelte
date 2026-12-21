<script lang="ts">
  // Insights (L9): Auswertung der eigenen Partien aus dem Warehouse. Filter stehen in der Adresse (teilbar, Zurück
  // stellt sie wieder her). Übersicht: Kennzahlen, Abschnitte als Tabs (Openings, Muster, Taktik, Spielweise, Engine-Analyse).
  // Mit `opening`: Drill-down auf ein Opening mit Winrate nach Elo-Abstand, Tageszeit, Wochentag und Länge.
  import { api, toApiError, type ApiError, type OpeningOverview } from '../lib/api';
  import { navigate } from '../lib/router.svelte';
  import { pushInsights } from '../lib/insights-nav';
  import { insightsApi, type WarehouseAccount } from '../lib/insights-api';
  import { apiParams, DEFAULT_FILTERS, insightsPath, isDefault, parseQuery, PERIODS, PERIOD_LABEL, TC_LABEL, TIME_CLASSES, type Color, type InsightFilters } from '../lib/insights-filters';
  import { appliesOpening, fmtPct, isThin, repertoireId, rowBuckets, signed, wdlParts, WINRATE_BY, type Bucket, type Counts, type OpeningRow, type OpeningsResponse, type WinrateBy, type WinrateResponse } from '../lib/insights-core';
  import PillTabs from '../components/PillTabs.svelte';
  import ErrorNotice from '../components/ErrorNotice.svelte';
  import InsightsFilters from '../components/InsightsFilters.svelte';
  import InsightsTable from '../components/InsightsTable.svelte';
  import InsightsImport from '../components/InsightsImport.svelte';
  import InsightsGames from '../components/InsightsGames.svelte';
  import InsightsAnalysis from '../components/InsightsAnalysis.svelte';
  import InsightsTactics from '../components/InsightsTactics.svelte';
  import InsightsStyle from '../components/InsightsStyle.svelte';
  import { analysisApi, needsStart } from '../lib/insights-analysis';
  import WinrateChart from '../components/WinrateChart.svelte';

  let { query, opening, color }: { query: string; opening?: string; color?: Color } = $props();

  const f = $derived(parseQuery(query));
  const detail = $derived(opening && color ? { name: opening, color } : undefined);
  const setFilters = (next: InsightFilters) => pushInsights(insightsPath(next, detail));

  let reload = $state(0);
  const refresh = () => reload++;

  // ── Konten (für Filter und leeren Zustand)
  let accounts = $state<WarehouseAccount[] | null>(null);
  let accErr = $state<ApiError | null>(null);
  $effect(() => {
    reload;
    const ac = new AbortController();
    accErr = null;
    insightsApi
      .accounts(ac.signal)
      .then((a) => (accounts = a))
      .catch((e) => !ac.signal.aborted && (accErr = toApiError(e)));
    return () => ac.abort();
  });
  const noGames = $derived(accounts !== null && accounts.reduce((n, a) => n + a.games, 0) === 0);

  // ── Repertoire (für „Üben“)
  let repertoire = $state<OpeningOverview[]>([]);
  api
    .openings()
    .then((r) => (repertoire = r.openings))
    .catch(() => {});

  // ── Openings und Gesamtzahlen (im Detail nur die Farbe des Openings)
  const params = $derived(apiParams(f, new Date(), { color: detail?.color }).toString());
  let data = $state<OpeningsResponse | null>(null);
  let loading = $state(false);
  let err = $state<ApiError | null>(null);
  $effect(() => {
    reload;
    if (accounts === null || noGames) return;
    const q = new URLSearchParams(params);
    const ac = new AbortController();
    loading = true;
    err = null;
    insightsApi
      .openings(q, ac.signal)
      .then((d) => (data = d))
      .catch((e) => !ac.signal.aborted && (err = toApiError(e)))
      .finally(() => !ac.signal.aborted && (loading = false));
    return () => ac.abort();
  });

  // ── Abschnitte der Übersicht
  type Section = 'openings' | 'muster' | 'taktik' | 'spielweise' | 'engine';
  let section = $state<Section>('openings');

  // ── Winrate je Bezug: Übersicht im Abschnitt „Muster“, im Detail immer (mit Opening-Filter)
  const wantWinrate = $derived(!!detail || section === 'muster');
  const wrParams = $derived(apiParams(f, new Date(), detail ? { color: detail.color, opening: detail.name } : {}).toString());
  let winrate = $state<Partial<Record<WinrateBy, WinrateResponse>>>({});
  let wrLoading = $state(false);
  let wrErr = $state<ApiError | null>(null);
  $effect(() => {
    reload;
    if (!wantWinrate || accounts === null || noGames) return;
    const q = new URLSearchParams(wrParams);
    const ac = new AbortController();
    wrLoading = true;
    wrErr = null;
    Promise.all(WINRATE_BY.map((by) => insightsApi.winrate(by, q, ac.signal)))
      .then((rs) => (winrate = Object.fromEntries(rs.map((r) => [r.by, r]))))
      .catch((e) => !ac.signal.aborted && (wrErr = toApiError(e)))
      .finally(() => !ac.signal.aborted && (wrLoading = false));
    return () => ac.abort();
  });
  // ── Opening je Zeitklasse und je Zeitraum (Drill-down): je eine Abfrage der Opening-Liste mit geändertem Filter
  let split = $state<{ tc: Bucket[]; period: Bucket[] } | null>(null);
  let splitLoading = $state(false);
  const splitKey = $derived(detail ? `${detail.color}|${detail.name}|${query}` : '');
  $effect(() => {
    reload;
    if (!splitKey || !detail || accounts === null || noGames) return;
    const d = detail;
    const today = new Date();
    const tcs = TIME_CLASSES.filter((t) => !f.tc.length || f.tc.includes(t));
    const variants = [...tcs.map((t) => ({ ...f, tc: [t] })), ...PERIODS.map((p) => ({ ...f, period: p }))];
    const ac = new AbortController();
    splitLoading = true;
    Promise.all(variants.map((v) => insightsApi.openings(apiParams(v, today, { color: d.color }), ac.signal)))
      .then((rs) => {
        const find = (r: OpeningsResponse) => r.openings.find((o) => o.opening === d.name && o.color === d.color);
        const rows = rs.map(find);
        split = {
          tc: rowBuckets(tcs.map((t) => ({ label: TC_LABEL[t] })), rows.slice(0, tcs.length)),
          period: rowBuckets(PERIODS.map((p) => ({ label: PERIOD_LABEL[p] })), rows.slice(tcs.length)),
        };
      })
      .catch((e) => !ac.signal.aborted && (wrErr = toApiError(e)))
      .finally(() => !ac.signal.aborted && (splitLoading = false));
    return () => ac.abort();
  });

  // Filtert die API (noch) nicht nach Opening, zeigen wir keine Grafiken, statt Zahlen aller Partien als Opening-Werte
  const wrForOpening = $derived(!detail || !winrate.hour || appliesOpening(winrate.hour));

  const row = $derived<OpeningRow | undefined>(detail && data?.openings.find((o) => o.opening === detail.name && o.color === detail.color));
  const repId = $derived(row ? repertoireId(row, repertoire) : undefined);
  const total = $derived<Counts | undefined>(detail ? row : data?.total);
  const parts = $derived(total ? wdlParts(total) : ([0, 0, 0] as const));
  const filtered = $derived(!isDefault(f));
  let showImport = $state(false);
  const sideName = (c: Color) => (c === 'w' ? 'Weiß' : 'Schwarz');
  const games = (n: number) => `${n} ${n === 1 ? 'Partie' : 'Partien'}`;
  // Das Importfeld bleibt offen, damit „Fertig: n neue Partien“ lesbar bleibt; die Daten laden neu.
  // Nach einem Import: kurzer Hinweis auf die Analyse, wenn die Partien noch nicht geprüft sind.
  let analyseHint = $state(false);
  const imported = () => {
    refresh();
    analysisApi
      .status()
      .then((s) => (analyseHint = s.engine.available && (needsStart(s) || s.games.analysed < s.games.total) && s.state !== 'running' && s.state !== 'queued'))
      .catch(() => (analyseHint = false));
  };
  function toAnalysis() {
    analyseHint = false;
    section = 'engine';
    if (detail) navigate(insightsPath(f));
  }
</script>

{#snippet kpis(c: Counts | undefined, extra: { k: string; v: string; title?: string; thin?: boolean }[])}
  <section class="kpis" aria-label="Kennzahlen" class:dim={loading} class:detail={!!detail}>
    <div class="kpi">
      <span class="k">Partien</span>
      {#if c}<strong class="num">{c.games.toLocaleString('de-DE')}</strong>{:else}<span class="skel line"></span>{/if}
    </div>
    <div class="kpi" title={c && isThin(c.games) ? 'Unter 10 Partien, unsicher' : undefined}>
      <span class="k">Score</span>
      {#if c}<strong class="num" class:thin={isThin(c.games)}>{fmtPct(c.score)}</strong>{:else}<span class="skel line"></span>{/if}
    </div>
    <div class="kpi wdl">
      <span class="k">Siege · Remis · Niederlagen</span>
      {#if c}
        <strong class="num">{c.wins} · {c.draws} · {c.losses}</strong>
        <span class="wbar" role="img" aria-label="{parts[0]} % Siege, {parts[1]} % Remis, {parts[2]} % Niederlagen">
          <i class="w" style:width="{parts[0]}%"></i><i class="d" style:width="{parts[1]}%"></i><i class="l" style:width="{parts[2]}%"></i>
        </span>
      {:else}<span class="skel line"></span>{/if}
    </div>
    {#each extra as x}
      <div class="kpi" title={x.title}>
        <span class="k">{x.k}</span>
        {#if c}<strong class="num" class:thin={x.thin}>{x.v}</strong>{:else}<span class="skel line"></span>{/if}
      </div>
    {/each}
  </section>
{/snippet}

{#snippet charts()}
  {#if wrErr}
    <ErrorNotice text={wrErr.message} hint={wrErr.detail} onretry={refresh} />
  {:else}
    <div class="charts" class:six={!!detail && wrForOpening}>
      {#if detail}
        <WinrateChart title="Zeitklasse" buckets={split?.tc ?? []} loading={splitLoading && !split} />
        <WinrateChart title="Zeitraum" games={split?.period.at(-1)?.games} buckets={split?.period ?? []} loading={splitLoading && !split} />
      {/if}
      {#if wrForOpening}
        {#each WINRATE_BY as by}
          <WinrateChart {by} buckets={winrate[by]?.buckets ?? []} loading={wrLoading && !winrate[by]} />
        {/each}
      {/if}
    </div>
    {#if !wrForOpening}<p class="note">Elo-Abstand, Tageszeit, Wochentag und Länge gibt es je Opening noch nicht, nur unter „Muster“ für alle Partien.</p>{/if}
  {/if}
{/snippet}

<div class="ins" class:detail={!!detail}>
  <h1 class="sr-only">Insights{detail ? `: ${detail.name}` : ''}</h1>

  {#if accErr}
    <ErrorNotice text={accErr.message} hint={accErr.detail} onretry={refresh} />
  {:else if noGames}
    <section class="empty enter" aria-labelledby="ins-empty">
      <h2 id="ins-empty">Noch keine Partien</h2>
      <p class="mute">Lade deine Partien, dann siehst du, mit welchen Openings du punktest.</p>
      <InsightsImport onimported={imported} />
    </section>
  {:else if accounts}
    <div class="top">
      <InsightsFilters filters={f} {accounts} onchange={setFilters} />
      <button type="button" class="ghost sm" aria-expanded={showImport} aria-controls="ins-import" onclick={() => (showImport = !showImport)}>Partien laden</button>
    </div>
    {#if showImport}
      <section id="ins-import" class="importbox enter" aria-label="Partien laden"><InsightsImport {accounts} onimported={imported} /></section>
    {/if}
    {#if analyseHint}
      <div class="hintbar enter" role="status">
        <span>Neue Partien geladen. Die Engine kann sie jetzt prüfen.</span>
        <button type="button" class="sm" onclick={toAnalysis}>Zur Analyse</button>
        <button type="button" class="ghost sm" onclick={() => (analyseHint = false)}>Später</button>
      </div>
    {/if}

    {#if detail}
      <div class="head">
        <button type="button" class="ghost sm back" onclick={() => navigate(insightsPath(f))}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>Alle Openings
        </button>
        <h2 class="title"><span class="dot {detail.color}" aria-hidden="true"></span>{detail.name}<span class="side">mit {sideName(detail.color)}</span></h2>
        {#if repId}
          <a class="btn pri sm" href="#/o/{repId}">Üben</a>
        {:else if data && row && !row.in_repertoire}
          <span class="mute hint">Nicht in deinem Repertoire</span>
        {/if}
      </div>
      {#if err}
        <ErrorNotice text={err.message} hint={err.detail} onretry={refresh} />
      {:else if data && !row}
        <div class="none enter">
          <p>Keine Partien mit diesem Opening für diese Filter.</p>
          {#if filtered}<button type="button" class="sm" onclick={() => setFilters({ ...DEFAULT_FILTERS })}>Filter zurücksetzen</button>{/if}
        </div>
      {:else}
        {@render kpis(row, [
          { k: 'Ø Elo-Abstand', v: signed(row?.avg_elo_diff), title: 'Deine Wertung minus die des Gegners' },
          { k: 'Buch bis Zug', v: row?.avg_book_exit_move == null ? '–' : `Ø ${row.avg_book_exit_move.toLocaleString('de-DE', { maximumFractionDigits: 1 })}` },
          { k: 'Ich weiche ab', v: row?.after_book.own_deviation.games ? `${fmtPct(row.after_book.own_deviation.score)} · ${row.after_book.own_deviation.games}` : '–', title: 'Score, wenn du zuerst vom Buch abweichst (Score · Partien)', thin: isThin(row?.after_book.own_deviation.games ?? 0) },
          { k: 'Gegner weicht ab', v: row?.after_book.opponent_deviation.games ? `${fmtPct(row.after_book.opponent_deviation.score)} · ${row.after_book.opponent_deviation.games}` : '–', title: 'Score, wenn der Gegner zuerst vom Buch abweicht (Score · Partien)', thin: isThin(row?.after_book.opponent_deviation.games ?? 0) },
        ])}
        {#if row && isThin(row.games)}<p class="note">Unter 10 Partien: Die Werte sind noch unsicher.</p>{/if}
        <div class="body enter">{@render charts()}</div>
        {#if detail && row}<InsightsGames filters={f} {detail} reload={reload} />{/if}
      {/if}
    {:else}
      {#if err}
        <ErrorNotice text={err.message} hint={err.detail} onretry={refresh} />
      {:else if data && data.total.games === 0}
        <div class="none enter">
          <p>Keine Partien für diese Filter.</p>
          <button type="button" class="sm" onclick={() => setFilters({ ...DEFAULT_FILTERS })}>Filter zurücksetzen</button>
        </div>
      {:else}
        {@render kpis(data?.total, [{ k: 'Openings', v: String(data?.openings.length ?? 0) }])}
        <PillTabs tabs="ins" label="Abschnitte" bind:value={section} options={[
          { value: 'openings', label: 'Openings' },
          { value: 'muster', label: 'Muster' },
          { value: 'taktik', label: 'Taktik' },
          { value: 'spielweise', label: 'Spielweise' },
          { value: 'engine', label: 'Engine-Analyse' },
        ]} />
        <div id="ins-panel" class="body" class:scroll={section === 'openings' || section === 'taktik' || section === 'spielweise'} role="tabpanel" aria-labelledby="ins-tab-{section}">
          {#if section === 'openings'}
            {#if data}
              <div class="enter" class:dim={loading}><InsightsTable rows={data.openings} filters={f} /></div>
            {:else}
              <div class="skel tbl"></div>
            {/if}
          {:else if section === 'muster'}
            {@render charts()}
          {:else if section === 'taktik'}
            <div class="enter"><InsightsTactics filters={f} {reload} onanalysis={() => (section = 'engine')} /></div>
          {:else if section === 'spielweise'}
            <div class="enter"><InsightsStyle filters={f} {reload} /></div>
          {:else}
            <div class="enter"><InsightsAnalysis filters={f} {reload} /></div>
          {/if}
        </div>
      {/if}
    {/if}
  {:else}
    <div class="skel bar1"></div>
    <div class="skel kp"></div>
  {/if}
</div>

<style>
  .ins {
    display: flex;
    flex-direction: column;
    gap: var(--s-4);
    min-width: 0;
    min-height: 0;
  }
  .ins > * {
    flex-shrink: 0;
  }
  .ins > :global(.tabs) {
    align-self: flex-start;
  }
  @media (min-width: 1024px) {
    :global(.band:has(> .ins)) {
      height: 100%;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
    }
    .ins {
      flex: 1;
      height: 100%;
    }
    .ins > .body {
      flex: 1 1 0;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .body.scroll {
      overflow-y: auto;
      scrollbar-width: thin;
      scrollbar-color: color-mix(in srgb, var(--ink) 25%, transparent) transparent;
    }
    .charts {
      flex: 1;
      min-height: 0;
      max-height: 40rem;
      grid-auto-rows: minmax(0, 1fr);
    }
    .charts.six {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    /* Drill-down: Diagramme feste Höhe, darunter die Partienliste; die Seite scrollt */
    .ins.detail {
      overflow-y: auto;
      scrollbar-width: thin;
    }
    .ins.detail > .body {
      flex: none;
    }
    .ins.detail .charts {
      flex: none;
      height: 28rem;
      max-height: none;
    }
  }
  .mute {
    color: var(--mute);
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-3);
    flex-wrap: wrap;
  }
  .hintbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s-2) var(--s-3);
    padding: var(--s-3) var(--s-4);
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    background: var(--accbg);
    font-size: var(--t-s);
  }
  .hintbar span {
    flex: 1 1 14rem;
  }
  .importbox {
    padding: var(--s-4);
    border: 1px solid var(--line);
    border-radius: var(--r-l);
  }
  .head {
    display: flex;
    align-items: center;
    gap: var(--s-3);
    flex-wrap: wrap;
  }
  .back {
    --btn-px: var(--s-2);
  }
  .back svg {
    width: 1rem;
    height: 1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .title {
    flex: 1 1 auto;
    display: flex;
    align-items: baseline;
    gap: var(--s-2);
    margin: 0;
    font-size: var(--t-xl);
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .side {
    font: 500 var(--t-s) var(--font);
    color: var(--mute);
    white-space: nowrap;
  }
  .hint {
    font-size: var(--t-s);
  }
  .dot {
    flex: none;
    align-self: center;
    width: 0.75rem;
    height: 0.75rem;
    border-radius: 50%;
    box-shadow: var(--ring-soft-in);
  }
  .dot.w {
    background: var(--pc-white);
  }
  .dot.b {
    background: var(--pc-black);
  }
  .kpis {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    gap: 1px; /* Haarlinien zwischen den Feldern */
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    background: var(--line);
    overflow: hidden;
    transition: opacity var(--dur-1) var(--ease-out);
  }
  .kpi {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: var(--s-1);
    min-width: 0;
    min-height: 4rem;
    padding: var(--s-3) var(--s-4);
    background: var(--panel);
  }
  .k {
    font-size: var(--t-xs);
    color: var(--mute);
    line-height: 1.2;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .kpi strong {
    font-size: var(--t-l);
    line-height: 1.25;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .thin {
    color: var(--mute);
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  .wbar {
    display: flex;
    height: 0.25rem;
    border-radius: var(--r-xs);
    overflow: hidden;
    background: var(--line);
  }
  .wbar i {
    display: block;
    height: 100%;
  }
  .wbar .w {
    background: var(--good);
  }
  .wbar .d {
    background: var(--pc-draw);
  }
  .wbar .l {
    background: var(--bad);
  }
  .skel.line {
    height: 1.25rem;
    width: 4rem;
  }
  .skel.tbl {
    height: 16rem;
  }
  .skel.bar1 {
    height: 2.5rem;
  }
  .skel.kp {
    height: 4rem;
  }
  .dim {
    opacity: 0.6;
  }
  .body {
    gap: var(--s-3);
  }
  .charts {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--s-5) var(--s-6);
  }
  .note {
    margin: 0;
    font-size: var(--t-s);
    color: var(--mute);
  }
  .none,
  .empty {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--s-3);
  }
  .none p,
  .empty p {
    margin: 0;
  }
  .empty {
    max-width: 44rem;
    padding-top: var(--s-4);
  }
  .empty h2 {
    margin: 0;
  }
  .empty :global(.imp) {
    width: 100%;
    margin-top: var(--s-2);
  }
  @media (max-width: 899px) {
    .kpis {
      grid-auto-flow: row;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .kpis.detail .wdl {
      grid-column: span 2;
    }
    .wdl .k {
      white-space: normal;
    }
  }
  @media (max-width: 599px) {
    .charts {
      grid-template-columns: minmax(0, 1fr);
    }
    .charts :global(.plot) {
      min-height: 9rem;
    }
  }
</style>
