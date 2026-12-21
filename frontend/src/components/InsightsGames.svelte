<script lang="ts">
  // Partienliste je Opening (L9b): neueste zuerst, 50 je Seite, „Mehr laden“. Link zur Partie auf der Plattform.
  // „Durchgehen“ öffnet die Partie auf der Analyse-Seite per Kennung (#/analyse/<game_key>, L9c).
  import { toApiError, type ApiError } from '../lib/api';
  import { insightsApi } from '../lib/insights-api';
  import type { Color, InsightFilters } from '../lib/insights-filters';
  import {
    appendPage,
    EMPTY_GAMES,
    fmtDate,
    gamesParams,
    hasMore,
    resultLabel,
    safeUrl,
    timeClassLabel,
    type GamesState,
  } from '../lib/insights-games';
  import ErrorNotice from './ErrorNotice.svelte';

  let { filters, detail, reload = 0 }: { filters: InsightFilters; detail: { name: string; color: Color }; reload?: number } = $props();

  let list = $state<GamesState>(EMPTY_GAMES);
  let loaded = $state(false);
  let loadingMore = $state(false);
  let err = $state<ApiError | null>(null);
  let seq = 0;
  let retry = $state(0);

  const key = $derived(JSON.stringify([filters, detail, reload, retry]));
  $effect(() => {
    void key;
    const id = ++seq;
    const ac = new AbortController();
    loaded = false;
    err = null;
    list = EMPTY_GAMES;
    insightsApi
      .games(gamesParams(filters, new Date(), detail, 0), ac.signal)
      .then((p) => id === seq && ((list = appendPage(EMPTY_GAMES, p)), (loaded = true)))
      .catch((e) => id === seq && !ac.signal.aborted && ((err = toApiError(e)), (loaded = true)));
    return () => ac.abort();
  });

  async function more() {
    const id = seq;
    loadingMore = true;
    err = null;
    try {
      const p = await insightsApi.games(gamesParams(filters, new Date(), detail, list.rows.length));
      if (id === seq) list = appendPage(list, p);
    } catch (e) {
      if (id === seq) err = toApiError(e);
    } finally {
      loadingMore = false;
    }
  }
  const sideName = (c: Color) => (c === 'w' ? 'Weiß' : 'Schwarz');
</script>

<section class="gl" aria-labelledby="gl-h">
  <h3 id="gl-h">Partien{loaded && !err ? ` (${list.total.toLocaleString('de-DE')})` : ''}</h3>
  {#if err && !list.rows.length}
    <ErrorNotice text={err.message} hint={err.detail} onretry={() => retry++} />
  {:else if !loaded}
    <div class="skel tbl"></div>
  {:else if !list.rows.length}
    <p class="mute">Keine Partien für diese Filter.</p>
  {:else}
    <div class="wrap">
      <table>
        <caption class="sr-only">Partien mit {detail.name}, neueste zuerst</caption>
        <thead>
          <tr>
            <th scope="col">Datum</th>
            <th scope="col">Farbe</th>
            <th scope="col">Ergebnis</th>
            <th scope="col" class="n" title="Deine Wertung · Wertung des Gegners">Elo</th>
            <th scope="col">Zeit</th>
            <th scope="col" class="n" title="Zug, in dem die Partie das Buch verlässt">Buch bis</th>
            <th scope="col"><span class="sr-only">Partie durchgehen oder öffnen</span></th>
          </tr>
        </thead>
        <tbody>
          {#each list.rows as g (g.game_key)}
            {@const url = safeUrl(g.url)}
            <tr>
              <td>{fmtDate(g.date)}</td>
              <td><span class="dot {g.color}" aria-hidden="true"></span>{sideName(g.color)}</td>
              <td class="res {g.result ?? ''}">{resultLabel(g.result)}</td>
              <td class="n">{g.my_rating ?? '–'} · {g.opp_rating ?? '–'}</td>
              <td>{timeClassLabel(g.time_class)}</td>
              <td class="n">{g.book_exit_move ?? '–'}</td>
              <td class="go">
                <a href={`#/analyse/${encodeURIComponent(g.game_key)}`}>
                  Durchgehen<span class="sr-only"> (Partie vom {fmtDate(g.date)})</span>
                </a>
                {#if url}
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    Öffnen<span class="sr-only"> (neuer Tab, {g.platform === 'lichess' ? 'Lichess' : 'chess.com'})</span>
                  </a>
                {/if}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    {#if err}<ErrorNotice text={err.message} hint={err.detail} onretry={more} />{/if}
    <div class="foot">
      <span class="mute" role="status">{list.rows.length} von {list.total.toLocaleString('de-DE')}</span>
      {#if hasMore(list)}
        <button type="button" class="sm" disabled={loadingMore} onclick={more}>{loadingMore ? 'Lädt …' : 'Mehr laden'}</button>
      {/if}
    </div>
  {/if}
</section>

<style>
  .gl {
    display: flex;
    flex-direction: column;
    gap: var(--s-3);
    min-width: 0;
  }
  h3 {
    margin: 0;
    font-size: var(--t-l);
  }
  .mute {
    color: var(--mute);
    margin: 0;
    font-size: var(--t-s);
  }
  .wrap {
    overflow-x: auto;
    border: 1px solid var(--line);
    border-radius: var(--r-l);
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--t-s);
    font-variant-numeric: tabular-nums;
  }
  th {
    text-align: left;
    font-size: var(--t-xs);
    font-weight: 600;
    color: var(--mute);
    padding: var(--s-2) var(--s-3);
    border-bottom: 1px solid var(--line);
    white-space: nowrap;
  }
  td {
    padding: 0 var(--s-3);
    height: 2.5rem;
    white-space: nowrap;
    border-bottom: 1px solid var(--line);
  }
  tbody tr:last-child td {
    border-bottom: 0;
  }
  .n {
    text-align: right;
  }
  .dot {
    display: inline-block;
    width: 0.625rem;
    height: 0.625rem;
    margin-right: var(--s-2);
    border-radius: 50%;
    box-shadow: var(--ring-soft-in);
  }
  .dot.w {
    background: var(--pc-white);
  }
  .dot.b {
    background: var(--pc-black);
  }
  .res.win {
    color: var(--good);
  }
  .res.loss {
    color: var(--bad);
  }
  .go {
    text-align: right;
    white-space: nowrap;
  }
  .go a + a {
    margin-left: var(--s-3);
  }
  .go a {
    color: var(--acc);
    border-radius: var(--r-xs);
  }
  .go a:focus-visible {
    outline: none;
    box-shadow: var(--ring-acc);
  }
  .foot {
    display: flex;
    align-items: center;
    gap: var(--s-3);
  }
  .skel.tbl {
    height: 12rem;
  }
</style>
