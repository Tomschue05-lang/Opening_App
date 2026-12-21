<script lang="ts">
  // Meister-Symbol (W3): goldenes Häkchen im Kreis, bewusst keine Pille (ANFORDERUNGEN 4.7, 10.1).
  let { label = 'gemeistert' }: { label?: string } = $props();
</script>

<svg class="pmark" viewBox="0 0 16 16" role="img" aria-label={label}>
  <title>{label}</title>
  <circle cx="8" cy="8" r="7.25" />
  <path d="M4.9 8.3l2.1 2.1 4.1-4.4" />
</svg>

<style>
  .pmark {
    width: 1.05em;
    height: 1.05em;
    flex: none;
    vertical-align: -0.15em;
  }
  circle {
    fill: var(--gold);
  }
  path {
    fill: none;
    stroke: var(--bg);
    stroke-width: 1.9;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
</style>
