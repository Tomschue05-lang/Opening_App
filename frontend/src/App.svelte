<script lang="ts">
  import { router } from './lib/router.svelte';
  import Home from './pages/Home.svelte';
  import OpeningPage from './pages/OpeningPage.svelte';
  import TrainPage from './pages/TrainPage.svelte';
  import OverviewPage from './pages/OverviewPage.svelte';
  import Partien from './pages/Partien.svelte';
  import AnalysePage from './pages/AnalysePage.svelte';
  import PlayPage from './pages/PlayPage.svelte';
  import RatingPage from './pages/RatingPage.svelte';
  import InsightsPage from './pages/InsightsPage.svelte';
  import MixedPick from './pages/MixedPick.svelte';
  import RestoreBanner from './components/RestoreBanner.svelte';
  import AppBar from './components/AppBar.svelte';
  import StreakFlames from './components/StreakFlames.svelte';
  import { startStreak } from './lib/streak.svelte';

  startStreak();

  const r = $derived(router.route);
</script>

<div class="shell">
<AppBar>{#snippet extra()}<StreakFlames />{/snippet}</AppBar>
<RestoreBanner />
<div class="main">
<main class="band" class:wide={r.page === 'train' || r.page === 'mixed' || r.page === 'review' || r.page === 'learn' || r.page === 'perfect' || r.page === 'play' || r.page === 'analyse'}>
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
  {:else if r.page === 'learn'}
    {#key r.opening ?? ''}<TrainPage learn openingId={r.opening} />{/key}
  {:else if r.page === 'perfect'}
    {#key `p:${r.openings.join(',')}`}<TrainPage perfect={r.openings} />{/key}
  {:else if r.page === 'partien'}
    <Partien />
  {:else if r.page === 'play'}
    <PlayPage />
  {:else if r.page === 'analyse'}
    <AnalysePage />
  {:else if r.page === 'rating'}
    <RatingPage />
  {:else if r.page === 'insights' || r.page === 'insight'}
    <InsightsPage query={r.query} opening={r.page === 'insight' ? r.opening : undefined} color={r.page === 'insight' ? r.color : undefined} />
  {:else if r.page === 'pick'}
    <MixedPick initial={r.ids} />
  {/if}
</main>
</div>
</div>
