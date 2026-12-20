<script lang="ts">
  import ErrorNotice from '../components/ErrorNotice.svelte';
  // Übersichtsseite eines Openings (content/<id>/overview.md): Konzepte, Hebel, Felder, Stärken, Schwächen …
  // Text links, die Diagramme des Abschnitts rechts daneben.
  import { api, toApiError, type ApiError, type Opening } from '../lib/api';
  import { renderMarkdown, slug } from '../lib/markdown';
  import { parseNotes } from '../lib/shapes';
  import Board from '../components/Board.svelte';
  import StatsPanel from '../components/StatsPanel.svelte';
  import type { OpeningStats } from '../lib/api';
  import type { Key } from '@lichess-org/chessground/types';

  let { openingId }: { openingId: string } = $props();
  let opening = $state<Opening | null>(null);
  let failed = $state<ApiError | null>(null);

  function load() {
    failed = null;
    api
      .opening(openingId)
      .then((o) => (opening = o))
      .catch((e) => (failed = toApiError(e)));
  }
  $effect(() => {
    openingId;
    load();
  });

  interface Diagram {
    fen: string;
    lastMove?: [Key, Key];
    shapes: ReturnType<typeof parseNotes>['shapes'];
    caption: string;
    orientation: 'white' | 'black';
    turn: 'white' | 'black';
  }
  interface Section {
    title: string;
    id: string;
    html: string;
    boards: Diagram[];
  }

  // Blöcke zu Abschnitten zusammenfassen: eine ##-Überschrift beginnt einen neuen Abschnitt,
  // Bretter gehören zu dem Abschnitt, in dem sie stehen.
  const sections = $derived.by(() => {
    const out: Section[] = [{ title: '', id: 'start', html: '', boards: [] }];
    for (const b of opening?.guide ?? []) {
      if (b.type === 'text') {
        for (const part of renderMarkdown(b.md)) {
          if (part.title) out.push({ title: part.title, id: slug(part.title), html: part.html, boards: [] });
          else out[out.length - 1].html += part.html;
        }
      } else {
        out[out.length - 1].boards.push({
          fen: b.fen,
          lastMove: b.last_move.length === 2 ? (b.last_move as [Key, Key]) : undefined,
          shapes: parseNotes(b.shapes).shapes,
          caption: b.caption,
          orientation: b.orientation === 'w' ? 'white' : 'black',
          turn: b.fen.split(' ')[1] === 'w' ? 'white' : 'black',
        });
      }
    }
    return out.filter((s) => s.title || s.html || s.boards.length);
  });

  // Statistik steht direkt nach dem ersten Abschnitt („Die Idee“)
  const stats = $derived(opening?.stats?.lines ? (opening.stats as OpeningStats) : null);
  const statsAfter = $derived(Math.max(0, sections.findIndex((s) => s.title)));
  const STATS_TITLE = 'Was gespielt wird';
  const toc = $derived.by(() => {
    const t = sections.filter((s) => s.title).map((s) => ({ id: s.id, title: s.title }));
    if (stats) t.splice(Math.min(1, t.length), 0, { id: 'statistik', title: STATS_TITLE });
    return t;
  });

  const noDests = new Map<Key, Key[]>();
  const noop = () => {};
</script>

<nav class="crumbs">
  <a href="#/">Openings</a>
  {#if opening?.parent}› <a href="#/o/{opening.parent}">{opening.parent_name}</a>{/if}
  › <a href="#/o/{openingId}">{opening?.name ?? ''}</a>
  › Übersicht
</nav>

{#if failed}
  <ErrorNotice text={failed.kind === 'not_found' ? 'Dieses Opening gibt es nicht.' : failed.message} onretry={failed.kind === 'not_found' ? undefined : load} />
{:else if opening}
  <header class="page-head">
    <div class="row">
      <h1>{opening.name}</h1>
      <a class="btn pri" href="#/o/{opening.id}">Variationen üben <span class="arrow" aria-hidden="true">→</span></a>
    </div>
    <p class="sub">Übersicht: Konzepte, Hebel und Pläne, du spielst {opening.side === 'w' ? 'Weiß' : 'Schwarz'}.</p>
  </header>

  {#if !opening.guide.length && !stats}
    <p class="empty">Für dieses Opening gibt es noch keine Übersicht.</p>
  {:else}
    <nav class="toc handoff" aria-label="Abschnitte">
      {#each toc as s}
        <a href="#/o/{opening.id}/uebersicht" onclick={(e) => { e.preventDefault(); document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth' }); }}>{s.title}</a>
      {/each}
    </nav>

    {#each sections as s, i (s.id)}
      <section class="sec handoff" class:has-board={s.boards.length} id={s.id}>
        <div class="text">
          {#if s.title}<h2>{s.title}</h2>{/if}
          {@html s.html}
        </div>
        {#if s.boards.length}
          <div class="boards">
            {#each s.boards as d}
              <figure>
                <div class="bd">
                  <Board fen={d.fen} orientation={d.orientation} turnColor={d.turn} dests={noDests} lastMove={d.lastMove} shapes={d.shapes} onmove={noop} />
                </div>
                {#if d.caption}<figcaption>{d.caption}</figcaption>{/if}
              </figure>
            {/each}
          </div>
        {/if}
      </section>
      {#if stats && i === statsAfter}
        <section class="sec full handoff" id="statistik">
          <h2>{STATS_TITLE}</h2>
          <StatsPanel {stats} variations={opening.variations} side={opening.side} />
        </section>
      {/if}
    {/each}
    {#if stats && !sections.length}
      <section class="sec full handoff" id="statistik">
        <h2>{STATS_TITLE}</h2>
        <StatsPanel {stats} variations={opening.variations} side={opening.side} />
      </section>
    {/if}

    <p class="foot handoff"><a class="btn" href="#/o/{opening.id}">Zu den Variationen <span class="arrow" aria-hidden="true">→</span></a></p>
  {/if}
{:else}
  <div aria-hidden="true">
    <span class="skel" style:width="40%" style:height="2.75rem"></span>
    <span class="skel" style:width="60%" style:height="1rem" style:margin-top="1rem"></span>
    {#each [0, 1, 2] as _}
      <span class="skel" style:width="100%" style:height="9rem" style:margin-top="1.5rem" style:border-radius="var(--r-md)"></span>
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
  .empty {
    color: var(--mute);
    padding: 2rem 0;
  }
  .toc {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 1.25rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--line);
    font-size: var(--fs-md);
  }
  .toc a {
    color: var(--mute);
    text-decoration: none;
  }
  .toc a:hover {
    color: var(--acc);
  }
  .sec {
    display: grid;
    grid-template-columns: minmax(0, 42rem);
    gap: 1rem 3rem;
    padding: 1.75rem 0;
    border-bottom: 1px solid var(--line);
    scroll-margin-top: 1rem;
  }
  .sec.has-board {
    grid-template-columns: minmax(0, 42rem) minmax(15rem, 21rem);
  }
  .sec.full {
    grid-template-columns: minmax(0, 1fr);
  }
  .sec > h2,
  .text h2 {
    margin: 0 0 0.625rem;
  }
  .text :global(h3) {
    margin: 1.25rem 0 0.375rem;
  }
  .text :global(p) {
    margin: 0 0 0.75rem;
    max-width: 70ch;
  }
  .text :global(ul) {
    margin: 0 0 0.75rem;
    padding-left: 1.125rem;
    display: grid;
    gap: 0.375rem;
  }
  .text :global(li::marker) {
    color: var(--acc);
  }
  .text :global(strong) {
    font-weight: 600;
  }
  /* Merksatz */
  .text :global(p.key) {
    border-left: 3px solid var(--acc);
    padding: 0.125rem 0 0.125rem 0.875rem;
    font-weight: 500;
  }
  .boards {
    display: grid;
    gap: 1.25rem;
    align-content: start;
  }
  figure {
    margin: 0;
  }
  .bd {
    border-radius: var(--r-sm);
    overflow: hidden;
    box-shadow: var(--shadow-sm);
  }
  figcaption {
    margin-top: 0.5rem;
    color: var(--mute);
    font-size: var(--fs-md);
    line-height: 1.45;
  }
  .foot {
    margin-top: 1.75rem;
  }
  @media (max-width: 860px) {
    .sec.has-board {
      grid-template-columns: minmax(0, 1fr);
    }
    .boards {
      max-width: 24rem;
    }
  }
</style>
