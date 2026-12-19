<script lang="ts">
  // Ergebnis einer Partie gegen Maia (D5): Elo-Änderung, Rechnung, Theorie-Ende, Aktionen.
  import { de, moveNo } from '../lib/chess';
  import type { GameResultData } from '../lib/rating';

  let {
    result,
    onAnalyse,
    onAgain,
    onSettings,
  }: { result: GameResultData; onAnalyse?: () => void; onAgain?: () => void; onSettings?: () => void } = $props();

  const b = $derived(result.breakdown);
  const sign = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '±');
  const pct = (x: number) => `${Math.round(x * 100)} %`;
  const pawns = $derived(
    b.mate ? (b.mate > 0 ? 'Matt für dich' : 'Matt gegen dich') : `${b.cpEnd >= 0 ? '+' : '−'}${(Math.abs(b.cpEnd) / 100).toFixed(1).replace('.', ',')}`,
  );
  const rows = $derived([
    { k: 'Stellung am Ende', v: b.mate ? `${pawns}` : `${pawns} (${pct(b.P)})` },
    {
      k: 'Buchzüge',
      v: b.ownMovesUntilTheoryEnd > 0 ? `${b.ownBookMoves} von ${b.ownMovesUntilTheoryEnd}` : 'keine eigenen Züge',
    },
    { k: `Gegner ${b.eloOpp}`, v: `erwartet ${pct(b.E)}` },
  ]);
  const leaving = $derived.by(() => {
    if (b.theoryEnd == null) return 'Theorie bis zum Schluss nicht verlassen';
    const who = b.deviatedBy === 'me' ? 'du' : b.deviatedBy === 'opponent' ? 'Gegner' : '';
    const mv = b.leavingMove ? `${moveNo(b.theoryEnd)}${de(b.leavingMove)}` : `Halbzug ${b.theoryEnd + 1}`;
    return `Theorie verlassen mit ${mv}${who ? ` (${who})` : ''}`;
  });

  // Zahl zählt hoch; bei reduzierter Bewegung sofort fertig.
  let shown = $state(0);
  $effect(() => {
    const target = result.delta;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || target === 0) {
      shown = target;
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 900);
      shown = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  });
</script>

<section class="gr" aria-label="Ergebnis der Partie">
  <div class="big" class:up={result.delta > 0} class:down={result.delta < 0} aria-live="polite">
    <span class="num">{sign(shown)}{Math.abs(shown)}</span>
    <span class="elo">Elo jetzt {result.newRating}</span>
  </div>
  {#if result.perOpening}
    <p class="open">
      {result.perOpening.id}: {sign(result.perOpening.delta)}{Math.abs(result.perOpening.delta)}, jetzt {result.perOpening.newRating}
    </p>
  {/if}
  <dl>
    {#each rows as r}
      <div><dt>{r.k}</dt><dd>{r.v}</dd></div>
    {/each}
  </dl>
  <p class="theory">{leaving}</p>
  {#if onAnalyse || onAgain || onSettings}
  <div class="acts">
    {#if onAnalyse}<button class="pri" onclick={onAnalyse}>Zur Analyse</button>{/if}
    {#if onAgain}<button onclick={onAgain}>Nochmal</button>{/if}
    {#if onSettings}<button onclick={onSettings}>Einstellungen</button>{/if}
  </div>
  {/if}
</section>

<style>
  .gr { display: flex; flex-direction: column; gap: 0.875rem; padding: 1.25rem; background: var(--panel); border: 1px solid var(--line); border-radius: var(--r-md); }
  .big { display: flex; align-items: baseline; gap: 1rem; flex-wrap: wrap; color: var(--mute); }
  .num { font-family: var(--font-head); font-weight: 800; font-size: 3.5rem; line-height: 1; font-variant-numeric: tabular-nums; color: var(--ink); }
  .up .num { color: var(--good); }
  .down .num { color: var(--bad); }
  .elo { font-weight: 600; }
  .open { margin: 0; color: var(--mute); font-size: var(--fs-base); }
  dl { margin: 0; display: flex; flex-direction: column; }
  dl div { display: flex; justify-content: space-between; gap: 1rem; padding: 0.5rem 0; border-top: 1px solid var(--line); }
  dt { color: var(--mute); }
  dd { margin: 0; font-weight: 600; font-variant-numeric: tabular-nums; text-align: right; }
  .theory { margin: 0; font-weight: 600; }
  .acts { display: flex; flex-wrap: wrap; gap: 0.5rem; }
</style>
