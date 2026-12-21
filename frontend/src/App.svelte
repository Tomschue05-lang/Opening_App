<script lang="ts">
  import { untrack } from 'svelte';
  import { router, navigate } from './lib/router.svelte';
  import { auth, loadMe } from './lib/auth.svelte';
  import { authRedirect } from './lib/auth-core';
  import LoginPage from './pages/LoginPage.svelte';
  import Home from './pages/Home.svelte';
  import OpeningPage from './pages/OpeningPage.svelte';
  import TrainPage from './pages/TrainPage.svelte';
  import OverviewPage from './pages/OverviewPage.svelte';
  import AnalysePage from './pages/AnalysePage.svelte';
  import PlayPage from './pages/PlayPage.svelte';
  import RatingPage from './pages/RatingPage.svelte';
  import LicensesPage from './pages/LicensesPage.svelte';
  import InsightsPage from './pages/InsightsPage.svelte';
  import MixedPick from './pages/MixedPick.svelte';
  import PuzzlePage from './pages/PuzzlePage.svelte';
  import RestoreBanner from './components/RestoreBanner.svelte';
  import AppBar from './components/AppBar.svelte';
  import StreakFlames from './components/StreakFlames.svelte';
  import { startStreak } from './lib/streak.svelte';
  import { loadProfile, profile } from './lib/profile.svelte';
  import { forgetPartien } from './lib/partien-store.svelte';
  import { runWeakBooking } from './lib/partien-weak-sync';
  import { progress } from './lib/progress.svelte';

  startStreak();

  const r = $derived(router.route);

  // M2: Anmeldung nur im Server-Modus; lokal liefert /api/auth/me sofort „local“ und nichts ändert sich
  loadMe();
  $effect(() => {
    const to = authRedirect(auth.status, r, location.hash);
    if (to !== null) navigate(to);
  });
  // Seiten erst zeigen, wenn klar ist, ob eine Anmeldung nötig ist (sonst feuern sie Anfragen ins 401)
  const ready = $derived(auth.status === 'local' || auth.status === 'authed');

  // chess.com-Name aus dem Konto-Menü: laden, bei Wechsel den Browser-Zwischenspeicher leeren, Abweichungen buchen (I5)
  $effect(() => {
    if (ready) untrack(() => loadProfile());
  });
  let lastName = '';
  $effect(() => {
    const name = profile.chesscom ?? '';
    if (lastName && lastName.toLowerCase() !== name.toLowerCase()) {
      const old = lastName;
      untrack(() => forgetPartien(old));
    }
    lastName = name;
  });
  $effect(() => {
    const name = profile.chesscom;
    if (ready && name && progress.settings.partienWeak) untrack(() => runWeakBooking(name));
  });
</script>

<div class="shell">
<AppBar>{#snippet extra()}<StreakFlames />{/snippet}</AppBar>
<RestoreBanner />
<div class="main">
<main class="band" class:wide={r.page === 'train' || r.page === 'mixed' || r.page === 'review' || r.page === 'learn' || r.page === 'perfect' || r.page === 'play' || r.page === 'analyse' || (r.page === 'puzzles' && r.go)}>
  {#if r.page === 'login' || auth.status === 'anon'}
    {#if auth.status === 'anon'}<LoginPage />{/if}
  {:else if !ready}
    <!-- /api/auth/me läuft noch -->
  {:else if r.page === 'home'}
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
  {:else if r.page === 'play'}
    <PlayPage />
  {:else if r.page === 'analyse'}
    {#key r.key ?? ''}<AnalysePage gameKey={r.key} />{/key}
  {:else if r.page === 'rating'}
    <RatingPage />
  {:else if r.page === 'licenses'}
    <LicensesPage />
  {:else if r.page === 'insights' || r.page === 'insight'}
    <InsightsPage query={r.query} opening={r.page === 'insight' ? r.opening : undefined} color={r.page === 'insight' ? r.color : undefined} />
  {:else if r.page === 'puzzles'}
    {#key `${r.go ? 'go' : 'pick'}:${r.ids?.join(',') ?? ''}`}<PuzzlePage ids={r.ids} go={r.go} />{/key}
  {:else if r.page === 'pick'}
    <MixedPick initial={r.ids} />
  {/if}
</main>
</div>
</div>
