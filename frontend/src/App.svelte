<script lang="ts">
  import { router } from './lib/router.svelte';
  import Home from './pages/Home.svelte';
  import OpeningPage from './pages/OpeningPage.svelte';
  import TrainPage from './pages/TrainPage.svelte';
  import OverviewPage from './pages/OverviewPage.svelte';
  import MixedPick from './pages/MixedPick.svelte';
  import ThemeToggle from './components/ThemeToggle.svelte';
  import StreakFlames from './components/StreakFlames.svelte';
  import { startStreak } from './lib/streak.svelte';

  startStreak();

  const r = $derived(router.route);
</script>

<main class="band" class:wide={r.page === 'train' || r.page === 'mixed' || r.page === 'review' || r.page === 'perfect'}>
  <div class="topbar"><StreakFlames /><ThemeToggle /></div>
  {#if r.page === 'home'}
    <Home />
  {:else if r.page === 'opening'}
    {#key r.opening}<OpeningPage openingId={r.opening} />{/key}
  {:else if r.page === 'overview'}
    {#key r.opening}<OverviewPage openingId={r.opening} />{/key}
  {:else if r.page === 'train'}
    {#key `${r.opening}/${r.variation}/${r.watch ? 'w' : ''}/${r.ab ?? ''}`}<TrainPage openingId={r.opening} variationId={r.variation} watch={r.watch} ab={r.ab} />{/key}
  {:else if r.page === 'mixed'}
    {#key `${r.opening ?? ''}|${r.openings?.join(',') ?? ''}`}<TrainPage openingId={r.opening} openingIds={r.openings} mixed />{/key}
  {:else if r.page === 'review'}
    <TrainPage review />
  {:else if r.page === 'perfect'}
    {#key r.openings.join(',')}<TrainPage perfect={r.openings} />{/key}
  {:else if r.page === 'pick'}
    <MixedPick initial={r.ids} />
  {/if}
</main>
