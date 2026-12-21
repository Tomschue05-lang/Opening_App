// ESLint (Flat Config): K3, scharf seit K6 (Befunde blockieren die CI).
import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import ts from 'typescript-eslint';
import sonarjs from 'eslint-plugin-sonarjs';
import globals from 'globals';

export default ts.config(
  { ignores: ['dist/', 'node_modules/', 'playwright-report/', 'test-results/', 'public/'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  ...svelte.configs['flat/recommended'],
  sonarjs.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  {
    files: ['**/*.svelte', '**/*.svelte.ts'],
    languageOptions: { parserOptions: { parser: ts.parser } },
  },
  {
    // Bewusst abgeschaltet, weil die Befunde in diesem Projekt keine Fehler anzeigen:
    rules: {
      // Verschachtelte Bedingungen sind in Svelte-Vorlagen (Klassen, Texte, Farben) üblich und dort lesbar.
      'sonarjs/no-nested-conditional': 'off',
      // Math.random wählt Gegnerzüge und Reihenfolgen im Spiel, nie Geheimnisse.
      'sonarjs/pseudo-random': 'off',
    },
  },
  {
    // Svelte-Eigenheiten, die die Regeln nicht kennen:
    files: ['**/*.svelte'],
    rules: {
      // `{@render snippet(...)}` ist kein Funktionsaufruf mit Rückgabewert; die Regel hält Snippets für leere Funktionen.
      'sonarjs/no-use-of-empty-return-value': 'off',
      // `void x;` macht x zur Abhängigkeit eines `$effect` (üblich in Svelte 5).
      'sonarjs/void-use': 'off',
    },
  },
  {
    // Playwright-Rauchtest: feste Pausen nach Eingaben (Animationen), ohne laufende App nicht gefahrlos umzubauen.
    files: ['e2e/**'],
    rules: { 'sonarjs/no-fixed-wait-in-tests': 'off' },
  },
);
