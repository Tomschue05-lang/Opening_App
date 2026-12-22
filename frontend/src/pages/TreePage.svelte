<script lang="ts">
  // Repertoire-Baum (Start- und Opening-Seite): links das Brett, rechts die nächsten Züge. Am Opening endet der Baum; dort
  // steht links die Liste der Variationen. Ein Halt = eine Adresse (#/, #/z/e4,e5, #/o/pirc), dazwischen bewegt sich alles
  // weiter, statt neu zu laden. Auftritte: lib/tree-scene.ts, Bewegung: lib/spring.ts, Baum: lib/repertoire-tree.ts.
  import { onMount, tick, untrack } from 'svelte';
  import { Chess } from 'chess.js';
  import ErrorNotice from '../components/ErrorNotice.svelte';
  import OpeningActions from '../components/OpeningActions.svelte';
  import PillTabs from '../components/PillTabs.svelte';
  import SideDot from '../components/SideDot.svelte';
  import TreeBoard from '../components/TreeBoard.svelte';
  import TreeCard from '../components/TreeCard.svelte';
  import TreeSearch from '../components/TreeSearch.svelte';
  import VariationList from '../components/VariationList.svelte';
  import {
    customLinesApi,
    toApiError,
    type ApiError,
    type Opening,
    type OpeningOverview,
    type OverviewData,
    type Variation,
  } from '../lib/api';
  import type { LineShape } from '../lib/branch-line';
  import { de, tryMove, uciMove } from '../lib/chess';
  import { recentOpenings, tileStatus } from '../lib/home-core';
  import { forgetOpenings, loadOpening, loadOverview, peekOpening, peekOverview, prefetchOpening } from '../lib/opening-cache';
  import { playUci, START, type Position } from '../lib/position';
  import { progress } from '../lib/progress.svelte';
  import {
    branchAt,
    branchOf,
    buildTree,
    familyName,
    isBelow,
    journey,
    kidsOf,
    movesText,
    openingsAt,
    openingsIn,
    shortName,
    stepText,
    stopOf,
    stopsTo,
    type Branch,
    type SideFilter,
  } from '../lib/repertoire-tree';
  import type { Route } from '../lib/router-core';
  import { navigate, router } from '../lib/router.svelte';
  import { isEditableTarget } from '../lib/shortcuts';
  import { play, soundFor } from '../lib/sound';
  import { finish, onFrame, reducedMotion, wake } from '../lib/spring';
  import { theme } from '../lib/theme.svelte';
  import { cardHeight, nameGroups } from '../lib/tree-layout';
  import { enter, enterRows, leave, linesOf, measure, reveal, type Departure, type Geometry, type Hop } from '../lib/tree-scene';
  import { SIDES, treeView, VIEWS } from '../lib/tree-view.svelte';
  import { nextVariation } from '../lib/variation-status';
  import { nextMoves, ownPly, sharedPly, startsWith } from '../lib/variation-line';

  let { route }: { route: Route } = $props();

  // ---------- Daten ----------
  let data = $state.raw<OverviewData | undefined>(peekOverview());
  let failed = $state<ApiError | null>(null);
  function load() {
    failed = null;
    loadOverview().then(
      (d) => (data = d),
      (e) => (failed = toApiError(e)),
    );
  }
  if (!untrack(() => data)) load();

  const root = $derived(data && buildTree(data.openings, data.names));
  const side = $derived(treeView.side);
  const status = $derived(new Map(data?.openings.map((o) => [o.id, tileStatus(progress, o.id, o.variation_count)])));

  // ---------- Halt ----------
  interface Stop {
    branch: Branch;
    opening?: OpeningOverview;
  }
  const idOf = (s: Stop) => `${s.branch.id}|${s.opening?.id ?? ''}`;

  /** Halt zur Adresse: undefined, solange geladen wird; null, wenn es das Opening nicht gibt */
  const target = $derived.by((): Stop | null | undefined => {
    if (!root) return undefined;
    if (route.page === 'opening') {
      const id = route.opening;
      const branch = branchOf(root, id);
      return branch && { branch, opening: root.all.find((o) => o.id === id) };
    }
    const found = branchAt(root, (route.page === 'home' && route.moves) || []) ?? root;
    return stopAt(found.parent ? stopOf(found, side) : found);
  });
  const stopAt = (branch: Branch): Stop => ({ branch, opening: branch.parent ? openingsAt(branch, side)[0] : undefined });

  // Liegt der Baum schon im Speicher (zurück aus dem Training), steht er sofort da, und das Brett wandert mit
  let stop = $state.raw<Stop | null>(untrack(() => target) ?? null);
  /** Aus dem Training zurück: Diese Variation ist in der Liste zu sehen */
  const came = untrack(() => (router.from?.page === 'train' ? router.from.variation : ''));
  const branch = $derived(stop?.branch);
  const hrefOf = (b: Branch) => {
    const here = b.parent && openingsAt(b, side)[0];
    return here ? `#/o/${here.id}` : b.parent ? `#/z/${b.path.map(encodeURIComponent).join(',')}` : '#/';
  };

  // ---------- Opening: Variationen, Züge auf dem Brett grenzen sie ein ----------
  let full = $state.raw<Opening | undefined>();
  /** gespielte Fortsetzungen ab der Grundstellung des Openings (UCI), je Klick ein Eintrag */
  let trail = $state.raw<string[][]>([]);
  const ucis = (b: Branch): string[] => (b.parent ? [...ucis(b.parent), b.uci] : []);
  const base = $derived(branch ? [...ucis(branch), ...(trail.at(-1) ?? [])] : []);
  const shown = $derived(full ? (trail.length ? full.variations.filter((v) => startsWith(v, base)) : full.variations) : []);
  const suggested = $derived(full ? nextVariation(progress, full) : '');

  function loadFull(id: string) {
    full = peekOpening(id);
    if (full) return;
    loadOpening(id).then(
      async (o) => {
        if (stop?.opening?.id !== id) return;
        full = o;
        await tick();
        remeasure();
        if (!geo) return;
        reveal(geo, suggested);
        if (!reducedMotion()) enterRows(geo);
      },
      (e) => (failed = toApiError(e)),
    );
  }

  async function removeLine(v: Variation) {
    if (!confirm(`„${v.title}“ löschen?`)) return;
    try {
      await customLinesApi.remove(v.opening, v.id);
      forgetOpenings();
      load();
      loadFull(v.opening);
    } catch (e) {
      failed = toApiError(e);
    }
  }

  // ---------- Karten ----------
  const cards = $derived.by(() => {
    if (!branch) return [];
    return kidsOf(branch, side).map((kid) => {
      const next = stopOf(kid, side);
      const opening = openingsAt(next, side)[0];
      const list = openingsIn(next, side);
      const states = list.map((o) => status.get(o.id)!);
      const moves = stepText(branch, next);
      return {
        key: next.id,
        href: hrefOf(next),
        stop: next,
        side: opening?.side ?? (list.every((o) => o.side === 'b') ? ('b' as const) : ('w' as const)),
        move: kid.uci,
        opening,
        title: opening ? shortName(opening.name) : moves,
        sub: opening ? moves : list.length === 1 ? '1 Opening' : `${list.length} Openings`,
        solved: states.reduce((n, s) => n + s.solved, 0),
        total: states.reduce((n, s) => n + s.total, 0),
        gold: states.every((s) => s.gold),
        names: list.filter((o) => o !== opening),
      };
    });
  });
  type Card = (typeof cards)[number];

  /** hervorgehobene Karte (Kennung des Halts) oder Variation (ID) */
  let active = $state('');
  const card = $derived(cards.find((c) => c.key === active) ?? (stop?.opening ? undefined : cards[0]));

  // ---------- Brett ----------
  let position = $state.raw<Position>(START);
  let line: string[] = []; // gezeigte Züge (UCI)
  let steps: Position[] = [START]; // Stellung nach jedem dieser Züge
  let resting = $state(true); // steht auf der Grundstellung des Halts (dann gelten Pfeile und Klicks)
  let playId = 0;
  const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

  function set(next: string[]) {
    let k = 0;
    while (k < line.length && line[k] === next[k]) k++;
    steps = steps.slice(0, k + 1);
    for (const uci of next.slice(k)) steps.push(playUci(steps[steps.length - 1], uci));
    line = next;
    position = steps[steps.length - 1];
  }
  untrack(() => {
    if (!stop) return;
    set(ucis(stop.branch));
    if (stop.opening) loadFull(stop.opening.id);
  });
  /** Züge einzeln nachspielen; ein neuer Aufruf bricht den alten ab. */
  async function playLine(to: string[], { wait = 0, gap = 120 } = {}) {
    const id = ++playId;
    if (wait) await pause(wait);
    if (id !== playId) return false;
    if (reducedMotion()) set(to);
    let k = 0;
    while (k < line.length && line[k] === to[k]) k++;
    if (k < line.length) set(line.slice(0, k));
    while (line.length < to.length) {
      set(to.slice(0, line.length + 1));
      if (line.length < to.length) await pause(gap);
      if (id !== playId) return false;
    }
    return true;
  }

  /** Züge, die auf dem Brett weiterführen: am Opening in die Variationen, sonst (und dazu) zu den Karten */
  const moves = $derived([...new Set([...nextMoves(stop?.opening ? shown : [], base), ...(trail.length ? [] : cards.map((c) => c.move))])]);
  /** Variation, deren nächster Zug hervorgehoben ist */
  const ahead = $derived(shown.find((v) => v.id === (active || suggested) && startsWith(v, base)));
  const activeMove = $derived(card?.move ?? ahead?.moves[base.length]?.uci);

  function pickMove(uci: string) {
    const list = stop?.opening ? shown.filter((v) => startsWith(v, [...base, uci])) : [];
    if (list.length) return playInto(list);
    const to = cards.find((c) => c.move === uci);
    if (to) navigate(to.href.slice(1));
  }
  /** Zug in die Variationen hinein: Die gemeinsamen Züge laufen durch, wie zwischen zwei Halten im Baum. */
  function playInto(list: Variation[]) {
    const own = list.length > 1 ? sharedPly(list) : ownPly(list[0], full!.variations);
    const line = list[0].moves.slice(0, Math.max(own, base.length + 1));
    trail = [...trail, line.slice(stop!.branch.path.length).map((m) => m.uci)];
    active = list[0].id;
    playLine(line.map((m) => m.uci));
    play(soundFor(line[line.length - 1].san, false));
  }
  function hoverMove(uci: string) {
    const to = cards.find((c) => c.move === uci);
    if (to && !stop?.opening) activate(to);
  }
  let miss = $state('');
  function missMove(from: string, to: string) {
    const game = new Chess();
    for (const uci of base) uciMove(game, uci);
    const m = tryMove(game, { from, to, promotion: 'q' });
    miss = m ? `${de(m.san)} ist hier nicht im Repertoire` : '';
  }

  // ---------- Hervorheben ----------
  function activate(c: Card) {
    if (active === c.key) return;
    active = c.key;
    if (c.opening) prefetchOpening(c.opening.id);
  }
  /** Variation unter dem Zeiger: Das Brett spielt bis zu der Stellung, ab der sie eigen ist. */
  function preview(v: Variation) {
    if (!full) return;
    active = v.id;
    resting = false;
    playLine(
      v.moves.slice(0, Math.max(ownPly(v, full.variations), base.length)).map((m) => m.uci),
      { wait: 80 },
    );
  }
  function endPreview() {
    active = '';
    playLine(base, { wait: 160 }).then((done) => done && (resting = true));
  }
  const previewed = $derived(full?.variations.find((v) => v.id === active));

  // ---------- Von Halt zu Halt ----------
  let scene: HTMLElement | undefined = $state();
  let layer: HTMLElement | undefined = $state();
  let heading: HTMLElement | undefined = $state();
  let flight = 0;

  $effect(() => {
    const to = target;
    if (to) untrack(() => void travel(to));
  });

  async function travel(to: Stop) {
    const id = ++flight;
    if (to.opening && treeView.side !== 'all' && to.opening.side !== treeView.side) treeView.side = 'all';
    if (stop && idOf(stop) === idOf(to)) {
      stop = to;
      return backToBase();
    }
    if (!stop || reducedMotion()) return show(to, 'first');
    const legs = journey(stop.branch, stopsTo(to.branch, side));
    const loaded = settled(to);
    for (const [i, { branch, hop, via }] of legs.entries()) {
      const last = i === legs.length - 1;
      if (i) await pause(280);
      if (last) await loaded;
      if (id !== flight) return;
      await show(last ? to : stopAt(branch), hop, via);
    }
  }
  /** Die Variationen kurz abwarten: Dann tritt alles in einer Bewegung auf, statt nachzurutschen. */
  async function settled({ opening }: Stop) {
    if (opening && !peekOpening(opening.id)) await Promise.race([loadOpening(opening.id).catch(() => {}), pause(220)]);
  }

  function backToBase() {
    trail = [];
    active = '';
    playLine(base);
  }

  async function show(to: Stop, hop: Hop, via = '') {
    const from = stop?.branch;
    const start = from && scene && layer ? leave(scene, layer, hop, via) : {};
    const focused = !!scene?.contains(document.activeElement);
    stop = to;
    trail = [];
    miss = '';
    // Zurück: Die Karte, aus der man kommt, bleibt hervorgehoben; derselbe Klick (oder →) führt wieder hinein
    const home = hop === 'up' && from ? cards.find((c) => isBelow(c.stop, from)) : undefined;
    active = home?.key ?? '';
    resting = true;
    failed = null;
    full = undefined;
    playId++;
    // Beim Weitergehen zeigt das neue Brett erst die alte Stellung, dann ziehen die Figuren
    set(ucis(hop === 'down' && from ? from : to.branch));
    if (to.opening) loadFull(to.opening.id);
    await tick();
    remeasure();
    if (geo) reveal(geo, suggested);
    finish();
    if (!reducedMotion()) arrive(to.branch, hop, start, home);
    if (focused && !scene?.contains(document.activeElement)) heading?.focus({ preventScroll: true });
  }

  function arrive(to: Branch, hop: Hop, start: Departure, home?: Card) {
    if (!geo) return;
    // Zurück: Das alte Brett schrumpft auf die Karte, aus der es kam
    enter(geo, { hop, from: start.mini, home: home && start.board && { key: home.key, from: start.board } });
    linesEl?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, delay: 90, fill: 'backwards' });
    // Lange Wege spielen schneller, damit das Ziel nach gut einer halben Sekunde steht
    if (hop === 'down') {
      resting = false;
      playLine(ucis(to), { wait: 60, gap: Math.min(110, 550 / to.path.length) }).then((done) => done && (resting = true));
    }
    if (hop === 'up') play('opponent');
    else if (hop !== 'first') play(soundFor(to.san, false));
  }

  const parent = $derived(branch?.parent ? stopsTo(branch, side).at(-2) : undefined);
  function up() {
    if (trail.length) {
      trail = trail.slice(0, -1);
      active = '';
      playLine(base);
      play('opponent');
    } else if (parent) navigate(hrefOf(parent).slice(1));
  }

  function setSide(next: SideFilter) {
    treeView.side = next;
    if (!root || !stop) return;
    // Steht hier nichts mehr mit dieser Farbe: zurück bis zum nächsten Ast, auf dem es etwas gibt
    const empty = (b: Branch) => !(stop?.opening ? openingsAt(b, next) : openingsIn(b, next)).length;
    let at = stop.branch;
    while (at.parent && empty(at)) at = at.parent;
    if (at !== stop.branch) navigate(hrefOf(at.parent ? stopOf(at, next) : at).slice(1));
  }

  // ---------- Äste ----------
  let geo: Geometry | null = null;
  let height = $state(0);
  let wide = $state(true);
  let linesEl: SVGSVGElement | undefined = $state();
  let baseEl: SVGPathElement | undefined = $state();
  let hotEl: SVGPathElement | undefined = $state();
  let namesEl: SVGPathElement | undefined = $state();
  const shape = $derived<LineShape>(({ light: 'curve', dark: 'curve', modern: 'round', neon: 'cut' } as const)[theme.current]);
  const lit = $derived(card?.key ?? (active || (trail.length ? '' : suggested)));

  function remeasure() {
    if (!scene) return;
    geo = measure(scene);
    height = scene.clientHeight;
    wide = innerWidth >= 1024;
  }
  function draw() {
    if (!geo || !baseEl) return;
    const l = linesOf(geo, lit, shape, wide);
    baseEl.setAttribute('d', l.base);
    hotEl?.setAttribute('d', l.hot);
    namesEl?.setAttribute('d', l.names);
  }
  // Neue Hervorhebung: Die Farbe läuft vom Brett aus den Ast entlang
  $effect(() => {
    void lit;
    void shape;
    untrack(draw);
    if (reducedMotion()) return;
    const flow = [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }];
    hotEl?.animate(flow, { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    namesEl?.animate(flow, { duration: 260, delay: 120, fill: 'backwards', easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  });
  // Liste kürzer oder länger (eingegrenzt, nachgeladen): Plätze neu messen
  $effect(() => {
    void shown;
    void cards;
    untrack(() =>
      tick().then(() => {
        remeasure();
        wake();
      }),
    );
  });
  onMount(() => {
    const off = onFrame(draw);
    remeasure();
    if (geo) reveal(geo, came || suggested);
    draw();
    const watch = new ResizeObserver(() => {
      finish();
      remeasure();
      draw();
    });
    if (scene) watch.observe(scene);
    document.fonts?.ready.then(() => {
      remeasure();
      draw();
    });
    return () => {
      off();
      watch.disconnect();
      playId++;
      flight++;
    };
  });

  // Karten und Namen dahinter richten sich nach der Höhe: Es bleibt ohne Scrollen sichtbar (lib/tree-layout.ts)
  const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
  const room = $derived(height ? height / rem() - 0.75 : 0);
  const cardH = $derived(cardHeight(cards.length, room));
  const twigs = $derived(
    !room || !wide || stop?.opening
      ? []
      : nameGroups(
          cards.map((c) => c.names.length),
          room,
        ).map(({ card, show, rest, top }) => ({ card: cards[card], names: cards[card].names.slice(0, show), rest, top })),
  );

  // ---------- Texte ----------
  const title = $derived(
    stop?.opening?.name ?? (branch?.parent ? familyName(branch.name) || stepText(parent ?? branch, branch) : 'Erster Zug'),
  );
  const count = $derived(branch ? openingsIn(branch, side) : []);
  const lines = $derived(count.reduce((n, o) => n + o.variation_count, 0));
  const caption = $derived(miss || previewed?.intro || (stop?.opening?.description ?? ''));
  const crumbs = $derived.by(() => {
    if (!branch) return [];
    const way = stopsTo(branch, side);
    return way.slice(1).map((b, i) => ({ href: hrefOf(b), text: stepText(way[i], b), here: b === branch && !trail.length }));
  });
  const trailText = $derived.by(() => {
    const [v, from] = [shown[0], branch?.path.length ?? 0];
    return trail.length && v
      ? movesText(
          v.moves.slice(from, base.length).map((m) => m.san),
          from,
        )
      : '';
  });
  /** zuletzt geübte Openings: Abkürzung vom ersten Zug aus */
  const recent = $derived(
    recentOpenings(progress)
      .flatMap((id) => root?.all.find((o) => o.id === id) ?? [])
      .slice(0, 3),
  );

  // ---------- Tastatur ----------
  function step(d: number) {
    const keys = stop?.opening ? (geo?.rows.map((r) => r.key) ?? []) : cards.map((c) => c.key);
    if (!keys.length) return;
    const i = keys.indexOf(active || (stop?.opening ? '' : keys[0]));
    const key = keys[(i + d + keys.length) % keys.length];
    scene?.querySelector<HTMLElement>(`[data-row="${CSS.escape(key)}"] > a, [data-card="${CSS.escape(key)}"]`)?.focus();
  }
  const KEYS: Record<string, () => void> = {
    ArrowDown: () => step(1),
    ArrowUp: () => step(-1),
    ArrowRight: () => activeMove && pickMove(activeMove),
    ArrowLeft: up,
    Backspace: up,
    Escape: up,
  };
  function onkeydown(e: KeyboardEvent) {
    const el = e.target as HTMLElement;
    if (e.metaKey || e.ctrlKey || e.altKey || isEditableTarget(el)) return;
    if (el.closest('[role="radiogroup"], [role="dialog"], [role="menu"], dialog, .app-head')) return;
    let run = KEYS[e.key];
    // Enter gehört dem Link mit Fokus; sonst öffnet er die hervorgehobene Karte. Ziffern wählen eine Karte.
    const to = e.key === 'Enter' && !el.closest('a, button') ? card : stop?.opening ? undefined : cards[Number(e.key) - 1];
    if (to) run = () => navigate(to.href.slice(1));
    if (!run) return;
    e.preventDefault();
    run();
  }
</script>

<svelte:window {onkeydown} />

<div class="tree" class:inside={!!stop?.opening}>
  <div class="tools">
    <button class="ib back" onclick={up} disabled={!parent && !trail.length} aria-label="Einen Schritt zurück" title="Zurück (←)">
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>
    </button>
    <nav class="path" aria-label="Zugfolge">
      <a href="#/" aria-current={branch && !branch.parent ? 'page' : undefined}>Start</a>
      {#each crumbs as c (c.href)}<a
          href={c.href}
          aria-current={c.here ? 'page' : undefined}
          onclick={() => c.href === location.hash && backToBase()}
        >
          {c.text}
        </a>{/each}
      {#if trailText}<span aria-current="page">{trailText}</span>{/if}
    </nav>
    <TreeSearch openings={data?.openings ?? []} />
    <PillTabs label="Seite" options={SIDES} bind:value={() => treeView.side, setSide} />
    <PillTabs nav label="Ansicht" value="tree" options={[...VIEWS]} />
  </div>

  {#if failed}
    <ErrorNotice text={failed.message} hint={failed.kind === 'offline' ? 'Starte ihn mit „uv run trainer“.' : ''} onretry={load} />
  {:else if target === null}
    <ErrorNotice text="Dieses Opening gibt es nicht." />
  {/if}
  {#if data?.errors.length}
    <details class="fb bad">
      <summary>{data.errors.length} Fehler in den Inhalten</summary>
      <ul>
        {#each data.errors as e, i (i)}<li>{e}</li>{/each}
      </ul>
    </details>
  {/if}

  <div class="stage">
    <div class="layer" bind:this={layer}></div>
    <div class="scene" class:at-opening={!!stop?.opening} class:has-cards={!!cards.length} bind:this={scene} style:--card-h="{cardH}rem">
      <svg class="lines" aria-hidden="true" data-part="lines" bind:this={linesEl}>
        <path bind:this={baseEl} />
        <path class="hot" bind:this={hotEl} pathLength="1" />
        <path class="hot" bind:this={namesEl} pathLength="1" />
      </svg>

      {#if stop?.opening}
        <section class="list" data-part="list" aria-label="Variationen">
          {#if full}
            <VariationList
              opening={full}
              variations={shown}
              {active}
              next={suggested}
              onactive={preview}
              onleave={endPreview}
              onscroll={draw}
              onremove={removeLine}
            />
          {:else}
            <div class="wait" aria-hidden="true">
              {#each { length: Math.min(12, stop.opening.variation_count) }, i (i)}<span class="skel"></span>{/each}
            </div>
          {/if}
        </section>
      {/if}

      <div class="center">
        {#key stop && idOf(stop)}
          <header data-part="head">
            {#if stop}
              <h1 bind:this={heading} tabindex="-1">{title}</h1>
              <p class="sub">
                {#if stop.opening}
                  <SideDot side={stop.opening.side} />
                  <span>{trail.length ? `${shown.length} von ` : ''}{stop.opening.variation_count} Variationen</span>
                  {#if status.get(stop.opening.id)?.solved}<span>{status.get(stop.opening.id)?.solved} gelöst</span>{/if}
                  {#if stop.opening.parent}<a href="#/o/{stop.opening.parent}">Teil von {stop.opening.parent_name}</a>{/if}
                {:else}
                  <span>{count.length} Openings</span><span>{lines} Variationen</span>
                {/if}
              </p>
            {/if}
          </header>
        {/key}
        <div class="slot">
          <div class="board" data-board data-part="board">
            <TreeBoard
              {position}
              side={stop?.opening?.side ?? 'w'}
              moves={resting ? moves : []}
              active={activeMove}
              label="Stellung {branch?.parent ? `nach ${movesText(branch.path, 0)}` : 'vor dem ersten Zug'}"
              onpick={pickMove}
              onhover={hoverMove}
              onmiss={missMove}
              onback={resting && (trail.length || parent) ? up : undefined}
            />
          </div>
        </div>
        <footer data-part="foot">
          {#if stop?.opening || miss}
            {#key caption}<p class="caption" class:miss>{caption}</p>{/key}
          {:else if stop && branch?.parent}
            <a class="btn" href="#/mixed/go/{count.map((o) => o.id).join(',')}">Diesen Zweig gemischt üben</a>
          {:else if stop && recent.length}
            <p class="recent">
              <span>Zuletzt geübt</span>
              {#each recent as o (o.id)}<a href="#/o/{o.id}">{shortName(o.name)}</a>{/each}
            </p>
          {:else if stop}
            <p class="caption">Klick auf dem Brett auf das Zielfeld oder rechts auf eine Karte</p>
          {/if}
        </footer>
      </div>

      <div class="right" data-part="cards">
        {#if full}<OpeningActions opening={full} only={shown.length === 1 && trail.length ? shown[0] : undefined} />{/if}
        {#if stop?.opening && cards.length}<h2>Weitere Openings</h2>{/if}
        {#each cards as c (c.key)}
          <TreeCard
            id={c.key}
            href={c.href}
            position={c.stop.position}
            side={c.side}
            title={c.title}
            sub={c.sub}
            opening={!!c.opening}
            solved={c.solved}
            total={c.total}
            gold={c.gold}
            active={c.key === card?.key}
            onactive={() => activate(c)}
          />
        {/each}
      </div>

      {#if twigs.length}
        <div class="twigs" data-part="names">
          {#each twigs as t (t.card.key)}
            <ul data-of={t.card.key} style:top="{t.top}rem">
              {#each t.names as o (o.id)}
                <li data-name>
                  <a href="#/o/{o.id}" onpointermove={() => activate(t.card)}><SideDot side={o.side} /><span>{shortName(o.name)}</span></a>
                </li>
              {/each}
              {#if t.rest}
                <li data-name><a class="more" href={t.card.href} onpointermove={() => activate(t.card)}>{t.rest} weitere</a></li>
              {/if}
            </ul>
          {/each}
        </div>
      {/if}
    </div>
  </div>
</div>

<style>
  .tree {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
  }
  .tools {
    position: relative;
    z-index: 20;
    display: flex;
    align-items: center;
    gap: var(--s-2) var(--s-3);
    padding: var(--s-2) var(--s-5);
  }
  .back svg {
    width: 1rem;
    height: 1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.75;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .path {
    flex: 1;
    display: flex;
    overflow: auto hidden;
    scrollbar-width: none;
    margin-left: calc(-1 * var(--s-2));
  }
  .path > * {
    flex: none;
    display: inline-flex;
    align-items: center;
    min-height: 2.25rem;
    padding: 0 var(--s-2);
    border-radius: var(--r-s);
    font-size: var(--t-s);
    color: var(--mute);
    text-decoration: none;
    transition: color var(--dur-1) var(--ease-out);
  }
  .path a:hover,
  .path [aria-current] {
    color: var(--ink);
  }
  .path [aria-current] {
    font-weight: 600;
  }

  /* Bühne: Das Layout steht fest in diesem Raster, bewegt wird nur über transform (lib/spring.ts) */
  .stage {
    position: relative;
    flex: 1;
    min-height: 0;
    container-type: size;
    overflow: clip;
  }
  .layer,
  .scene {
    position: absolute;
    inset: 0;
  }
  .layer {
    pointer-events: none;
  }
  .scene {
    --chrome: 9.5rem;
    --bs: round(down, min(100cqh - var(--chrome), 40cqw), 8px);
    display: grid;
    grid-template-columns: var(--bs) clamp(4.5rem, 9cqw, 8.5rem) minmax(13rem, 17.5rem) clamp(2.5rem, 4cqw, 4rem) minmax(0, 15rem);
    justify-content: center;
    padding: 0 var(--s-5) var(--s-3);
  }
  .scene.at-opening {
    --bs: round(down, min(100cqh - var(--chrome), 100cqw - 40rem), 8px);
    grid-template-columns: minmax(18rem, 27rem) clamp(3rem, 6cqw, 6rem) var(--bs) clamp(1.75rem, 4cqw, 4rem) minmax(12rem, 15.5rem);
  }
  .lines {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    fill: none;
    stroke: var(--branch);
    stroke-width: 2;
  }
  .hot {
    stroke: var(--acc);
    stroke-dasharray: 1;
  }

  .center {
    grid-column: 1;
    grid-row: 1;
    display: grid;
    grid-template-rows: 4.5rem var(--bs) 4.5rem;
    align-content: center;
  }
  .at-opening .center {
    grid-column: 3;
  }
  header {
    align-self: end;
    padding-bottom: var(--s-3);
    animation: enter var(--dur-3) var(--ease-out) 80ms both;
  }
  h1 {
    margin: 0;
    font: 650 clamp(1.375rem, var(--bs) * 0.056, 1.875rem) / 1.12 var(--font-head);
    letter-spacing: -0.015em;
    text-wrap: balance;
    outline: none;
  }
  header .sub {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0 var(--s-3);
    margin: var(--s-1) 0 0;
    font-size: var(--t-s);
  }
  header a,
  .recent a {
    color: var(--ink);
    text-underline-offset: 0.2em;
    text-decoration-color: var(--line);
  }
  .slot {
    width: var(--bs);
    height: var(--bs);
  }
  .board {
    position: relative;
    z-index: 5;
    box-shadow: var(--e-board);
    border-radius: var(--r-board);
  }
  footer {
    padding-top: var(--s-3);
  }
  .caption {
    margin: 0;
    color: var(--mute);
    font-size: var(--t-base);
    line-height: 1.4;
    text-wrap: pretty;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    overflow: hidden;
    animation: enter var(--dur-2) var(--ease-out);
  }
  .caption.miss {
    color: var(--bad);
  }
  .recent {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 var(--s-4);
    margin: 0;
    font-size: var(--t-base);
  }
  .recent span {
    color: var(--mute);
  }
  .recent a {
    min-height: 2.25rem;
    display: inline-flex;
    align-items: center;
  }

  .right {
    grid-column: 3;
    grid-row: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: var(--s-2);
  }
  .at-opening .right {
    grid-column: 5;
  }
  .right h2 {
    margin: var(--s-4) 0 0;
    font: 600 var(--t-xs) / 1.4 var(--font);
    letter-spacing: 0;
    color: var(--mute);
  }
  .twigs {
    position: relative;
    grid-column: 5;
    grid-row: 1;
  }
  .twigs ul {
    position: absolute;
    inset: 0 0 auto;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .twigs a {
    display: flex;
    align-items: center;
    gap: var(--s-2);
    height: 1.625rem;
    padding: 0 var(--s-2);
    border-radius: var(--r-s);
    color: var(--ink);
    font-size: var(--t-s);
    text-decoration: none;
    transition: background-color var(--dur-1) var(--ease-out);
  }
  .twigs a:hover {
    background: var(--panel);
  }
  .twigs span:last-child {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .twigs .more {
    padding-left: 1.75rem;
    color: var(--mute);
  }

  .list {
    grid-column: 1;
    grid-row: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-height: 0;
  }
  .wait {
    display: grid;
    gap: var(--s-3);
    animation: enter var(--dur-2) var(--ease-out) 400ms both;
  }
  .wait .skel {
    height: 2.25rem;
    width: 82%;
  }

  /* Handy und schmale Fenster: untereinander, die Seite scrollt */
  @media (max-width: 1023px) {
    .tree {
      height: auto;
    }
    .tools {
      flex-wrap: wrap;
      padding: var(--s-2) var(--s-4);
    }
    .path {
      flex: 1 0 60%;
    }
    .path > * {
      min-height: var(--ctl-m);
    }
    .stage {
      container-type: inline-size;
      overflow: visible;
    }
    .scene,
    .scene.at-opening {
      --bs: round(down, min(100cqw - 2rem, 32rem), 8px);
      position: relative;
      inset: auto;
      display: flex;
      flex-direction: column;
      gap: var(--s-4);
      padding: 0 var(--s-4) var(--s-6);
    }
    .center {
      grid-template-rows: auto var(--bs) auto;
      justify-items: start;
    }
    .right {
      gap: var(--s-3);
      padding-left: var(--s-5);
    }
    /* Am Opening: erst die Aktionen, dann die Variationen, zuletzt die weiteren Openings */
    .at-opening .right {
      display: contents;
    }
    .list {
      order: 1;
    }
    .at-opening h2,
    .at-opening .right > :global([data-card]) {
      order: 2;
    }
    .at-opening .lines,
    .inside .tools > :global(.tabs) {
      display: none;
    }
  }
</style>
