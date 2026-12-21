<script lang="ts">
  // Letzte chess.com-Partien mit Genauigkeit, Link zur Partie und „Zur Analyse“ (I9).
  import { openAnalysis } from '../lib/analysis-game';
  import type { ChesscomGame } from '../lib/chesscom-api';
  import { getAccuracy } from '../lib/partien-accuracy';
  import { formatDate } from '../lib/partien-core';
  import { partien } from '../lib/partien-store.svelte';
  import SideDot from './SideDot.svelte';
  import './partien-table.css';

  let { games }: { games: ChesscomGame[] } = $props();

  let shown = $state(12);
  const recent = $derived(games.slice(0, shown));
  const fmt = (n: number) => Math.round(n).toString();
  const resultText = { win: 'Sieg', draw: 'Remis', loss: 'Niederlage' } as const;
  const accOf = (id: string) => {
    void partien.accTick; // Neuberechnung, wenn eine Analyse fertig wird
    return getAccuracy(id)?.accuracy;
  };

  /** Die Partie selbst in der Analyse öffnen, Start bei Theorie-Ende. */
  function analyse(g: ChesscomGame) {
    if (!g.moves.length) return;
    openAnalysis({
      moves: g.moves,
      side: g.side,
      title: `${g.opening.name} gegen ${g.opponent.name}`,
      startPly: Math.min(Math.max(g.theory_end, 0), g.moves.length),
    });
  }
</script>

<div class="pt">
  <table>
    <thead>
      <tr><th>Datum</th><th>Gegner</th><th>Ergebnis</th><th>Opening</th><th class="num">Genauigkeit</th><th>Links</th></tr>
    </thead>
    <tbody>
      {#each recent as g (g.id)}
        {@const a = accOf(g.id)}
        <tr>
          <td data-label="Datum">{formatDate(g.date)}</td>
          <td data-label="Gegner">{g.opponent.name} <small>{g.opponent.rating}</small></td>
          <td data-label="Ergebnis"><span class="res {g.result}">{resultText[g.result]}</span></td>
          <td data-label="Opening" class="name"><SideDot side={g.side} /><span>{g.opening.name}</span></td>
          <td data-label="Genauigkeit" class="num">
            {#if a !== undefined}{fmt(a)} %{:else}<span class="mute">–</span>{/if}
            {#if g.accuracies?.me !== undefined}<small title="Genauigkeit der ganzen Partie bei chess.com">
                chess.com {fmt(g.accuracies.me)} %
              </small>{/if}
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
{#if shown < games.length}
  <p class="more"><button class="btn" onclick={() => (shown += 20)}>Mehr anzeigen</button></p>
{/if}

<style>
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
    margin: 0;
  }
</style>
