<script lang="ts">
  import ErrorNotice from '../components/ErrorNotice.svelte';
  import { api, customLinesApi, toApiError, type ApiError, type Opening, type Variation } from '../lib/api';
  import { lastSeen, progress, save, starsOf } from '../lib/progress.svelte';
  import { isNeverPlayed, weakQueue } from '../lib/progress-core';
  import { remainingToday } from '../lib/learn-core';
  import { navigate } from '../lib/router.svelte';
  import { startSession } from '../lib/weak-session';
  import { matches } from '../lib/motion';
  import SearchBar from '../components/SearchBar.svelte';
  import { isMastered } from '../lib/mastery-core';
  import { STATUS_LABEL, variationStatus } from '../lib/variation-status';

  let { openingId }: { openingId: string } = $props();
  let opening = $state<Opening | null>(null);
  let failed = $state<ApiError | null>(null);
  let query = $state('');

  function load() {
    failed = null;
    api
      .opening(openingId)
      .then((o) => (opening = o))
      .catch((e) => (failed = toApiError(e)));
  }
  $effect(() => {
    void openingId;
    load();
  });

  // Abschnitte nach Gruppen. Unter-Openings (z. B. Alapin unter Sizilianisch) stehen in ihrer Gruppe
  // als eigene Einträge, die eine Ebene tiefer führen.
  const sections = $derived.by(() => {
    if (!opening) return [];
    const o = opening;
    const groups = o.groups.length ? o.groups : [{ id: '', name: 'Variationen', description: '' }];
    const out = groups.map((g) => ({
      ...g,
      variations: o.variations.filter((v) => v.group === g.id || !o.groups.length),
      children: o.children.filter((c) => o.groups.length && c.group === g.id),
    }));
    const rest = o.variations.filter((v) => o.groups.length && !o.groups.some((g) => g.id === v.group));
    if (rest.length) out.push({ id: '_', name: 'Weitere', description: '', variations: rest, children: [] });
    const loose = o.children.filter((c) => !o.groups.length || !o.groups.some((g) => g.id === c.group));
    if (loose.length) out.push({ id: '_sub', name: 'Eigene Systeme', description: '', variations: [], children: loose });
    return out.filter((s) => s.variations.length || s.children.length);
  });

  // Suche: Titel, Einleitung, Gruppe und Züge (deutsch und englisch, z. B. "Sf3" oder "Nf3")
  const filtered = $derived(
    sections
      .map((s) => ({
        ...s,
        variations: s.variations.filter((v) =>
          matches(query, v.title, v.intro ?? '', s.name, sans(v).join(' '), v.moves.map((m) => m.san).join(' ')),
        ),
        children: s.children.filter((c) => matches(query, c.name, c.description, s.name)),
      }))
      .filter((s) => s.variations.length || s.children.length),
  );
  const hits = $derived(filtered.reduce((n, s) => n + s.variations.length, 0));
  // Neu lernen (I7): nur, wenn es nie geübte Linien gibt und das Tageslimit nicht erreicht ist
  const hasNew = $derived(
    !!opening && opening.variations.some((v) => isNeverPlayed(progress, opening!.id, v.id)) && remainingToday(progress) > 0,
  );
  // Schwachstellen (C4): alle unsicheren Stellen dieses Openings, häufigste zuerst
  const weak = $derived(
    opening ? weakQueue(progress, opening.id, Object.fromEntries(opening.variations.map((v) => [v.id, v.moves.length]))) : [],
  );
  function practiceWeak() {
    const first = opening && startSession(opening.id, weak);
    if (first) navigate(`/o/${opening!.id}/v/${first.variation}/ab/${first.ply}`);
  }
  // Gegen Maia mit diesem Opening vorausgewählt (die Maia-Seite liest playSelection aus den Einstellungen)
  function playMaia() {
    if (!opening) return;
    progress.settings.playSelection = [opening.id];
    save();
    navigate('/play');
  }
  const sideName = (x: string) => (x === 'w' ? 'Weiß' : 'Schwarz');

  const sans = (v: Variation) => v.moves.map((m) => m.san);

  // Eigene Linie aus „Meine Partien“ löschen (I6)
  async function removeLine(v: Variation) {
    if (!opening || !confirm(`„${v.title}“ löschen?`)) return;
    try {
      await customLinesApi.remove(opening.id, v.id);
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
    {#if opening.parent}<a class="btn link parent" href="#/o/{opening.parent}">Teil von {opening.parent_name}</a>{/if}
    <h1>{opening.name}</h1>
    <p class="sub">{opening.description}</p>
    <div class="actions">
      <a class="btn pri" href="#/mixed/{opening.id}">Gemischt üben</a>
      {#if hasNew}<a class="btn" href="#/lernen/{opening.id}">Neu lernen</a>{/if}
      <a class="btn" href="#/perfect/{opening.id}">Perfektionieren</a>
      <a class="btn" href="#/puzzles/go/{opening.id}">Puzzles</a>
      {#if weak.length}<button onclick={practiceWeak}>Schwachstellen üben ({weak.length})</button>{/if}
      <button onclick={playMaia}>Gegen Maia</button>
    </div>
  </header>

  {#if opening.guide.length || opening.stats?.lines}
    <ul class="list guide handoff">
      <li>
        <a class="deeper" href="#/o/{opening.id}/uebersicht">
          <span class="title">Übersicht: Konzepte und Pläne</span>
          <span class="len go">Lesen</span>
        </a>
      </li>
    </ul>
  {/if}

  <div class="tools handoff">
    <SearchBar bind:value={query} placeholder="Variationen suchen …" label="Variationen suchen" />
    {#if query}<span class="msg">{hits} von {opening.variations.length} Variationen</span>{/if}
  </div>

  {#each filtered as s (s.id)}
    <section class="handoff">
      <h2>{s.name}</h2>
      {#if s.description}<p class="sub">{s.description}</p>{/if}
      <ul class="list">
        {#each s.children as c (c.id)}
          <li>
            <a class="deeper" href="#/o/{c.id}">
              <span class="title">
                {c.name}
                {#if c.side !== opening.side}<span class="tag">mit {sideName(c.side)}</span>{/if}
              </span>
              <span class="len go">{c.variation_count} Variationen</span>
              <span class="line">{c.description}</span>
            </a>
          </li>
        {/each}
        {#each s.variations as v (v.id)}
          {@const key = `${opening.id}/${v.id}`}
          {@const st = starsOf(opening.id, v.id)}
          {@const ls = lastSeen(key)}
          {@const kind = variationStatus(progress.variations[key])}
          {@const gold = isMastered(progress.variations[key])}
          <li class="var" class:gold>
            <a class="main" href="#/o/{opening.id}/v/{v.id}{kind === 'new' ? '/ansehen' : ''}">
              <span
                class="state {kind}"
                class:gold
                role="img"
                aria-label={gold ? 'gemeistert' : STATUS_LABEL[kind]}
                title={gold ? 'gemeistert' : STATUS_LABEL[kind]}
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  {#if gold}
                    <path
                      d="M8 1.2l2 4.3 4.7.6-3.4 3.2.9 4.7L8 11.7l-4.2 2.3.9-4.7L1.3 6.1 6 5.5z"
                      fill="currentColor"
                      stroke="currentColor"
                      stroke-width="0.8"
                      stroke-linejoin="round"
                    />
                  {:else if kind === 'new'}
                    <circle cx="8" cy="8" r="5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2.2 2.2" />
                  {:else if kind === 'practiced'}
                    <circle cx="8" cy="8" r="5" fill="none" stroke="currentColor" stroke-width="1.75" />
                  {:else if kind === 'perfect'}
                    <circle cx="8" cy="8" r="7" fill="currentColor" /><path
                      d="M5 8.2l2.2 2.2L11 6"
                      fill="none"
                      stroke="var(--panel)"
                      stroke-width="1.75"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  {:else}
                    <circle cx="8" cy="8" r="7" fill="currentColor" /><path
                      d="M8 4.5V8l2.2 1.5"
                      fill="none"
                      stroke="var(--panel)"
                      stroke-width="1.75"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  {/if}
                </svg>
              </span>
              <span class="title">
                {v.title}
                {#if v.side !== opening.side}<span class="tag">mit {v.side === 'w' ? 'Weiß' : 'Schwarz'}</span>{/if}
                {#if v.draft}<span class="tag">Entwurf</span>{/if}
              </span>
              <span class="stars" aria-label="{st} von 3 Sternen">{st ? '★'.repeat(st) + '☆'.repeat(3 - st) : ''}</span>
              <span class="len moves">{Math.ceil(v.moves.length / 2)} Züge</span>
              <span class="len status">
                {#if kind === 'due'}<span class="due">fällig</span>{:else if ls.stale}<span class="stale">
                    auffrischen
                  </span>{:else if !ls.never}zuletzt {ls.text}{/if}
              </span>
            </a>
            <span class="ways">
              <a class="btn ib sm way" href="#/o/{opening.id}/v/{v.id}/ansehen" aria-label="{v.title} ansehen" title="Ansehen">
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path
                    d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.5"
                    stroke-linejoin="round"
                  /><circle cx="8" cy="8" r="2" fill="currentColor" />
                </svg>
              </a>
              <a class="btn ib sm way" href="#/o/{opening.id}/v/{v.id}" aria-label="{v.title} spielen" title="Spielen">
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6L12.5 8z" fill="currentColor" /></svg>
              </a>
              {#if v.custom}
                <button class="ib sm way del" onclick={() => removeLine(v)} aria-label="{v.title} löschen" title="Löschen">
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path
                      d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </button>
              {/if}
            </span>
          </li>
        {/each}
      </ul>
    </section>
  {/each}
  {#if query && !hits}
    <p class="empty handoff">Keine Variation passt zu „{query}“.</p>
  {/if}
{:else}
  <div aria-hidden="true">
    <span class="skel" style:width="40%" style:height="2.75rem"></span>
    <span class="skel" style:width="70%" style:height="1rem" style:margin-top="var(--s-4)"></span>
    <span class="skel" style:width="17rem" style:height="var(--ctl-m)" style:margin-top="var(--s-5)" style:border-radius="var(--r-pill)"
    ></span>
    <span class="skel" style:width="10rem" style:height="1.375rem" style:margin-top="var(--s-5)"></span>
    {#each { length: 4 }, i (i)}
      <span class="skel" style:width="100%" style:height="4.25rem" style:margin-top="var(--s-3)" style:border-radius="var(--r-l)"></span>
    {/each}
  </div>
{/if}

<style>
  /* Abstände: Abschnitt --s-5, Karten und Zeilen --s-3 (gilt für alle Übersichtsseiten) */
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
  /* Übersicht: eigener Block mit Luft zur Beschreibung darüber und zur Suche darunter */
  .list.guide {
    margin: var(--s-5) 0;
  }
  .tools {
    display: flex;
    align-items: center;
    gap: var(--s-3) var(--s-4);
    flex-wrap: wrap;
  }
  .empty {
    color: var(--mute);
    text-align: center;
    padding: var(--s-6) 0;
  }
  .list {
    list-style: none;
    padding: 0;
    margin: var(--s-3) 0 0;
    display: grid;
    gap: var(--s-3);
  }
  .list a:not(.way) {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: var(--s-0) var(--s-3);
    padding: var(--s-3) var(--s-4);
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    background: var(--panel);
    color: inherit;
    text-decoration: none;
  }

  /* Zeilen beim Hover: nur Rahmen, kein Schatten, keine Verschiebung */
  .list a:not(.way) {
    transition: border-color var(--dur-1) var(--ease-out);
  }
  .list a:not(.way):hover,
  .list a:not(.way):focus-visible {
    border-color: color-mix(in srgb, var(--ink) 22%, var(--line));
  }
  /* Feste Spalten: Symbol | Titel | Sterne | Züge | zuletzt | Platz für die Wege – in allen Zeilen gleich */
  .list a:not(.way) {
    grid-template-columns: minmax(0, 1fr) 4.5rem 5rem 9.5rem 5.5rem;
    align-items: center;
    column-gap: var(--s-2);
    min-height: 3.5rem;
  }
  .list a.main {
    grid-template-columns: 1.25rem minmax(0, 1fr) 4.5rem 5rem 9.5rem 5.5rem;
    column-gap: var(--s-3);
  }
  .list li.var {
    position: relative;
  }
  .state {
    display: inline-flex;
    width: 1.125rem;
    height: 1.125rem;
    color: var(--mute);
  }
  .state svg {
    width: 100%;
    height: 100%;
  }
  .state.practiced {
    color: var(--acc);
  }
  .state.perfect {
    color: var(--acc);
  }
  .state.due {
    color: var(--warn);
  }
  /* Gemeistert (W3b): Liquid-Glass-Gold, gleiche Form wie die übrigen Zeilen */
  .list li.var.gold a.main {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    background: var(--gold-fill);
    backdrop-filter: blur(0.875rem) saturate(1.5);
    border-color: var(--gold-line);
    color: var(--gold-ink);
    box-shadow:
      inset 0 1px 0 var(--gold-edge),
      inset 0 -1px 0 rgb(160 110 0 / 0.2),
      0 0.5rem 1.25rem -0.5rem var(--gold-shadow);
  }
  /* Glanz: heller Verlauf oben und diagonaler Streifen */
  .list li.var.gold a.main::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background:
      linear-gradient(105deg, transparent 38%, var(--gold-sheen) 50%, transparent 62%),
      linear-gradient(180deg, var(--gold-sheen-top), transparent 55%);
  }
  .list li.var.gold a.main:hover,
  .list li.var.gold a.main:focus-visible {
    border-color: var(--gold);
  }
  .list li.var.gold a.main :is(.len, .stars, .stale, .tag) {
    color: var(--gold-ink);
  }
  .state.gold {
    color: var(--gold-mark);
  }
  /* Wege „Ansehen“ und „Spielen“: Symbolbuttons, beim Darüberfahren und bei Tastaturfokus sichtbar, auf Touch immer */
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
  .list li.var:hover .ways,
  .list li.var:focus-within .ways {
    opacity: 1;
  }
  @media (hover: none) {
    .ways {
      opacity: 1;
    }
  }
  .list .way {
    color: var(--acc);
  }
  .list .way.del {
    color: var(--mute);
  }
  .list .way.del:hover,
  .list .way.del:focus-visible {
    color: var(--bad);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-2);
    margin-top: var(--s-4);
  }
  .title {
    font-weight: 600;
    font-size: var(--t-l);
    display: flex;
    gap: var(--s-2);
    align-items: center;
    flex-wrap: wrap;
  }
  .title .tag {
    margin: 0;
  }
  .due,
  .stale {
    color: var(--warn);
    font-weight: 600;
  }
  .stars {
    color: var(--warn);
    letter-spacing: -1px;
    white-space: nowrap;
  }
  .moves,
  .status {
    white-space: nowrap;
  }
  .list a > .go {
    grid-column: 2 / 6;
    justify-self: end;
    text-align: right;
  }
  .list a > .line {
    grid-column: 1 / -1;
  }
  @media (max-width: 760px) {
    /* Übersicht-Karte: eine Spalte, sonst quetscht die feste Spaltenaufteilung den Titel und der Text läuft über */
    .list a.deeper {
      grid-template-columns: minmax(0, 1fr) auto;
      row-gap: var(--s-1);
    }
    .list a.deeper > .go {
      grid-column: 2;
    }
    .list a.deeper > .title {
      grid-column: 1;
    }
    .list a.main {
      grid-template-columns: 1.25rem 1fr auto;
      row-gap: var(--s-1);
      padding-right: 6rem;
    }
    .list a.main > .title {
      grid-column: 2 / -1;
    }
    .list a.main > .moves {
      grid-column: 2;
      grid-row: 2;
    }
    .list a.main > .status {
      grid-column: 3;
      grid-row: 2;
      text-align: right;
    }
    .list a.main > .stars {
      grid-column: 2 / -1;
      grid-row: 3;
    }
    .list a.main > .stars:empty {
      display: none;
    }
    .list a > .go {
      grid-column: 1 / -1;
      justify-self: start;
    }
  }
  .line,
  .len {
    color: var(--mute);
    font-size: var(--t-s);
  }
  .line {
    overflow-wrap: anywhere;
  }
  /* Unter-Opening: führt eine Ebene tiefer, etwas kräftiger als eine Variation */
  .list a.deeper {
    border-color: color-mix(in srgb, var(--acc) 35%, var(--line));
  }
  .list.guide a.deeper {
    border-color: var(--line);
  }
  .go {
    white-space: nowrap;
  }
  @media (prefers-reduced-motion: reduce) {
    .ways,
    .list a:not(.way) {
      transition: none;
    }
  }
</style>
