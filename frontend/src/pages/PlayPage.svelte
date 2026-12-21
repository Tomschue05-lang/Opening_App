<script lang="ts">
  // „Gegen Maia“ (Task D4): Einstellungen unter #/play, danach eine freie Partie gegen Maia, bis man aus der Theorie ist.
  // Eigene Seite, bewusst ohne TrainPage: Gerüst und Stile folgen der Trainingsseite (drei Spalten, Sprechblase, rechte Karte).
  import { onDestroy, onMount, untrack } from 'svelte';
  import { Chess } from 'chess.js';
  import type { Key } from '@lichess-org/chessground/types';
  import { api, toApiError, type OpeningOverview, type Side, type TreeNode } from '../lib/api';
  import { START_FEN, de, dests, moveNo, promotionFor, tryMove, uciMove } from '../lib/chess';
  import { engine, fmtScore } from '../lib/engine';
  import { checkmateScore, endScore, type EndScore, engineMove, evaluate, mapLimit } from '../lib/play-eval';
  import { progress, recordGame, save } from '../lib/progress.svelte';
  import type { GameResultData } from '../lib/rating';
  import GameResult from '../components/GameResult.svelte';
  import ErrorNotice from '../components/ErrorNotice.svelte';
  import { play, preload, soundFor } from '../lib/sound';
  import { playApi } from '../lib/play-api';
  import { countOwn, deviatedBy, endReason, markOf, repertoireReplies, treeDepth, type EndReason } from '../lib/play-core';
  import type { Badge } from '../lib/shapes';
  import { MAX_PLIES, type BookLine, type FinishedGame, type MaiaStatus } from '../lib/play-types';
  import Board from '../components/Board.svelte';
  import EloSlider from '../components/EloSlider.svelte';
  import OpeningName from '../components/OpeningName.svelte';
  import { openAnalysis } from '../lib/analysis-game';
  import OpeningPicker from '../components/OpeningPicker.svelte';
  import PillTabs from '../components/PillTabs.svelte';

  /** Wertung (D5): Elo berechnen und speichern, Ergebnis anzeigen. Nur bei regulär beendeten Partien (nicht bei „Aufgeben“) und nur, wenn Stockfish die Endstellung bewerten konnte. */
  let rated = $state<GameResultData | null>(null);
  function onGameEnd(game: FinishedGame) {
    rated = evalFailed ? null : recordGame(game);
  }

  const BOOK = 'M8 4.2v8M8 4.2C6.8 3.5 5 3.4 3.5 3.8v7.6c1.5-.4 3.3-.3 4.5.4 1.2-.7 3-.8 4.5-.4V3.8C11 3.4 9.2 3.5 8 4.2z';

  // ---------- Einstellungen ----------
  const s = progress.settings;
  if (![0, 3, 6].includes(s.extraPlies)) s.extraPlies = 3;
  let side = $state<'w' | 'b' | 'r'>(s.playSide);
  let elo = $state(Math.min(2000, Math.max(1100, s.maiaElo)));
  let mode = $state<'free' | 'repertoire'>(s.maiaMode);
  let extra = $state(String(s.extraPlies));
  let selected = $state<string[]>([]);
  let openings = $state<OpeningOverview[]>([]);
  let loadedOpenings = $state(false);
  let status = $state<MaiaStatus | null>(null);
  let statusErr = $state('');

  $effect(() => {
    const v = { side, elo, mode, extra };
    untrack(() => {
      s.playSide = v.side;
      s.maiaElo = v.elo;
      s.maiaMode = v.mode;
      s.extraPlies = Number(v.extra);
      save();
    });
  });

  let poll: ReturnType<typeof setInterval> | undefined;
  async function refresh() {
    try {
      status = await playApi.status();
      statusErr = '';
      if (!status.available || status.ready) stopPoll();
    } catch (e) {
      statusErr = toApiError(e).message;
      stopPoll();
    }
  }
  function stopPoll() {
    if (poll) clearInterval(poll);
    poll = undefined;
  }

  function loadOpenings() {
    api
      .openings()
      .then((r) => {
        statusErr = '';
        openings = r.openings;
        const known = new Set(r.openings.filter((o) => o.variation_count > 0).map((o) => o.id));
        const start = s.playSelection.length ? s.playSelection : [...known];
        selected = start.filter((id) => known.has(id));
      })
      .catch((e) => (statusErr = toApiError(e).message))
      .finally(() => (loadedOpenings = true));
  }

  onMount(() => {
    preload();
    loadOpenings();
    // Modell im Hintergrund vorladen, damit der erste Zug nicht hängt
    refresh().then(() => {
      if (status?.available && !status.ready) {
        playApi.warmup();
        poll = setInterval(refresh, 1000);
      }
    });
  });

  // ---------- Partie ----------
  type Phase = 'setup' | 'play' | 'eval' | 'result';
  interface Cell {
    san: string;
    mark: 'rep' | 'book' | null;
  }
  let phase = $state<Phase>('setup');
  let g = new Chess();
  let fen = $state(START_FEN);
  let sans = $state<string[]>([]);
  let line = $state<BookLine | null>(null);
  let mySide = $state<Side>('w');
  let busy = $state(false);
  let error = $state('');
  let lastMove = $state<[Key, Key] | undefined>();
  let badge = $state<Badge | undefined>();
  let version = $state(0);
  let flipped = $state(false);
  let result = $state<FinishedGame | null>(null);
  let evalFailed = $state(false);
  let trees: { id: string; tree: TreeNode }[] = [];
  let token = 0; // wird bei Neustart/Aufgeben erhöht; ältere Antworten verfallen
  let usedOpening: string[] = [];

  const rating = () => progress.rating.overall.rating;
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const isMine = (ply: number) => (ply % 2 === 0) === (mySide === 'w');

  onDestroy(() => {
    token++;
    stopPoll();
    engine.stop();
  });

  async function startGame(ids: string[]) {
    s.playSelection = ids;
    save();
    const t = ++token;
    rated = null;
    mySide = side === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : side;
    flipped = false;
    g = new Chess();
    fen = START_FEN;
    sans = [];
    line = null;
    lastMove = undefined;
    badge = undefined;
    error = '';
    result = null;
    evalFailed = false;
    busy = true;
    usedOpening = ids;
    version++;
    phase = 'play';
    // Repertoire-Bäume der gewählten Openings dieser Seite
    const mine = openings.filter((o) => ids.includes(o.id) && o.side === mySide);
    const loaded = await Promise.all(
      mine.map((o) =>
        api
          .mixed(undefined, [o.id])
          .then((d) => ({ id: o.id, tree: d.trees[mySide] }))
          .catch(() => null),
      ),
    );
    if (t !== token) return;
    trees = loaded.filter((x): x is { id: string; tree: TreeNode } => !!x && x.tree.children.length > 0);
    if (g.turn() !== mySide) await opponentMove();
    else busy = false;
  }

  function onmove(from: Key, to: Key) {
    if (phase !== 'play' || busy || g.turn() !== mySide) {
      version++;
      return;
    }
    const m = tryMove(g, { from, to, promotion: promotionFor(g, from, to) });
    if (!m) {
      version++;
      return;
    }
    busy = true;
    afterMove(m, true);
  }

  async function afterMove(m: { san: string; from: string; to: string }, own: boolean) {
    const t = token;
    sans = [...sans, m.san];
    fen = g.fen();
    lastMove = [m.from as Key, m.to as Key];
    if (progress.settings.sound) play(soundFor(m.san, own));
    badge = undefined;
    let l: BookLine;
    try {
      l = await playApi.book(sans);
    } catch (e) {
      if (t === token) fail(toApiError(e).message);
      return;
    }
    if (t !== token) return;
    line = l;
    if (own) {
      const k = markOf(l, sans.length - 1);
      if (k) badge = { square: m.to, kind: k === 'rep' ? 'good' : 'book' };
    }
    const why = endReason(g, sans.length, l.theory_end, Number(extra));
    if (why) await finish(why);
    else if (own) await opponentMove();
    else busy = false;
  }

  function fail(msg: string) {
    error = msg;
    busy = false;
  }

  /** Legale Züge, nach denen die Stellung noch Buch ist (Rückfall vor Halbzug 10, wenn das Repertoire nichts mehr kennt). */
  async function bookCandidates(): Promise<string[]> {
    // Schon aus dem Buch heraus: kein Folgezug kann Buch sein, also keine Anfragen nötig
    if (line && !line.plies[sans.length - 1]?.in_book) return [];
    const cands = new Chess(g.fen()).moves({ verbose: true });
    const hits = await mapLimit(cands, 6, (m) =>
      playApi
        .book([...sans, m.san])
        .then((l) => l.plies[l.plies.length - 1])
        .catch(() => null),
    );
    const idx = cands.map((_, i) => i).filter((i) => hits[i]?.in_book);
    const rep = idx.filter((i) => hits[i]?.in_repertoire);
    return (rep.length ? rep : idx).map((i) => cands[i].from + cands[i].to + (cands[i].promotion ?? ''));
  }

  async function opponentMove() {
    const t = token;
    busy = true;
    error = '';
    const minPly = status?.min_ply ?? 10;
    try {
      const reps = repertoireReplies(trees.map((x) => x.tree), sans).map((r) => r.uci);
      let restrict: string[] | undefined;
      if ((sans.length < minPly || mode === 'repertoire') && reps.length) restrict = reps;
      else if (sans.length < minPly) restrict = await bookCandidates();
      const [mv] = await Promise.all([
        playApi.move({ fen: g.fen(), elo, elo_self: rating(), restrict: restrict?.length ? restrict : undefined }),
        sleep(400 + Math.random() * 800),
      ]);
      if (t !== token) return;
      let uci = mv.uci;
      if (!uci) {
        // Weder Maia noch Buch haben einen Zug: bester Zug der Browser-Engine, zuletzt ein legaler Zug
        uci = await engineMove(engine, g.fen());
        if (t !== token) return;
        if (!uci) {
          const all = g.moves({ verbose: true });
          const r = all[Math.floor(Math.random() * all.length)];
          uci = r.from + r.to + (r.promotion ?? '');
        }
      }
      const m = uciMove(g, uci);
      if (!m) return fail('Der Gegner hat einen unerlaubten Zug geliefert.');
      await afterMove(m, false);
    } catch (e) {
      if (t === token) fail(toApiError(e).message);
    }
  }

  async function finish(why: EndReason) {
    const t = token;
    phase = 'eval';
    busy = true;
    let score: EndScore = { cpEnd: 0 };
    if (why === 'mate') score = checkmateScore(g.turn(), mySide); // der Spieler am Zug ist matt
    else if (why !== 'draw') {
      const best = await evaluate(engine, fen, { depth: 18, movetime: 4000 });
      if (best) score = endScore(best.score, mySide);
      else evalFailed = true; // Zeitüberschreitung oder Engine fehlt: Partie wird nicht gewertet
    }
    if (t !== token) return;
    const l = line!;
    // Repertoire-Opening, in dem die meisten eigenen Züge liefen (mindestens 3)
    let best: { id: string; n: number } | undefined;
    for (const x of trees) {
      const n = treeDepth(x.tree, sans, isMine);
      if (n >= 3 && (!best || n > best.n)) best = { id: x.id, n };
    }
    const done: FinishedGame = {
      date: new Date().toISOString(),
      side: mySide,
      eloOpp: elo,
      moves: [...sans],
      theoryEnd: l.theory_end,
      deviatedBy: deviatedBy(l.theory_end, mySide),
      cpEnd: score.cpEnd,
      mate: score.mate,
      ...countOwn(l, sans, mySide),
      openingId: best?.id,
      reason: why,
    };
    result = done;
    phase = 'result';
    busy = false;
    if (progress.settings.sound) play('done');
    onGameEnd(done);
  }

  function resign() {
    token++;
    engine.stop();
    busy = false;
    phase = 'setup';
  }
  function again() {
    token++;
    engine.stop();
    rated = null;
    startGame(usedOpening);
  }
  function retry() {
    if (sans.length && isMine(sans.length - 1)) opponentMove();
    else if (!sans.length && mySide === 'b') opponentMove();
    else startGame(usedOpening);
  }

  // ---------- Anzeige ----------
  const myColor = $derived(mySide === 'w' ? 'white' : 'black');
  const turnColor = $derived(fen.split(' ')[1] === 'w' ? 'white' : 'black');
  const myTurn = $derived(phase === 'play' && !busy && turnColor === myColor);
  const board = $derived.by(() => {
    const gg = new Chess(fen);
    return {
      fen,
      turnColor: turnColor as 'white' | 'black',
      movable: myTurn ? (myColor as 'white' | 'black') : undefined,
      dests: myTurn ? dests(gg) : new Map<Key, Key[]>(),
      lastMove,
      check: gg.inCheck(),
      badge,
      version,
      premove: false,
    };
  });
  const rows = $derived.by(() => {
    const out: { no: number; w?: Cell; b?: Cell }[] = [];
    sans.forEach((san, i) => {
      const cell: Cell = { san: de(san), mark: isMine(i) ? markOf(line, i) : null };
      if (i % 2 === 0) out.push({ no: i / 2 + 1, w: cell });
      else if (out.length && !out[out.length - 1].b && out[out.length - 1].no === (i + 1) / 2) out[out.length - 1].b = cell;
      else out.push({ no: (i + 1) / 2, b: cell });
    });
    return out;
  });
  const nameOfOpening = (id: string) => openings.find((o) => o.id === id)?.name ?? id;
  function analyse() {
    if (!result) return;
    openAnalysis({ moves: result.moves, side: result.side, title: `Gegen Maia, ${result.eloOpp}`, startPly: result.theoryEnd ?? undefined });
  }

  function reasonText(r?: EndReason) {
    return r === 'theory' ? 'Die Theorie ist zu Ende.' : r === 'mate' ? 'Matt.' : r === 'draw' ? 'Remis.' : r === 'limit' ? `Nach ${MAX_PLIES} Halbzügen beendet.` : '';
  }
  const coach = $derived.by(() => {
    if (error) return { kind: 'bad', title: 'Fehler', text: error };
    if (phase === 'eval') return { kind: 'info', title: 'Stellung wird bewertet …', text: '' };
    if (phase === 'result') return { kind: 'done', title: 'Partie beendet', text: reasonText(result?.reason) };
    if (!sans.length) return { kind: 'info', title: busy ? 'Gegner beginnt …' : 'Du beginnst', text: '' };
    const i = sans.length - 1;
    if (isMine(i)) {
      const k = markOf(line, i);
      return { kind: k === 'rep' ? 'good' : 'info', title: de(sans[i]), text: k === 'rep' ? 'Repertoire-Zug' : k === 'book' ? 'Buchzug' : 'Kein Buchzug' };
    }
    return { kind: 'info', title: busy ? 'Gegner denkt …' : de(sans[i]), text: busy ? '' : 'Du bist am Zug' };
  });
  const ICON: Record<string, string> = {
    good: 'M4.5 8.2l2.3 2.3 4.7-4.9',
    bad: 'M5.3 5.3l5.4 5.4M10.7 5.3l-5.4 5.4',
    info: 'M8 7.4v4M8 4.9v.1',
    done: 'M8 3.6l1.3 2.8 3 .4-2.2 2.1.6 3L8 10.4l-2.7 1.5.6-3-2.2-2.1 3-.4z',
  };
  const NAV = {
    flip: 'M5 3v10M2.75 10.75 5 13l2.25-2.25M11 13V3M8.75 5.25 11 3l2.25 2.25',
    soundOn: 'M2.5 6.25h2.25L8 3.5v9L4.75 9.75H2.5zM10.75 5.75a3.25 3.25 0 0 1 0 4.5M12.5 4a5.75 5.75 0 0 1 0 8',
    soundOff: 'M2.5 6.25h2.25L8 3.5v9L4.75 9.75H2.5zM10.5 6.25l3.5 3.5M14 6.25l-3.5 3.5',
  };
  const theoryText = $derived.by(() => {
    const r = result;
    if (!r) return '';
    if (r.theoryEnd === null) return 'Die ganze Partie war Theorie.';
    return `Theorie verlassen mit ${moveNo(r.theoryEnd)}${de(r.moves[r.theoryEnd])} (${r.deviatedBy === 'me' ? 'du' : 'Gegner'}).`;
  });
  const startDisabled = $derived(!status?.available);
  const loadingModel = $derived(!!status?.available && !status.ready);
  const pickable = $derived(openings.filter((o) => o.variation_count > 0 && selected.includes(o.id)));
  const pickIds = $derived(pickable.map((o) => o.id));
  const pickCount = $derived(pickable.length);
  const pickVars = $derived(pickable.reduce((n, o) => n + o.variation_count, 0));
  const modeText = $derived(mode === 'repertoire' ? 'bleibt im Repertoire' : 'spielt frei wie ein Mensch');
</script>

{#if phase === 'setup'}
  <div class="setup">
    <h1 class="sr">Gegen Maia</h1>

    {#if statusErr}
      <ErrorNotice text={statusErr} onretry={() => { statusErr = ''; loadOpenings(); refresh(); }} />
    {:else if status && !status.available}
      <div class="note" role="status">
        <p><strong>Maia ist nicht verfügbar.</strong> {status.reason}</p>
        <p><button type="button" class="retry" onclick={refresh}>Nochmal</button></p>
      </div>
    {:else if loadingModel}
      <p class="load" role="status"><span class="spin" aria-hidden="true"></span> Maia wird geladen{status?.loading ? ' (beim ersten Mal lädt das Modell, ca. 280 MB)' : ''} …</p>
    {/if}

    <div class="cols">
      <section class="rep" aria-label="Dein Repertoire">
        <h2 class="rep-h">Dein Repertoire</h2>
        {#if !loadedOpenings}
          <div class="skel" style:height="10rem" aria-hidden="true"></div>
        {:else}
          <OpeningPicker pane {openings} bind:selected starts={[]} />
        {/if}
      </section>

      <section class="opts" aria-label="Einstellungen">
        <div class="optlist">
          <h2 class="rep-h">Partie</h2>
          <div class="opt">
            <h2>Deine Seite</h2>
            <PillTabs full label="Seite" bind:value={side} options={[{ value: 'w', label: 'Weiß' }, { value: 'b', label: 'Schwarz' }, { value: 'r', label: 'Zufall' }]} />
          </div>
          <div class="opt">
            <h2>Nach der Theorie weiterspielen</h2>
            <PillTabs full label="Halbzüge nach der Theorie" bind:value={extra} options={[{ value: '0', label: '0 Züge' }, { value: '3', label: '3 Züge' }, { value: '6', label: '6 Züge' }]} />
          </div>
          <div class="opt" title="Frei: spielt wie ein Mensch. Repertoire: bleibt in deinem Repertoire.">
            <h2>Gegner</h2>
            <PillTabs full label="Gegner" bind:value={mode} options={[{ value: 'free', label: 'Frei' }, { value: 'repertoire', label: 'Repertoire' }]} />
          </div>
          <div class="opt">
            <h2 class="strength"><span>Stärke des Gegners</span><span class="num elo">{elo}</span></h2>
            <EloSlider bind:value={elo} min={status?.elo_min ?? 1100} max={status?.elo_max ?? 2000} />
          </div>
        </div>
        <div class="start">
          <p class="count" aria-live="polite"><strong>{pickCount} {pickCount === 1 ? 'Opening' : 'Openings'}</strong> · {pickVars} {pickVars === 1 ? 'Variation' : 'Variationen'}</p>
          <button type="button" class="pri" disabled={pickCount === 0 || startDisabled} onclick={() => startGame(pickIds)}>Partie starten</button>
        </div>
      </section>
    </div>
  </div>
{:else}
  <div class="wrap">
   <div class="grid">
    <aside class="left">
      <p class="who"><span class="piece" aria-hidden="true">{mySide === 'w' ? '♔' : '♚'}</span> Du spielst {mySide === 'w' ? 'Weiß' : 'Schwarz'}</p>
      <h2 class="title">Gegen Maia, {elo}</h2>
      <p class="intro">Der Gegner {modeText}. Keine Hilfen: Nach jedem Zug zeigt nur ein Symbol, ob er Theorie war.</p>
      <ul class="legend">
        <li><span class="lg good"><svg viewBox="0 0 16 16"><path d={ICON.good} /></svg></span> Repertoire-Zug</li>
        <li><span class="lg"><svg viewBox="0 0 16 16"><path d={BOOK} /></svg></span> anderer Buchzug</li>
      </ul>
      {#if phase === 'result' && rated}
        <div aria-live="polite"><GameResult result={rated} openingName={rated.perOpening ? nameOfOpening(rated.perOpening.id) : undefined} onAnalyse={analyse} /></div>
      {:else if phase === 'result' && result}
        <div class="res" aria-live="polite">
          <h3>Ergebnis</h3>
          <dl>
            <dt>Stellung am Ende</dt>
            <dd>{#if evalFailed}Stellung nicht bewertet <span class="mute">Partie zählt nicht für die Elo</span>{:else}{fmtScore({ cp: result.cpEnd })} <span class="mute">aus deiner Sicht</span>{/if}</dd>
            <dt>Buchzüge</dt>
            <dd>{result.ownBookMoves} von {result.ownMovesUntilTheoryEnd} <span class="mute">davon {result.ownRepertoireMoves} im Repertoire</span></dd>
          </dl>
          <p>{theoryText}</p>
          <p><button class="pri" onclick={analyse}>Zur Analyse</button></p>
        </div>
      {/if}
    </aside>

    <div class="center">
      <div class="coach {coach.kind}" aria-live="polite">
        <span class="ico" aria-hidden="true"><svg viewBox="0 0 16 16"><path d={ICON[coach.kind]} /></svg></span>
        <div class="txt"><p><b>{coach.title}</b>{#if coach.text}<span class="lead">{coach.text}</span>{/if}</p></div>
        {#if error}<button class="retry" onclick={retry}>Nochmal versuchen</button>{/if}
      </div>
      <div class="bwrap">
        <Board {...board} orientation={flipped ? (mySide === 'w' ? 'black' : 'white') : myColor} {onmove} />
      </div>
    </div>

    <section class="right">
      <div class="card">
        <div class="panelin">
          <header class="phead">
            <div class="pline">
              <span class="plabel">Eröffnung</span>
              <span class="pcount">{Math.ceil(sans.length / 2)}. Zug</span>
            </div>
            <OpeningName moves={sans} ply={sans.length} />
          </header>
          <div class="scroll">
            <ol class="mtable" aria-label="Gespielte Züge">
              {#each rows as r}
                <li>
                  <span class="no">{r.no}.</span>
                  {#each [r.w, r.b] as m}
                    {#if m}
                      <span class="mv">
                        {m.san}
                        {#if m.mark === 'rep'}<svg class="mk good" viewBox="0 0 16 16" aria-label="Repertoire-Zug"><path d={ICON.good} /></svg>
                        {:else if m.mark === 'book'}<svg class="mk book" viewBox="0 0 16 16" aria-label="Buchzug"><path d={BOOK} /></svg>{/if}
                      </span>
                    {:else}
                      <span class="mv empty">{r === rows[0] && !r.w ? '…' : ''}</span>
                    {/if}
                  {/each}
                </li>
              {:else}
                <li class="none"><span class="no">1.</span><span class="wait">{turnColor === 'white' ? 'Weiß beginnt' : 'Schwarz am Zug'}</span></li>
              {/each}
            </ol>
          </div>
        </div>
        <div class="navbar" role="toolbar" aria-label="Brett">
          <button class="ib" aria-label="Brett drehen" title="Brett drehen" onclick={() => (flipped = !flipped)}><svg viewBox="0 0 16 16"><path d={NAV.flip} /></svg></button>
          <button class="ib" aria-label={progress.settings.sound ? 'Ton aus' : 'Ton an'} title={progress.settings.sound ? 'Ton aus' : 'Ton an'} aria-pressed={progress.settings.sound} onclick={() => { progress.settings.sound = !progress.settings.sound; save(); if (progress.settings.sound) play('move'); }}><svg viewBox="0 0 16 16"><path d={progress.settings.sound ? NAV.soundOn : NAV.soundOff} /></svg></button>
        </div>
        <footer class="actions">
          {#if phase === 'result'}
            <button class="pri" onclick={again}>Nochmal</button>
            <button onclick={() => (phase = 'setup')}>Einstellungen</button>
          {:else}
            <button class="ghost" onclick={resign} disabled={phase === 'eval'}>Aufgeben</button>
          {/if}
        </footer>
      </div>
    </section>
   </div>
  </div>
{/if}

<style>
  .note {
    margin: 0 0 1.5rem;
    padding: 1rem 1.25rem;
    border-radius: var(--r-md);
    background: var(--panel);
    border: 1px solid var(--line);
  }
  .note p {
    margin: 0 0 0.375rem;
  }
  .note p:last-child {
    margin: 0;
    color: var(--mute);
  }
  .load {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    margin: 0 0 1.5rem;
    color: var(--mute);
  }
  .spin {
    width: 1rem;
    height: 1rem;
    border-radius: 50%;
    border: 2px solid var(--line);
    border-top-color: var(--acc);
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin {
    to {
      rotate: 360deg;
    }
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  /* Einrichtung: links Repertoire (innen scrollend), rechts die Karte „Partie“ mit Einstellungen und Start */
  .setup {
    display: flex;
    flex-direction: column;
    gap: var(--s-4);
    min-width: 0;
    min-height: 0;
  }
  .cols {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--s-5);
  }
  .opts {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: var(--s-5);
    min-width: 0;
    min-height: 0;
    padding: var(--s-5);
    border-radius: var(--r-lg);
    background: var(--panel);
  }
  .optlist {
    display: flex;
    flex-direction: column;
    gap: var(--s-5);
    min-width: 0;
  }
  /* Größere Segment-Schalter in den Einstellungen */
  .opts :global(.tabs.full button) {
    height: 2.5rem;
    font-size: var(--t-m);
  }
  /* Auswahl und Start unten in der Karte „Partie“ */
  .start {
    display: flex;
    flex-direction: column;
    gap: var(--s-3);
    min-width: 0;
    padding-top: var(--s-5);
    border-top: 1px solid var(--line);
  }
  .start .count {
    margin: 0;
    color: var(--mute);
  }
  .start .count strong {
    color: var(--ink);
  }
  .start .pri {
    justify-content: center;
    min-height: 3rem;
    font-size: var(--t-m);
  }
  .opts .rep-h {
    margin: 0;
  }
  /* Lange Opening-Namen umbrechen statt abschneiden */
  .rep :global(.pane .name) {
    white-space: normal;
    overflow: visible;
  }
  .opt {
    min-width: 0;
  }
  .opt h2 {
    margin: 0 0 var(--s-2);
    font: 600 var(--fs-base) var(--font);
    letter-spacing: 0;
    color: var(--mute);
  }
  .opt h2.strength {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--s-3);
  }
  .strength .elo {
    font: 700 var(--fs-xl) / 1 var(--font-head);
    color: var(--ink);
  }
  .rep {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
  }
  .rep-h {
    margin: 0 0 var(--s-3);
    font-size: var(--fs-xl);
  }
  @media (min-width: 1024px) {
    :global(.band.wide:has(> .setup)),
    :global(.band.wide:has(> .wrap)) {
      display: flex;
      flex-direction: column;
      height: 100%;
      box-sizing: border-box;
      padding-bottom: var(--s-4);
    }
    .setup {
      flex: 1;
    }
    .cols {
      grid-template-columns: minmax(0, 1fr) minmax(18rem, 21rem);
      grid-template-rows: minmax(0, 1fr);
    }
    .rep :global(.cols) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  /* Partie: Gerüst wie die Trainingsseite; Brettgröße aus dem Container, nicht aus 100dvh */
  .wrap {
    --side: clamp(15rem, 22vw, 23rem);
    --side-r: clamp(17rem, 24vw, 26rem);
    --gap: clamp(1rem, 2vw, 2rem);
    --coach: 4rem;
    --bs: max(18rem, min(calc(100dvh - 12rem), calc(100vw - var(--side) - var(--side-r) - 2 * var(--gap) - 8vw - 1.5rem)));
    min-width: 0;
    min-height: 0;
  }
  .grid {
    display: grid;
    grid-template-columns: var(--side) var(--bs) var(--side-r);
    justify-content: center;
    grid-template-areas: 'left center right';
    gap: var(--gap);
    align-items: stretch;
    min-width: 0;
  }
  .left {
    grid-area: left;
    padding: var(--s-5);
    border-radius: var(--r-lg);
    background: var(--panel);
    min-width: 0;
    min-height: 0;
    overflow-y: auto;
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
  @media (min-width: 1024px) {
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
  .bwrap {
    border-radius: 0 0 var(--r-sm) var(--r-sm);
    overflow: hidden;
  }
  .who {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0 0 0.5rem;
    font-size: var(--fs-md);
    color: var(--mute);
  }
  .piece {
    font-size: var(--fs-xl);
    line-height: 1;
    color: var(--ink);
  }
  .title {
    font-size: clamp(1.5rem, 1.9vw, 1.875rem);
    line-height: 1.15;
    margin: 0.5rem 0 0.25rem;
  }
  .intro {
    margin: 0 0 1rem;
    color: var(--mute);
    font-size: var(--fs-base);
  }
  .legend {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.5rem;
    font-size: var(--fs-base);
  }
  .legend li {
    display: flex;
    align-items: center;
    gap: 0.625rem;
  }
  .lg {
    display: grid;
    place-items: center;
    width: 1.375rem;
    height: 1.375rem;
    border-radius: 50%;
    background: var(--badge-book);
  }
  .lg.good {
    background: var(--badge-good);
  }
  .lg svg {
    width: 0.875rem;
    height: 0.875rem;
    fill: none;
    stroke: var(--badge-ink);
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .res {
    margin-top: 1.5rem;
    padding-top: 1.25rem;
    border-top: 1px solid var(--line);
  }
  .res h3 {
    margin: 0 0 0.625rem;
    font-size: var(--fs-lg);
  }
  .res dl {
    display: grid;
    gap: 0.125rem;
    margin: 0 0 0.75rem;
  }
  .res dt {
    color: var(--mute);
    font-size: var(--fs-sm);
    margin-top: 0.5rem;
  }
  .res dd {
    margin: 0;
    font-weight: 600;
    font-size: var(--fs-lg);
    font-variant-numeric: tabular-nums;
  }
  .res p {
    margin: 0;
  }
  .mute {
    color: var(--mute);
    font-weight: 400;
    font-size: var(--fs-sm);
  }

  /* Sprechblase über dem Brett */
  .coach {
    display: flex;
    gap: 0.75rem;
    align-items: center;
    height: var(--coach);
    box-sizing: border-box;
    overflow-y: auto;
    padding: 0.5rem 0.875rem;
    border-radius: var(--r-md) var(--r-md) 0 0;
    background: var(--panel);
    line-height: 1.3;
  }
  .coach.good,
  .coach.done {
    background: color-mix(in srgb, var(--badge-good) 22%, var(--bg));
  }
  .coach.bad {
    background: color-mix(in srgb, var(--badge-bad) 16%, var(--bg));
  }
  .ico {
    flex: none;
    display: grid;
    place-items: center;
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    background: var(--mute);
  }
  .ico svg {
    width: 1rem;
    height: 1rem;
    fill: none;
    stroke: var(--badge-ink);
    stroke-width: 1.9;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .good .ico,
  .done .ico {
    background: var(--badge-good);
  }
  .bad .ico {
    background: var(--badge-bad);
  }
  .txt p {
    margin: 0;
  }
  .txt b {
    margin-right: 0.5rem;
  }
  .txt .lead {
    color: var(--mute);
  }
  .retry {
    margin-left: auto;
    min-height: 2.25rem;
    flex: none;
  }

  /* Rechte Karte */
  .card {
    display: flex;
    flex-direction: column;
    height: 100%;
    contain: size;
    background: var(--panel);
    border-radius: var(--r-lg);
    overflow: hidden;
  }
  .panelin {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
  .phead {
    display: grid;
    gap: 0.375rem;
    padding: 0.875rem 1rem 0.375rem;
    border-bottom: 1px solid var(--line);
  }
  .pline {
    display: flex;
    justify-content: space-between;
    font-size: var(--fs-sm);
    color: var(--mute);
  }
  .pcount {
    font-weight: 600;
    color: var(--ink);
    font-variant-numeric: tabular-nums;
  }
  .scroll {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 0.375rem 0.5rem;
  }
  .mtable {
    list-style: none;
    margin: 0;
    padding: 0;
    font-variant-numeric: tabular-nums;
  }
  .mtable li {
    display: grid;
    grid-template-columns: 2.5rem 1fr 1fr;
    align-items: center;
    min-height: 2.5rem;
    font-size: var(--fs-lg);
  }
  .mtable li.none {
    grid-template-columns: 2.5rem 1fr;
    color: var(--mute);
    font-size: var(--fs-md);
  }
  .mtable .no {
    color: var(--mute);
    padding-left: 0.625rem;
    font-size: var(--fs-sm);
  }
  .mtable .mv {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.1875rem 0.5rem;
    font-weight: 600;
  }
  .mk {
    width: 1rem;
    height: 1rem;
    fill: none;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .mk.good {
    stroke: var(--badge-good);
  }
  .mk.book {
    stroke: var(--mute);
  }
  .navbar {
    display: flex;
    gap: 0.25rem;
    padding: 0.375rem;
    border-top: 1px solid var(--line);
  }
  .ib {
    flex: 1;
    justify-content: center;
    min-height: 2.5rem;
    padding: 0;
    border-radius: var(--r-md);
    border-color: transparent;
    background: none;
    box-shadow: none;
  }
  .ib:hover:not(:disabled) {
    background: color-mix(in srgb, var(--ink) 8%, transparent);
    border-color: transparent;
  }
  .ib svg {
    width: 1.125rem;
    height: 1.125rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .actions {
    display: grid;
    gap: 0.625rem;
    padding: 0.375rem 0.75rem 0.75rem;
  }
  .actions button {
    justify-content: center;
  }
  .actions button {
    min-height: 2.75rem;
  }
  button.ghost {
    background: none;
  }
  @media (max-width: 1100px) {
    .card {
      contain: none;
      height: auto;
    }
    .scroll {
      max-height: 30vh;
    }
  }
</style>
