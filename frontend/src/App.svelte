<script lang="ts">
  import { router } from './lib/router.svelte';
  import Home from './pages/Home.svelte';
  import OpeningPage from './pages/OpeningPage.svelte';
  import TrainPage from './pages/TrainPage.svelte';

  const r = $derived(router.route);
</script>

<main class="band">
  {#if r.page === 'home'}
    <Home />
  {:else if r.page === 'opening'}
    {#key r.opening}<OpeningPage openingId={r.opening} />{/key}
  {:else if r.page === 'train'}
    {#key `${r.opening}/${r.variation}`}<TrainPage openingId={r.opening} variationId={r.variation} />{/key}
  {:else if r.page === 'mixed'}
    {#key r.opening ?? ''}<TrainPage openingId={r.opening} mixed />{/key}
  {/if}
  <p class="foot">
    Notation deutsch: K König, D Dame, T Turm, L Läufer, S Springer. Bewertung in Bauerneinheiten aus Sicht von Weiß. Analyse mit
    Stockfish 19 (GPLv3), lokal in deinem Browser. Brett: chessground (GPLv3).
  </p>
</main>
