<script lang="ts">
  // Meistgespielte Züge und Linien eines Openings (aus stats.json, Lichess-Datenbank):
  // Brett mit den häufigsten Zügen als Pfeile, darunter Balken mit Siegen Weiß / Remis / Siegen Schwarz.
  import type { Key } from '@lichess-org/chessground/types';
  import type { OpeningStats, Variation, WDB } from '../lib/api';
  import { de, moveNo, strip } from '../lib/chess';
  import type { Shape } from '../lib/shapes';
  import Board from './Board.svelte';

  let { stats, variations, side }: { stats: OpeningStats; variations: Variation[]; side: 'w' | 'b' } = $props();

  const r = $derived(stats.root.length);
  const pct = (n: number, d: WDB) => (d.games ? (100 * n) / d.games : 0);
  const fmt = (x: number) => (x < 1 && x > 0 ? '<1' : Math.round(x).toString());
  const num = (n: number) => n.toLocaleString('de-DE');

  /** Züge mit Nummern ab einem Halbzug, z. B. "3.f4 exf4 4.Sf3" */
  function line(sans: string[], from: number) {
    return sans.map((s, i) => ((from + i) % 2 === 0 || i === 0 ? moveNo(from + i) : '') + de(s)).join(' ');
  }

  const rep = $derived(variations.map((v) => v.moves.map((m) => strip(m.san))));
  const inRepertoire = (sans: string[]) => rep.some((v) => sans.every((s, i) => v[r + i] === strip(s)));

  // Die drei häufigsten Züge als Pfeile, der häufigste kräftig
  const shapes = $derived<Shape[]>(
    stats.moves.slice(0, 3).map((m, i) => ({ orig: m.uci.slice(0, 2), dest: m.uci.slice(2, 4), color: 'blue', faint: i > 0 })),
  );
  const turn = $derived(stats.root_fen.split(' ')[1] === 'w' ? 'white' : 'black');
  const noDests = new Map<Key, Key[]>();
  const source = $derived(stats.source === 'lichess' ? 'Lichess-Partien, Elo 1600 bis 2200' : 'Meisterpartien aus der Lichess-Datenbank');
</script>

{#snippet bar(d: WDB)}
  {@const w = pct(d.white, d)}
  {@const dr = pct(d.draws, d)}
  {@const b = pct(d.black, d)}
  <span class="bar" role="img" aria-label="Weiß gewinnt {fmt(w)} %, Remis {fmt(dr)} %, Schwarz gewinnt {fmt(b)} %">
    <span class="w" style:width="{w}%">{w >= 12 ? `${fmt(w)} %` : ''}</span>
    <span class="d" style:width="{dr}%">{dr >= 12 ? `${fmt(dr)} %` : ''}</span>
    <span class="b" style:width="{b}%">{b >= 12 ? `${fmt(b)} %` : ''}</span>
  </span>
{/snippet}

<div class="stats">
  <div class="text">
    <p class="meta">
      {num(stats.games)} Partien nach <strong>{line(stats.root, 0)}</strong>. Quelle: {source}, Stand {new Date(
        stats.date,
      ).toLocaleDateString('de-DE')}.
    </p>
    <p class="legend">
      <span><i class="w"></i>Weiß gewinnt</span>
      <span><i class="d"></i>Remis</span>
      <span><i class="b"></i>Schwarz gewinnt</span>
    </p>

    <h3>Meistgespielte Züge</h3>
    <table>
      <thead><tr><th>Zug</th><th class="n">Anteil</th><th class="n">Partien</th><th>Ergebnis</th></tr></thead>
      <tbody>
        {#each stats.moves as m (m.san)}
          <tr>
            <td class="mv">
              {line([m.san], r)}
              {#if inRepertoire([m.san])}<span class="rep" title="Kommt in deinen Variationen vor">Repertoire</span>{/if}
            </td>
            <td class="n">{fmt(pct(m.games, stats))} %</td>
            <td class="n mute">{num(m.games)}</td>
            <td class="res">{@render bar(m)}</td>
          </tr>
        {/each}
      </tbody>
    </table>

    <h3>Meistgespielte Linien</h3>
    <ol class="lines">
      {#each stats.lines as l (l.moves.join(' '))}
        <li>
          <span class="mv">
            {line(l.moves, r)}
            {#if inRepertoire(l.moves)}<span class="rep" title="Kommt in deinen Variationen vor">Repertoire</span>{/if}
          </span>
          <span class="mute n">{num(l.games)} Partien</span>
          {@render bar(l)}
        </li>
      {/each}
    </ol>
    {#if stats.games < 300}
      <p class="mute small">Wenige Partien: Die Prozente schwanken stark.</p>
    {/if}
  </div>
  <figure>
    <div class="bd">
      <Board
        fen={stats.root_fen}
        orientation={side === 'w' ? 'white' : 'black'}
        turnColor={turn}
        dests={noDests}
        {shapes}
        onmove={() => {}}
      />
    </div>
    <figcaption>Die drei häufigsten Züge in dieser Stellung, der häufigste kräftig.</figcaption>
  </figure>
</div>

<style>
  .stats {
    display: grid;
    grid-template-columns: minmax(0, 42rem) minmax(15rem, 21rem);
    gap: var(--s-4) var(--s-7);
  }
  .meta {
    margin: 0 0 var(--s-2);
  }
  .meta strong {
    font-weight: 600;
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s-1) var(--s-4);
    color: var(--mute);
    font-size: var(--t-xs);
    margin: 0 0 var(--s-2);
  }
  .legend i {
    display: inline-block;
    width: 0.75rem;
    height: 0.75rem;
    border-radius: var(--r-xs);
    margin-right: var(--s-2);
    vertical-align: -0.0625rem;
    box-shadow: var(--ring-line-in);
  }
  h3 {
    margin: var(--s-4) 0 var(--s-2);
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--t-base);
  }
  th {
    text-align: left;
    font-weight: 500;
    color: var(--mute);
    font-size: var(--t-xs);
    padding: 0 var(--s-2) var(--s-2) 0;
  }
  td {
    padding: var(--s-2) var(--s-2) var(--s-2) 0;
    border-top: 1px solid var(--line);
    vertical-align: middle;
  }
  .n {
    text-align: right;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .mv {
    font-weight: 600;
  }
  .res {
    width: 45%;
  }
  .mute {
    color: var(--mute);
    font-weight: 400;
  }
  .small {
    font-size: var(--t-xs);
  }
  .rep {
    margin-left: var(--s-2);
    font-size: var(--t-xs);
    font-weight: 500;
    color: var(--acc);
  }
  .lines {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .lines li {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: var(--s-1) var(--s-3);
    padding: var(--s-2) 0;
    border-top: 1px solid var(--line);
  }
  .lines li .bar {
    grid-column: 1 / -1;
  }
  .lines .n {
    font-size: var(--t-xs);
  }
  .bar {
    display: flex;
    height: 1.25rem;
    border-radius: var(--r-xs);
    overflow: hidden;
    border: 1px solid var(--line);
    font-size: var(--t-xs);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    line-height: 1.25rem;
  }
  .bar span {
    text-align: center;
    overflow: hidden;
    white-space: nowrap;
  }
  .w,
  .legend .w {
    background: var(--pc-white);
    color: var(--pc-white-ink);
  }
  .d,
  .legend .d {
    background: var(--pc-draw);
    color: var(--pc-draw-ink);
  }
  .b,
  .legend .b {
    background: var(--pc-black);
    color: var(--pc-white);
  }
  figure {
    margin: 0;
  }
  .bd {
    border-radius: var(--r-xs);
    overflow: hidden;
  }
  figcaption {
    margin-top: var(--s-2);
    color: var(--mute);
    font-size: var(--t-s);
  }
  @media (max-width: 760px) {
    .stats {
      grid-template-columns: minmax(0, 1fr);
    }
    figure {
      max-width: 24rem;
    }
  }
</style>
