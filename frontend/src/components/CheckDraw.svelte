<script lang="ts"></script>

<!-- „Checkmark draw“: Ring läuft einmal herum, dann zeichnet sich das Häkchen. -->
<svg class="check" viewBox="0 0 52 52" aria-hidden="true">
  <circle class="ring" cx="26" cy="26" r="23" />
  <path class="tick" d="M15 27.5l7.5 7.5L37.5 19" />
</svg>

<style>
  .check {
    width: 2.25rem;
    height: 2.25rem;
    flex: none;
    fill: none;
    stroke: var(--good);
    stroke-width: 4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .ring {
    stroke-dasharray: 145;
    stroke-dashoffset: 145;
    transform-origin: center;
    transform: rotate(-90deg);
    animation: draw 0.6s cubic-bezier(0.65, 0, 0.35, 1) forwards;
  }
  .tick {
    stroke-dasharray: 34;
    stroke-dashoffset: 34;
    animation: draw 0.35s cubic-bezier(0.65, 0, 0.35, 1) 0.5s forwards;
  }
  @keyframes draw {
    to {
      stroke-dashoffset: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .ring,
    .tick {
      animation: none;
      stroke-dashoffset: 0;
    }
  }
</style>
