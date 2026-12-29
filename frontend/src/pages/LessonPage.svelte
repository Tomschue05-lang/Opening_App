<script lang="ts">
  // Lernen mit Kapiteln (#/lernen/<id>, docs/tasks/LERNEN.md): links Kapitel und Linien, in der Mitte das Brett, rechts ein kurzer
  // Satz. Den Ablauf steuert lib/lessons/lesson-run.ts, die Seite zeichnet nur sein Bild und meldet Eingaben zurück.
  import { Chess } from 'chess.js';
  import { onDestroy } from 'svelte';
  import type { Key } from '@lichess-org/chessground/types';
  import Board from '../components/Board.svelte';
  import ErrorNotice from '../components/ErrorNotice.svelte';
  import LessonChain from '../components/LessonChain.svelte';
  import LessonList from '../components/LessonList.svelte';
  import '../components/lesson-layout.css';
  import { customLinesApi, toApiError, type Opening } from '../lib/api';
  import { dests } from '../lib/chess';
  import { extraLines } from '../lib/lessons/extra';
  import { LessonRun, type Bild, type Eintrag } from '../lib/lessons/lesson-run';
  import { loadLesson } from '../lib/lessons/load';
  import { partie } from '../lib/lessons/opponent';
  import type { ExtraLine } from '../lib/lessons/types';
  import { forgetOpenings, loadOpening } from '../lib/opening-cache';
  import { markLesson } from '../lib/progress-core';
  import { progress, save, starsOf } from '../lib/progress.svelte';
  import { KIND_COLOR, type Shape } from '../lib/shapes';
  import { isEditableTarget } from '../lib/shortcuts';
  import { play, preload, soundFor } from '../lib/sound';

  let { openingId }: { openingId: string } = $props();

  let opening = $state.raw<Opening>();
  let run = $state.raw<LessonRun>();
  let bild = $state.raw<Bild>();
  let alle = $state.raw<Eintrag[]>([]);
  let aktuell = $state<number | string>(0);
  let geschafft = $state(0); // zählt mit, damit der Ring um das Brett jedes Mal neu startet
  let error = $state('');
  let leer = $state(false);
  let satz = $state<HTMLElement>();

  // Gelernt ist, was hier geschafft wurde, dazu jede alte Variation mit drei Sternen
  const fertig = $derived.by(() => {
    const l = progress.lessons[openingId];
    const sterne = alle.filter((e) => e.extra && starsOf(openingId, e.extra.id) === 3).map((e) => e.id);
    return new Set<number | string>([...(l?.parts ?? []), ...(l?.lines ?? []), ...sterne]);
  });

  async function load() {
    error = '';
    try {
      const [o, l] = await Promise.all([loadOpening(openingId), loadLesson(openingId)]);
      if (weg) return;
      opening = o;
      leer = !l;
      if (!l) return;
      const neu = new LessonRun(l, extraLines(o, l), [], {
        zeige: (b) => {
          bild = b;
          aktuell = neu.aktuell;
        },
        zug: (san, eigen) => play(soundFor(san, eigen)),
        fertig: (id) => {
          markLesson(progress, openingId, id);
          save();
          play('done');
          geschafft++;
        },
      });
      neu.partie = partie;
      alle = neu.alle;
      for (const id of fertig) neu.fertig.add(id);
      run = neu;
      preload();
      neu.start();
    } catch (e) {
      const ae = toApiError(e);
      error = ae.kind === 'not_found' ? 'Dieses Opening gibt es nicht (mehr).' : ae.message;
    }
  }
  let weg = false;
  onDestroy(() => {
    weg = true;
    run?.stopp();
  });
  void load();

  function waehle(id: number | string) {
    run?.beginne(id);
    satz?.focus({ preventScroll: true }); // sonst begänne Enter den Eintrag noch einmal
  }

  async function loesche(x: ExtraLine) {
    if (!confirm(`„${x.titel}“ löschen?`)) return;
    try {
      await customLinesApi.remove(openingId, x.id);
      forgetOpenings();
      if (!run) return;
      alle = run.alle = run.alle.filter((e) => e.id !== x.id);
      if (aktuell === x.id) run.start();
    } catch (e) {
      alert(toApiError(e).message);
    }
  }

  const fen = $derived(bild?.fen ?? '');
  const dran = $derived(!!bild?.dran);
  const ich = $derived(run?.ich === 'b' ? 'black' : 'white');
  const amZug = $derived(dran === (ich === 'white') ? 'white' : 'black');
  const stellung = $derived(fen ? new Chess(fen) : undefined);
  const ziele = $derived(dran && stellung ? dests(stellung) : new Map<Key, Key[]>());
  const schach = $derived(!!stellung?.inCheck() && stellung.turn() === amZug[0]);
  const pfeile = $derived(bild?.pfeile.map((p): Shape => ({ orig: p.von, dest: p.nach, color: KIND_COLOR[p.art], faint: p.blass })));

  function onkey(e: KeyboardEvent) {
    const t = e.target as HTMLElement;
    if (
      e.defaultPrevented ||
      e.repeat ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      isEditableTarget(t) ||
      document.querySelector('dialog[open]')
    )
      return;
    if (e.key === 'Escape') location.hash = `#/o/${openingId}`;
    // Enter auf einem Knopf löst schon dessen Klick aus
    else if (e.key === 'Enter' && t.closest('button, a, summary')) return;
    else if (run?.taste(e.key)) e.preventDefault();
  }
</script>

<svelte:window onkeydown={onkey} />

{#if error}
  <ErrorNotice text={error} onretry={load} />
{:else if leer}
  <p class="sub">Für dieses Opening gibt es noch keine Kapitel. <a href="#/o/{openingId}">Zum Opening</a></p>
{:else if opening && run && bild}
  <div class="lesson-stage">
    <div class="lesson-left">
      <h1><a href="#/o/{openingId}" title="Zurück zum Opening (Esc)">{opening.name}</a></h1>
      <LessonList {alle} {fertig} {aktuell} onwahl={waehle} onloesche={loesche} />
    </div>
    <div class="lesson-board" onpointerdowncapture={() => run!.griff()}>
      <LessonChain kette={bild.kette} ich={run.ich} />
      <Board
        {fen}
        orientation={ich}
        movable={ich}
        turnColor={amZug}
        dests={ziele}
        lastMove={bild.letzter}
        check={schach}
        shapes={pfeile}
        version={bild.version}
        premove={bild.voraus}
        choosePromotion
        onmove={(von, nach, figur) => run!.ziehe(von, nach, figur)}
        figure={bild.figur}
        target={bild.ziel}
        danger={bild.gefahr}
        wrong={bild.falsch}
        demo={bild.vormachen}
        onsquare={bild.frage ? (sq) => run!.klick(sq) : undefined}
      />
      {#key geschafft}{#if geschafft}<div class="ring"></div>{/if}{/key}
    </div>
    <div class="lesson-right">
      <div class="say" role="status" tabindex="-1" bind:this={satz}>
        {#key bild.satz}<strong>{bild.satz}</strong>{/key}
        <p>{bild.zusatz}</p>
        <div class="tun">
          {#each bild.knoepfe as k (k.text)}
            <button class={{ pri: k.haupt }} onclick={k.tun}>{k.text}</button>
          {/each}
        </div>
      </div>
    </div>
  </div>
{/if}

<style>
  .lesson-left {
    position: relative;
  }
  h1 {
    position: absolute;
    inset: 0 0 auto;
    height: var(--lesson-top);
    margin: 0;
    padding-inline: var(--s-3);
    display: flex;
    align-items: center;
    font-size: var(--t-l);
    line-height: 1.25;
    letter-spacing: 0;
  }
  h1 a {
    color: inherit;
    text-decoration: none;
  }
  h1 a:hover {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  /* Satz und Knopf stehen fest: gleiche Höhe, egal wie lang der Satz ist */
  .say {
    display: flex;
    flex-direction: column;
    min-height: 14rem;
    margin-top: calc(var(--lesson-size) * 0.22);
    outline: none;
  }
  strong {
    font: 600 1.875rem / 1.2 var(--font-head);
    text-wrap: balance;
    animation: satz var(--dur-2) var(--ease-out);
  }
  @keyframes satz {
    from {
      opacity: 0.2;
    }
  }
  p {
    margin: var(--s-2) 0 0;
    font-size: var(--t-l);
    color: var(--mute);
  }
  .tun {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-2);
    margin-top: auto;
    min-height: var(--ctl-l);
  }
  .tun button {
    --btn-h: var(--ctl-l);
    font-size: var(--t-m);
    text-align: left;
  }
  .ring {
    position: absolute;
    inset: var(--lesson-top) 0 0;
    pointer-events: none;
    outline: 0.25rem solid var(--acc);
    animation: ring 0.8s var(--ease-out) both;
  }
  @keyframes ring {
    to {
      opacity: 0;
      outline-offset: 1rem;
    }
  }
  /* Schmal: Satz oben mit fester Höhe, Knöpfe am unteren Rand, damit das Brett nie springt */
  @media (max-width: 1023px) {
    /* über der Liste statt oben: Der Platz gehört dem Brett */
    h1 {
      position: static;
      height: var(--ctl-m);
    }
    .say {
      min-height: 5.5rem;
      margin: 0;
    }
    strong {
      font-size: 1.375rem;
    }
    p {
      margin-top: var(--s-1);
      font-size: var(--t-m);
    }
    .tun {
      position: fixed;
      inset: auto 0 0;
      z-index: 5;
      padding: var(--s-3) var(--s-4);
      background: var(--bg);
      flex-wrap: nowrap;
    }
    .tun:empty {
      display: none;
    }
    .tun button {
      flex: 1;
      text-align: center;
    }
    .lesson-stage {
      padding-bottom: 5rem;
    }
  }
</style>
