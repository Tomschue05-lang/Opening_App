<script lang="ts">
  // „Meine Partien“ (H7): chess.com-Konto verbinden und die eigenen Partien nach Openings auswerten.
  import { untrack } from 'svelte';
  import { api, customLinesApi, toApiError, type OpeningOverview } from '../lib/api';
  import ErrorNotice from '../components/ErrorNotice.svelte';
  import { chesscomApi, type ChesscomGame, type StoredAnalysis, type TimeClass } from '../lib/chesscom-api';
  import { partienCache } from '../lib/partien-cache';
  import { analyzeGames, clearAccuracies, getAccuracy, importAccuracies, unsavedAccuracies, type AccuracyResult } from '../lib/partien-accuracy';
  import { aggregateOpenings, canLearn, deviations, formatDate, inRange, moveLabel, pct, practiceHref, sortRows, syncDue, totals, type Deviation, type SortKey } from '../lib/partien-core';
  import { bookable, bookedCount } from '../lib/partien-weak';
  import { bookPartien, progress, save } from '../lib/progress.svelte';
  import PillTabs from '../components/PillTabs.svelte';
  import SideDot from '../components/SideDot.svelte';
  import { openAnalysis } from '../lib/analysis-game';

  const KEY = 'opening-trainer-chesscom';
  const NAME_RE = /^[A-Za-z0-9_-]{3,25}$/;

  type Classes = 'standard' | TimeClass;
  interface Saved { user: string; months: string; classes: Classes }
  function load(): Saved {
    try {
      return { user: '', months: '6', classes: 'standard', ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
    } catch {
      return { user: '', months: '6', classes: 'standard' };
    }
  }
  const saved = load();
  let user = $state(saved.user);
  let months = $state(saved.months);
  let classes = $state<Classes>(saved.classes);
  let input = $state('');
  let inputError = $state('');
  let checking = $state(false);

  let allGames = $state.raw<ChesscomGame[]>([]); // nur ersetzt, nie verändert
  let shownUser = ''; // für wen allGames gerade gilt
  let openings = $state<OpeningOverview[]>([]);
  let syncMsg = $state('');
  let loadError = $state('');
  let loading = $state(false);
  let refreshing = $state(false); // Daten sind da, im Hintergrund wird nachgesehen (I18)
  let acc = $state({ done: 0, total: 0 });
  let accTick = $state(0);
  let accRunning = $state(false);
  let abort: AbortController | undefined;

  const persist = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ user, months, classes }));
    } catch {
      /* Speicher voll oder gesperrt: Einstellung gilt nur für diese Sitzung */
    }
  };
  const SYNC_KEY = 'opening-trainer-chesscom-sync';
  const lastSync = (name: string): number | undefined => {
    try {
      const v = JSON.parse(localStorage.getItem(SYNC_KEY) ?? '{}')[name.toLowerCase()];
      return typeof v === 'number' ? v : undefined;
    } catch {
      return undefined;
    }
  };
  const markSync = (name: string) => {
    try {
      const all = JSON.parse(localStorage.getItem(SYNC_KEY) ?? '{}');
      all[name.toLowerCase()] = Date.now();
      localStorage.setItem(SYNC_KEY, JSON.stringify(all));
    } catch {
      /* ohne Zeitstempel wird beim nächsten Laden eben wieder abgeglichen */
    }
  };
  const classList = (c: Classes): TimeClass[] => (c === 'standard' ? ['bullet', 'blitz', 'rapid'] : [c]);
  const nameOf = (id: string) => openings.find((o) => o.id === id)?.name ?? id;

  api.openings().then((r) => (openings = r.openings)).catch(() => {});

  /** Eigene Abweichungen der letzten 30 Tage als Schwachstellen buchen (I5); je Partie nur einmal. */
  async function bookWeak(list: ChesscomGame[]) {
    if (!progress.settings.partienWeak) return;
    const todo = list.filter((g) => bookable(g) && !progress.bookedGames.includes(g.id));
    if (!todo.length) return;
    const vars = new Map<string, Set<string>>();
    await Promise.all(
      [...new Set(todo.map((g) => g.opening.id!))].map((id) =>
        api.opening(id).then((o) => vars.set(id, new Set(o.variations.map((v) => v.id)))).catch(() => {}),
      ),
    );
    bookPartien(todo, (o, v) => !!vars.get(o)?.has(v));
  }

  async function connect(e: Event) {
    e.preventDefault();
    const name = input.trim();
    inputError = '';
    if (!NAME_RE.test(name)) return (inputError = 'Der Name hat 3 bis 25 Zeichen: Buchstaben, Ziffern, „_“ oder „-“.');
    checking = true;
    try {
      const s = await chesscomApi.status(name);
      if (!s.exists) return (inputError = 'Diesen Namen gibt es bei chess.com nicht.');
      user = name;
      persist();
    } catch (err) {
      inputError = toApiError(err).message;
    } finally {
      checking = false;
    }
  }

  function disconnect() {
    abort?.abort();
    clearAccuracies();
    if (user) partienCache.clear(user);
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* gesperrter Speicher */
    }
    user = '';
    input = '';
    allGames = [];
    shownUser = '';
    syncMsg = '';
    acc = { done: 0, total: 0 };
    accRunning = false;
  }

  /** Gespeicherten Stand aus dem Browser sofort zeigen (I18); danach prüft run() im Hintergrund. */
  async function showCached(name: string) {
    if (shownUser === name.toLowerCase()) return;
    const g = await partienCache.get<ChesscomGame[]>(name, 'games');
    if (user !== name) return;
    if (g && !allGames.length) {
      allGames = g.data;
      shownUser = name.toLowerCase();
    }
    const a = await partienCache.get<StoredAnalysis>(name, 'analysis');
    if (a && user === name) {
      importAccuracies(a.data.results);
      accTick++;
    }
  }

  /** `force`: chess.com abgleichen, egal wann zuletzt (Laden, Kontowechsel, „Aktualisieren“). Sonst höchstens alle 10 Minuten. */
  async function run(name: string, m: string, c: Classes, force = false) {
    abort?.abort();
    const ctl = (abort = new AbortController());
    loading = true;
    loadError = '';
    syncMsg = '';
    acc = { done: 0, total: 0 };
    const q = { months: Number(m), timeClasses: classList(c) };
    try {
      await showCached(name);
      if (ctl.signal.aborted) return;
      const doSync = (force || syncDue(lastSync(name))) || !allGames.length;
      let syncError: unknown;
      if (doSync) {
        refreshing = allGames.length > 0;
        // Fehlende Monate bei chess.com holen; scheitert das, bleiben die Partien aus dem Zwischenspeicher
        try {
          await chesscomApi.sync(name, q, (p) => (syncMsg = p.finished ? '' : `Monat ${p.done} von ${p.total}`), ctl.signal);
          markSync(name);
        } catch (err) {
          if (ctl.signal.aborted) return;
          syncError = err;
        }
        syncMsg = '';
        // Alle Monate und Zeitkontrollen; Zeitraum und Zeitkontrolle filtert die Seite selbst
        const r = await partienCache.refresh(name, 'games', (etag) => chesscomApi.allGames(name, etag));
        if (ctl.signal.aborted) return;
        if (r.changed || shownUser !== name.toLowerCase()) {
          allGames = r.data;
          shownUser = name.toLowerCase();
        }
      }
      if (syncError && !allGames.length) throw syncError;
      if (syncError) loadError = toApiError(syncError).message;
      loading = false;
      refreshing = false;
      const mine = allGames.filter((g) => classList(c).includes(g.time_class));
      bookWeak(mine);
      const todo = mine.filter((g) => inRange(g, Number(m)));
      await loadStored(name, todo.map((g) => g.id));
      if (ctl.signal.aborted) return;
      // Nur der Rest wird im Browser gerechnet; schon gespeicherte zählen sofort als fertig
      const rest = todo.filter((g) => !getAccuracy(g.id));
      const before = todo.length - rest.length;
      acc = { done: before, total: todo.length };
      accTick++;
      const pending: AccuracyResult[] = [];
      const flush = () => {
        if (pending.length) chesscomApi.saveAnalysis(name, pending.splice(0)).catch(() => {});
      };
      accRunning = true;
      try {
        await analyzeGames(
          rest.map((g) => ({ id: g.id, moves: g.moves, side: g.side, theoryEnd: g.theory_end })),
          (done) => {
            acc = { done: before + done, total: todo.length };
            accTick++;
          },
          ctl.signal,
          (r) => {
            pending.push(r);
            if (pending.length >= 10) flush();
          },
        );
      } finally {
        flush();
        if (abort === ctl) accRunning = false;
      }
    } catch (err) {
      if (ctl.signal.aborted) return;
      loadError = toApiError(err).message;
    } finally {
      if (abort === ctl) {
        loading = false;
        refreshing = false;
      }
    }
  }

  /** Im Backend gespeicherte Ergebnisse holen (bedingt per ETag) und lokal gerechnete, die dort fehlen, nachreichen (I1). */
  async function loadStored(name: string, ids: string[]) {
    try {
      const st = await partienCache.refresh(name, 'analysis', (etag) => chesscomApi.analysisIf(name, etag));
      if (st.changed) importAccuracies(st.data.results);
      const up = unsavedAccuracies(new Set(Object.keys(st.data.results)), ids);
      if (up.length) await chesscomApi.saveAnalysis(name, up);
    } catch {
      /* Backend ohne Speicher: dann nur im Browser */
    }
    accTick++;
  }

  // Laden und Kontowechsel: mit Abgleich. Zeitraum und Zeitkontrolle filtern nur lokal neu (kein /sync).
  let loadedUser = '';
  $effect(() => {
    if (!user) {
      loadedUser = '';
      return;
    }
    const [n, m, c] = [user, months, classes];
    untrack(() => {
      persist();
      const newUser = loadedUser !== n;
      loadedUser = n;
      run(n, m, c, newUser);
    });
  });

  const games = $derived(allGames.filter((g) => inRange(g, Number(months)) && classList(classes).includes(g.time_class)));
  const accOf = (id: string) => {
    void accTick; // Neuberechnung, wenn eine Analyse fertig wird
    return getAccuracy(id)?.accuracy;
  };
  const rows = $derived(aggregateOpenings(games, accOf));
  let sortKey = $state<SortKey>('games');
  let sortDir = $state<'asc' | 'desc'>('desc');
  const sorted = $derived(sortRows(rows, sortKey, sortDir));
  const tot = $derived(totals(games));
  const devs = $derived(deviations(games, nameOf));
  let shownRecent = $state(12);
  const classGames = $derived(allGames.filter((g) => classList(classes).includes(g.time_class)));
  const weakBooked = $derived(progress.settings.partienWeak ? bookedCount(progress, classGames) : 0);
  const recent = $derived(games.slice(0, shownRecent));

  function sortBy(k: SortKey) {
    if (sortKey === k) sortDir = sortDir === 'desc' ? 'asc' : 'desc';
    else {
      sortKey = k;
      sortDir = k === 'name' ? 'asc' : 'desc';
    }
  }
  const aria = (k: SortKey) => (sortKey === k ? (sortDir === 'desc' ? 'descending' : 'ascending') : 'none');
  const arrow = (k: SortKey) => (sortKey === k ? (sortDir === 'desc' ? '↓' : '↑') : '');
  const fmt = (n: number) => Math.round(n).toString();
  const resultText = { win: 'Sieg', draw: 'Remis', loss: 'Niederlage' } as const;
  const accOfGame = (g: ChesscomGame) => accOf(g.id);

  /** I9: die Partie selbst in der Analyse öffnen, Start bei Theorie-Ende. */
  function analyse(g: ChesscomGame) {
    if (!g.moves.length) return;
    openAnalysis({
      moves: g.moves,
      side: g.side,
      title: `${g.opening.name} gegen ${g.opponent.name}`,
      startPly: Math.min(Math.max(g.theory_end, 0), g.moves.length),
    });
  }

  // „Antwort lernen“ (I6): Lücke des Gegners als eigene Übungslinie speichern
  let learn = $state<Record<string, { busy?: boolean; href?: string; error?: string }>>({});
  async function learnAnswer(d: Deviation) {
    learn[d.key] = { busy: true };
    try {
      const r = await customLinesApi.create({ opening: d.opening, variation: d.variation, moves: d.moves!, count: d.count });
      learn[d.key] = { href: `#/o/${r.opening}/v/${r.id}` };
    } catch (err) {
      learn[d.key] = { error: toApiError(err).message || 'Keine Antwort gefunden.' };
    }
  }
</script>

{#snippet wdlBar(w: { win: number; draw: number; loss: number })}
  {@const n = w.win + w.draw + w.loss}
  <span class="wdl" role="img" aria-label="{w.win} Siege, {w.draw} Remis, {w.loss} Niederlagen">
    <i class="w" style:width="{pct(w.win, n)}%"></i><i class="d" style:width="{pct(w.draw, n)}%"></i><i class="l" style:width="{pct(w.loss, n)}%"></i>
  </span>
{/snippet}

<header class="page-head">
  <div class="row">
    <h1>Meine Partien</h1>
    {#if user}<button class="btn" onclick={disconnect}>Trennen</button>{/if}
  </div>
  <p class="sub">
    {#if user}Deine Partien bei chess.com, ausgewertet nach Openings: wie oft gespielt, wie oft gewonnen, wo du aus dem Repertoire fällst.{:else}Verbinde dein chess.com-Konto und sieh, welche Eröffnungen in echten Partien sitzen.{/if}
  </p>
</header>

{#if !user}
  <form class="connect" onsubmit={connect}>
    <label for="cc-name">chess.com-Benutzername</label>
    <div class="line">
      <input id="cc-name" bind:value={input} autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="cc-hint" aria-invalid={!!inputError} />
      <button class="btn pri" disabled={checking || !input.trim()}>{checking ? 'Prüfe …' : 'Verbinden'}</button>
    </div>
    <p id="cc-hint" class="hint" class:err={inputError}>{inputError || 'Nur der Name, kein Passwort. Es werden nur öffentliche Partien gelesen und im Browser gemerkt.'}</p>
  </form>
{:else}
  <div class="tools">
    <span class="acct"><b>{user}</b></span>
    <button class="sm" disabled={loading || refreshing} onclick={() => run(user, months, classes, true)} title="Neue Partien bei chess.com abholen">Aktualisieren</button>
    <PillTabs
      label="Zeitraum"
      bind:value={months}
      options={[
        { value: '3', label: '3 Monate' },
        { value: '6', label: '6 Monate' },
        { value: '12', label: '12 Monate' },
        { value: '0', label: 'Alles' },
      ]}
    />
    <PillTabs
      label="Zeitkontrolle"
      bind:value={classes}
      options={[
        { value: 'standard', label: 'Ohne Daily' },
        { value: 'bullet', label: 'Bullet' },
        { value: 'blitz', label: 'Blitz' },
        { value: 'rapid', label: 'Rapid' },
        { value: 'daily', label: 'Daily' },
      ]}
    />
    <label class="sw" title="Wo du in deinen Partien vom Repertoire abweichst, kommt in Wiederholen">
      <input type="checkbox" bind:checked={progress.settings.partienWeak} onchange={() => { save(); if (progress.settings.partienWeak) bookWeak(classGames); }} />
      Fehler aus meinen Partien üben
    </label>
  </div>

  {#if weakBooked}
    <p class="progress weak">{weakBooked === 1 ? '1 Stelle aus deinen Partien ist' : `${weakBooked} Stellen aus deinen Partien sind`} jetzt in <a href="#/review">Wiederholen</a>.</p>
  {/if}

  {#if loadError}<ErrorNotice text={loadError} onretry={() => run(user, months, classes, true)} />{/if}

  {#if allGames.length && refreshing}
    <p class="progress quiet" role="status">Aktualisiere …{syncMsg ? ` ${syncMsg}` : ''}</p>
  {:else if syncMsg || (loading && !allGames.length)}
    <p class="progress" role="status"><span class="spin" aria-hidden="true"></span>{syncMsg ? `Lade Partien: ${syncMsg}` : 'Lade Partien …'}</p>
  {/if}

  {#if !loading && !loadError && !games.length}
    <p class="empty">In diesem Zeitraum gibt es keine Partien. Wähle einen längeren Zeitraum oder eine andere Zeitkontrolle.</p>
  {:else if games.length}
    <section class="stats" aria-label="Überblick">
      <div class="stat"><span class="num">{tot.games}</span><span class="lbl">Partien</span></div>
      <div class="stat wide">
        <span class="num">{fmt(tot.score)} %</span>
        <span class="lbl">Gewinnquote gesamt</span>
        {@render wdlBar(tot)}
        <span class="legend"><i class="w"></i>{tot.win} Siege <i class="d"></i>{tot.draw} Remis <i class="l"></i>{tot.loss} Niederlagen</span>
      </div>
      <div class="stat"><span class="num">{tot.white.games ? fmt(tot.white.score) + ' %' : '–'}</span><span class="lbl">mit Weiß · {tot.white.games} Partien</span></div>
      <div class="stat"><span class="num">{tot.black.games ? fmt(tot.black.score) + ' %' : '–'}</span><span class="lbl">mit Schwarz · {tot.black.games} Partien</span></div>
    </section>

    {#if accRunning && acc.done < acc.total}
      <p class="progress" role="status">
        <span class="spin" aria-hidden="true"></span>{acc.done} von {acc.total} Partien analysiert
        <button class="link" onclick={() => abort?.abort()}>Abbrechen</button>
      </p>
    {:else if acc.total && acc.done >= acc.total}
      <p class="progress">Alle {acc.total} Partien im Opening analysiert und gespeichert.</p>
    {:else if acc.total && !accRunning}
      <p class="progress">{acc.done} von {acc.total} Partien im Opening analysiert.</p>
    {/if}

    <h2>Openings</h2>
    <div class="table-wrap">
      <table class="rows">
        <thead>
          <tr>
            <th aria-sort={aria('name')}><button class="plain" onclick={() => sortBy('name')}>Opening {arrow('name')}</button></th>
            <th class="num" aria-sort={aria('games')}><button class="plain" onclick={() => sortBy('games')}>Partien {arrow('games')}</button></th>
            <th aria-sort={aria('score')}><button class="plain" onclick={() => sortBy('score')}>Gewinnquote {arrow('score')}</button></th>
            <th class="num" aria-sort={aria('accuracy')}><button class="plain" onclick={() => sortBy('accuracy')} title="Genauigkeit der eigenen Züge in der Eröffnungsphase">Genauigkeit {arrow('accuracy')}</button></th>
            <th>Repertoire</th>
          </tr>
        </thead>
        <tbody>
          {#each sorted as r (r.key)}
            <tr>
              <td data-label="Opening" class="name">
                <SideDot side={r.side} />
                {#if r.id}<a href="#/o/{r.id}">{r.name}</a>{:else}<span>{r.name}</span>{/if}
              </td>
              <td data-label="Partien" class="num">{r.games} <small>{fmt(r.share * 100)} %</small></td>
              <td data-label="Gewinnquote">
                <span class="wq">{@render wdlBar(r)}<small>{fmt(r.score)} %</small></span>
              </td>
              <td data-label="Genauigkeit" class="num">{#if r.accuracy !== undefined}{fmt(r.accuracy)} %{#if r.analyzed < r.games}<small>{r.analyzed} von {r.games}</small>{/if}{:else}<span class="mute">–</span>{/if}</td>
              <td data-label="Repertoire" class="rep">
                {#if r.inRepertoire}
                  <span class="yes">im Repertoire</span>
                  {#if r.id}<a class="btn sm" href="#/o/{r.id}">Üben</a>{/if}
                {:else if r.suggest}
                  <span class="suggest">nicht im Repertoire</span>
                {:else}
                  <span class="mute">nein</span>
                {/if}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <h2>Wo du aus dem Repertoire fällst</h2>
    {#if devs.length}
      <ul class="devs">
        {#each devs as d (d.key)}
          <li>
            <span class="mv">{moveLabel(d.ply, d.played)}</span>
            <span class="what">statt <b>{moveLabel(d.ply, d.expected)}</b> in {nameOf(d.opening)}</span>
            <span class="by" class:me={d.by === 'me'}>{d.by === 'me' ? 'du' : 'Gegner'}</span>
            <span class="cnt">{d.count}×</span>
            <span class="acts">
              {#if canLearn(d)}
                {@const st = learn[d.key]}
                {#if st?.href}
                  <a class="btn sm pri" href={st.href}>Linie üben</a>
                {:else}
                  <button class="sm" disabled={st?.busy} onclick={() => learnAnswer(d)} title="Antwort suchen und als eigene Übungslinie speichern">{st?.busy ? 'Suche …' : 'Antwort lernen'}</button>
                {/if}
              {/if}
              <a class="btn sm" href={practiceHref(d)}>Ab hier üben</a>
            </span>
            {#if learn[d.key]?.error}<p class="lerr" role="alert">{learn[d.key].error}</p>{/if}
          </li>
        {/each}
      </ul>
    {:else}
      <p class="mute">Keine Abweichungen vom Repertoire in diesem Zeitraum.</p>
    {/if}

    <h2>Letzte Partien</h2>
    <div class="table-wrap">
      <table class="rows">
        <thead>
          <tr><th>Datum</th><th>Gegner</th><th>Ergebnis</th><th>Opening</th><th class="num">Genauigkeit</th><th>Links</th></tr>
        </thead>
        <tbody>
          {#each recent as g (g.id)}
            {@const a = accOfGame(g)}
            <tr>
              <td data-label="Datum">{formatDate(g.date)}</td>
              <td data-label="Gegner">{g.opponent.name} <small>{g.opponent.rating}</small></td>
              <td data-label="Ergebnis"><span class="res {g.result}">{resultText[g.result]}</span></td>
              <td data-label="Opening" class="name"><SideDot side={g.side} /><span>{g.opening.name}</span></td>
              <td data-label="Genauigkeit" class="num">
                {#if a !== undefined}{fmt(a)} %{:else}<span class="mute">–</span>{/if}
                {#if g.accuracies?.me !== undefined}<small title="Genauigkeit der ganzen Partie bei chess.com">chess.com {fmt(g.accuracies.me)} %</small>{/if}
              </td>
              <td data-label="Links" class="links">
                <a href={g.url} target="_blank" rel="noopener noreferrer">chess.com</a>
                <button class="link" onclick={() => analyse(g)} title="Die Partie auf dem Brett analysieren">Zur Analyse</button>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    {#if shownRecent < games.length}
      <p class="more"><button class="btn" onclick={() => (shownRecent += 20)}>Mehr anzeigen</button></p>
    {/if}
  {/if}
{/if}

<style>
  .connect {
    max-width: 30rem;
    padding: var(--s-4);
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    background: var(--panel);
  }
  .connect label {
    display: block;
    font-weight: 600;
    margin-bottom: var(--s-2);
  }
  .line {
    display: flex;
    gap: var(--s-2);
  }
  input {
    flex: 1;
    min-width: 0;
    height: var(--ctl-m);
    padding: 0 var(--s-4);
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--bg);
    color: var(--ink);
    font: 500 var(--t-base) var(--font);
    transition:
      border-color var(--dur-1) var(--ease-out),
      box-shadow var(--dur-1) var(--ease-out);
  }
  input:focus {
    outline: none;
    border-color: var(--acc);
    box-shadow: var(--ring-acc);
  }
  .hint {
    margin: var(--s-3) 0 0;
    font-size: var(--t-s);
    color: var(--mute);
  }
  .hint.err {
    color: var(--bad);
  }
  .tools {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s-3) var(--s-4);
    margin-bottom: var(--s-4);
  }
  .acct {
    margin-right: auto;
  }
  .progress {
    display: flex;
    align-items: center;
    gap: var(--s-2);
    color: var(--mute);
    margin: var(--s-3) 0;
  }
  .spin {
    width: 0.875rem;
    height: 0.875rem;
    border: 0.125rem solid var(--line);
    border-top-color: var(--acc);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin {
    to {
      rotate: 360deg;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .spin {
      animation: none;
    }
  }
  td a:not(.btn) {
    color: var(--acc);
    text-underline-offset: 0.2em;
  }
  .progress.weak {
    display: block;
  }
  .progress.quiet {
    font-size: var(--t-s);
  }
  .progress.weak a {
    color: var(--acc);
    text-underline-offset: 0.2em;
  }
  .stats {
    display: grid;
    grid-template-columns: 1fr 2fr 1fr 1fr;
    gap: var(--s-3);
    margin-bottom: var(--s-5);
  }
  .stat {
    display: flex;
    flex-direction: column;
    gap: var(--s-1);
    padding: var(--s-4);
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    background: var(--panel);
  }
  .num {
    font: 700 1.75rem/1.1 var(--font-head);
  }
  .lbl {
    color: var(--mute);
    font-size: var(--t-s);
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s-1) var(--s-2);
    font-size: var(--t-xs);
    color: var(--mute);
  }
  .legend i,
  .wdl i {
    display: inline-block;
  }
  .legend i {
    width: 0.625rem;
    height: 0.625rem;
    border-radius: var(--r-xs);
  }
  i.w {
    background: var(--good);
  }
  i.d {
    background: color-mix(in srgb, var(--mute) 55%, var(--panel));
  }
  i.l {
    background: var(--bad);
  }
  .wdl {
    display: flex;
    width: 100%;
    min-width: 5rem;
    height: 0.625rem;
    border-radius: var(--r-xs);
    overflow: hidden;
    background: var(--line);
    margin: var(--s-2) 0;
  }
  .wdl i {
    height: 100%;
  }
  .wdl i + i {
    border-left: 1px solid var(--panel);
  }
  h2 {
    margin: var(--s-5) 0 var(--s-3);
  }
  .table-wrap {
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    overflow-x: auto;
    background: var(--panel);
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--t-base);
  }
  th,
  td {
    text-align: left;
    padding: var(--s-3) var(--s-4);
    border-bottom: 1px solid var(--line);
    vertical-align: middle;
  }
  tbody tr:last-child td {
    border-bottom: 0;
  }
  th {
    font-weight: 600;
    font-size: var(--t-xs);
    color: var(--mute);
    white-space: nowrap;
  }
  th button {
    border-radius: var(--r-xs);
  }
  th button:hover {
    color: var(--ink);
  }
  .rows .num {
    text-align: right;
    font: inherit;
    font-variant-numeric: tabular-nums;
  }
  th.num {
    font-size: var(--t-xs);
  }
  small {
    margin-left: var(--s-2);
    color: var(--mute);
    font-size: var(--t-xs);
  }
  .mute {
    color: var(--mute);
  }
  .name {
    display: flex;
    align-items: center;
    gap: var(--s-3);
    min-width: 11rem;
  }
  td.name {
    display: table-cell;
  }
  .name > * {
    vertical-align: middle;
  }
  .name :global(.dot) {
    margin-right: var(--s-3);
    vertical-align: middle;
  }
  .wq {
    display: flex;
    align-items: center;
    gap: var(--s-2);
    min-width: 9rem;
  }
  .wq small {
    margin: 0;
    min-width: 2.25rem;
    text-align: right;
  }
  .rep {
    white-space: nowrap;
  }
  .yes {
    color: var(--acc);
    font-weight: 600;
    margin-right: var(--s-2);
  }
  .suggest {
    color: var(--warn);
    font-weight: 600;
  }
  .sm {
    vertical-align: middle;
  }
  .devs {
    list-style: none;
    margin: 0;
    padding: 0;
    border: 1px solid var(--line);
    border-radius: var(--r-l);
    background: var(--panel);
  }
  .devs li {
    display: grid;
    grid-template-columns: 6rem 1fr 4.5rem 3rem auto;
    align-items: center;
    gap: var(--s-3);
    padding: var(--s-3) var(--s-4);
    border-bottom: 1px solid var(--line);
  }
  .devs li:last-child {
    border-bottom: 0;
  }
  .mv {
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .by {
    color: var(--mute);
  }
  .by.me {
    color: var(--threat);
    font-weight: 600;
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-2);
    justify-content: flex-end;
  }
  .lerr {
    grid-column: 1 / -1;
    margin: 0;
    color: var(--bad);
    font-size: var(--t-xs);
  }
  .cnt {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .res {
    font-weight: 600;
  }
  .res.win {
    color: var(--good);
  }
  .res.loss {
    color: var(--bad);
  }
  .res.draw {
    color: var(--mute);
  }
  .links {
    white-space: nowrap;
  }
  .links .link {
    margin-left: var(--s-4);
  }
  .more {
    text-align: center;
    margin: var(--s-4) 0 0;
  }
  .empty {
    text-align: center;
    color: var(--mute);
    padding: var(--s-6) 0;
  }
  /* 960px bewusst nicht auf die Liste (1024) gezogen: Die Kacheln sind ohne verbundenes Konto nicht prüfbar (N3) */
  @media (max-width: 960px) {
    .stats {
      grid-template-columns: 1fr 1fr;
    }
    .stat.wide {
      grid-column: 1 / -1;
      order: -1;
    }
  }
  @media (max-width: 760px) {
    .line {
      flex-direction: column;
    }
    input {
      flex: none; /* in der Spalte sonst auf 0 Höhe zusammengedrückt */
    }
    .table-wrap {
      border: 0;
      background: none;
      overflow: visible;
    }
    table,
    tbody {
      display: block;
    }
    thead {
      position: absolute;
      left: -999rem; /* nur für Screenreader; Sortierung steht in der Reihenfolge */
    }
    tr {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--s-1) var(--s-3);
      padding: var(--s-3) var(--s-4);
      margin-bottom: var(--s-3);
      border: 1px solid var(--line);
      border-radius: var(--r-l);
      background: var(--panel);
    }
    td {
      display: block;
      padding: 0;
      border: 0;
      text-align: left !important;
    }
    td::before {
      content: attr(data-label);
      display: block;
      font-size: var(--t-xs);
      color: var(--mute);
    }
    td.name {
      grid-column: 1 / -1;
      font-weight: 600;
    }
    td.name::before {
      display: none;
    }
    .wq {
      min-width: 0;
    }
    .devs li {
      grid-template-columns: auto 1fr auto;
    }
    .devs .what {
      grid-column: 1 / -1;
      order: 5;
    }
    .devs .acts {
      grid-column: 1 / -1;
      order: 6;
      justify-content: flex-start;
    }
    .devs .lerr {
      order: 7;
    }
  }
</style>
