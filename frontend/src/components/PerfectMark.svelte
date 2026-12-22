<script lang="ts">
  // Meister-Symbol (W3): goldener Stern (Liquid-Glass-Gold), bewusst keine Pille (ANFORDERUNGEN 4.7, 10.1).
  let { label = 'gemeistert' }: { label?: string } = $props();
</script>

<svg class="pmark" viewBox="0 0 16 16" role="img" aria-label={label}>
  <title>{label}</title>
  <path d="M8 1.2l2 4.3 4.7.6-3.4 3.2.9 4.7L8 11.7l-4.2 2.3.9-4.7L1.3 6.1 6 5.5z" />
</svg>

<style>
  .pmark {
    width: 1.05em;
    height: 1.05em;
    flex: none;
    vertical-align: -0.15em;
  }
  path {
    fill: var(--gold-mark);
    stroke: var(--gold-mark);
    stroke-width: 0.8;
    stroke-linejoin: round;
  }
</style>
