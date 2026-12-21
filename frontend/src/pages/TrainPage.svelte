<script lang="ts">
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
  import { chatContext } from '../lib/chat';
  import { api, ApiError, toApiError, variationTree, type MixedData, type Opening, type Side, type Summary, type Variation } from '../lib/api';
  import { de, dests } from '../lib/chess';
  import { engine, type Score } from '../lib/engine';
  import { requestWrongMove } from '../lib/wrong-move';
  import { Trainer } from '../lib/trainer.svelte';
  import { AnalysisBoard } from '../lib/analysis.svelte';
  import { lastSeen, progress, record, save, variationPath } from '../lib/progress.svelte';
  import { navigate } from '../lib/router.svelte';
  import { dueVariations, plyLabel, weakPlies, weakStart } from '../lib/progress-core';
  import { advance, buildQueue, current, type ReviewItem, type ReviewQueue } from '../lib/review-core';
  import { advanceStep, buildSession, currentStep, noteLearned, orderedLines, pickNew, progressOf, type LearnItem, type LearnSession } from '../lib/learn-core';
  import { isNeverPlayed } from '../lib/progress-core';
  import { endSession, inSession, nextInSession, sessionInfo } from '../lib/weak-session';
  import { concise, KIND_COLOR, type Shape } from '../lib/shapes';
  import { checkGuess, parseQuiz } from '../lib/quiz-core';
  import { play, preload, soundFor } from '../lib/sound';
  import { isEditableTarget, shortcutFor, type ShortcutAction, type ShortcutContext } from '../lib/shortcuts';
  import { dotStates, finishAttempt, isComplete, loadSession, openSession, pause, pickNext, position, restartSession, saveSession, selectionKey, summaryText, type PerfectSession } from '../lib/perfect-core';
  import { streakLine, streakWrong } from '../lib/streak.svelte';

  let { openingId: openingIdProp, openingIds, variationId: variationIdProp, mixed = false, watch: watchProp = false, ab, review: reviewProp = false, perfect, learn = false }: { openingId?: string; openingIds?: string[]; variationId?: string; mixed?: boolean; watch?: boolean; ab?: number; review?: boolean; perfect?: string[]; learn?: boolean } = $props();

  // Wiederholen (#/review): fällige Linien einzeln nacheinander; die aktuelle Linie ersetzt die Route-Parameter
  // Die Warteschlange entsteht erst, wenn feststeht, welche fälligen Linien es noch gibt (gelöschte fallen heraus)
  let rq = $state<ReviewQueue | null>(null);
  let revItem = $state<ReviewItem | null>(null);
  let rReady = $state(untrack(() => !reviewProp));
  $effect(() => {
    if (!reviewProp) return;
    untrack(async () => {
      const keys = dueVariations(progress);
      const known = new Map<string, Set<string>>();
      try {
        for (const id of new Set(keys.map((k) => k.split('/')[0]))) {
          try {
            known.set(id, new Set((await api.opening(id)).variations.map((v) => v.id)));
          } catch {
            known.set(id, new Set()); // Opening gibt es nicht mehr
          }
        }
      } catch {
        /* ohne Prüfung weiter */
      }
      rq = buildQueue(keys, (o, v) => known.get(o)?.has(v) ?? true);
      revItem = current(rq);
      rReady = true;
    });
  });
  // Neu lernen (#/lernen): nächste neue Linien als Ansehen, Üben, am Ende gemischte Abschluss-Runde; der Schritt ersetzt die Route-Parameter
  let lq = $state<LearnSession | null>(null);
  let lReady = $state(false);
  let lCount = $state(0);
  const lStep = $derived(learn && lq ? currentStep(lq) : null);
  const lProg = $derived(learn && lq ? progressOf(lq) : null);
  const watch = $derived(learn ? lStep?.phase === 'watch' : watchProp);
  const review = $derived(reviewProp || lStep?.phase === 'recap');
  const openingId = $derived(learn ? lStep?.opening : reviewProp ? revItem?.opening : openingIdProp);
  const variationId = $derived(learn ? lStep?.variation : reviewProp ? revItem?.variation : variationIdProp);
  const reviewEnd = $derived(reviewProp && rReady && !revItem);
  const learnEnd = $derived(learn && lReady && !lStep);


  let error = $state('');
  let reload = $state(0); // Zähler: „Nochmal“ lädt die Daten neu
  $effect(() => {
    if (!learn) return;
    untrack(async () => {
      try {
        const ids = openingIdProp ? [openingIdProp] : (await api.openings()).openings.map((o) => o.id);
        const lines: LearnItem[] = [];
        for (const id of ids) lines.push(...orderedLines(await api.opening(id)));
        const picked = pickNew(progress, lines);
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
  const quizActive = $derived(!!quiz && quizState === 'ask' && trainer?.phase === 'done' && mode === 'train' && !watch && !perfect && !review && !mixed);
  // Plan-Quiz offen oder noch nicht dran: Pläne links bleiben verborgen, sonst verraten sie die Lösung
  const hidePlans = $derived(!!quiz && mode === 'train' && !watch && !perfect && !review && !mixed && (trainer?.phase === 'play' || quizState === 'ask'));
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
    reload;
    void (lq?.idx ?? 0); // neuer Schritt beim Neu-Lernen: Linie neu aufbauen
    error = '';
    (async () => {
      try {
        if (mx) {
          mixedData = await api.mixed(oid, oids);
          opening = oid ? await api.opening(oid) : null;
          if (oids) openingNames = Object.fromEntries(Object.values(mixedData.variations).map((v) => [v.opening, v.opening_name]));
          newMixedRound();
        } else if (oid && vid) {
          opening = await api.opening(oid);
          const v = opening.variations.find((x) => x.id === vid);
          if (!v) throw new ApiError(404, '', 'Diese Linie gibt es nicht.');
          startVariation(v);
        } else if (pids) {
          await startPerfectSession(pids);
        }
      } catch (e) {
        if (reviewProp && rq) {
          revItem = advance(rq); // Linie gibt es nicht mehr: überspringen
          return;
        }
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
    startTrainer(new Trainer(variationTree(v), { side: v.side, mixed: false, start: ab !== undefined ? Math.min(weakStart(ab), v.moves.length - 1) : v.start, bothSides: () => progress.settings.bothSides }));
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
    untrack(() => t.ends.forEach((e) => record(e.opening, e.variation, { stars: t.stars, errors: t.errors, hints: t.hints, mode: lStep?.phase === 'recap' ? 'recap' : review ? 'review' : mixed ? 'mixed' : ab !== undefined ? 'weak' : 'train', wrongPlies: [...t.wrongPlies], rightPlies: [...t.rightPlies] })));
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
    if (reviewProp && rq) {
      revItem = advance(rq);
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

  function onmove(from: Key, to: Key) {
    if (mode === 'analysis') ana?.move(from, to);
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
  const watchShapes = $derived<Shape[]>(
    watchMove
      ? [
          ...watchMove.marks.map((s) => ({ orig: s, color: KIND_COLOR.mark })),
          ...watchMove.arrows.map(([a, b, k]) => ({ orig: a, dest: b, color: KIND_COLOR[k] })),
        ]
      : [],
  );
  const viewPos = $derived.by(() => {
    if (!trainer || view === null || mode !== 'train') return null;
    const g = new Chess();
    let last = null;
    for (let i = 0; i < view; i++) last = g.move(list[i].san);
    return { fen: g.fen(), turn: g.turn(), check: g.isCheck(), lastMove: last ? ([last.from, last.to] as [Key, Key]) : undefined };
  });
  const navLen = $derived(mode === 'analysis' && ana ? ana.hist.length : plies);
  const navCur = $derived(mode === 'analysis' && ana ? ana.cur : (view ?? plies));
  function go(k: number) {
    if (mode === 'analysis' && ana) return ana.goto(k);
    const n = Math.max(0, Math.min(plies, k));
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
    } else progress.settings.showEval = !progress.settings.showEval, save();
  }

  function onkey(e: KeyboardEvent) {
    const t = e.target as HTMLElement;
    if (isEditableTarget(t) || e.altKey || e.ctrlKey || e.metaKey) return;
    if (helpOpen) return;
    const sc = shortcutFor({ key: e.key, ctrlKey: e.ctrlKey, altKey: e.altKey, metaKey: e.metaKey, repeat: e.repeat, isComposing: e.isComposing, target: t }, shortcutCtx);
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
  let more = $state(false);
  const coach = $derived.by(() => {
    if (!trainer || mode !== 'train') return null;
    if (watch && variation && view !== null) {
      const p = list[view - 1];
      if (!p) return { kind: 'info' as const, title: 'Ansehen', ...concise(variation.intro), lead: concise(variation.intro).lead || 'Mit → geht es Zug für Zug weiter.' };
      const own = p.color === trainer.side;
      return {
        kind: (own ? 'good' : 'info') as 'good' | 'info',
        title: `${Math.floor((view - 1) / 2) + 1}${p.color === 'w' ? '.' : '...'} ${de(p.san)}`,
        ...concise(watchMove?.comment),
      };
    }
    if (view !== null) {
      const p = trainer.played[view - 1];
      return {
        kind: 'info' as const,
        title: p ? `Rückblick: ${Math.floor((view - 1) / 2) + 1}${p.color === 'w' ? '.' : '...'} ${de(p.san)}` : 'Rückblick: Ausgangsstellung',
        lead: 'Mit → oder ↓ zurück zur aktuellen Stellung.',
        rest: '',
      };
    }
    // Perfektionieren: nur ✓ oder ✗ (der Fehler kommt mit dem richtigen Zug vom Trainer), am Ende „Perfekt!“
    if (perfect && pSession && trainer.phase !== 'failed') {
      if (trainer.phase === 'done') {
        const all = isComplete(pSession);
        return { kind: 'done' as const, title: all ? 'Alles perfekt!' : 'Perfekt!', lead: all ? summaryText(pSession, Date.now()) : `Es war „${finished?.title ?? ''}“.`, rest: '' };
      }
      if (trainer.feedback?.kind !== 'good') return { kind: 'info' as const, title: 'Ohne Hilfen', lead: 'Der erste Fehler beendet den Versuch.', rest: '' };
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
      return { kind: 'info' as const, title: trainer.opponentThinking ? 'Der Gegner zieht …' : `Du bist dran · ${board?.turnColor === 'black' ? 'Schwarz' : 'Weiß'}`, lead: '', rest: '' };
    }
    return { kind: f.kind, title: f.title ?? '', ...concise(f.text) };
  });
  $effect(() => {
    void coach?.lead;
    more = false;
  });
  // Symbole der Sprechblase als SVG-Pfade (gleiche Formen wie die Symbole auf dem Brett)
  const ICON: Record<string, string> = {
    good: 'M4.5 8.2l2.3 2.3 4.7-4.9',
    bad: 'M5.3 5.3l5.4 5.4M10.7 5.3l-5.4 5.4',
    info: 'M8 7.4v4M8 4.9v.1',
    inacc: 'M8 4.6v4.2M8 11.2v.1',
    done: 'M8 3.6l1.3 2.8 3 .4-2.2 2.1.6 3L8 10.4l-2.7 1.5.6-3-2.2-2.1 3-.4z',
  };
  // Symbole der Navigationsleiste
  const NAV = {
    first: 'M4.5 4v8M11.5 4 7.5 8l4 4',
    prev: 'M10 4 6 8l4 4',
    next: 'M6 4l4 4-4 4',
    last: 'M11.5 4v8M4.5 4l4 4-4 4',
    flip: 'M5 3v10M2.75 10.75 5 13l2.25-2.25M11 13V3M8.75 5.25 11 3l2.25 2.25',
    soundOn: 'M2.5 6.25h2.25L8 3.5v9L4.75 9.75H2.5zM10.75 5.75a3.25 3.25 0 0 1 0 4.5M12.5 4a5.75 5.75 0 0 1 0 8',
    soundOff: 'M2.5 6.25h2.25L8 3.5v9L4.75 9.75H2.5zM10.5 6.25l3.5 3.5M14 6.25l-3.5 3.5',
    help: 'M6.1 6.2a2 2 0 1 1 2.9 1.8c-.7.4-1 .8-1 1.6M8 12v.1',
  };

  // Linke Spalte: Titel als Aufklapp-Menü mit Kernidee, Plänen und Fortsetzung
  let conceptOpen = $state(untrack(() => !perfect && !review)); // wie Entwurf C: Kernidee und Pläne sichtbar, außer wenn die Linie geheim ist
  let ideaShapes = $state<Shape[] | null>(null);
  const conceptSummary = $derived(variation?.summary ?? finished?.summary); // hidePlans blendet Pläne bei offenem Quiz aus
  const heading = $derived(
    mode === 'analysis'
      ? `Analyse${variation ? `: ${variation.title}` : finished ? `: ${finished.title}` : ''}`
      : variation
        ? variation.title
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
    const out: { no: number; w?: { san: string; pre: boolean; i: number }; b?: { san: string; pre: boolean; i: number } }[] = [];
    list.forEach((p, i) => {
      const no = Math.floor(i / 2) + 1;
      if (p.color === 'w' || !out.length) out.push({ no });
      out[out.length - 1][p.color] = { san: de(p.san), pre: p.pre, i };
    });
    return out;
  });

  // Zuletzt geübt: eine Variation direkt, im gemischten Modus das Opening bzw. alles
  const seen = $derived(lastSeen(perfect ? (pIds.length === 1 ? `${pIds[0]}/` : '') : mixed ? (openingId ? `${openingId}/` : '') : `${openingId}/${variationId}`));
  const crumb = $derived(perfect ? (opening ? `${opening.name} · perfektionieren` : 'Perfektionieren') : mixed ? (opening ? `${opening.name} · gemischt` : openingIds ? 'Gemischt' : 'Alle Openings · gemischt') : (opening?.name ?? ''));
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
    const ids = given.length ? given : (await api.openings()).openings.map((o) => o.id); // ohne IDs: alle Openings
    if (!ids.length) throw new Error('Keine Openings vorhanden.');
    pIds = ids;
    const os = await Promise.all(ids.map((id) => api.opening(id)));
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
      record(v.opening, v.id, { stars: t.stars, errors: t.errors, hints: t.hints, mode: 'perfect', failed: ph === 'failed', wrongPlies: [...t.wrongPlies], rightPlies: [...t.rightPlies] });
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
          moves: mode === 'analysis' && ana ? ana.hist.slice(0, ana.cur) : list.slice(0, view ?? plies).map((p) => p.san),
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
{:else if reviewEnd}
  <section class="revend">
    <h2>{rq?.items.length ? 'Alles wiederholt' : 'Nichts fällig'}</h2>
    <p>{rq?.items.length ? `${rq.items.length} ${rq.items.length === 1 ? 'Linie' : 'Linien'} geschafft. Die nächste Wiederholung kommt von selbst.` : 'Heute ist keine Linie zur Wiederholung dran.'}</p>
    <a class="btn pri" href="#/">Zur Startseite</a>
  </section>
{:else if learnEnd}
  <section class="revend">
    <h2>{lCount ? 'Neu gelernt' : 'Nichts Neues'}</h2>
    <p>{lCount ? `${lCount} ${lCount === 1 ? 'neue Linie' : 'neue Linien'} geschafft. Sie sind morgen zur Wiederholung dran.` : 'Heute gibt es keine neue Linie mehr. Das Tageslimit ist erreicht oder alles wurde schon geübt.'}</p>
    <a class="btn pri" href="#/">Zur Startseite</a>
  </section>
{:else if trainer && board}
  <div class="fit">
  <div class="wrap">
    <!-- links: worum es geht -->
    <aside class="side left">
      {#snippet sub()}
        <p class="who">
          <span class="piece" aria-hidden="true">{trainer!.side === 'w' ? '♔' : '♚'}</span>
          <span class="wt">
            <span class="on">{reviewHidden ? 'Wiederholen' : crumb} · {trainer!.side === 'w' ? 'Weiß' : 'Schwarz'}</span>
            <span class="seen" class:stale={seen.stale}>{seen.never ? seen.text : `zuletzt ${seen.text}`}{seen.stale ? ' · auffrischen' : ''}</span>
          </span>
        </p>
        {#if mode === 'train' && !watch && !perfect && !review && trainer!.myMovesTotal > 0}
          <div class="dots" role="img" aria-label="{trainer!.myMovesDone} von {trainer!.myMovesTotal} eigenen Zügen">
            {#each { length: trainer!.myMovesTotal } as _, i}<i class:f={i < trainer!.myMovesDone}></i>{/each}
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
        {#if !review}<p class="intro">{perfect ? 'Erkenne sie am Zug des Gegners und spiel sie fehlerfrei.' : 'Du weißt nicht, welche Variation kommt. Reagiere einfach auf den Gegner.'}</p>{/if}
      {/if}
    </aside>

    <!-- Mitte: Sprechblase und Brett -->
    <div class="center">
      {#if coach}
        <div class="coach {coach.kind}" class:open={more} aria-live="polite">
          <span class="ico" aria-hidden="true"><svg viewBox="0 0 16 16"><path d={ICON[coach.kind]} pathLength="1" /></svg></span>
          <div class="txt">
            <p>
              {#if coach.title}<b>{coach.title}</b>{/if}
              {#if coach.kind === 'done' && !perfect}
                <span class="stars" aria-label="{trainer.stars} von 3 Sternen">{'★'.repeat(trainer.stars)}{'☆'.repeat(3 - trainer.stars)}</span>
                <span class="mute">{trainer.errors} Fehler · {trainer.hints} Tipps</span>
              {/if}
              {#if coach.kind === 'done' && unsure.length}
                <span class="unsure">Noch unsicher:
                  {#each unsure as u, i}<a href="#/o/{openingId}/v/{variation?.id}/ab/{u.ply}">{u.label}</a>{i < unsure.length - 1 ? ', ' : ''}{/each}
                </span>
              {/if}
              {#if coach.lead}<span class="lead">{coach.lead}</span>{/if}
              {#if coach.rest}
                <button class="more" class:open={more} aria-expanded={more} aria-label={more ? 'Weniger anzeigen' : 'Mehr anzeigen'} onclick={() => (more = !more)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 6.5l3 3 3-3" /></svg></button>
              {/if}
            </p>
            {#if more}<p class="rest" role="note">{coach.rest}</p>{/if}
          </div>
        </div>
      {:else if ana?.classification}
        <div class="coach {ana.classification.kind === 'bad' ? 'bad' : ana.classification.kind === 'inacc' ? 'info' : 'good'}">
          <span class="ico" aria-hidden="true"><svg viewBox="0 0 16 16"><path d={ICON[ana.classification.kind === 'bad' ? 'bad' : ana.classification.kind === 'inacc' ? 'inacc' : 'good']} /></svg></span>
          <div class="txt">
            <p>
              <b>{de(ana.classification.san)}: {ana.classification.label}</b>
              {#if ana.classification.best}<span class="lead">Besser war {de(ana.classification.best)}.</span>{/if}
            </p>
          </div>
        </div>
      {:else}
        <div class="coach info"><span class="ico" aria-hidden="true"><svg viewBox="0 0 16 16"><path d={ICON.info} /></svg></span><div class="txt"><p><b>Analyse</b> <span class="lead">Zieh frei für beide Seiten weiter.</span></p></div></div>
      {/if}

      <div class="bw" class:noeval={!evalOn || engineFailed}>
        <!-- Bewertungsleiste senkrecht links am Brett; ohne Bewertung entfällt die Spalte, damit Sprechblase und Brett bündig abschließen -->
        {#if evalOn && !engineFailed}<div class="evcol"><EvalBar {score} turn={board.turnColor === 'white' ? 'w' : 'b'} flipped={flipped} /></div>{/if}
        <div class="bwrap">
          <Board {...board} orientation={flipped ? 'black' : 'white'} {onmove} bind:drawn={quizGuess} />
        </div>
      </div>

      {#if watch}
        <div class="ctrl under">
          {#if view === plies}
            {#if learn}<button class="btn pri" onclick={next}>Jetzt üben <span aria-hidden="true">→</span></button>{:else}<a class="btn pri" href="#/o/{openingId}/v/{variationId}">Jetzt üben <span aria-hidden="true">→</span></a>{/if}
          {:else if learn}
            <button class="btn" onclick={next}>Direkt üben</button>
          {:else}
            <a class="btn" href="#/o/{openingId}/v/{variationId}">Direkt üben</a>
          {/if}
        </div>
      {:else if quizActive}
        <div class="ctrl under">
          <button onclick={() => (quizState = 'shown')}>Zeig mir den Plan</button>
        </div>
      {:else if mode === 'train' && trainer.phase === 'play' && !noAssist}
        <div class="ctrl under">
          <button aria-keyshortcuts="H" title="Tipp (H)" onclick={() => trainer!.hint()} disabled={!trainer.userTurn || view !== null}>Tipp</button>
          <button aria-keyshortcuts="Z" title="Zug zeigen (Z)" onclick={() => trainer!.showMove()} disabled={!trainer.userTurn || view !== null}>Zug zeigen</button>
          {#if variation && !review && !learn && trainer.myMovesDone === 0 && view === null}
            <a class="btn" href="#/o/{openingId}/v/{variationId}/ansehen" aria-keyshortcuts="A" title="Erst ansehen (A)">Erst ansehen</a>
          {/if}
        </div>
      {:else}
        <div class="ctrl under"></div>
      {/if}
    </div>

    <!-- rechts: eine Karte, von oben nach unten: Fortschritt, Züge, Navigation, Aktionen -->
    <section class="side right">
      <div class="card">
        {#if chatAllowed}
          <div class="tabbar">
            <PillTabs label="Rechte Spalte" tabs="rcard" full bind:value={cardTab} options={[{ value: 'moves', label: 'Züge' }, { value: 'chat', label: 'KI-Chat' }]} />
          </div>
        {/if}
        <div class="panel">
        <div class="pane" hidden={showChat} role={chatAllowed ? 'tabpanel' : undefined} id={chatAllowed && !showChat ? 'rcard-panel' : undefined} aria-labelledby={chatAllowed ? 'rcard-tab-moves' : undefined}>
        <OpeningName moves={mode === 'analysis' && ana ? ana.hist : list.map((p) => p.san)} ply={navCur} hidden={(mixed || review || !!perfect) && mode === 'train' && trainer?.phase !== 'done'} />
        {#if mode === 'train'}
          {@const total = trainer.myMovesTotal}
          {#if perfect && pSession}<PerfectProgress dots={pDots} fresh={pSession.last} />{:else}
          <header class="phead">
            <div class="pline">
              {#if watch}
                <span class="plabel">Ansehen</span>
                <span class="pcount">{navCur} / {plies}</span>
              {:else}
                <span class="plabel">{review && rq ? `Wiederholung ${rq.idx + 1} / ${rq.items.length}` : trainer.phase === 'done' ? 'Geschafft' : progress.settings.bothSides ? 'Du ziehst beide Seiten' : 'Fortschritt'}</span>
                <span class="pcount">{trainer.myMovesDone} / {total}</span>
              {/if}
            </div>
            <div class="bar"><i style:width="{watch ? (navCur / Math.max(1, plies)) * 100 : (trainer.myMovesDone / Math.max(1, total)) * 100}%"></i></div>
          </header>
          {/if}
          <div class="scroll">
            <ol class="mtable" aria-label="Gespielte Züge">
              {#each rows as r}
                <li>
                  <span class="no">{r.no}.</span>
                  {#each [r.w, r.b] as m}
                    {#if m}
                      <button class="mv" class:pre={m.pre} class:on={m.i + 1 === navCur} onclick={() => go(m.i + 1)}>{m.san}</button>
                    {:else}
                      <span class="mv empty">{r === rows[0] && !r.w ? '…' : ''}</span>
                    {/if}
                  {/each}
                </li>
              {:else}
                <li class="none">
                  <span class="no">1.</span>
                  <span class="wait">{board.turnColor === 'white' ? 'Weiß beginnt' : 'Schwarz am Zug'}</span>
                </li>
              {/each}
            </ol>
          </div>
        {:else if ana}
          <div class="scroll"><AnalysisPanel {ana} {engineReady} {engineFailed} /></div>
        {/if}
        </div>
        {#if chatAllowed && chatCtx}
          <div class="pane" hidden={!showChat} role="tabpanel" id={showChat ? 'rcard-panel' : undefined} aria-labelledby="rcard-tab-chat">
            {#key trainer}<ChatPanel ctx={chatCtx} active={showChat} reuse={mode === 'analysis' && ana ? () => ana?.result ?? null : undefined} />{/key}
          </div>
        {/if}

        </div>
        <div class="navbar" role="toolbar" aria-label="Züge durchgehen">
          <button class="ib" aria-label="Zum Anfang" title="Zum Anfang (↑)" disabled={navCur === 0} onclick={() => go(0)}><svg viewBox="0 0 16 16"><path d={NAV.first} /></svg></button>
          <button class="ib" aria-label="Zug zurück" title="Zug zurück (←)" disabled={navCur === 0} onclick={() => go(navCur - 1)}><svg viewBox="0 0 16 16"><path d={NAV.prev} /></svg></button>
          <button class="ib" class:hot={view !== null && !watch} aria-label="Zug vor" title="Zug vor (→)" disabled={navCur === navLen} onclick={() => go(navCur + 1)}><svg viewBox="0 0 16 16"><path d={NAV.next} /></svg></button>
          <button class="ib" aria-label="Zum Ende" title="Zur aktuellen Stellung (↓)" disabled={navCur === navLen} onclick={() => go(navLen)}><svg viewBox="0 0 16 16"><path d={NAV.last} /></svg></button>
          <span class="sep" aria-hidden="true"></span>
          <button class="ib" aria-label="Brett drehen" title="Brett drehen (F)" aria-keyshortcuts="F" onclick={() => (flipped = !flipped)}><svg viewBox="0 0 16 16"><path d={NAV.flip} /></svg></button>
          <button class="ib" aria-label={progress.settings.sound ? 'Ton aus' : 'Ton an'} title={(progress.settings.sound ? 'Ton aus' : 'Ton an') + ' (M)'} aria-keyshortcuts="M" aria-pressed={progress.settings.sound} onclick={() => { progress.settings.sound = !progress.settings.sound; save(); if (progress.settings.sound) play('move'); }}><svg viewBox="0 0 16 16"><path d={progress.settings.sound ? NAV.soundOn : NAV.soundOff} /></svg></button>
          <button class="ib" aria-label="Hilfe und Kürzel" title="Hilfe und Kürzel (?)" aria-haspopup="dialog" onclick={(e) => { helpTrigger = e.currentTarget; helpOpen = true; }}><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.25" /><path d={NAV.help} /></svg></button>
        </div>

        <footer class="actions">
          {#if mode === 'analysis' && ana}
            <button class="pri" onclick={next}>{perfect ? (pAll ? 'Alle nochmal' : 'Nächste Variante') : mixed ? 'Nächste Runde' : 'Nächste Variation'}</button>
            <div class="two">
              <button onclick={() => ana!.goto(ana!.reference.length)}>Endstellung</button>
              <button onclick={restart}>Nochmal</button>
            </div>
          {:else if watch}
            <button class="ghost" onclick={() => go(0)}>Von vorn</button>
          {:else if perfect}
            {#if trainer.phase === 'play'}
              <button class="ghost" onclick={restart}>Neu starten</button>
            {:else}
              <button class="pri" onclick={next}>{pAll ? 'Alle nochmal' : 'Nächste Variante'}</button>
              {#if trainer.phase === 'failed'}<button onclick={restart}>Diese nochmal</button>{:else}<button onclick={toAnalysis}>Zur Analyse</button>{/if}
            {/if}
          {:else if trainer.phase === 'done'}
            <button class="pri" onclick={toAnalysis}>Zur Analyse</button>
            <div class="two">
              <button onclick={restart}>Nochmal</button>
              <button onclick={next}>{mixed ? 'Nächste Runde' : inWeakSession ? 'Nächste Stelle' : learn ? 'Weiter' : 'Nächste'}</button>
            </div>
          {:else}
            <button class="ghost" onclick={restart}>Neu starten</button>
            <label class="sw">
              <input type="checkbox" bind:checked={progress.settings.bothSides} onchange={() => { save(); trainer!.resume(); }} />
              Gegnerzüge selbst ziehen
            </label>
          {/if}
          {#if !perfect}
            <label class="sw">
              <input type="checkbox" bind:checked={progress.settings.showEval} onchange={save} />
              Bewertung anzeigen
            </label>
          {/if}
        </footer>
      </div>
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
    gap: 0.75rem;
  }
  .revend p {
    color: var(--mute);
    margin: 0 0 0.75rem;
  }
  /* Layout ab 1101px: drei Spalten füllen die Höhe des Hauptbereichs (kein Seiten-Scrollen); das Brett
     (samt Bewertungsleiste) wird aus Höhe und Breite dieses Bereichs berechnet, alle Spalten schließen bündig ab.
     Darunter bleibt es ein normales Raster, das mit der Seite scrollt. */
  .fit {
    display: contents;
  }
  .wrap {
    --gap: clamp(1rem, 2vw, 2rem);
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
  @media (min-width: 1101px) {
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
  /* Mitte: Status-Strip, Brett mit senkrechter Bewertungsleiste, Aktionsleiste; ab 1101px vertikal zentriert */
  @media (min-width: 1101px) {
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
    gap: 0.375rem;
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
    height: 2.75rem;
    margin-top: var(--s-3);
  }
  .ctrl.under button,
  .ctrl.under .btn {
    min-height: 2.25rem;
    padding: var(--s-1) var(--s-4);
    font-size: var(--t-s);
    justify-content: center;
    white-space: nowrap;
  }
  /* Fortschrittspunkte: ein Punkt je eigenem Zug */
  .dots {
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
    margin: var(--s-3) 0 0;
  }
  .dots i {
    width: 0.75rem;
    height: 0.75rem;
    border-radius: 50%;
    background: color-mix(in srgb, var(--ink) 9%, transparent);
    box-shadow: var(--ring-soft-in);
    transition: background 0.3s var(--spring);
  }
  .dots i.f {
    background: var(--good);
    box-shadow: none;
  }

  /* Sprechblase über dem Brett (wie bei Chessigma) */
  .unsure {
    display: block;
    margin-top: 0.25rem;
    font-weight: 500;
  }
  .unsure a {
    color: var(--acc);
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 0.15em;
  }
  .sess {
    margin: var(--s-2) 0 0;
    font-size: var(--fs-sm);
    color: var(--mute);
  }
  /* Status-Strip über dem Brett: feste Höhe, damit das Brett nie springt; „mehr“ klappt als Overlay auf */
  .coach {
    position: relative;
    display: flex;
    gap: var(--s-3);
    align-items: center;
    height: 3rem;
    padding: 0 var(--s-3);
    border-radius: var(--r-m) var(--r-m) 0 0;
    background: var(--panel);
    font-size: var(--t-s);
    line-height: 1.3;
  }
  .coach .txt {
    min-width: 0;
    flex: 1;
  }
  .coach .txt > p:first-child {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    overflow: hidden;
  }
  .coach.good,
  .coach.done {
    background: color-mix(in srgb, #5fb54a 22%, var(--bg));
  }
  .coach.bad {
    background: color-mix(in srgb, #ef4444 16%, var(--bg));
  }
  .coach .txt .rest {
    position: absolute;
    z-index: 5;
    left: 0;
    right: 0;
    top: 100%;
    max-height: 9rem;
    overflow-y: auto;
    padding: var(--s-2) var(--s-3);
    border-radius: 0 0 var(--r-m) var(--r-m);
    background: var(--surface-2);
    box-shadow: var(--e-2);
    color: var(--ink);
  }
  .ico {
    flex: none;
    display: grid;
    place-items: center;
    width: 1.75rem;
    height: 1.75rem;
    border-radius: 50%;
    font-weight: 700;
    font-size: var(--fs-md);
    color: #fff;
    background: var(--mute);
    margin-top: 0;
  }
  .ico svg {
    width: 1rem;
    height: 1rem;
    fill: none;
    stroke: #fff;
    stroke-width: 1.9;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .done .ico svg path {
    fill: #fff;
    stroke-width: 1.2;
    /* Abschluss: der Stern zeichnet sich ein und füllt sich dann („Checkmark draw“ aus dem Design von toms-branch) */
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    fill-opacity: 0;
    animation:
      star-draw 0.55s cubic-bezier(0.65, 0, 0.35, 1) 0.2s forwards,
      star-fill 0.3s ease 0.65s forwards;
  }
  .done .ico {
    animation: ico-pop 0.45s var(--spring) both;
  }
  @keyframes star-draw {
    to {
      stroke-dashoffset: 0;
    }
  }
  @keyframes star-fill {
    to {
      fill-opacity: 1;
    }
  }
  @keyframes ico-pop {
    from {
      scale: 0.4;
      opacity: 0;
    }
  }
  .good .ico,
  .done .ico {
    background: #5fb54a;
  }
  .bad .ico {
    background: #ef4444;
  }
  .txt p {
    margin: 0;
  }
  .txt b {
    margin-right: 0.375rem;
  }
  .txt .lead {
    margin-right: 0.375rem;
  }
  .txt .mute {
    color: var(--mute);
    margin-right: 0.375rem;
  }
  /* „mehr“: nur ein dezenter Pfeil am Ende des Satzes */
  button.more {
    all: unset;
    box-sizing: border-box;
    display: inline-grid;
    place-items: center;
    vertical-align: middle;
    width: 1.5rem;
    height: 1.5rem;
    border-radius: var(--r-sm);
    color: var(--mute);
    cursor: pointer;
  }
  button.more:hover {
    color: var(--ink);
    background: color-mix(in srgb, var(--ink) 8%, transparent);
  }
  button.more:focus-visible {
    outline: 2px solid var(--plan);
  }
  button.more svg {
    width: 1rem;
    height: 1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
    transition: transform 0.18s ease;
  }
  button.more.open svg {
    transform: rotate(180deg);
  }
  @media (prefers-reduced-motion: reduce) {
    button.more svg {
      transition: none;
    }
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
    padding-left: 2rem; /* bündig mit dem Titeltext neben dem Pfeil */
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
  }
  .seen.stale {
    color: var(--warn);
    font-weight: 600;
  }
  .piece {
    display: none;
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
  /* Rechte Karte: eine flache Fläche, Bereiche nur durch 1px-Linien getrennt (kein Box-in-Box) */
  .right {
    align-self: stretch;
  }
  .card {
    display: flex;
    flex-direction: column;
    height: 100%;
    contain: size; /* bestimmt die Zeilenhöhe nicht mit, nimmt nur die Höhe von Brett und Kopfzeile an */
    background: var(--panel);
    border-radius: var(--r-l);
    overflow: hidden;
  }
  .panel {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: none;
  }
  .phead {
    display: grid;
    gap: var(--s-2);
    padding: var(--s-3) var(--s-4);
    border-bottom: 1px solid var(--line);
  }
  .pline {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: var(--t-s);
    font-weight: 600;
    color: var(--ink);
  }
  .pcount {
    font-size: var(--t-m);
    font-weight: 700;
    color: var(--ink);
    font-variant-numeric: tabular-nums;
  }
  .bar {
    height: 0.375rem;
    border-radius: var(--r-pill);
    background: var(--line);
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--good);
    transition: width 0.35s ease;
  }
  .scroll {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 0.375rem 0.5rem;
  }
  /* Tabs „Züge“ / „KI-Chat“ oben in der Karte; der Inhalt darunter wechselt, Navigation und Aktionen bleiben */
  .tabbar {
    padding: var(--s-2) var(--s-3);
    border-bottom: 1px solid var(--line);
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
  .card :global(.scroll > .moves) {
    margin-top: 0.25rem;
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
    border-radius: var(--r-sm);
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
    all: unset;
    justify-self: start;
    padding: 0.1875rem 0.5rem;
    border-radius: var(--r-sm);
    font-weight: 600;
    font-size: var(--fs-lg);
    cursor: pointer;
  }
  .mtable button.mv:hover {
    background: var(--accbg);
  }
  .mtable button.mv:focus-visible {
    outline: 2px solid var(--plan);
  }
  .mtable .mv.pre {
    color: var(--mute);
    font-weight: 400;
  }
  .mtable .mv.on {
    background: var(--acc);
    color: var(--bg);
  }
  .mtable .mv.empty {
    cursor: default;
    color: var(--mute);
  }
  /* Navigationsleiste: ⏮ ◀ ▶ ⏭ | drehen, Ton */
  .navbar {
    display: flex;
    gap: 0.25rem;
    padding: var(--s-2);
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
  .ib.hot {
    background: var(--ink);
    color: var(--bg);
  }
  .ib.hot:hover:not(:disabled) {
    background: var(--ink);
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
  .sep {
    width: 1px;
    margin: 0.375rem 0.125rem;
    background: var(--line);
  }
  .actions {
    display: grid;
    gap: var(--s-2);
    padding: var(--s-3);
    border-top: 1px solid var(--line);
  }
  .actions button {
    justify-content: center;
    min-height: 2.5rem;
  }
  .actions button:not(.pri):not(.ghost) {
    background: var(--bg);
  }
  .actions .two {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
  }
  .actions .sw {
    font-size: var(--t-s);
    min-height: 2rem;
  }
  /* mittlere und schmale Breite: Karte so hoch wie ihr Inhalt */
  @media (max-width: 1100px) {
    .card {
      contain: none;
      height: auto;
    }
    .scroll {
      max-height: 30vh;
    }
  }
  button.ghost {
    background: none;
  }
  .small {
    font-size: var(--fs-sm);
  }
  .stars {
    color: var(--warn);
    letter-spacing: -1px;
    margin-right: 0.375rem;
  }
</style>
