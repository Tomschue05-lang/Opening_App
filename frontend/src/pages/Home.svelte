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
  const trendText = (t: number) => (t > 0 ? `▲ ${t}` : t < 0 ? `▼ ${-t}` : '± 0');
</script>

<header class="page-head">
  <div class="row">
    <h1>Opening-Trainer</h1>
    <a class="btn pri" href="#/mixed">Alle Openings gemischt üben <span class="arrow" aria-hidden="true">→</span></a>
  </div>
  <p class="sub">Spiel die Zugfolgen deines Repertoires selbst, Zug für Zug. Danach analysierst du die Stellung mit Stockfish.</p>
</header>

{#if failed}
  <ErrorNotice text={failed.message} hint={failed.kind === 'offline' ? 'Starte ihn mit „uv run trainer“.' : ''} onretry={load} />
{/if}
{#if errors.length}
  <details class="fb bad"><summary>{errors.length} Fehler in den Inhalten</summary><ul>{#each errors as e}<li>{e}</li>{/each}</ul></details>
{/if}

<section class="today" class:quiet={today.empty && !learnN} aria-label="Heute">
  {#if today.empty}
    {#if !learnN}<p class="calm">Such dir unten ein Opening und spiel die erste Linie. Danach siehst du hier, was heute dran ist.</p>{/if}
  {:else}
    <div class="slot">
      {#if today.due}
        <span class="k">Heute fällig</span>
        <strong>{today.due} {today.due === 1 ? 'Linie' : 'Linien'}</strong>
        <a class="btn pri" href="#/review">Wiederholen <span class="arrow" aria-hidden="true">→</span></a>
      {:else}
        <span class="k">Heute fällig</span>
        <strong>Nichts</strong>
        <span class="note">Du bist auf dem Laufenden.</span>
      {/if}
    </div>
    {#if resume}
      <a class="slot link" href="#/o/{resume.opening}/v/{resume.variation}">
        <span class="k">Weiter mit</span>
        <strong>{resumeOpening?.name ?? resume.opening}</strong>
        <span class="note">{resumeTitle || 'zuletzt geübt'} <span class="arrow" aria-hidden="true">→</span></span>
      </a>
    {/if}
    {#if today.elo}
      <a class="slot link" href="#/rating">
        <span class="k">Opening-Elo</span>
        <strong class="num">{today.elo.rating}</strong>
        <span class="note"><span class="trend" class:up={today.elo.trend > 0} class:down={today.elo.trend < 0}>{trendText(today.elo.trend)}</span> in den letzten Partien <span class="arrow" aria-hidden="true">→</span></span>
      </a>
    {/if}
  {/if}
  {#if learnN}
    <a class="slot link" href="#/lernen">
      <span class="k">Neu lernen</span>
      <strong>{learnN} neue {learnN === 1 ? 'Linie' : 'Linien'} lernen</strong>
      <span class="note">Ansehen, üben, wiederholen <span class="arrow" aria-hidden="true">→</span></span>
    </a>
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
</div>

<div class="grid">
  {#if loading}
    {#each [0, 1, 2] as _}
      <div class="card skeleton" aria-hidden="true">
        <span class="skel" style:width="60%" style:height="1.625rem"></span>
      </div>
    {/each}
  {/if}
  {#each shown as o, i (o.id)}
    {@const t = tileStatus(progress, o.id, o.variation_count)}
    <a class="card handoff" style:animation-delay="{i * 60}ms" href="#/o/{o.id}">
      <div class="body">
        <h2 title={o.name}>{o.name}</h2>
        <span class="side"><span class="piece" aria-hidden="true">{o.side === 'w' ? '♔' : '♚'}</span> {sideName(o.side)}</span>
        <div class="foot">
          <span class="line1" class:new={t.kind === 'new'}>
            {#if t.perfect}<PerfectMark label="perfekt" />{/if}{t.label}
          </span>
          <span class="line2" class:stale={t.stale} class:duelab={t.due > 0}>{t.due ? `${t.due} fällig` : t.seen}</span>
          <div class="bar" class:off={t.kind === 'new'}><i style:width="{t.pct}%"></i></div>
        </div>
      </div>
    </a>
  {/each}
</div>
{#if !loading && !failed && !shown.length}
  <p class="empty handoff">Kein Opening{side !== 'all' ? ` mit ${sideName(side)}` : ''}{query ? ` passt zu „${query}“` : ''}.</p>
{/if}

<style>
  .today {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
    margin: 0 0 var(--sp-5);
    border: 1px solid var(--line);
    border-radius: var(--r-lg);
    background: var(--panel);
  }
  .today.quiet {
    border: 0;
    background: none;
  }
  .today .calm {
    grid-column: 1 / -1;
    margin: 0;
    color: var(--mute);
  }
  .slot {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--sp-1);
    padding: var(--sp-4) var(--sp-5);
    color: inherit;
    text-decoration: none;
    min-width: 0;
  }
  .slot + .slot {
    border-left: 1px solid var(--line);
  }
  .slot strong {
    font-size: var(--fs-xl);
    line-height: 1.2;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .slot .k,
  .slot .note {
    font-size: var(--fs-md);
    color: var(--mute);
  }
  .slot .btn {
    margin-top: var(--sp-1);
  }
  .slot.link {
    transition: background 0.2s;
  }
  .slot.link:hover,
  .slot.link:focus-visible {
    background: color-mix(in srgb, var(--ink) 4%, var(--panel));
  }
  .slot .arrow {
    display: inline-block;
    transition: translate 0.25s var(--spring);
  }
  .slot.link:hover .arrow {
    translate: 0.25rem 0;
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  .trend {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .trend.up {
    color: var(--good);
  }
  .trend.down {
    color: var(--bad);
  }
  @media (max-width: 40rem) {
    .slot + .slot {
      border-left: 0;
      border-top: 1px solid var(--line);
    }
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(17.5rem, 1fr));
    gap: var(--sp-4);
  }
  .card {
    display: flex;
    flex-direction: row;
    gap: var(--sp-4);
    padding: var(--sp-4);
    border: 1px solid var(--line);
    border-radius: var(--r-lg);
    background: var(--panel);
    color: inherit;
    text-decoration: none;
    transition:
      border-color 0.2s,
      box-shadow 0.25s,
      translate 0.25s var(--spring);
  }
  .card:hover,
  .card:focus-visible {
    border-color: color-mix(in srgb, var(--ink) 22%, var(--line));
    box-shadow: var(--shadow-lg);
    translate: 0 -0.125rem;
  }
  .card.skeleton {
    pointer-events: none;
    align-items: center;
  }
  /* Titel, Seite und Status liegen in jeder Kachel auf gleicher Höhe */
  .body {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: var(--sp-1);
  }
  .card h2 {
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .side {
    display: inline-flex;
    align-items: center;
    gap: var(--sp-2);
    font-size: var(--fs-md);
    color: var(--mute);
  }
  .side .piece {
    font-size: var(--fs-lg);
    line-height: 1;
    color: var(--ink);
  }
  .foot {
    margin-top: auto;
    display: flex;
    flex-direction: column;
    gap: var(--sp-1);
    padding-top: var(--sp-2);
    font-size: var(--fs-md);
    color: var(--mute);
  }
  .line1,
  .line2 {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    min-height: 1.25rem;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  .line1 {
    color: var(--ink);
    font-weight: 600;
  }
  .line1.new {
    color: var(--mute);
    font-weight: 400;
  }
  .line2.stale {
    color: var(--warn);
    font-weight: 600;
  }
  .line2.duelab {
    color: var(--good);
    font-weight: 600;
  }
  .bar.off {
    visibility: hidden;
  }
  .tools {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem 1rem;
    flex-wrap: wrap;
    margin-bottom: var(--sp-4);
  }
  .empty {
    color: var(--mute);
    text-align: center;
    padding: var(--sp-6) 0;
  }
</style>
