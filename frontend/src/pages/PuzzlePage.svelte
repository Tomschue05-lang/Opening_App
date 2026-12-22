<script lang="ts">
  import type { PromotionPiece } from '../lib/promotion';
  // Opening-Puzzles (U1): Man steht mitten in einem Opening und findet die nächsten 2–3 Buchzüge.
  // Erst die Auswahl (#/puzzles), dann unbegrenzt Stellungen (#/puzzles/go/<ids>). Logik in puzzle-core.ts.
  import { onDestroy, untrack } from 'svelte';
  import { Chess, type Move } from 'chess.js';
  import type { Key } from '@lichess-org/chessground/types';
  import Board from '../components/Board.svelte';
  import BoardNav from '../components/BoardNav.svelte';
  import CardHead from '../components/CardHead.svelte';
  import CoachBubble, { type CoachKind } from '../components/CoachBubble.svelte';
  import ErrorNotice from '../components/ErrorNotice.svelte';
  import MoveTable, { type MoveRow } from '../components/MoveTable.svelte';
  import OpeningName from '../components/OpeningName.svelte';
  import OpeningPicker from '../components/OpeningPicker.svelte';
  import SideCard from '../components/SideCard.svelte';
  import { api, toApiError, type ApiError, type OpeningOverview, type TreeNode } from '../lib/api';
  import { de, dests, promotionFor, toUci, tryMove, uciMove } from '../lib/chess';
  import { loadOverview } from '../lib/opening-cache';
  import { progress, save } from '../lib/progress.svelte';
  import { today } from '../lib/progress-core';
  import {
    MAX_OWN,
    collectPuzzles,
    judgeMove,
    newSession,
    noteResult,
    opponentReply,
    pickPuzzle,
    recordResult,
    type Puzzle,
  } from '../lib/puzzle-core';
  import { navigate, replaceHash } from '../lib/router.svelte';
  import { concise, KIND_COLOR, type Badge, type Shape } from '../lib/shapes';
  import { isEditableTarget, keyLabel, shortcutFor, type KeyLike } from '../lib/shortcuts';
  import { play, preload, soundFor } from '../lib/sound';

  let { ids, go = false }: { ids?: string[]; go?: boolean } = $props();

  // ---------- Laden ----------
  let loading = $state(true);
  let failed = $state<ApiError | null>(null);
  let openings = $state<OpeningOverview[]>([]);
  let selected = $state<string[]>([]);
  let ready = $state(false);
  let puzzles: Puzzle[] = [];
  let session = newSession();
  const wanted = untrack(() => (ids?.length ? ids : progress.settings.puzzleSelection));

  async function load() {
    failed = null;
    loading = true;
    try {
      if (go) {
        preload();
        puzzles = collectPuzzles(await api.mixed(undefined, wanted));
        next();
      } else {
        const r = await loadOverview();
        openings = r.openings;
        const known = new Set(r.openings.filter((o) => o.variation_count > 0).map((o) => o.id));
        selected = (wanted.length ? wanted : [...known]).filter((id) => known.has(id));
        ready = true;
      }
    } catch (e) {
      failed = toApiError(e);
    }
    loading = false;
  }

  // Auswahl merken und in die Adresse schreiben (wie bei „Gemischt üben“)
  $effect(() => {
    if (!ready) return;
    const sel = [...selected];
    untrack(() => {
      progress.settings.puzzleSelection = sel;
      save();
      replaceHash('/puzzles/s' + (sel.length ? '/' + sel.map(encodeURIComponent).join(',') : ''));
    });
  });

  // ---------- Ein Puzzle spielen ----------
  let puzzle = $state.raw<Puzzle | null>(null);
  let node: TreeNode | null = null;
  let game = new Chess();
  let sans = $state<string[]>([]);
  let fen = $state(game.fen());
  let lastMove = $state.raw<[Key, Key] | undefined>(undefined);
  let shapes = $state.raw<Shape[]>([]);
  let badge = $state.raw<Badge | undefined>(undefined);
  let version = $state(0);
  let phase = $state<'intro' | 'play' | 'reply' | 'done'>('intro');
  let own = $state(0); // richtig gespielte eigene Züge
  let fails = 0; // Fehler am aktuellen Zug
  let clean = $state(true);
  let committed = false;
  let flipped = $state(false);
  let coach = $state<{ kind: CoachKind; title: string; text: string }>({ kind: 'info', title: '', text: '' });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const later = (ms: number, f: () => void) => {
    clearTimeout(timer);
    timer = setTimeout(f, ms);
  };
  onDestroy(() => clearTimeout(timer));

  function show(m: Move | null) {
    fen = game.fen();
    lastMove = m ? [m.from as Key, m.to as Key] : undefined;
  }

  function apply(uci: string, mine: boolean) {
    const m = uciMove(game, uci);
    if (!m) return null;
    sans = [...sans, m.san];
    if (progress.settings.sound) play(soundFor(m.san, mine));
    show(m);
    return m;
  }

  /** Ergebnis zählt genau einmal: beim ersten Fehler bzw. Tipp, sonst am sauberen Ende. */
  function commit(ok: boolean) {
    if (committed || !puzzle) return;
    committed = true;
    progress.puzzles = recordResult(progress.puzzles, puzzle.key, ok, today());
    session = noteResult(session, puzzle.key, ok);
    save();
  }
  function spoil() {
    clean = false;
    commit(false);
  }

  function next() {
    clearTimeout(timer);
    const p = pickPuzzle(puzzles, progress.puzzles, session);
    puzzle = p;
    if (!p) return;
    game = new Chess();
    for (const n of p.path.slice(0, -1)) uciMove(game, n.uci!);
    sans = game.history();
    show(game.history({ verbose: true }).at(-1) ?? null);
    node = p.start;
    shapes = [];
    badge = undefined;
    own = 0;
    fails = 0;
    clean = true;
    committed = false;
    flipped = false;
    version++;
    const last = p.path.at(-1);
    coach = { kind: 'info', title: 'Finde den Buchzug', text: '' };
    if (!last) {
      phase = 'play';
      return;
    }
    // der letzte Gegnerzug wird sichtbar vorgespielt, damit man sieht, was passiert ist
    phase = 'intro';
    later(450, () => {
      apply(last.uci!, false);
      phase = 'play';
    });
  }

  function onmove(from: Key, to: Key, promotion?: PromotionPiece) {
    if (phase !== 'play' || !node) {
      version++;
      return;
    }
    const m = tryMove(game, { from, to, promotion: promotion ?? promotionFor(game, from, to) });
    if (!m) {
      version++;
      return;
    }
    const verdict = judgeMove(node, toUci(m));
    if (verdict.kind !== 'right') {
      game.undo();
      version++;
      wrong(verdict.kind, verdict.comment);
      return;
    }
    const child = verdict.child;
    sans = [...sans, m.san];
    if (progress.settings.sound) play(soundFor(m.san, true));
    show(m);
    node = child;
    own++;
    fails = 0;
    badge = { square: m.to, kind: 'good' };
    shapes = [
      ...(child.marks ?? []).map((s) => ({ orig: s, color: KIND_COLOR.mark })),
      ...(child.arrows ?? []).map(([a, b, k]) => ({ orig: a, dest: b, color: KIND_COLOR[k] })),
    ];
    coach = { kind: 'good', title: 'Richtig', text: concise(child.comment).lead };
    const reply = own < MAX_OWN ? opponentReply(child) : null;
    if (!reply) return finish();
    phase = 'reply';
    later(900, () => {
      apply(reply.uci!, false);
      node = reply;
      shapes = [];
      badge = undefined;
      if (!reply.children.length) finish();
      else phase = 'play';
    });
  }

  function wrong(kind: 'ok-alt' | 'bad-alt' | 'wrong', comment?: string) {
    if (kind === 'ok-alt') {
      coach = { kind: 'inacc', title: 'Auch spielbar', text: 'Im Repertoire steht ein anderer Zug.' };
      return;
    }
    fails++;
    spoil();
    if (progress.settings.sound) play('wrong');
    coach = { kind: 'bad', title: 'Nicht im Buch', text: kind === 'bad-alt' ? concise(comment).lead : 'Versuch es nochmal.' };
    if (fails >= 3) solution();
    else if (fails === 2) hint();
  }

  function hint() {
    const c = node?.children[0];
    if (phase !== 'play' || !c?.uci) return;
    spoil();
    shapes = [{ orig: c.uci.slice(0, 2), color: KIND_COLOR.hint }];
    coach = { kind: 'info', title: 'Tipp', text: concise(c.hint).lead || 'Diese Figur zieht.' };
  }

  function solution() {
    const c = node?.children[0];
    if (phase !== 'play' || !c?.uci) return;
    spoil();
    shapes = [{ orig: c.uci.slice(0, 2), dest: c.uci.slice(2, 4), color: KIND_COLOR.plan }];
    coach = { kind: 'info', title: `Buchzug: ${de(c.san!)}`, text: concise(c.comment).lead };
  }

  function finish() {
    phase = 'done';
    const ok = clean;
    commit(ok);
    if (!ok) return;
    coach = { kind: 'done', title: 'Gelöst', text: coach.text };
    later(1600, next);
  }

  function skip() {
    spoil();
    next();
  }

  // ---------- Anzeige ----------
  const side = $derived(puzzle?.side ?? 'w');
  const board = $derived.by(() => {
    const g = new Chess(fen);
    const turnColor = g.turn() === 'w' ? ('white' as const) : ('black' as const);
    const mine = side === 'w' ? ('white' as const) : ('black' as const);
    return {
      fen,
      turnColor,
      movable: phase === 'play' ? mine : undefined,
      dests: dests(g),
      lastMove,
      check: g.isCheck(),
      shapes,
      badge,
      version,
    };
  });
  const orientation = $derived((side === 'w') !== flipped ? ('white' as const) : ('black' as const));
  const rows = $derived.by(() => {
    const out: MoveRow[] = [];
    sans.forEach((san, i) => {
      const cell = { san: de(san), i };
      if (i % 2 === 0) out.push({ no: i / 2 + 1, w: cell });
      else if (out.length) out[out.length - 1].b = cell;
    });
    return out;
  });
  const stats = $derived(progress.puzzles);
  const day = $derived(stats.today.day === today() ? stats.today : { n: 0, ok: 0 });
  const quote = $derived(day.n ? Math.round((day.ok / day.n) * 100) : undefined);
  const lineHref = $derived(
    puzzle?.context.opening && puzzle.context.variation
      ? `/o/${encodeURIComponent(puzzle.context.opening)}/v/${encodeURIComponent(puzzle.context.variation)}`
      : null,
  );

  function onkey(e: KeyboardEvent) {
    if (!go || !puzzle || isEditableTarget(e.target as HTMLElement)) return;
    // Enter auf einem Button oder Link löst schon dessen Klick aus
    const onControl = /^(BUTTON|A)$/.test((e.target as HTMLElement).tagName);
    if (phase === 'done' && (e.key === 'ArrowRight' || (e.key === 'Enter' && !onControl))) return next();
    const action = shortcutFor(e as unknown as KeyLike, { hint: phase === 'play', showMove: phase === 'play', next: true, flip: true });
    if (action === 'hint') hint();
    else if (action === 'showMove') solution();
    else if (action === 'flip') flipped = !flipped;
    else if (action === 'next' && phase === 'done') next();
    else if (action === 'next') skip();
  }

  load();
</script>

<svelte:window onkeydown={onkey} />

<h1 class="sr-only">Puzzles</h1>

{#if failed}
  <ErrorNotice text={failed.message} hint={failed.kind === 'offline' ? 'Starte ihn mit „uv run trainer“.' : ''} onretry={load} />
{:else if loading}
  <div class="skel" style:height="12rem" aria-hidden="true"></div>
{:else if !go}
  <OpeningPicker
    {openings}
    bind:selected
    starts={[{ label: 'Puzzles starten', onstart: (sel) => navigate('/puzzles/go/' + sel.map(encodeURIComponent).join(',')) }]}
  />
{:else if !puzzle}
  <p class="empty">Für diese Auswahl gibt es noch keine Puzzles. <a href="#/puzzles">Auswahl ändern</a></p>
{:else}
  <div class="wrap">
    <div class="grid">
      <aside class="left">
        <p class="who">
          <span class="piece" aria-hidden="true">{side === 'w' ? '♔' : '♚'}</span> Du spielst {side === 'w' ? 'Weiß' : 'Schwarz'}
        </p>
        <h2 class="title">{puzzle.context.openingName ?? 'Gemischte Stellung'}</h2>
        {#if puzzle.context.title}<p class="var">{puzzle.context.title}</p>{/if}
        <dl class="score">
          <div>
            <dt>Serie</dt>
            <dd>{stats.streak}</dd>
          </div>
          <div>
            <dt>Beste Serie</dt>
            <dd>{stats.best}</dd>
          </div>
        </dl>
        <p class="links">
          {#if phase === 'done' && lineHref}<a class="btn" href="#{lineHref}">Linie üben</a>{/if}
          <a class="btn link" href="#/puzzles">Auswahl ändern</a>
        </p>
      </aside>

      <div class="center">
        <CoachBubble kind={coach.kind} title={coach.title} lead={coach.text} live />
        <div class="bwrap">
          <Board {...board} {orientation} {onmove} choosePromotion />
        </div>
      </div>

      <section class="right">
        <SideCard>
          <OpeningName moves={sans} ply={sans.length} />
          <CardHead label="Heute" count="{day.ok} / {day.n} richtig" pct={quote} />
          <div class="scroll">
            <MoveTable {rows} empty="Weiß beginnt" />
          </div>
          {#snippet nav()}
            <BoardNav label="Brett" onflip={() => (flipped = !flipped)} sound />
          {/snippet}
          {#snippet actions()}
            {#if phase === 'done'}
              <button class="pri" onclick={next} aria-keyshortcuts={keyLabel('next')}>Weiter</button>
            {:else}
              <button onclick={hint} disabled={phase !== 'play'} aria-keyshortcuts={keyLabel('hint')}>Tipp</button>
              <button onclick={solution} disabled={phase !== 'play'} aria-keyshortcuts={keyLabel('showMove')}>Lösung</button>
              <button class="ghost" onclick={skip}>Überspringen</button>
            {/if}
          {/snippet}
        </SideCard>
      </section>
    </div>
  </div>
{/if}

<style>
  .empty {
    color: var(--mute);
  }
  /* Gerüst wie bei „Gegen Maia“: Info links, Brett in der Mitte, Karte rechts */
  .wrap {
    --side: clamp(15rem, 22vw, 23rem);
    --side-r: clamp(17rem, 24vw, 26rem);
    --gap: clamp(var(--s-4), 2vw, var(--s-6));
    --coach: var(--s-7);
    --bs: max(18rem, min(calc(100dvh - 12rem), calc(100vw - var(--side) - var(--side-r) - 2 * var(--gap) - 8vw - 1.5rem)));
    min-width: 0;
    min-height: 0;
  }
  .grid {
    display: grid;
    grid-template-columns: var(--side) var(--bs) var(--side-r);
    grid-template-areas: 'left center right';
    justify-content: center;
    align-items: stretch;
    gap: var(--gap);
    min-width: 0;
  }
  .left {
    grid-area: left;
    min-width: 0;
    min-height: 0;
    overflow-y: auto;
    padding: var(--s-5);
    border-radius: var(--r-l);
    background: var(--panel);
  }
  .center {
    grid-area: center;
    width: var(--bs);
    min-width: 0;
  }
  .right {
    grid-area: right;
    min-width: 0;
    min-height: 0;
  }
  .bwrap {
    border-radius: 0 0 var(--r-xs) var(--r-xs);
    overflow: hidden;
  }
  .who {
    display: flex;
    align-items: center;
    gap: var(--s-2);
    margin: 0 0 var(--s-2);
    font-size: var(--t-s);
    color: var(--mute);
  }
  .piece {
    font-size: var(--t-xl);
    line-height: 1;
    color: var(--ink);
  }
  .title {
    margin: var(--s-2) 0 var(--s-1);
    font-size: clamp(1.5rem, 1.9vw, 1.875rem);
    line-height: 1.15;
  }
  .var {
    margin: 0;
    color: var(--mute);
  }
  .score {
    display: flex;
    gap: var(--s-6);
    margin: var(--s-5) 0;
    padding-top: var(--s-4h);
    border-top: 1px solid var(--line);
    font-variant-numeric: tabular-nums;
  }
  .score dt {
    color: var(--mute);
    font-size: var(--t-s);
  }
  .score dd {
    margin: 0;
    font: 700 var(--t-xl) / 1.2 var(--font-head);
  }
  .links {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-2h);
    margin: 0;
  }
  @media (min-width: 1024px) {
    :global(.band.wide:has(> .wrap)) {
      display: flex;
      flex-direction: column;
      height: 100%;
      box-sizing: border-box;
      padding-bottom: var(--s-4);
    }
    .wrap {
      flex: 1;
      container-type: size;
    }
    .grid {
      --bs: max(14rem, min(calc(100cqh - var(--coach)), calc(100cqw - var(--side) - var(--side-r) - 2 * var(--gap))));
      height: max-content;
      max-height: 100%;
    }
  }
  @media (max-width: 1100px) {
    .grid {
      --bs: max(18rem, min(calc(100dvh - 12rem), calc(100vw - 20rem - var(--gap) - 8vw - 1.5rem)));
      grid-template-columns: var(--bs) minmax(0, 1fr);
      grid-template-rows: auto 1fr;
      grid-template-areas: 'center right' 'center left';
      justify-content: stretch;
    }
  }
  @media (min-width: 1024px) and (max-width: 1100px) {
    .grid {
      --bs: max(14rem, min(calc(100cqh - var(--coach)), calc(100cqw - 20rem - var(--gap))));
    }
  }
  @media (max-width: 760px) {
    .grid {
      --bs: 100%;
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto;
      grid-template-areas: 'center' 'right' 'left';
    }
  }
</style>
