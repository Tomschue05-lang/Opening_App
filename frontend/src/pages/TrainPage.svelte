<script lang="ts">
  import type { PromotionPiece } from '../lib/promotion';
  // Training einer Variation oder gemischt, danach Zusammenfassung und Analyse.
  import { onDestroy, untrack } from 'svelte';
  import { Chess } from 'chess.js';
  import type { Key } from '@lichess-org/chessground/types';
  import Board from '../components/Board.svelte';
  import ErrorNotice from '../components/ErrorNotice.svelte';
  import EvalBar from '../components/EvalBar.svelte';
  import AnalysisPanel from '../components/AnalysisPanel.svelte';
  import ConceptPanel from '../components/ConceptPanel.svelte';
  import NeighborList from '../components/NeighborList.svelte';
  import HelpDialog from '../components/HelpDialog.svelte';
  import PerfectProgress from '../components/PerfectProgress.svelte';
  import PillTabs from '../components/PillTabs.svelte';
  import OpeningName from '../components/OpeningName.svelte';
  import ChatPanel from '../components/ChatPanel.svelte';
  import CoachBubble from '../components/CoachBubble.svelte';
  import MoveTable, { type MoveRow } from '../components/MoveTable.svelte';
  import BoardNav from '../components/BoardNav.svelte';
  import SideCard from '../components/SideCard.svelte';
  import CardHead from '../components/CardHead.svelte';
  import { chatContext } from '../lib/chat';
  import {
    api,
    ApiError,
    toApiError,
    variationTree,
    type MixedData,
    type Opening,
    type Side,
    type Summary,
    type Variation,
  } from '../lib/api';
  import { de, dests } from '../lib/chess';
  import { loadOpening, loadOverview } from '../lib/opening-cache';
  import { engine, type Score } from '../lib/engine';
  import { requestWrongMove } from '../lib/wrong-move';
  import { Trainer } from '../lib/trainer.svelte';
  import { AnalysisBoard } from '../lib/analysis.svelte';
  import { lastSeen, progress, record, save, variationPath } from '../lib/progress.svelte';
  import { navigate } from '../lib/router.svelte';
  import { plyLabel, weakPlies, weakStart } from '../lib/progress-core';
  import {
    advanceStep,
    buildSession,
    currentStep,
    noteLearned,
    orderedLines,
    pickNew,
    progressOf,
    remainingToday,
    type LearnItem,
    type LearnSession,
  } from '../lib/learn-core';
  import { isNeverPlayed } from '../lib/progress-core';
  import { endSession, inSession, nextInSession, sessionInfo } from '../lib/weak-session';
  import { concise, KIND_COLOR, type Shape } from '../lib/shapes';
  import { checkGuess, parseQuiz } from '../lib/quiz-core';
  import { play, preload, soundFor } from '../lib/sound';
  import { isEditableTarget, shortcutFor, type ShortcutAction, type ShortcutContext } from '../lib/shortcuts';
  import {
    dotStates,
    finishAttempt,
    isComplete,
    loadSession,
    openSession,
    pause,
    pickNext,
    position,
    restartSession,
    saveSession,
    selectionKey,
    summaryText,
    type PerfectSession,
  } from '../lib/perfect-core';
  import { streakLine, streakWrong } from '../lib/streak.svelte';
  import { variationTitle } from '../lib/variation-title';

  let {
    openingId: openingIdProp,
    openingIds,
    variationId: variationIdProp,
    mixed = false,
    watch: watchProp = false,
    ab,
    perfect,
    learn = false,
  }: {
    openingId?: string;
    openingIds?: string[];
    variationId?: string;
    mixed?: boolean;
    watch?: boolean;
    ab?: number;
    perfect?: string[];
    learn?: boolean;
  } = $props();

  // Neu lernen (#/lernen): nächste neue Linien als Ansehen, Üben, am Ende gemischte Abschluss-Runde; der Schritt ersetzt die Route-Parameter
  let lq = $state<LearnSession | null>(null);
  let lReady = $state(false);
  let lCount = $state(0);
  const lStep = $derived(learn && lq ? currentStep(lq) : null);
  const lProg = $derived(learn && lq ? progressOf(lq) : null);
  const watch = $derived(learn ? lStep?.phase === 'watch' : watchProp);
  const review = $derived(lStep?.phase === 'recap');
  const openingId = $derived(learn ? lStep?.opening : openingIdProp);
  const variationId = $derived(learn ? lStep?.variation : variationIdProp);
  const learnEnd = $derived(learn && lReady && !lStep);

  let error = $state('');
  let reload = $state(0); // Zähler: „Nochmal“ lädt die Daten neu
  $effect(() => {
    if (!learn) return;
    untrack(async () => {
      try {
        const ids = openingIdProp ? [openingIdProp] : (await loadOverview()).openings.map((o) => o.id);
        // Nur so viele Openings laden, bis die neuen Linien für heute feststehen
        const left = remainingToday(progress);
        const picked: LearnItem[] = [];
        for (const id of ids) {
          if (picked.length >= left) break;
          picked.push(...pickNew(progress, orderedLines(await loadOpening(id))).slice(0, left - picked.length));
        }
        lCount = picked.length;
        lq = picked.length ? buildSession(picked) : null;
      } catch (e) {
        error = String(e);
      }
      lReady = true;
    });
  });
  let opening = $state<Opening | null>(null);
  let mixedData = $state<MixedData | null>(null);
  let openingNames = $state<Record<string, string>>({});
  let variation = $state<Variation | null>(null);
  let trainer = $state<Trainer | null>(null);
  let ana = $state<AnalysisBoard | null>(null);
  const reviewHidden = $derived(review && trainer?.phase !== 'done'); // Titel und Opening bleiben bis zum Ende verborgen
  let mode = $state<'train' | 'analysis'>('train');
  // Plan-Quiz (C6): am Ende einer Linie zuerst den Plan als Pfeil zeichnen, dann zeigt die App ihn
  let quizState = $state<'ask' | 'right' | 'shown'>('ask');
  let quizWrong = $state(false);
  let quizGuess = $state<Shape[]>([]); // selbst gezeichnete Pfeile (an das Brett gebunden)
  const quiz = $derived(parseQuiz(variation?.quiz));
  const quizActive = $derived(
    !!quiz && quizState === 'ask' && trainer?.phase === 'done' && mode === 'train' && !watch && !perfect && !review && !mixed,
  );
  // Plan-Quiz offen oder noch nicht dran: Pläne links bleiben verborgen, sonst verraten sie die Lösung
  const hidePlans = $derived(
    !!quiz && mode === 'train' && !watch && !perfect && !review && !mixed && (trainer?.phase === 'play' || quizState === 'ask'),
  );
  const quizShapes = $derived(quiz && quizState !== 'ask' ? quiz.solution : null);
  let flipped = $state(false);
  let score = $state<Score | undefined>();
  let engineReady = $state(engine.isReady);
  let engineFailed = $state(engine.failed);
  // Perfektionieren (C2), Logik weiter unten
  let pItems = $state<Variation[]>([]);
  let pNames = $state<Record<string, string>>({});
  let pIds = $state<string[]>([]); // aufgelöste Auswahl (leere Route = alle Openings)
  let pSession = $state<PerfectSession | null>(null);
  let pCur = $state<Variation | null>(null);
  /** Keine Hilfen: Perfektionieren läuft (Versuch und Ergebnis). Ohne Tipps, Kommentare, Pfeile, Bewertungsleiste und KI-Chat; die Analyse danach ist frei. */
  const noAssist = $derived(!!perfect && mode === 'train');

  /** Bewertungsleiste: nach Einstellung; beim Perfektionieren immer aus (gegen Maia gibt es sie nicht). */
  const evalOn = $derived(!perfect && progress.settings.showEval);

  const offStatus = engine.onStatus(() => {
    engineReady = engine.isReady;
    engineFailed = engine.failed;
  });

  onDestroy(() => {
    offStatus();
    trainer?.destroy();
    engine.stop();
  });

  // Daten laden, sobald sich die Route ändert
  $effect(() => {
    const [oid, vid, mx, oids, pids] = [openingId, variationId, mixed, openingIds, perfect];
    void reload;
    void (lq?.idx ?? 0); // neuer Schritt beim Neu-Lernen: Linie neu aufbauen
    error = '';
    (async () => {
      try {
        if (mx) {
          mixedData = await api.mixed(oid, oids);
          opening = oid ? await loadOpening(oid) : null;
          if (oids) openingNames = Object.fromEntries(Object.values(mixedData.variations).map((v) => [v.opening, v.opening_name]));
          newMixedRound();
        } else if (oid && vid) {
          opening = await loadOpening(oid);
          const v = opening.variations.find((x) => x.id === vid);
          if (!v) throw new ApiError(404, '', 'Diese Linie gibt es nicht.');
          startVariation(v);
        } else if (pids) {
          await startPerfectSession(pids);
        }
      } catch (e) {
        const ae = toApiError(e);
        error = ae.kind === 'not_found' ? 'Das gibt es nicht (mehr).' : ae.message;
      }
    })();
  });

  function startTrainer(t: Trainer) {
    trainer?.destroy();
    engine.stop();
    trainer = t;
    ana = null;
    mode = 'train';
    flipped = t.side === 'b';
    score = undefined;
    ideaShapes = null; // festgehaltene Plan-Pfeile der vorigen Linie nicht mitnehmen
  }

  function startVariation(v: Variation) {
    variation = v;
    quizState = 'ask';
    quizWrong = false;
    quizGuess = [];
    startTrainer(
      new Trainer(variationTree(v), {
        side: v.side,
        mixed: false,
        start: ab !== undefined ? Math.min(weakStart(ab), v.moves.length - 1) : v.start,
        bothSides: () => progress.settings.bothSides,
      }),
    );
    if (watch) trainer?.destroy(); // Ansehen: der Trainer liefert nur Seite und Brett, er spielt nicht mit
  }

  function newMixedRound() {
    if (!mixedData) return;
    const { w, b } = mixedData.counts;
    if (w + b === 0) {
      error = 'Keine Variationen vorhanden.';
      return;
    }
    const side: Side = Math.random() * (w + b) < w ? 'w' : 'b';
    variation = null;
    startTrainer(new Trainer(mixedData.trees[side], { side, mixed: true, bothSides: () => progress.settings.bothSides }));
  }

  // Bewertungsleiste im Training
  function trainEval(fen: string) {
    const c = engine.cached(fen);
    if (c?.lines[0]) score = c.lines[0].score;
    engine.analyse(fen, { multipv: 1, depth: 16, movetime: 1200 }, (r) => {
      const now = watch ? viewPos?.fen : trainer?.fen;
      if (now === fen && mode === 'train' && r.lines[0]) score = r.lines[0].score;
    });
  }
  $effect(() => {
    if (!trainer || mode !== 'train' || !evalOn) return;
    const fen = watch ? (viewPos?.fen ?? trainer.fen) : trainer.fen;
    untrack(() => trainEval(fen));
  });

  // Falscher Zug ohne gepflegte Alternative: Stockfish rechnet kurz nach und erklärt ihn (I4).
  // Perfektionieren bekommt keine (der Trainer meldet dort keinen); ohne Engine bleibt das bisherige Feedback.
  $effect(() => {
    const t = trainer;
    const w = t?.wrong;
    if (!t || !w || mode !== 'train' || perfect || watch || engineFailed) return;
    untrack(() =>
      requestWrongMove(w.fen, w.uci, w.ref).then((r) => {
        if (r) t.explainWrong(w.id, r);
        // Die kurzen Suchen haben die Bewertungsleiste unterbrochen
        if (trainer === t && evalOn && mode === 'train' && t.fen === w.fen && !engine.cached(w.fen)) trainEval(w.fen);
      }),
    );
  });

  // Bewertungsleiste in der Analyse
  $effect(() => {
    if (mode === 'analysis' && ana?.result?.lines[0]) score = ana.result.lines[0].score;
  });

  // Quiz bewerten: der zuletzt gezeichnete Pfeil wird grün (richtig) oder rot (falsch)
  $effect(() => {
    if (!quizActive || !quiz) return;
    const res = checkGuess(quizGuess, quiz.solution);
    if (res === 'none') return;
    untrack(() => {
      if (res === 'right') {
        quizState = 'right';
        quizWrong = false;
        quizGuess = [];
      } else {
        const last = [...quizGuess].reverse().find((g) => g.dest)!;
        if (!quizWrong) play('wrong');
        quizWrong = true;
        if (quizGuess.length !== 1 || quizGuess[0].color !== 'red') quizGuess = [{ ...last, color: 'red' }];
      }
    });
  });

  // Am Ende klappt die Übersicht links auf
  $effect(() => {
    if (trainer?.phase === 'done' && !watch) untrack(() => (conceptOpen = true));
  });

  // Sterne speichern, sobald eine Zugfolge geschafft ist
  $effect(() => {
    if (trainer?.phase !== 'done' || watch || perfect) return; // Perfektionieren speichert selbst (unten)
    const t = trainer;
    untrack(() => streakLine(t.errors, t.hints)); // blaue Flamme: nur ohne Fehler und Tipp
    untrack(() => {
      if (learn && lStep?.phase === 'train' && isNeverPlayed(progress, lStep.opening, lStep.variation)) noteLearned(progress); // zählt für das Tageslimit
    });
    untrack(() =>
      t.ends.forEach((e) =>
        record(e.opening, e.variation, {
          stars: t.stars,
          errors: t.errors,
          hints: t.hints,
          mode: mixed ? 'mixed' : ab !== undefined ? 'weak' : 'train',
          wrongPlies: [...t.wrongPlies],
          rightPlies: [...t.rightPlies],
        }),
      ),
    );
  });

  // Was am Ende gezeigt wird
  const finished = $derived.by((): { title: string; summary: Summary } | null => {
    if (!trainer || trainer.phase === 'play') return null;
    if (variation) return { title: variation.title, summary: variation.summary };
    if (perfect && pCur) return { title: perfectTitle(pCur), summary: pCur.summary };
    const ref = trainer.ends[0] && mixedData?.variations[`${trainer.ends[0].opening}/${trainer.ends[0].variation}`];
    return ref ? { title: `${ref.opening_name}: ${ref.title}`, summary: ref.summary } : null;
  });

  function toAnalysis() {
    if (!trainer) return;
    ana = new AnalysisBoard(trainer.sanHistory);
    mode = 'analysis';
  }

  // Schwachstellen-Sitzung: bei dieser Stelle aktiv?
  const inWeakSession = $derived(ab !== undefined && !!openingId && !!variationId && inSession(openingId, variationId, ab));
  const sessionPos = $derived(inWeakSession ? sessionInfo() : null);

  // Noch unsichere Stellen dieser Variation (nach dem Speichern des Durchgangs)
  const unsure = $derived.by(() => {
    if (!variation || !openingId || trainer?.phase !== 'done' || watch) return [];
    return weakPlies(progress.variations[`${openingId}/${variation.id}`])
      .filter((p) => variation!.moves[p])
      .slice(0, 6)
      .map((p) => ({ ply: p, label: plyLabel(p, de(variation!.moves[p].san)) }));
  });

  function next() {
    if (perfect) return perfectNext();
    if (learn && lq) {
      trainer?.destroy();
      trainer = null; // kein veralteter Stand beim Wechsel des Schritts
      advanceStep(lq);
      return;
    }
    if (inWeakSession && openingId) {
      const it = nextInSession();
      return navigate(it ? `/o/${openingId}/v/${it.variation}/ab/${it.ply}` : `/o/${openingId}`);
    }
    if (ab !== undefined && openingId) endSession();
    if (mixed) return newMixedRound();
    if (!opening || !variation) return;
    const i = opening.variations.findIndex((v) => v.id === variation!.id);
    const n = opening.variations[(i + 1) % opening.variations.length];
    navigate(variationPath(opening.id, n.id));
  }

  function restart() {
    if (perfect) return pCur && startPerfect(pCur);
    if (variation) startVariation(variation);
    else newMixedRound();
  }

  // Brett-Props je nach Modus
  // eslint-disable-next-line sonarjs/cognitive-complexity -- Bestand (K6): Aufteilen wäre ein Umbau
  const board = $derived.by(() => {
    if (mode === 'analysis' && ana) {
      const g = new Chess(ana.fen);
      return {
        fen: ana.fen,
        turnColor: (g.turn() === 'w' ? 'white' : 'black') as 'white' | 'black',
        movable: 'both' as const,
        dests: dests(g),
        lastMove: ana.lastMove,
        check: g.isCheck(),
        shapes: ideaShapes ?? (progress.settings.showEngine ? ana.engineShapes() : ana.threatShapes()),
        badge: undefined,
        version: 0,
        premove: false,
      };
    }
    if (!trainer) return null;
    if (viewPos) {
      return {
        fen: viewPos.fen,
        turnColor: (viewPos.turn === 'w' ? 'white' : 'black') as 'white' | 'black',
        movable: undefined,
        dests: new Map(),
        lastMove: viewPos.lastMove,
        check: viewPos.check,
        shapes: ideaShapes ?? (watch ? watchShapes : []),
        badge: undefined,
        version: trainer.version,
        premove: false,
      };
    }
    const g = new Chess(trainer.fen);
    const sideColor: 'white' | 'black' = trainer.side === 'w' ? 'white' : 'black';
    return {
      fen: trainer.fen,
      turnColor: (g.turn() === 'w' ? 'white' : 'black') as 'white' | 'black',
      movable: trainer.phase !== 'play' ? undefined : progress.settings.bothSides && !perfect ? ('both' as const) : sideColor,
      dests: dests(g),
      lastMove: trainer.lastMove,
      check: g.isCheck(),
      shapes: ideaShapes ?? quizShapes ?? trainer.shapes,
      badge: trainer.badge,
      version: trainer.version,
      premove: !progress.settings.bothSides || !!perfect,
    };
  });

  function onmove(from: Key, to: Key, promotion?: PromotionPiece) {
    if (mode === 'analysis') ana?.move(from, to, promotion);
    else trainer?.userMove(from, to);
  }

  // Züge durchgehen (Pfeiltasten und Buttons), im Training und in der Analyse.
  // Im Training ist das ein Rückblick: Das Brett zeigt eine frühere Stellung, gezogen wird erst wieder in der aktuellen.
  let view = $state<number | null>(null);
  // Ansehen: die Linie der Variation statt der Züge des Trainers
  const list = $derived.by(() => {
    if (watch && variation) return variation.moves.map((m, i) => ({ san: m.san, color: m.color, pre: i < variation!.start }));
    return trainer?.played ?? [];
  });
  const plies = $derived(list.length);
  $effect(() => {
    void plies;
    void trainer;
    untrack(() => (view = watch ? 0 : null)); // neuer Zug oder neue Runde: zurück zur aktuellen Stellung
  });
  const watchMove = $derived(watch && variation && view ? variation.moves[view - 1] : undefined);
  // „Warum nicht …?“: erklärte andere Züge beider Seiten; ein Klick zeigt sie samt Pfeilen, → spielt ihre Folge durch
  const watchAlts = $derived(watchMove?.alternatives.filter((a) => a.comment) ?? []);
  let altUci = $state<string | null>(null);
  let altStep = $state(0); // gezeigte Züge der Folge nach der Alternative
  const watchAlt = $derived(watchAlts.find((a) => a.uci === altUci));
  const watchShapes = $derived.by<Shape[]>(() => {
    if (watchAlt && altStep) return []; // Pfeile gelten nur für die Stellung direkt nach dem Zug
    const m = watchAlt ?? watchMove;
    return [
      ...(m?.marks ?? []).map((s) => ({ orig: s, color: KIND_COLOR.mark })),
      ...(m?.arrows ?? []).map(([a, b, k]) => ({ orig: a, dest: b, color: KIND_COLOR[k] })),
    ];
  });
  function pickAlt(uci: string) {
    altUci = uci === altUci ? null : uci;
    altStep = 0;
  }
  /** Züge bis zur gezeigten Stellung, mit der gewählten Alternative statt des letzten Zugs */
  const shownSans = $derived.by(() => {
    const sans = list.slice(0, view ?? plies).map((p) => p.san);
    return watchAlt ? [...sans.slice(0, -1), watchAlt.san, ...(watchAlt.line ?? []).slice(0, altStep)] : sans;
  });
  const viewPos = $derived.by(() => {
    if (!trainer || view === null || mode !== 'train') return null;
    const g = new Chess();
    let last = null;
    for (const san of shownSans) last = g.move(san);
    return { fen: g.fen(), turn: g.turn(), check: g.isCheck(), lastMove: last ? ([last.from, last.to] as [Key, Key]) : undefined };
  });
  const navLen = $derived(mode === 'analysis' && ana ? ana.hist.length : plies);
  const navCur = $derived(mode === 'analysis' && ana ? ana.cur : (view ?? plies));
  function go(k: number) {
    if (mode === 'analysis' && ana) return ana.goto(k);
    if (watchAlt && view !== null) {
      const s = altStep + k - view;
      if (Math.abs(k - view) === 1 && s >= 0 && s <= (watchAlt.line?.length ?? 0)) {
        altStep = s;
        return;
      }
      if (k === view - 1) k = view; // zurück aus der Alternative: erst wieder der Zug der Linie
    }
    const n = Math.max(0, Math.min(plies, k));
    altUci = null;
    view = n === plies && !watch ? null : n;
  }

  let helpOpen = $state(false);
  let helpTrigger: HTMLElement | null = null;
  $effect(() => {
    if (!helpOpen && helpTrigger) {
      helpTrigger.focus();
      helpTrigger = null;
    }
  });

  // Kürzel nur für Aktionen, die gerade als Button sichtbar und bedienbar sind
  const assist = $derived(!!trainer && mode === 'train' && trainer.phase === 'play' && !noAssist && !quizActive && !watch);
  const shortcutCtx = $derived<ShortcutContext>({
    hint: assist && !!trainer?.userTurn && view === null,
    showMove: assist && !!trainer?.userTurn && view === null,
    watch: assist && !!variation && !review && !learn && trainer?.myMovesDone === 0 && view === null,
    restart: !!trainer && !watch && !(perfect && trainer.phase === 'done'),
    next: !!trainer && !watch && (mode === 'analysis' || trainer.phase === 'done' || (!!perfect && trainer.phase === 'failed')),
    flip: true,
    sound: true,
    eval: !perfect,
  });
  function runShortcut(a: ShortcutAction) {
    if (a === 'hint') trainer!.hint();
    else if (a === 'showMove') trainer!.showMove();
    else if (a === 'watch') navigate(`/o/${openingId}/v/${variationId}/ansehen`);
    else if (a === 'restart') restart();
    else if (a === 'next') next();
    else if (a === 'flip') flipped = !flipped;
    else if (a === 'sound') {
      progress.settings.sound = !progress.settings.sound;
      save();
      if (progress.settings.sound) play('move');
    } else {
      progress.settings.showEval = !progress.settings.showEval;
      save();
    }
  }

  function onkey(e: KeyboardEvent) {
    const t = e.target as HTMLElement;
    if (isEditableTarget(t) || e.altKey || e.ctrlKey || e.metaKey) return;
    if (helpOpen) return;
    const sc = shortcutFor(
      { key: e.key, ctrlKey: e.ctrlKey, altKey: e.altKey, metaKey: e.metaKey, repeat: e.repeat, isComposing: e.isComposing, target: t },
      shortcutCtx,
    );
    if (sc) {
      e.preventDefault();
      runShortcut(sc);
      return;
    }
    if (e.key === '?') {
      e.preventDefault();
      helpTrigger = document.activeElement as HTMLElement | null;
      helpOpen = true;
      return;
    }
    const k = { ArrowLeft: navCur - 1, ArrowRight: navCur + 1, Home: 0, End: navLen, ArrowUp: 0, ArrowDown: navLen }[e.key];
    if (k === undefined) return;
    e.preventDefault();
    go(k);
  }

  // Sounds: Zug (Holz-Klick), Schlagen, Rochade, Schach, falscher Zug, geschafft
  const shown = $derived.by(() => {
    if (mode === 'analysis' && ana) return ana.hist[ana.cur - 1] ? { san: ana.hist[ana.cur - 1], own: true } : undefined;
    const p = list[(view ?? plies) - 1];
    return p && { san: p.san, own: p.color === trainer!.side || progress.settings.bothSides };
  });
  preload();
  let prevFen = '';
  $effect(() => {
    const fen = board?.fen ?? '';
    const m = shown;
    if (prevFen && fen !== prevFen && m) untrack(() => play(soundFor(m.san, m.own)));
    prevFen = fen;
  });
  let prevErrors = 0;
  $effect(() => {
    const n = trainer?.errors ?? 0;
    if (n > prevErrors)
      untrack(() => {
        play('wrong');
        streakWrong(); // blaue Flamme sofort auf 0
      });
    prevErrors = n;
  });
  $effect(() => {
    if (trainer?.phase === 'done' && mode === 'train' && !watch) untrack(() => play('done'));
  });

  // Sprechblase über dem Brett: kurz und prägnant, Rest auf Wunsch
  // eslint-disable-next-line sonarjs/cognitive-complexity -- Bestand (K6): Aufteilen wäre ein Umbau
  const coach = $derived.by(() => {
    if (!trainer || mode !== 'train') return null;
    if (watch && variation && view !== null) {
      const p = list[view - 1];
      if (!p)
        return {
          kind: 'info' as const,
          title: 'Ansehen',
          ...concise(variation.intro),
          lead: concise(variation.intro).lead || 'Mit → geht es Zug für Zug weiter.',
        };
      const own = p.color === trainer.side;
      const no = `${Math.floor((view - 1) / 2) + 1}${p.color === 'w' ? '.' : '...'}`;
      if (watchAlt)
        return {
          kind: (watchAlt.verdict === 'bad' ? 'bad' : 'info') as 'bad' | 'info',
          title: `Warum nicht ${no} ${de(watchAlt.san)}?`,
          lead: watchAlt.comment,
          rest: '',
        };
      return {
        kind: (own ? 'good' : 'info') as 'good' | 'info',
        title: `${no} ${de(p.san)}`,
        lead: watchMove?.comment ?? '', // Ansehen zeigt die ganze Begründung, nicht nur den ersten Satz
        rest: '',
      };
    }
    if (view !== null) {
      const p = trainer.played[view - 1];
      return {
        kind: 'info' as const,
        title: p
          ? `Rückblick: ${Math.floor((view - 1) / 2) + 1}${p.color === 'w' ? '.' : '...'} ${de(p.san)}`
          : 'Rückblick: Ausgangsstellung',
        lead: 'Mit → oder ↓ zurück zur aktuellen Stellung.',
        rest: '',
      };
    }
    // Perfektionieren: nur ✓ oder ✗ (der Fehler kommt mit dem richtigen Zug vom Trainer), am Ende „Perfekt!“
    if (perfect && pSession && trainer.phase !== 'failed') {
      if (trainer.phase === 'done') {
        const all = isComplete(pSession);
        return {
          kind: 'done' as const,
          title: all ? 'Alles perfekt!' : 'Perfekt!',
          lead: all ? summaryText(pSession, Date.now()) : `Es war „${finished?.title ?? ''}“.`,
          rest: '',
        };
      }
      if (trainer.feedback?.kind !== 'good')
        return { kind: 'info' as const, title: 'Ohne Hilfen', lead: 'Der erste Fehler beendet den Versuch.', rest: '' };
    }
    const f = trainer.feedback;
    if (quizActive && quiz) {
      return quizWrong
        ? { kind: 'bad' as const, title: 'Nicht ganz', lead: 'Probier einen anderen Pfeil oder lass dir den Plan zeigen.', rest: '' }
        : { kind: 'info' as const, title: 'Plan-Quiz', lead: `${quiz.question} Zeichne ihn mit der rechten Maustaste.`, rest: '' };
    }
    if (trainer.phase === 'done') {
      if (quizState === 'right') return { kind: 'done' as const, title: 'Plan getroffen!', lead: 'Genau so geht es weiter.', rest: '' };
      return { kind: 'done' as const, title: 'Zugfolge geschafft!', ...concise(f?.kind === 'good' ? f.text : '') };
    }
    // Zum Start: die Aufgabe in einem Satz
    if (!f && variation && !review && trainer.myMovesDone === 0 && !trainer.opponentThinking) {
      return { kind: 'info' as const, title: 'Deine Aufgabe', ...concise(variation.intro) };
    }
    if (!f) {
      return {
        kind: 'info' as const,
        title: trainer.opponentThinking ? 'Der Gegner zieht …' : `Du bist dran · ${board?.turnColor === 'black' ? 'Schwarz' : 'Weiß'}`,
        lead: '',
        rest: '',
      };
    }
    return { kind: f.kind, title: f.title ?? '', ...concise(f.text) };
  });
  // Linke Spalte: Titel als Aufklapp-Menü mit Kernidee, Plänen und Fortsetzung
  let conceptOpen = $state(untrack(() => !perfect && !review)); // wie Entwurf C: Kernidee und Pläne sichtbar, außer wenn die Linie geheim ist
  let ideaShapes = $state<Shape[] | null>(null);
  const conceptSummary = $derived(variation?.summary ?? finished?.summary); // hidePlans blendet Pläne bei offenem Quiz aus
  /** Name groß, Züge klein darunter, wie in der Liste am Opening */
  const named = $derived(variation && variationTitle(variation, opening?.name));
  const analysisSuffix = $derived(named ? `: ${named.name}` : finished ? `: ${finished.title}` : '');
  const heading = $derived(
    mode === 'analysis'
      ? `Analyse${analysisSuffix}`
      : named
        ? named.name
        : finished
          ? finished.title
          : perfect && pSession
            ? `Variante ${position(pSession)} von ${pSession.keys.length}`
            : 'Welche Linie ist es?',
  );
  const heading2 = $derived(reviewHidden ? 'Welche Linie ist es?' : heading);
  const canExplain = $derived((!!variation || !!finished) && !reviewHidden);

  // Rechte Spalte: Züge als Tabelle (Nummer, Weiß, Schwarz)
  const rows = $derived.by(() => {
    const out: MoveRow[] = [];
    list.forEach((p, i) => {
      const no = Math.floor(i / 2) + 1;
      if (p.color === 'w' || !out.length) out.push({ no });
      out[out.length - 1][p.color] = { san: de(p.san), pre: p.pre, i };
    });
    return out;
  });

  // Zuletzt geübt: eine Variation direkt, im gemischten Modus das Opening bzw. alles
  const seen = $derived(
    lastSeen(
      perfect ? (pIds.length === 1 ? `${pIds[0]}/` : '') : mixed ? (openingId ? `${openingId}/` : '') : `${openingId}/${variationId}`,
    ),
  );
  const crumb = $derived(perfect ? 'Perfektionieren' : !mixed ? '' : opening || openingIds ? 'Gemischt' : 'Gemischt, alle Openings');
  // „Gemischt: Pirc, Danish Gambit und 3 weitere“ (nur bei einer Auswahl aus mehreren Openings)
  const pickSummary = $derived.by(() => {
    if (!openingIds || !mixedData) return '';
    const names = openingIds.map((id) => openingNames[id] ?? id);
    return names.length <= 2 ? names.join(', ') : `${names.slice(0, 2).join(', ')} und ${names.length - 2} weitere`;
  });

  // ---------- Perfektionieren (C2) ----------
  // Zufällige Variante aus der Auswahl, Titel bis zum Ende verborgen, ohne Hilfen; der erste Fehler beendet den Versuch.
  // Die Sitzung (Logik in perfect-core.ts) liegt im sessionStorage und überlebt Neuladen und Seitenwechsel.
  const pKey = (v: Variation) => `${v.opening}/${v.id}`;
  const pSel = $derived(selectionKey(pIds));
  const perfectTitle = (v: Variation) => (pIds.length > 1 ? `${pNames[v.opening] ?? v.opening}: ${v.title}` : v.title);
  const pDots = $derived(pSession ? dotStates(pSession, (k) => !!progress.variations[k]?.perfect) : []);
  const pAll = $derived(!!pSession && isComplete(pSession));
  const pPick = $derived.by(() => {
    const names = pIds.map((id) => pNames[id] ?? id);
    return names.length <= 2 ? names.join(', ') : `${names.slice(0, 2).join(', ')} und ${names.length - 2} weitere`;
  });

  function storePerfect(s: PerfectSession) {
    pSession = s;
    try {
      saveSession(sessionStorage, pSel, $state.snapshot(s) as PerfectSession);
    } catch {
      /* kein sessionStorage */
    }
  }

  async function startPerfectSession(given: string[]) {
    const ids = given.length ? given : (await loadOverview()).openings.map((o) => o.id); // ohne IDs: alle Openings
    if (!ids.length) throw new Error('Keine Openings vorhanden.');
    pIds = ids;
    const os = await Promise.all(ids.map(loadOpening));
    opening = os.length === 1 ? os[0] : null;
    pNames = Object.fromEntries(os.map((o) => [o.id, o.name]));
    pItems = os.flatMap((o) => o.variations);
    if (!pItems.length) throw new Error('Keine Variationen vorhanden.');
    const keys = pItems.map(pKey);
    let stored: PerfectSession | null = null;
    try {
      stored = loadSession(sessionStorage, pSel, keys);
    } catch {
      /* kein sessionStorage */
    }
    storePerfect(openSession(stored, keys, Date.now()));
    perfectNext();
  }

  function startPerfect(v: Variation) {
    pCur = v;
    variation = null; // Titel bleibt bis zum Ende verborgen
    conceptOpen = !perfect && !review;
    startTrainer(new Trainer(variationTree(v), { side: v.side, mixed: false, start: v.start, assist: false, strict: true }));
  }

  /** Nächste Variante; ist alles perfekt, beginnt die Sitzung von vorn („Alle nochmal“). */
  function perfectNext() {
    if (!pSession) return;
    if (isComplete(pSession)) storePerfect(restartSession(pSession, Date.now()));
    const key = pickNext(pSession!);
    const v = pItems.find((x) => pKey(x) === key);
    if (v) startPerfect(v);
  }

  // Ergebnis speichern (perfekt = heute, gescheitert = failed) und in der Sitzung vermerken
  $effect(() => {
    const t = trainer;
    const ph = t?.phase;
    if (!perfect || !t || !pCur || (ph !== 'done' && ph !== 'failed')) return;
    untrack(() => {
      const v = pCur!;
      record(v.opening, v.id, {
        stars: t.stars,
        errors: t.errors,
        hints: t.hints,
        mode: 'perfect',
        failed: ph === 'failed',
        wrongPlies: [...t.wrongPlies],
        rightPlies: [...t.rightPlies],
      });
      if (pSession) storePerfect(finishAttempt(pSession, pKey(v), ph === 'done', Date.now()));
    });
  });
  // Uhr anhalten, wenn die Seite verlassen wird
  onDestroy(() => {
    if (pSession) storePerfect(pause(pSession, Date.now()));
  });

  // Rechte Karte: Tabs „Züge“ und „KI-Chat“ (Task F1)
  // Perfektionieren (ohne Hilfen) blendet den KI-Chat aus; Gegen Maia später ebenso.
  const chatAllowed = $derived(!perfect);
  let cardTab = $state<'moves' | 'chat'>('moves');
  const showChat = $derived(chatAllowed && cardTab === 'chat');
  const chatCtx = $derived(
    trainer && board
      ? chatContext({
          fen: board.fen,
          moves: mode === 'analysis' && ana ? ana.hist.slice(0, ana.cur) : shownSans,
          side: trainer.side,
          mode: mode === 'analysis' ? 'analysis' : watch ? 'watch' : 'train',
          phase: trainer.phase === 'play' ? 'play' : 'done',
          mixed,
          opening: opening?.name,
          variation,
          finished,
          feedback: mode === 'train' && view === null ? trainer.feedback : null,
          hideLine: reviewHidden,
        })
      : null,
  );
</script>

<svelte:window onkeydown={onkey} />

{#if error}
  <ErrorNotice text={error} onretry={() => reload++} />
{:else if learnEnd}
  <section class="revend">
    <h2>{lCount ? 'Neu gelernt' : 'Nichts Neues'}</h2>
    <p>
      {lCount
        ? `${lCount} ${lCount === 1 ? 'neue Linie' : 'neue Linien'} geschafft.`
        : 'Heute gibt es keine neue Linie mehr. Das Tageslimit ist erreicht oder alles wurde schon geübt.'}
    </p>
    <a class="btn pri" href={openingIdProp ? `#/o/${openingIdProp}` : '#/'}>{openingIdProp ? 'Zurück zum Opening' : 'Zur Startseite'}</a>
  </section>
{:else if trainer && board}
  <div class="fit">
    <div class="wrap" class:watching={watch}>
      <!-- links: worum es geht -->
      <aside class="side left">
        {#snippet sub()}
          <p class="who">
            <span class="piece" aria-hidden="true">{trainer!.side === 'w' ? '♔' : '♚'}</span>
            <span class="wt">
              {#if reviewHidden}
                <span class="on">Abschluss</span>
              {:else if opening}
                <a class="on" href="#/o/{opening.id}" title="Zurück zum Opening">{opening.name}</a>
              {/if}
              {#if crumb}<span class="on">{crumb}</span>{/if}
              {#if named?.moves && !reviewHidden}<span>{named.moves}</span>{/if}
              <span>{trainer!.side === 'w' ? 'Weiß' : 'Schwarz'}, {seen.never ? seen.text : `zuletzt ${seen.text}`}</span>
            </span>
          </p>
          {#if mode === 'train' && !watch && !perfect && !review && trainer!.myMovesTotal > 0}
            <div class="dots" role="img" aria-label="{trainer!.myMovesDone} von {trainer!.myMovesTotal} eigenen Zügen">
              {#each { length: trainer!.myMovesTotal }, i (i)}<i class:f={i < trainer!.myMovesDone}></i>{/each}
            </div>
          {/if}
          {#if lProg}<p class="sess">{lProg.phase === 'recap' ? 'Abschluss' : 'Neu'} {lProg.n} / {lProg.total}</p>{/if}
          {#if sessionPos}<p class="sess">Schwachstellen üben: Stelle {sessionPos.idx + 1} von {sessionPos.total}</p>{/if}
          {#if openingIds}
            <p class="pick">
              Gemischt: {pickSummary}
              <a href="#/mixed/s/{openingIds.map(encodeURIComponent).join(',')}">Auswahl ändern</a>
            </p>
          {/if}
          {#if perfect && pIds.length > 1}
            <p class="pick">
              Perfektionieren: {pPick}
              <a href="#/mixed/s/{pIds.map(encodeURIComponent).join(',')}">Auswahl ändern</a>
            </p>
          {/if}
        {/snippet}
        {#if canExplain}
          <ConceptPanel
            title={heading2}
            intro={variation?.intro}
            summary={conceptSummary}
            side={trainer.side}
            bind:open={conceptOpen}
            arrows={mode === 'analysis' || (trainer.phase === 'done' && !quizActive) || (watch && view === plies)}
            onshow={(sh) => (ideaShapes = sh)}
            {hidePlans}
            {sub}
          />
          {#if opening && variation && !review && !mixed && !perfect}<NeighborList {opening} current={variation.id} />{/if}
        {:else}
          <h2 class="title">{heading2}</h2>
          {@render sub()}
          {#if !review}<p class="intro">
              {perfect
                ? 'Erkenne sie am Zug des Gegners und spiel sie fehlerfrei.'
                : 'Du weißt nicht, welche Variation kommt. Reagiere einfach auf den Gegner.'}
            </p>{/if}
        {/if}
      </aside>

      <!-- Mitte: Sprechblase und Brett -->
      <div class="center">
        {#if coach}
          <CoachBubble kind={coach.kind} title={coach.title} lead={coach.lead} rest={coach.rest} live>
            {#snippet extra()}
              {#if coach.kind === 'done' && !perfect}
                <span class="stars" aria-label="{trainer!.stars} von 3 Sternen">
                  {'★'.repeat(trainer!.stars)}{'☆'.repeat(3 - trainer!.stars)}
                </span>
                <span class="mute">{trainer!.errors} Fehler · {trainer!.hints} Tipps</span>
              {/if}
              {#if coach.kind === 'done' && unsure.length}
                <span class="unsure">
                  Noch unsicher:
                  {#each unsure as u, i (u.ply)}<a href="#/o/{openingId}/v/{variation?.id}/ab/{u.ply}">{u.label}</a>{i < unsure.length - 1
                      ? ', '
                      : ''}{/each}
                </span>
              {/if}
            {/snippet}
          </CoachBubble>
        {:else if ana?.classification}
          {@const c = ana.classification}
          <CoachBubble
            kind={c.kind === 'bad' ? 'bad' : c.kind === 'inacc' ? 'inacc' : 'good'}
            title="{de(c.san)}: {c.label}"
            lead={c.best ? `Besser war ${de(c.best)}.` : ''}
          />
        {:else}
          <CoachBubble kind="info" title="Analyse" lead="Zieh frei für beide Seiten weiter." />
        {/if}

        <div class="bw" class:noeval={!evalOn || engineFailed}>
          <!-- Bewertungsleiste senkrecht links am Brett; ohne Bewertung entfällt die Spalte, damit Sprechblase und Brett bündig abschließen -->
          {#if evalOn && !engineFailed}<div class="evcol">
              <EvalBar {score} turn={board.turnColor === 'white' ? 'w' : 'b'} {flipped} />
            </div>{/if}
          <div class="bwrap">
            <Board
              {...board}
              orientation={flipped ? 'black' : 'white'}
              {onmove}
              choosePromotion={mode === 'analysis'}
              bind:drawn={quizGuess}
            />
          </div>
        </div>

        {#if watch}
          <div class="ctrl under">
            {#if watchAlts.length}
              <span class="mute" id="alts-label">Warum nicht</span>
              <div class="alts" role="group" aria-labelledby="alts-label">
                {#each watchAlts as a (a.uci)}
                  <button class="sm" aria-pressed={a.uci === altUci} onclick={() => pickAlt(a.uci)}>
                    {watchMove?.color === 'b' ? '...' : ''}{de(a.san)}?
                  </button>
                {/each}
                {#if watchAlt?.line?.length}
                  <button class="sm pri" disabled={altStep === watchAlt.line.length} onclick={() => view !== null && go(view + 1)}>
                    {altStep ? `${altStep} / ${watchAlt.line.length}` : 'Durchspielen'} →
                  </button>
                {/if}
              </div>
            {/if}
            {#if view === plies}
              {#if learn}<button class="sm pri" onclick={next}>Jetzt üben</button>{:else}<a
                  class="btn sm pri"
                  href="#/o/{openingId}/v/{variationId}"
                >
                  Jetzt üben
                </a>{/if}
            {:else if learn}
              <button class="sm" onclick={next}>Direkt üben</button>
            {:else}
              <a class="btn sm" href="#/o/{openingId}/v/{variationId}">Direkt üben</a>
            {/if}
          </div>
        {:else if quizActive}
          <div class="ctrl under">
            <button class="sm" onclick={() => (quizState = 'shown')}>Zeig mir den Plan</button>
          </div>
        {:else if mode === 'train' && trainer.phase === 'play' && !noAssist}
          <div class="ctrl under">
            <button
              class="sm"
              aria-keyshortcuts="H"
              title="Tipp (H)"
              onclick={() => trainer!.hint()}
              disabled={!trainer.userTurn || view !== null}
            >
              Tipp
            </button>
            <button
              class="sm"
              aria-keyshortcuts="Z"
              title="Zug zeigen (Z)"
              onclick={() => trainer!.showMove()}
              disabled={!trainer.userTurn || view !== null}
            >
              Zug zeigen
            </button>
            {#if variation && !review && !learn && trainer.myMovesDone === 0 && view === null}
              <a class="btn sm" href="#/o/{openingId}/v/{variationId}/ansehen" aria-keyshortcuts="A" title="Erst ansehen (A)">
                Erst ansehen
              </a>
            {/if}
          </div>
        {:else}
          <div class="ctrl under"></div>
        {/if}
      </div>

      <!-- rechts: eine Karte, von oben nach unten: Fortschritt, Züge, Navigation, Aktionen -->
      {#snippet cardTabs()}
        <PillTabs
          label="Rechte Spalte"
          tabs="rcard"
          full
          bind:value={cardTab}
          options={[
            { value: 'moves', label: 'Züge' },
            { value: 'chat', label: 'KI-Chat' },
          ]}
        />
      {/snippet}
      <section class="side right">
        <SideCard tabs={chatAllowed ? cardTabs : undefined}>
          <div
            class="pane"
            hidden={showChat}
            role={chatAllowed ? 'tabpanel' : undefined}
            id={chatAllowed && !showChat ? 'rcard-panel' : undefined}
            aria-labelledby={chatAllowed ? 'rcard-tab-moves' : undefined}
          >
            <OpeningName
              moves={mode === 'analysis' && ana ? ana.hist : list.map((p) => p.san)}
              ply={navCur}
              hidden={(mixed || review || !!perfect) && mode === 'train' && trainer?.phase !== 'done'}
            />
            {#if mode === 'train'}
              {@const total = trainer.myMovesTotal}
              {#if perfect && pSession}
                <PerfectProgress dots={pDots} fresh={pSession.last} />
              {:else if watch}
                <CardHead label="Ansehen" count="{navCur} / {plies}" pct={(navCur / Math.max(1, plies)) * 100} />
              {:else}
                <CardHead
                  label={trainer.phase === 'done' ? 'Geschafft' : progress.settings.bothSides ? 'Du ziehst beide Seiten' : 'Fortschritt'}
                  count="{trainer.myMovesDone} / {total}"
                  pct={(trainer.myMovesDone / Math.max(1, total)) * 100}
                />
              {/if}
              <div class="scroll">
                <MoveTable {rows} cur={navCur} onpick={go} empty={board.turnColor === 'white' ? 'Weiß beginnt' : 'Schwarz am Zug'} />
              </div>
            {:else if ana}
              <div class="scroll"><AnalysisPanel {ana} {engineReady} {engineFailed} /></div>
            {/if}
          </div>
          {#if chatAllowed && chatCtx}
            <div class="pane" hidden={!showChat} role="tabpanel" id={showChat ? 'rcard-panel' : undefined} aria-labelledby="rcard-tab-chat">
              {#key trainer}<ChatPanel
                  ctx={chatCtx}
                  active={showChat}
                  reuse={mode === 'analysis' && ana ? () => ana?.result ?? null : undefined}
                />{/key}
            </div>
          {/if}
          {#snippet nav()}
            <BoardNav
              label="Züge durchgehen"
              cur={navCur}
              len={navLen}
              {go}
              hot={view !== null && !watch}
              onflip={() => (flipped = !flipped)}
              sound
              onhelp={(e) => {
                helpTrigger = e.currentTarget;
                helpOpen = true;
              }}
              keys
            />
          {/snippet}
          {#snippet actions()}
            {#if mode === 'analysis' && ana}
              <button class="pri" onclick={next}>
                {perfect ? (pAll ? 'Alle nochmal' : 'Nächste Variante') : mixed ? 'Nächste Runde' : 'Nächste Variation'}
              </button>
              <div class="two">
                <button onclick={() => ana!.goto(ana!.reference.length)}>Endstellung</button>
                <button onclick={restart}>Nochmal</button>
              </div>
            {:else if watch}
              <button class="ghost" onclick={() => go(0)}>Von vorn</button>
            {:else if perfect}
              {#if trainer!.phase === 'play'}
                <button class="ghost" onclick={restart}>Neu starten</button>
              {:else}
                <button class="pri" onclick={next}>{pAll ? 'Alle nochmal' : 'Nächste Variante'}</button>
                {#if trainer!.phase === 'failed'}<button onclick={restart}>Diese nochmal</button>{:else}<button onclick={toAnalysis}>
                    Zur Analyse
                  </button>{/if}
              {/if}
            {:else if trainer!.phase === 'done'}
              <button class="pri" onclick={toAnalysis}>Zur Analyse</button>
              <div class="two">
                <button onclick={restart}>Nochmal</button>
                <button onclick={next}>{mixed ? 'Nächste Runde' : inWeakSession ? 'Nächste Stelle' : learn ? 'Weiter' : 'Nächste'}</button>
              </div>
            {:else}
              <button class="ghost" onclick={restart}>Neu starten</button>
              <label class="sw">
                <input
                  type="checkbox"
                  bind:checked={progress.settings.bothSides}
                  onchange={() => {
                    save();
                    trainer!.resume();
                  }}
                />
                Gegnerzüge selbst ziehen
              </label>
            {/if}
            {#if !perfect}
              <label class="sw">
                <input type="checkbox" bind:checked={progress.settings.showEval} onchange={save} />
                Bewertung anzeigen
              </label>
            {/if}
          {/snippet}
        </SideCard>
      </section>
    </div>
  </div>
  <HelpDialog bind:open={helpOpen} />
{:else}
  <p class="msg">Lädt …</p>
{/if}

<style>
  .revend {
    max-width: 30rem;
    margin: 4rem auto;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--s-3);
  }
  .revend p {
    color: var(--mute);
    margin: 0 0 var(--s-3);
  }
  /* Layout ab 1024px: drei Spalten füllen die Höhe des Hauptbereichs (kein Seiten-Scrollen); das Brett
     (samt Bewertungsleiste) wird aus Höhe und Breite dieses Bereichs berechnet, alle Spalten schließen bündig ab.
     Darunter bleibt es ein normales Raster, das mit der Seite scrollt. */
  .fit {
    display: contents;
  }
  .wrap {
    --gap: clamp(var(--s-4), 2vw, var(--s-6));
    --pad: calc(8vw + 1.5rem); /* Seitenrand des Bandes (2 × 4vw) plus Scrollleiste */
    --bs: max(18rem, min(calc(100dvh - 14rem), calc(100vw - 20rem - var(--gap) - var(--pad))));
    display: grid;
    grid-template-columns: var(--bs) minmax(0, 1fr);
    grid-template-rows: auto 1fr;
    grid-template-areas: 'center right' 'center left';
    gap: var(--gap);
    align-items: start;
  }
  .left {
    grid-area: left;
    min-width: 0;
    min-height: 0;
  }
  .center {
    grid-area: center;
    width: var(--bs);
  }
  .right {
    grid-area: right;
    min-width: 0;
  }
  @media (min-width: 1024px) {
    :global(.band.wide:has(> .fit)) {
      height: 100%;
      display: flex;
      flex-direction: column;
      padding-bottom: var(--s-4);
    }
    .fit {
      display: block;
      flex: 1;
      min-height: 0;
      container-type: size;
    }
    .wrap {
      --bar: 1.875rem; /* Bewertungsleiste plus Lücke */
      --chrome: 6.5rem; /* Status-Strip, Aktionsleiste und Abstände über und unter dem Brett */
      --cw: max(18rem, min(calc(100cqw - 32rem - 2 * var(--gap)), calc(100cqh - var(--chrome) + var(--bar))));
      height: 100%;
      grid-template-columns: minmax(15rem, 23rem) var(--cw) minmax(17rem, 26rem);
      grid-template-rows: minmax(0, 1fr);
      grid-template-areas: 'left center right';
      justify-content: center;
      align-items: stretch;
    }
    .center {
      width: var(--cw);
      min-height: 0;
    }
    .right {
      align-self: stretch;
    }
  }
  /* schmal: alles untereinander, Brett volle Breite */
  @media (max-width: 760px) {
    .wrap {
      --bs: 100%;
      grid-template-columns: minmax(0, 1fr);
      grid-template-areas: 'center' 'right' 'left';
    }
  }
  /* Mitte: Status-Strip, Brett mit senkrechter Bewertungsleiste, Aktionsleiste; ab 1024px vertikal zentriert */
  @media (min-width: 1024px) {
    .center {
      container-type: size;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .center > * {
      flex: none;
    }
  }
  .bw {
    display: grid;
    grid-template-columns: 1.5rem minmax(0, 1fr);
    gap: var(--s-1h);
    align-items: start;
    container-type: inline-size;
  }
  .bw.noeval {
    grid-template-columns: minmax(0, 1fr);
  }
  /* Ohne Leiste bleibt das Brett so groß wie mit Leiste: die Mitte wird um Leiste + Lücke schmaler (nicht auf dem Handy) */
  @media (min-width: 761px) {
    .center:has(.bw.noeval) {
      width: calc(var(--bs) - 1.875rem);
      justify-self: center;
    }
  }
  /* ab 1024px: gleiche Rechnung wie mit Leiste (--cw minus Leiste), damit Sprechblase und Aktionsleiste
     bündig mit den Spalten links und rechts abschließen, z. B. beim Perfektionieren */
  @media (min-width: 1024px) {
    .center:has(.bw.noeval) {
      width: calc(var(--cw) - var(--bar));
    }
  }
  /* Höhe der Leiste = Höhe des (quadratischen) Bretts = Breite des Bretts: Breite von .bw minus Leiste und Lücke */
  .evcol :global(.evbar) {
    height: calc(100cqi - 1.875rem);
  }
  .bwrap {
    border-radius: 0 0 var(--r-xs) var(--r-xs);
    overflow: hidden;
  }
  .ctrl.under {
    justify-content: center;
    flex-wrap: nowrap;
    gap: var(--s-2);
    height: var(--ctl-m);
    margin-top: var(--s-3);
  }
  /* Ansehen: Platz für die ganze Begründung; das Brett wird um dieselbe Höhe kleiner */
  .wrap.watching {
    --coach-h: 4.5rem;
    --coach-lines: 3;
  }
  .watching .ctrl.under {
    flex-wrap: wrap;
    height: auto;
    min-height: var(--ctl-m);
  }
  .alts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-1h);
    margin-right: var(--s-4);
  }
  @media (min-width: 1024px) {
    .wrap.watching {
      --chrome: 8rem;
    }
  }
  /* Fortschrittspunkte: ein Punkt je eigenem Zug */
  .dots {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-1h);
    margin: var(--s-3) 0 0;
  }
  .dots i {
    width: 0.75rem;
    height: 0.75rem;
    border-radius: 50%;
    background: color-mix(in srgb, var(--ink) 9%, transparent);
    box-shadow: var(--ring-soft-in);
    transition: background var(--dur-2) var(--spring);
  }
  .dots i.f {
    background: var(--good);
    box-shadow: none;
  }

  /* Zusätze in der Sprechblase (CoachBubble): Sterne, Fehler und Tipps, noch unsichere Stellen */
  .unsure {
    display: block;
    margin-top: var(--s-1);
    font-weight: 500;
  }
  .unsure a {
    color: var(--acc);
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 0.15em;
  }
  .stars {
    color: var(--warn);
    letter-spacing: -1px;
    margin-right: var(--s-1h);
  }
  .mute {
    color: var(--mute);
    margin-right: var(--s-1h);
  }
  .sess {
    margin: var(--s-2) 0 0;
    font-size: var(--t-xs);
    color: var(--mute);
  }

  .pick {
    margin: var(--s-2) 0 0;
    font-size: var(--t-s);
    color: var(--mute);
    text-wrap: pretty;
  }
  .pick a {
    display: block;
    color: var(--acc);
  }
  .who {
    display: flex;
    align-items: flex-start;
    gap: var(--s-2);
    margin: var(--s-1) 0 0;
    padding-left: 0;
    font-size: var(--t-s);
    color: var(--mute);
  }
  .wt {
    display: grid;
    min-width: 0;
    text-wrap: pretty;
  }
  .wt .on {
    color: var(--ink);
    text-underline-offset: 0.2em;
    text-decoration-color: var(--line);
  }
  /* König in der eigenen Farbe; füllt die Spalte des Aufklapp-Pfeils, der Text steht bündig mit dem Titel */
  .piece {
    flex: none;
    width: 1.5rem;
    text-align: center;
    font-size: var(--t-l);
    line-height: 1.2;
    color: var(--ink);
  }
  .title {
    font-size: var(--t-xl);
    line-height: 1.15;
    margin: 0 0 var(--s-1);
  }
  .intro {
    margin: var(--s-3) 0 0;
    color: var(--mute);
    font-size: var(--t-s);
    text-wrap: pretty;
  }
  /* linke Spalte: flache Fläche ohne Rahmen, bündig mit Brett oben und unten; langer Inhalt scrollt innen */
  .left {
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: color-mix(in srgb, var(--ink) 25%, transparent) transparent;
  }
  .left > :global(*) {
    flex: none;
  }
  .left > :global(.nb) {
    flex: 1 1 8rem;
  }
  /* Rechte Karte (SideCard): Inhalt je Tab; Zugliste und Analyse scrollen innen */
  .right {
    align-self: stretch;
  }
  .pane {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
  .pane[hidden] {
    display: none;
  }
  .scroll {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: var(--s-1h) var(--s-2);
  }
  .scroll > :global(.moves) {
    margin-top: var(--s-1);
  }
  /* mittlere und schmale Breite: Karte so hoch wie ihr Inhalt, die Liste begrenzt */
  @media (max-width: 1023px) {
    .scroll {
      max-height: 30vh;
    }
  }
</style>
