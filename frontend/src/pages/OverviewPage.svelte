<script lang="ts">
  import ErrorNotice from '../components/ErrorNotice.svelte';
  // Übersichtsseite eines Openings (content/<id>/overview.md): Konzepte, Hebel, Felder, Stärken, Schwächen …
  // Text links, die Diagramme des Abschnitts rechts daneben.
  import { api, toApiError, type ApiError, type Opening } from '../lib/api';
  import { renderMarkdown, slug } from '../lib/markdown';
  import { openingPath } from '../lib/router.svelte';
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
    void openingId;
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
  // eslint-disable-next-line sonarjs/cognitive-complexity -- Bestand (K6): Aufteilen wäre ein Umbau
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
  const statsAfter = $derived(
    Math.max(
      0,
      sections.findIndex((s) => s.title),
    ),
  );
  const STATS_TITLE = 'Was gespielt wird';
  const toc = $derived.by(() => {
    const t = sections.filter((s) => s.title).map((s) => ({ id: s.id, title: s.title }));
    if (stats) t.splice(Math.min(1, t.length), 0, { id: 'statistik', title: STATS_TITLE });
    return t;
  });

  const noDests = new Map<Key, Key[]>();
  const noop = () => {};
</script>

{#if failed}
  <ErrorNotice
    text={failed.kind === 'not_found' ? 'Dieses Opening gibt es nicht.' : failed.message}
    onretry={failed.kind === 'not_found' ? undefined : load}
  />
{:else if opening}
  <header class="page-head">
    {#if opening.parent}<a class="btn link parent" href="#{openingPath(opening.parent)}">Teil von {opening.parent_name}</a>{/if}
    <div class="row">
      <h1>{opening.name}</h1>
      <a class="btn pri" href="#{openingPath(opening.id)}">Variationen üben</a>
    </div>
    <p class="sub">Übersicht: Konzepte, Hebel und Pläne, du spielst {opening.side === 'w' ? 'Weiß' : 'Schwarz'}.</p>
  </header>

  {#if !opening.guide.length && !stats}
    <p class="empty">Für dieses Opening gibt es noch keine Übersicht.</p>
  {:else}
    <nav class="toc handoff" aria-label="Abschnitte">
      {#each toc as s (s.id)}
        <a
          href="#/o/{opening.id}/uebersicht"
          onclick={(e) => {
            e.preventDefault();
            document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          {s.title}
        </a>
      {/each}
    </nav>

    {#each sections as s, i (s.id)}
      <section class="sec handoff" class:has-board={s.boards.length} id={s.id}>
        <div class="text">
          {#if s.title}<h2>{s.title}</h2>{/if}
          <!-- s.html kommt aus renderMarkdown (escaped zuerst, siehe markdown.ts) -->
          <!-- eslint-disable-next-line svelte/no-at-html-tags -->
          {@html s.html}
        </div>
        {#if s.boards.length}
          <div class="boards">
            {#each s.boards as d, di (di)}
              <figure>
                <div class="bd">
                  <Board
                    fen={d.fen}
                    orientation={d.orientation}
                    turnColor={d.turn}
                    dests={noDests}
                    lastMove={d.lastMove}
                    shapes={d.shapes}
                    onmove={noop}
                  />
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

    <p class="foot handoff"><a class="btn" href="#{openingPath(opening.id)}">Zu den Variationen</a></p>
  {/if}
{:else}
  <div aria-hidden="true">
    <span class="skel" style:width="40%" style:height="2.75rem"></span>
    <span class="skel" style:width="60%" style:height="1rem" style:margin-top="var(--s-4)"></span>
    {#each { length: 3 }, i (i)}
      <span class="skel" style:width="100%" style:height="9rem" style:margin-top="var(--s-5)" style:border-radius="var(--r-l)"></span>
    {/each}
  </div>
{/if}

<style>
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
  .empty {
    color: var(--mute);
    padding: var(--s-6) 0;
  }
  .toc {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-1) var(--s-4);
    padding-bottom: var(--s-4);
    border-bottom: 1px solid var(--line);
    font-size: var(--t-s);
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
    gap: var(--s-4) var(--s-7);
    padding: var(--s-5) 0;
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
    margin: 0 0 var(--s-2);
  }
  .text :global(h3) {
    margin: var(--s-4) 0 var(--s-2);
  }
  .text :global(p) {
    margin: 0 0 var(--s-3);
    max-width: 70ch;
  }
  .text :global(ul) {
    margin: 0 0 var(--s-3);
    padding-left: var(--s-4);
    display: grid;
    gap: var(--s-2);
  }
  .text :global(li::marker) {
    color: var(--acc);
  }
  .text :global(strong) {
    font-weight: 600;
  }
  /* Merksatz */
  .text :global(p.key) {
    box-shadow: var(--bar-acc);
    padding: var(--s-1) 0 var(--s-1) var(--s-3);
    font-weight: 500;
  }
  .boards {
    display: grid;
    gap: var(--s-4);
    align-content: start;
  }
  figure {
    margin: 0;
  }
  .bd {
    border-radius: var(--r-s);
    overflow: hidden;
    box-shadow: var(--ring-line);
  }
  figcaption {
    margin-top: var(--s-2);
    color: var(--mute);
    font-size: var(--t-s);
    line-height: 1.45;
  }
  .foot {
    margin-top: var(--s-5);
  }
  @media (max-width: 760px) {
    .sec.has-board {
      grid-template-columns: minmax(0, 1fr);
    }
    .boards {
      max-width: 24rem;
    }
  }
</style>
