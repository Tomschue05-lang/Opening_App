<script lang="ts">
  import { api, type Opening, type Variation } from '../lib/api';
  import { lastSeen, progress, starsOf, variationPath } from '../lib/progress.svelte';
  import { isDue, weakQueue } from '../lib/progress-core';
  import { navigate } from '../lib/router.svelte';
  import { startSession } from '../lib/weak-session';
  import { matches } from '../lib/motion';
  import SearchBar from '../components/SearchBar.svelte';
  import PerfectMark from '../components/PerfectMark.svelte';
  import { relDay } from '../lib/progress-core';

  let { openingId }: { openingId: string } = $props();
  let opening = $state<Opening | null>(null);
  let failed = $state('');
  let query = $state('');

  $effect(() => {
    const id = openingId;
    api
      .opening(id)
      .then((o) => (opening = o))
      .catch((e) => (failed = String(e)));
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
        variations: s.variations.filter((v) => matches(query, v.title, v.intro ?? '', s.name, sans(v).join(' '), v.moves.map((m) => m.san).join(' '))),
        children: s.children.filter((c) => matches(query, c.name, c.description, s.name)),
      }))
      .filter((s) => s.variations.length || s.children.length),
  );
  const hits = $derived(filtered.reduce((n, s) => n + s.variations.length, 0));
  // Schwachstellen (C4): alle unsicheren Stellen dieses Openings, häufigste zuerst
  const weak = $derived(opening ? weakQueue(progress, opening.id, Object.fromEntries(opening.variations.map((v) => [v.id, v.moves.length]))) : []);
  function practiceWeak() {
    const first = opening && startSession(opening.id, weak);
    if (first) navigate(`/o/${opening!.id}/v/${first.variation}/ab/${first.ply}`);
  }
  const sideName = (x: string) => (x === 'w' ? 'Weiß' : 'Schwarz');

  const sans = (v: Variation) => v.moves.map((m) => m.san);
</script>

<nav class="crumbs">
  <a href="#/">Openings</a>
  {#if opening?.parent}› <a href="#/o/{opening.parent}">{opening.parent_name}</a>{/if}
  › {opening?.name ?? ''}
</nav>

{#if failed}
  <p class="fb bad">{failed}</p>
{:else if opening}
  <header class="page-head">
    <div class="row">
      <h1>{opening.name}</h1>
      <a class="btn pri" href="#/mixed/{opening.id}">Alle Variationen gemischt üben <span class="arrow" aria-hidden="true">→</span></a>
    </div>
    <p class="sub">{opening.description}</p>
  </header>

  {#if opening.guide.length || opening.stats?.lines}
    <ul class="list guide handoff">
      <li>
        <a class="deeper" href="#/o/{opening.id}/uebersicht">
          <span class="title">Übersicht: Konzepte und Pläne</span>
          <span class="len go">Lesen <span class="arrow" aria-hidden="true">→</span></span>
          <span class="line">Hebel, wichtige Felder, Stärken, Schwächen, Risiken und die meistgespielten Züge mit Gewinnquoten</span>
        </a>
      </li>
    </ul>
  {/if}

  <div class="tools handoff">
    <SearchBar bind:value={query} placeholder="Variationen suchen …" label="Variationen suchen" />
    <a class="btn" href="#/perfect/{opening.id}">Perfektionieren</a>
    {#if weak.length}<button onclick={practiceWeak}>Schwachstellen üben ({weak.length})</button>{/if}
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
              <span class="len go">{c.variation_count} Variationen <span class="arrow" aria-hidden="true">→</span></span>
              <span class="line">{c.description}</span>
            </a>
          </li>
        {/each}
        {#each s.variations as v}
          {@const st = starsOf(opening.id, v.id)}
          {@const ls = lastSeen(`${opening.id}/${v.id}`)}
          {@const due = isDue(progress.variations[`${opening.id}/${v.id}`])}
          <li class="var">
            <a href="#{variationPath(opening.id, v.id)}">
              <span class="title">
                {v.title}
                {#if progress.variations[`${opening.id}/${v.id}`]?.perfect}<PerfectMark label="perfekt {relDay(progress.variations[`${opening.id}/${v.id}`].perfect)}" />{/if}
                {#if v.side !== opening.side}<span class="tag">mit {v.side === 'w' ? 'Weiß' : 'Schwarz'}</span>{/if}
                {#if v.draft}<span class="tag">Entwurf</span>{/if}
              </span>
              <span class="stars" aria-label="{st} von 3 Sternen">{st ? '★'.repeat(st) + '☆'.repeat(3 - st) : ''}</span>
              <span class="len moves">{Math.ceil(v.moves.length / 2)} Züge</span>
              <span class="len status">
                {#if due}<span class="due">fällig</span>{:else if ls.stale}<span class="stale">auffrischen</span>{:else}{ls.text}{/if}
              </span>
            </a>
            <a class="watch" href="#/o/{opening.id}/v/{v.id}/ansehen" aria-label="{v.title} ansehen">Ansehen</a>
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
    <span class="skel" style:width="70%" style:height="1rem" style:margin-top="1rem"></span>
    <span class="skel" style:width="17rem" style:height="2.5rem" style:margin-top="1.5rem" style:border-radius="var(--r-pill)"></span>
    <span class="skel" style:width="10rem" style:height="1.375rem" style:margin-top="1.5rem"></span>
    {#each [0, 1, 2, 3] as _}
      <span class="skel" style:width="100%" style:height="4.25rem" style:margin-top="0.5rem" style:border-radius="var(--r-md)"></span>
    {/each}
  </div>
{/if}

<style>
  .crumbs {
    color: var(--mute);
    margin-bottom: 0.875rem;
    font-size: var(--fs-md);
  }
  .crumbs a {
    color: var(--acc);
  }
  section {
    margin-top: 1.5rem;
  }
  /* Übersicht: eigener Block mit Luft zur Beschreibung darüber und zur Suche darunter */
  .list.guide {
    margin: 1.75rem 0 2.25rem;
  }
  .tools {
    display: flex;
    align-items: center;
    gap: 0.75rem 1rem;
    flex-wrap: wrap;
  }
  .empty {
    color: var(--mute);
    text-align: center;
    padding: 2rem 0;
  }
  .list {
    list-style: none;
    padding: 0;
    margin: 0.5rem 0 0;
    display: grid;
    gap: 0.5rem;
  }
  .list a {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 2px 0.75rem;
    padding: 0.75rem 0.875rem;
    border: 1px solid var(--line);
    border-radius: var(--r-md);
    background: var(--panel);
    color: inherit;
    text-decoration: none;
  }

  .list a {
    transition:
      border-color 0.2s,
      box-shadow 0.25s,
      translate 0.25s var(--spring);
  }
  .list a:hover,
  .list a:focus-visible {
    border-color: color-mix(in srgb, var(--ink) 22%, var(--line));
    box-shadow: var(--shadow-sm);
    translate: 0.125rem 0;
  }
  /* Feste Spalten: Titel | Sterne | Züge | Status | Platz für „Ansehen“ – in allen Zeilen gleich */
  .list a {
    grid-template-columns: minmax(0, 1fr) 4.5rem 5rem 8.5rem 6.5rem;
    align-items: center;
    column-gap: 0.5rem;
    min-height: 3.5rem;
  }
  .list li.var {
    position: relative;
  }
  .list a.watch {
    position: absolute;
    right: 0.75rem;
    top: 50%;
    translate: 0 -50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 5.25rem;
    min-height: 2rem;
    padding: 0 0.625rem;
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--bg);
    color: var(--acc);
    font-size: var(--fs-md);
    font-weight: 600;
  }
  .list a.watch:hover,
  .list a.watch:focus-visible {
    translate: 0 -50%;
    border-color: var(--acc);
  }
  .title {
    font-weight: 600;
    font-size: var(--fs-lg);
    display: flex;
    gap: 0.5rem;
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
    .list a {
      grid-template-columns: auto auto 1fr;
      row-gap: 0.375rem;
    }
    .list a > .title {
      grid-column: 1 / -1;
    }
    .list li.var > a:first-child {
      padding-bottom: 3.25rem;
    }
    .status {
      grid-column: 3;
    }
    .list a.watch {
      top: auto;
      bottom: 0.625rem;
      right: auto;
      left: 0.875rem;
      translate: 0;
    }
    .list a.watch:hover,
    .list a.watch:focus-visible {
      translate: 0;
    }
    .list a > .go {
      grid-column: 1 / -1;
      justify-self: start;
    }
  }
  .line,
  .len {
    color: var(--mute);
    font-size: var(--fs-md);
  }
  .line {
    overflow-wrap: anywhere;
  }
  /* Unter-Opening: führt eine Ebene tiefer, etwas kräftiger als eine Variation */
  .list a.deeper {
    border-color: color-mix(in srgb, var(--acc) 35%, var(--line));
  }
  .go {
    white-space: nowrap;
  }
  .go .arrow {
    display: inline-block;
    transition: translate 0.25s var(--spring);
  }
  .list a.deeper:hover .arrow {
    translate: 0.1875rem 0;
  }
</style>
