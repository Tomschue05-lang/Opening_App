<script lang="ts">
  // Opening-Seite der Listenansicht (#/liste/<id>): oben Aktionen und Übersicht, darunter die Variationen nach Gruppen als
  // lange Kacheln. Im Baum gehört zum selben Opening die Seite #/o/<id> (TreePage.svelte).
  import { untrack } from 'svelte';
  import ErrorNotice from '../components/ErrorNotice.svelte';
  import SearchBar from '../components/SearchBar.svelte';
  import { customLinesApi, toApiError, type ApiError, type Opening, type Side, type Variation } from '../lib/api';
  import { forgetOpenings, loadOpening, peekOpening } from '../lib/opening-cache';
  import { canLearnNew, playMaia, practiceWeak, weakSpots } from '../lib/opening-practice';
  import { searchSections, sectionsOf } from '../lib/opening-sections';
  import { lastSeen, progress, starsOf, variationPath } from '../lib/progress.svelte';
  import { STATUS_LABEL, variationStatus } from '../lib/variation-status';
  import { german } from '../lib/variation-title';

  let { openingId }: { openingId: string } = $props();
  let opening = $state.raw<Opening | undefined>(untrack(() => peekOpening(openingId)));
  let failed = $state<ApiError | null>(null);
  let query = $state('');

  function load() {
    failed = null;
    loadOpening(openingId).then(
      (o) => (opening = o),
      (e) => (failed = toApiError(e)),
    );
  }
  if (!untrack(() => opening)) load();

  const sections = $derived(opening ? searchSections(sectionsOf(opening), query) : []);
  const hits = $derived(sections.reduce((n, s) => n + s.variations.length, 0));
  const weak = $derived(opening ? weakSpots(opening).length : 0);
  const withSide = (side: Side) => (side === 'w' ? 'mit Weiß' : 'mit Schwarz');

  /** Eigene Linie aus den eigenen Partien löschen (I6) */
  async function removeLine(v: Variation) {
    if (!confirm(`„${v.title}“ löschen?`)) return;
    try {
      await customLinesApi.remove(openingId, v.id);
      forgetOpenings();
      load();
    } catch (e) {
      failed = toApiError(e);
    }
  }
</script>

{#if failed}
  <ErrorNotice
    text={failed.kind === 'not_found' ? 'Dieses Opening gibt es nicht.' : failed.message}
    onretry={failed.kind === 'not_found' ? undefined : load}
  />
{:else if opening}
  <header class="page-head">
    {#if opening.parent}<a class="btn link parent" href="#/liste/{opening.parent}">Teil von {opening.parent_name}</a>{/if}
    <h1>{opening.name}</h1>
    <p class="sub">{opening.description}</p>
    <div class="actions">
      <a class="btn pri" href="#/mixed/{opening.id}">Gemischt üben</a>
      {#if canLearnNew(opening)}<a class="btn" href="#/lernen/{opening.id}">Neu lernen</a>{/if}
      <a class="btn" href="#/perfect/{opening.id}">Perfektionieren</a>
      <a class="btn" href="#/puzzles/go/{opening.id}">Puzzles</a>
      {#if weak}<button onclick={() => practiceWeak(opening!)}>Schwachstellen üben ({weak})</button>{/if}
      <button onclick={() => playMaia(opening!)}>Gegen Maia</button>
    </div>
  </header>

  {#if opening.guide.length || opening.stats?.lines}
    <ul class="list guide handoff">
      <li>
        <a class="deeper" href="#/o/{opening.id}/uebersicht">
          <span class="title">Übersicht: Konzepte und Pläne</span>
          <span class="go">Lesen</span>
        </a>
      </li>
    </ul>
  {/if}

  <div class="tools handoff">
    <SearchBar bind:value={query} placeholder="Variationen suchen …" label="Variationen suchen" />
    {#if query}<span class="msg">{hits} von {opening.variations.length} Variationen</span>{/if}
  </div>

  {#each sections as s (s.id)}
    <section class="handoff">
      <h2>{s.name}</h2>
      {#if s.description}<p class="sub">{s.description}</p>{/if}
      <ul class="list">
        {#each s.children as c (c.id)}
          <li>
            <a class="deeper sub-opening" href="#/liste/{c.id}">
              <span class="title">
                {c.name}{#if c.side !== opening.side}<span class="tag">{withSide(c.side)}</span>{/if}
              </span>
              <span class="go">{c.variation_count} Variationen</span>
              <span class="line">{c.description}</span>
            </a>
          </li>
        {/each}
        {#each s.variations as v (v.id)}
          {@const key = `${opening.id}/${v.id}`}
          {@const title = german(v.title)}
          {@const status = variationStatus(progress.variations[key])}
          {@const stars = starsOf(opening.id, v.id)}
          {@const seen = lastSeen(key)}
          <li class="var" class:gold={status === 'perfect'}>
            <a class="main" href="#{variationPath(opening.id, v.id)}">
              <svg class="state {status}" viewBox="0 0 16 16" role="img" aria-label={STATUS_LABEL[status]}>
                <title>{STATUS_LABEL[status]}</title>
                {#if status === 'perfect'}
                  <path d="M8 1.2l2 4.3 4.7.6-3.4 3.2.9 4.7L8 11.7l-4.2 2.3.9-4.7L1.3 6.1 6 5.5z" />
                {:else}
                  <circle cx="8" cy="8" r="5" />
                {/if}
              </svg>
              <span class="title">
                {title}
                {#if v.side !== opening.side}<span class="tag">{withSide(v.side)}</span>{/if}
                {#if v.draft}<span class="tag">Entwurf</span>{/if}
              </span>
              <span class="stars" aria-label="{stars} von 3 Sternen">{stars ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : ''}</span>
              <span class="moves">{Math.ceil(v.moves.length / 2)} Züge</span>
              <span class="seen">{seen.never ? '' : `zuletzt ${seen.text}`}</span>
            </a>
            <span class="ways">
              <a class="btn ib sm way" href="#/o/{opening.id}/v/{v.id}/ansehen" aria-label="{title} ansehen" title="Ansehen">
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z" /><circle class="full" cx="8" cy="8" r="2" />
                </svg>
              </a>
              <a class="btn ib sm way" href="#/o/{opening.id}/v/{v.id}" aria-label="{title} spielen" title="Spielen">
                <svg viewBox="0 0 16 16" aria-hidden="true"><path class="full" d="M5 3.2v9.6L12.5 8z" /></svg>
              </a>
              {#if v.custom}
                <button class="ib sm way del" onclick={() => removeLine(v)} aria-label="{title} löschen" title="Löschen">
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5" /></svg>
                </button>
              {/if}
            </span>
          </li>
        {/each}
      </ul>
    </section>
  {/each}
  {#if query && !sections.length}
    <p class="empty handoff">Keine Variation passt zu „{query}“.</p>
  {/if}
{:else}
  <div aria-hidden="true">
    <span class="skel" style:width="40%" style:height="2.75rem"></span>
    <span class="skel" style:width="70%" style:height="1rem" style:margin-top="var(--s-4)"></span>
    {#each { length: 5 }, i (i)}
      <span class="skel" style:height="3.5rem" style:margin-top="var(--s-3)" style:border-radius="var(--r-l)"></span>
    {/each}
  </div>
{/if}

<style>
  section {
    margin-top: var(--s-5);
  }
  .btn.parent {
    display: inline-block;
    margin-bottom: var(--s-3);
    color: var(--mute);
    font-size: var(--t-s);
    font-weight: 500;
    text-decoration: none;
  }
  .btn.parent:hover {
    color: var(--acc);
    text-decoration: underline;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-2);
    margin-top: var(--s-4);
  }
  .tools {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--s-3) var(--s-4);
  }
  .empty {
    color: var(--mute);
    text-align: center;
    padding: var(--s-6) 0;
  }

  .list {
    display: grid;
    gap: var(--s-3);
    margin: var(--s-3) 0 0;
    padding: 0;
    list-style: none;
  }
  /* Übersicht: eigener Block mit Luft zu den Aktionen darüber und zur Suche darunter */
  .list.guide {
    margin: var(--s-5) 0;
  }
  .main,
  .deeper {
    display: grid;
    align-items: center;
    gap: var(--s-0) var(--s-3);
    min-height: 3.5rem;
    padding: var(--s-3) var(--s-4);
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    background: var(--panel);
    color: inherit;
    text-decoration: none;
    transition: border-color var(--dur-1) var(--ease-out);
  }
  /* Feste Spalten, damit alles untereinander bündig steht: Lernstand | Titel | Sterne | Züge | zuletzt | Platz für die Wege */
  .main {
    grid-template-columns: 1.25rem minmax(0, 1fr) 4.5rem 5rem 9.5rem 5.5rem;
  }
  .deeper {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  /* Unter-Opening: führt eine Ebene tiefer, etwas kräftiger als eine Variation */
  .sub-opening {
    border-color: color-mix(in srgb, var(--acc) 35%, var(--line));
  }
  .main:hover,
  .main:focus-visible,
  .deeper:hover,
  .deeper:focus-visible {
    border-color: color-mix(in srgb, var(--ink) 22%, var(--line));
  }
  .title {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--s-2);
    font-weight: 600;
    font-size: var(--t-l);
  }
  .title .tag {
    margin: 0;
  }
  .stars {
    color: var(--warn);
    letter-spacing: -0.0625rem;
    white-space: nowrap;
  }
  .moves,
  .seen,
  .go,
  .line {
    color: var(--mute);
    font-size: var(--t-s);
  }
  .moves,
  .seen,
  .go {
    white-space: nowrap;
  }
  .line {
    grid-column: 1 / -1;
    overflow-wrap: anywhere;
  }

  .state {
    width: 1.125rem;
    height: 1.125rem;
    fill: none;
    stroke: var(--mute);
    stroke-width: 1.5;
  }
  .state.new {
    stroke-dasharray: 2.2 2.2;
  }
  .state.practiced {
    stroke: var(--acc);
    stroke-width: 1.75;
  }
  .state.perfect {
    fill: var(--gold-mark);
    stroke: var(--gold-mark);
    stroke-width: 0.8;
    stroke-linejoin: round;
  }
  /* Gemeistert (W3b): dasselbe Gold wie auf den Kacheln */
  .gold .main {
    border-color: var(--gold-line);
    background: var(--gold-surface);
    box-shadow: var(--gold-glow);
    color: var(--gold-ink);
  }
  .gold .main:hover,
  .gold .main:focus-visible {
    border-color: var(--gold);
  }
  .gold :is(.stars, .moves, .seen, .tag) {
    color: var(--gold-ink);
  }

  /* „Ansehen“ und „Spielen“: beim Darüberfahren und bei Tastaturfokus sichtbar, auf Touch immer */
  .var {
    position: relative;
  }
  .ways {
    position: absolute;
    right: var(--s-3);
    top: 50%;
    translate: 0 -50%;
    display: flex;
    gap: var(--s-1);
    opacity: 0;
    transition: opacity var(--dur-1) var(--ease-out);
  }
  .var:hover .ways,
  .var:focus-within .ways {
    opacity: 1;
  }
  .way {
    color: var(--acc);
  }
  .way svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .way .full {
    fill: currentColor;
    stroke: none;
  }
  .way.del {
    color: var(--mute);
  }
  .way.del:hover,
  .way.del:focus-visible {
    color: var(--bad);
  }
  @media (hover: none) {
    .ways {
      opacity: 1;
    }
  }

  /* Handy: Titel oben, Züge und „zuletzt“ darunter, dann die Sterne */
  @media (max-width: 760px) {
    .main {
      grid-template-columns: 1.25rem 1fr auto;
      row-gap: var(--s-1);
      padding-right: 6rem;
    }
    .main > .title {
      grid-column: 2 / -1;
    }
    .main > .moves {
      grid-area: 2 / 2;
    }
    .main > .seen {
      grid-area: 2 / 3;
      text-align: right;
    }
    .main > .stars {
      grid-area: 3 / 2 / auto / -1;
    }
    .main > .stars:empty {
      display: none;
    }
  }
</style>
