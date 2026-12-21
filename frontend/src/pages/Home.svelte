<script lang="ts">
  import { api, toApiError, type ApiError, type OpeningOverview } from '../lib/api';
  import ErrorNotice from '../components/ErrorNotice.svelte';
  import { progress } from '../lib/progress.svelte';
  import { matches } from '../lib/motion';
  import { tileStatus, todaySummary } from '../lib/home-core';
  import { learnOffer } from '../lib/learn-core';
  import SearchBar from '../components/SearchBar.svelte';
  import PillTabs from '../components/PillTabs.svelte';
  import PerfectMark from '../components/PerfectMark.svelte';
  import SideDot from '../components/SideDot.svelte';

  let openings = $state<OpeningOverview[]>([]);
  let loading = $state(true);
  let query = $state('');
  let side = $state<'all' | 'w' | 'b'>('all');
  let errors = $state<string[]>([]);
  let failed = $state<ApiError | null>(null);
  let resumeTitle = $state('');

  function load() {
    failed = null;
    loading = true;
    api
      .openings()
      .then((r) => {
        openings = r.openings;
        errors = r.errors;
      })
      .catch((e) => (failed = toApiError(e)))
      .finally(() => (loading = false));
  }
  load();

  const sideName = (s: string) => (s === 'w' ? 'Weiß' : 'Schwarz');
  const today = $derived(todaySummary(progress));
  const resume = $derived(today.resume);
  const learnN = $derived(learnOffer(progress, openings));
  const resumeOpening = $derived(resume ? openings.find((o) => o.id === resume.opening) : undefined);

  // Titel der zuletzt gespielten Variation nachladen (nur diese eine)
  $effect(() => {
    const r = resume;
    resumeTitle = '';
    if (!r) return;
    let live = true;
    api
      .opening(r.opening)
      .then((o) => live && (resumeTitle = o.variations.find((v) => v.id === r.variation)?.title ?? ''))
      .catch(() => {});
    return () => (live = false);
  });

  // Suche über Name, Beschreibung, Seite und Gruppen; der Filter schränkt auf eine Seite ein
  const shown = $derived(
    openings.filter(
      (o) =>
        (side === 'all' || o.side === side) &&
        matches(query, o.name, o.description, o.parent_name, sideName(o.side), ...o.groups.map((g) => g.name)),
    ),
  );
  // Kartentitel: bei „Caro-Kann Defense: Alien Gambit“ nur den Teil nach dem Doppelpunkt zeigen (voller Name im Tooltip)
  const shortName = (name: string) => {
    const i = name.indexOf(':');
    return i > 0 && name.slice(i + 1).trim() ? name.slice(i + 1).trim() : name;
  };
  const trendText = (t: number) => (t > 0 ? `+${t}` : t < 0 ? `−${-t}` : '');
</script>

<div class="home">
{#if failed}
  <ErrorNotice text={failed.message} hint={failed.kind === 'offline' ? 'Starte ihn mit „uv run trainer“.' : ''} onretry={load} />
{/if}
{#if errors.length}
  <details class="fb bad"><summary>{errors.length} Fehler in den Inhalten</summary><ul>{#each errors as e}<li>{e}</li>{/each}</ul></details>
{/if}

<section class="kpis" aria-label="Heute">
  {#if today.due}
    <a class="kpi link hot" href="#/review">
      <span class="k">Heute fällig</span>
      <strong class="num">{today.due} {today.due === 1 ? 'Linie' : 'Linien'}</strong>
    </a>
  {:else}
    <div class="kpi">
      <span class="k">Heute fällig</span>
      <strong class="num zero">0 Linien</strong>
    </div>
  {/if}
  {#if resume}
    <a class="kpi link" href="#/o/{resume.opening}/v/{resume.variation}" title={resumeTitle || undefined}>
      <span class="k">Weiter mit</span>
      <strong>{resumeOpening?.name ?? resume.opening}</strong>
    </a>
  {:else}
    <div class="kpi">
      <span class="k">Weiter mit</span>
      <strong class="zero">–</strong>
    </div>
  {/if}
  <a class="kpi link" href="#/rating">
    <span class="k">Opening-Elo</span>
    {#if today.elo}
      <strong class="num">{today.elo.rating}{#if today.elo.trend}<span class="trend" class:up={today.elo.trend > 0} class:down={today.elo.trend < 0}>{trendText(today.elo.trend)}</span>{/if}</strong>
    {:else}
      <strong class="zero">–</strong>
    {/if}
  </a>
  {#if learnN}
    <a class="kpi link" href="#/lernen">
      <span class="k">Neu lernen</span>
      <strong class="num">{learnN} {learnN === 1 ? 'Linie' : 'Linien'}</strong>
    </a>
  {:else}
    <div class="kpi">
      <span class="k">Neu lernen</span>
      <strong class="num zero">0 Linien</strong>
    </div>
  {/if}
</section>

<div class="tools">
  <SearchBar bind:value={query} placeholder="Openings suchen …" label="Openings suchen" />
  <PillTabs
    label="Seite"
    bind:value={side}
    options={[
      { value: 'all', label: 'Alle' },
      { value: 'w', label: 'Weiß' },
      { value: 'b', label: 'Schwarz' },
    ]}
  />
  <a class="btn mix" href="#/mixed">Alle gemischt üben</a>
</div>

<div class="grid">
  {#if loading}
    {#each [0, 1, 2, 3] as _}
      <div class="card skeleton" aria-hidden="true">
        <span class="skel" style:width="60%" style:height="1.25rem"></span>
        <span class="skel" style:width="100%" style:height="0.25rem"></span>
      </div>
    {/each}
  {/if}
  {#each shown as o, i (o.id)}
    {@const t = tileStatus(progress, o.id, o.variation_count)}
    <a class="card handoff" style:animation-delay="{i * 40}ms" href="#/o/{o.id}">
      <div class="top">
        <SideDot side={o.side} />
        <h2 title={o.name}>{shortName(o.name)}</h2>
      </div>
      <div class="meta">
        <span class="count num" class:zero={t.kind === 'new'}>
          {#if t.perfect}<PerfectMark label="{t.perfect} perfekt" />{/if}{t.solved}/{t.total}
        </span>
        {#if t.due}
          <span class="st due num">{t.due} fällig</span>
        {:else if t.stale}
          <span class="st stale">auffrischen</span>
        {/if}
      </div>
      <div class="bar" role="presentation"><i style:width="{t.pct}%"></i></div>
    </a>
  {/each}
  {#if !loading && !failed && !shown.length}
    <p class="empty handoff">Kein Opening{side !== 'all' ? ` mit ${sideName(side)}` : ''}{query ? ` passt zu „${query}“` : ''}.</p>
  {/if}
</div>
</div>

<style>
  /* Ab Desktop: Seite füllt .main, nur das Kartenraster scrollt intern (DESIGN 5.1/5.5). */
  .home {
    display: flex;
    flex-direction: column;
    gap: var(--s-4);
    min-width: 0;
    min-height: 0;
  }
  .home > :not(.grid) {
    flex-shrink: 0;
  }
  @media (min-width: 1024px) {
    :global(.band:has(> .home)) {
      height: 100%;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
    }
    .home {
      flex: 1;
      height: 100%;
    }
    .grid {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      scrollbar-width: thin;
      scrollbar-color: color-mix(in srgb, var(--ink) 25%, transparent) transparent;
    }
  }

  .kpis {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    background: var(--panel);
    overflow: hidden;
  }
  .kpi {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: var(--s-1);
    min-width: 0;
    min-height: 4rem;
    padding: var(--s-3) var(--s-4);
    color: inherit;
    text-decoration: none;
  }
  .kpi + .kpi {
    border-left: 1px solid var(--line);
  }
  .kpi .k {
    font-size: var(--t-xs);
    color: var(--mute);
    line-height: 1.2;
  }
  .kpi strong {
    font-size: var(--t-l);
    line-height: 1.25;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-width: 0;
  }
  .kpi strong.zero {
    color: var(--mute);
    font-weight: 500;
  }
  .kpi.hot strong {
    color: var(--acc);
  }
  .kpi.link {
    transition: background-color var(--dur-1) var(--ease-out);
  }
  .kpi.link:hover,
  .kpi.link:focus-visible {
    background: var(--surface-2);
  }
  .kpi.link:focus-visible {
    outline-offset: -3px;
  }
  .trend {
    margin-left: var(--s-2);
    font-size: var(--t-xs);
    font-weight: 600;
  }
  .trend.up {
    color: var(--good);
  }
  .trend.down {
    color: var(--bad);
  }

  .tools {
    display: flex;
    align-items: center;
    gap: var(--s-2) var(--s-3);
    flex-wrap: wrap;
    min-width: 0;
  }
  .tools .mix {
    margin-left: auto;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-auto-rows: 5rem;
    align-content: start;
    gap: var(--s-3);
    min-width: 0;
    padding-bottom: var(--s-1);
  }
  .card {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: var(--s-2);
    min-width: 0;
    min-height: 0;
    padding: var(--s-2) var(--s-4) var(--s-3);
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    background: var(--panel);
    color: inherit;
    text-decoration: none;
    transition:
      border-color var(--dur-1) var(--ease-out),
      background-color var(--dur-1) var(--ease-out);
  }
  .card:hover,
  .card:focus-visible {
    border-color: color-mix(in srgb, var(--ink) 28%, var(--line));
    background: var(--surface-2);
  }
  .card.skeleton {
    pointer-events: none;
    justify-content: center;
  }
  .top {
    display: flex;
    align-items: center;
    gap: var(--s-2);
    min-width: 0;
  }
  .card h2 {
    margin: 0;
    flex: 1;
    min-width: 0;
    font: 600 var(--t-m) / 1.25 var(--font);
    letter-spacing: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-2);
    min-height: var(--s-4);
    font-size: var(--t-xs);
    color: var(--mute);
  }
  .count {
    display: inline-flex;
    align-items: center;
    gap: var(--s-1);
    color: var(--ink);
    font-weight: 600;
  }
  .count.zero {
    color: var(--mute);
    font-weight: 400;
  }
  .st {
    white-space: nowrap;
    font-weight: 600;
  }
  .st.due {
    color: var(--good);
  }
  .st.stale {
    color: var(--warn);
  }
  .bar {
    height: var(--s-1);
    border-radius: var(--r-pill);
    background: var(--line);
    overflow: hidden;
  }
  .card:hover .bar,
  .card:focus-visible .bar {
    background: color-mix(in srgb, var(--ink) 18%, var(--line));
  }
  .bar i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--acc);
  }
  .empty {
    grid-column: 1 / -1;
    color: var(--mute);
    text-align: center;
    padding: var(--s-6) 0;
  }

  @media (max-width: 1100px) {
    .grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
  @media (max-width: 760px) {
    .kpis {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .kpi:nth-child(3) {
      border-left: 0;
    }
    .kpi:nth-child(n + 3) {
      border-top: 1px solid var(--line);
    }
    .grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 599px) {
    .grid {
      grid-template-columns: minmax(0, 1fr);
    }
    .tools .mix {
      margin-left: 0;
      flex: 1 1 100%;
      justify-content: center;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .kpi.link,
    .card {
      transition: none;
    }
  }
</style>
