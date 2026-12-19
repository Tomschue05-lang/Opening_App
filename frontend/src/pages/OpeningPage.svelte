<script lang="ts">
  import { api, type Opening, type Variation } from '../lib/api';
  import { starsOf } from '../lib/progress.svelte';
  import { de } from '../lib/chess';
  import { matches } from '../lib/motion';
  import SearchBar from '../components/SearchBar.svelte';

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
        variations: s.variations.filter((v) => matches(query, v.title, v.intro ?? '', s.name, preview(v, 40), v.moves.map((m) => m.san).join(' '))),
        children: s.children.filter((c) => matches(query, c.name, c.description, s.name)),
      }))
      .filter((s) => s.variations.length || s.children.length),
  );
  const hits = $derived(filtered.reduce((n, s) => n + s.variations.length, 0));
  const sideName = (x: string) => (x === 'w' ? 'Weiß' : 'Schwarz');

  /** Die ersten Züge als Vorschau, z. B. "1.e4 d6 2.d4 Sf6 …" */
  function preview(v: Variation, n = 8) {
    return v.moves
      .slice(0, n)
      .map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}.` : '') + de(m.san))
      .join(' ') + (v.moves.length > n ? ' …' : '');
  }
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
          <li>
            <a href="#/o/{opening.id}/v/{v.id}">
              <span class="title">
                {v.title}
                {#if v.side !== opening.side}<span class="tag">mit {v.side === 'w' ? 'Weiß' : 'Schwarz'}</span>{/if}
                {#if v.draft}<span class="tag">Entwurf</span>{/if}
              </span>
              <span class="stars" aria-label="{st} von 3 Sternen">{st ? '★'.repeat(st) + '☆'.repeat(3 - st) : ''}</span>
              <span class="line">{preview(v)}</span>
              <span class="len">{Math.ceil(v.moves.length / 2)} Züge</span>
            </a>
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
    <span class="skel" style:width="17rem" style:height="2.5rem" style:margin-top="1.5rem" style:border-radius="999px"></span>
    <span class="skel" style:width="10rem" style:height="1.375rem" style:margin-top="1.5rem"></span>
    {#each [0, 1, 2, 3] as _}
      <span class="skel" style:width="100%" style:height="4.25rem" style:margin-top="0.5rem" style:border-radius="0.75rem"></span>
    {/each}
  </div>
{/if}

<style>
  .crumbs {
    color: var(--mute);
    margin-bottom: 0.875rem;
    font-size: 0.875rem;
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
    border-radius: 0.75rem;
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
  .title {
    font-weight: 600;
    display: flex;
    gap: 0.5rem;
    align-items: center;
    flex-wrap: wrap;
  }
  .title .tag {
    margin: 0;
  }
  .stars {
    color: var(--warn);
    letter-spacing: -1px;
  }
  .line,
  .len {
    color: var(--mute);
    font-size: 0.875rem;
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
