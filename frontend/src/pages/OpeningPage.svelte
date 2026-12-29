<script lang="ts">
  // Opening-Seite (#/o/<id>): Das Brett gleitet einmal von rechts herein, dann laufen die ersten Züge. Daneben Name,
  // ein Satz und „Lernen“. Kommt man aus der Lektion zurück, steht alles schon da.
  import { onDestroy, untrack } from 'svelte';
  import { Chess } from 'chess.js';
  import type { Key } from '@lichess-org/chessground/types';
  import Board from '../components/Board.svelte';
  import ErrorNotice from '../components/ErrorNotice.svelte';
  import { toApiError, type ApiError, type Opening, type OpeningOverview } from '../lib/api';
  import { START_FEN, uciMove } from '../lib/chess';
  import { loadOpening, loadOverview, peekOpening, peekOverview } from '../lib/opening-cache';
  import { weakQueue } from '../lib/progress-core';
  import { progress, save } from '../lib/progress.svelte';
  import { navigate, router } from '../lib/router.svelte';
  import { play, soundFor } from '../lib/sound';
  import { startSession } from '../lib/weak-session';

  let { openingId }: { openingId: string } = $props();

  // ---------- Daten: Name, Satz und Züge kennt schon die Liste, der Rest kommt nach ----------
  const inList = () => peekOverview()?.openings.find((o) => o.id === openingId);
  let info = $state.raw<OpeningOverview | Opening | undefined>(untrack(() => inList() ?? peekOpening(openingId)));
  let full = $state.raw<Opening | undefined>(untrack(() => peekOpening(openingId)));
  let failed = $state<ApiError | null>(null);

  async function load() {
    failed = null;
    try {
      if (!info) {
        await loadOverview();
        info = inList();
      }
      full = await loadOpening(openingId);
      info ??= full;
    } catch (e) {
      failed = toApiError(e);
    }
  }
  if (!untrack(() => full && info)) load();

  // ---------- Brett ----------
  interface Shown {
    fen: string;
    last?: [Key, Key];
    san: string;
  }
  const steps = $derived.by((): Shown[] => {
    const game = new Chess();
    const out: Shown[] = [{ fen: START_FEN, san: '' }];
    for (const { uci } of info?.line ?? []) {
      const m = uciMove(game, uci);
      if (!m) break;
      out.push({ fen: game.fen(), last: [m.from as Key, m.to as Key], san: m.san });
    }
    return out;
  });

  /** Aus der Lektion zurück oder ohne Bewegung: kein Hereingleiten, die Stellung steht sofort */
  const still = untrack(() => router.from?.page === 'learn') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  let flying = $state(!still);
  let ply = $state(0);
  const at = $derived(steps[still ? steps.length - 1 : Math.min(ply, steps.length - 1)]);

  let timer: ReturnType<typeof setTimeout> | undefined;
  onDestroy(() => clearTimeout(timer));
  /** Das Brett ist angekommen: Züge nacheinander, lange Wege etwas schneller */
  function landed() {
    flying = false;
    const gap = Math.min(450, 3000 / steps.length);
    const next = () => {
      if (ply >= steps.length - 1) return;
      ply++;
      play(soundFor(steps[ply].san, (ply % 2 === 1) === (info?.side === 'w')));
      timer = setTimeout(next, gap);
    };
    timer = setTimeout(next, 200);
  }

  // ---------- Aktionen ----------
  const weak = $derived(full ? weakQueue(progress, full.id, Object.fromEntries(full.variations.map((v) => [v.id, v.moves.length]))) : []);
  function practiceWeak() {
    const first = startSession(openingId, weak);
    if (first) navigate(`/o/${openingId}/v/${first.variation}/ab/${first.ply}`);
  }
  /** Die Maia-Seite liest die Auswahl aus den Einstellungen. */
  function playMaia() {
    progress.settings.playSelection = [openingId];
    save();
    navigate('/play');
  }
</script>

{#if failed}
  <ErrorNotice
    text={failed.kind === 'not_found' ? 'Dieses Opening gibt es nicht.' : failed.message}
    onretry={failed.kind === 'not_found' ? undefined : load}
  />
{:else}
  <div class="lesson-stage" data-ready={!flying && at === steps[steps.length - 1]}>
    <div class="lesson-left"></div>
    <div class="lesson-board">
      {#if info}
        <div class={{ fly: flying }} onanimationend={(e) => e.target === e.currentTarget && landed()}>
          <Board
            fen={at.fen}
            lastMove={at.last}
            orientation={info.side === 'w' ? 'white' : 'black'}
            turnColor={at.fen.split(' ')[1] === 'w' ? 'white' : 'black'}
            dests={new Map()}
            onmove={() => {}}
          />
        </div>
      {/if}
    </div>
    <div class="lesson-right">
      {#if info}
        <div class={['text', !still && 'enter']}>
          {#if info.parent}<a class="parent" href="#/o/{info.parent}">Teil von {info.parent_name}</a>{/if}
          <h1>{info.name}</h1>
          <p>{info.description}</p>
          <a class="btn pri lg" href="#/lernen/{info.id}">Lernen</a>
          <nav aria-label="Weitere Übungen">
            <a href="#/mixed/{info.id}">Gemischt</a>
            <a href="#/puzzles/go/{info.id}">Puzzles</a>
            <button class="plain" onclick={playMaia}>Gegen Maia</button>
            {#if full && (full.guide.length || full.stats.lines)}<a href="#/o/{info.id}/uebersicht">Konzepte</a>{/if}
            {#if weak.length}<button class="plain" onclick={practiceWeak}>
                Schwachstellen <span class="num">{weak.length}</span>
              </button>{/if}
          </nav>
        </div>
      {:else}
        <div class="text" aria-hidden="true">
          <span class="skel" style:width="70%" style:height="2.25rem"></span>
          <span class="skel" style:height="3rem"></span>
          <span class="skel" style:height="3rem"></span>
        </div>
      {/if}
    </div>
  </div>
{/if}

<style>
  /* Eigenes Raster, bis lesson-layout.css aus Z1 da ist: links frei für die Kapitel, Brett, rechts der Text */
  .lesson-stage {
    --gap: clamp(var(--s-4), 2vw, var(--s-6));
    --board: min(100dvh - 8.5rem, 100vw - 40rem);
    display: grid;
    grid-template-columns: minmax(0, 1fr) var(--board) minmax(0, 1fr);
    align-items: center;
    gap: var(--gap);
    min-height: calc(100dvh - 7rem);
  }

  /* Hereingleiten: nur seitlich, startet rechts außerhalb des Fensters */
  .fly {
    position: relative;
    z-index: 1;
    animation: fly var(--dur-3) var(--ease-out) both;
  }
  @keyframes fly {
    from {
      translate: 100vw 0;
    }
  }

  .text {
    display: grid;
    gap: var(--s-4);
    max-width: 24rem;
  }
  .text.enter {
    animation-delay: var(--dur-2);
  }
  h1 {
    margin: 0;
    font-size: var(--t-2xl);
    line-height: 1.15;
    text-wrap: balance;
  }
  p {
    margin: 0;
    color: var(--mute);
  }
  .parent {
    color: var(--mute);
    font-size: var(--t-s);
  }
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0 var(--s-4h);
  }
  nav > :is(a, button.plain) {
    display: inline-flex;
    align-items: center;
    gap: var(--s-1h);
    min-height: var(--ctl-m);
    color: var(--mute);
    font: 500 var(--t-base) / 1.3 var(--font);
    text-decoration: none;
  }
  nav > :is(a, button.plain):hover,
  .parent:hover {
    color: var(--ink);
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }

  /* Mittlere Breite: Brett links, Text rechts. Handy: Brett oben. */
  @media (max-width: 1023px) {
    .lesson-stage {
      --board: min(100dvh - 8.5rem, 58vw);
      grid-template-columns: var(--board) minmax(0, 1fr);
      min-height: 0;
    }
    .lesson-left {
      display: none;
    }
  }
  @media (max-width: 760px) {
    .lesson-stage {
      --board: min(100%, 100dvh - 22rem);
      grid-template-columns: minmax(0, 1fr);
    }
    .lesson-board {
      width: var(--board);
      margin-inline: auto;
    }
  }
</style>
