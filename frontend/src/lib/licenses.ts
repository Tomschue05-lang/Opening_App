// Inhalt der Lizenzseite (P7). Quelle der Wahrheit ist THIRD_PARTY.md im Repo; bei Änderungen dort hier mitpflegen.

export interface Part {
  name: string;
  use: string;
  license: string;
  href: string;
}

export const PARTS: Part[] = [
  { name: 'Stockfish', use: 'Analyse im Browser', license: 'GPLv3', href: 'https://github.com/official-stockfish/Stockfish' },
  { name: 'chessground', use: 'Brett', license: 'GPLv3', href: 'https://github.com/lichess-org/chessground' },
  { name: 'python-chess', use: 'Regeln im Backend', license: 'GPLv3+', href: 'https://github.com/niklasf/python-chess' },
  { name: 'chess.js', use: 'Regeln im Frontend', license: 'BSD-2-Clause', href: 'https://github.com/jhlywa/chess.js' },
  { name: 'Inter', use: 'Schrift', license: 'SIL OFL 1.1', href: 'https://rsms.me/inter/' },
  { name: 'Bricolage Grotesque', use: 'Überschriften', license: 'SIL OFL 1.1', href: 'https://github.com/ateliertriay/bricolage' },
  {
    name: 'Schibsted Grotesk',
    use: 'Schrift im Design „Modern“',
    license: 'SIL OFL 1.1',
    href: 'https://github.com/schibsted/schibsted-grotesk',
  },
  { name: 'Oxanium', use: 'Schrift im Design „Neon“', license: 'SIL OFL 1.1', href: 'https://github.com/sevmeyer/oxanium' },
  { name: 'lichess chess-openings', use: 'Namen der Eröffnungen', license: 'CC0', href: 'https://github.com/lichess-org/chess-openings' },
  { name: 'Maia-2', use: 'Gegner „Gegen Maia“, optional, nicht mitgeliefert', license: 'MIT', href: 'https://github.com/CSSLab/maia2' },
  { name: 'FastAPI, Uvicorn, httpx, anthropic', use: 'Backend', license: 'MIT, BSD, Apache-2.0', href: 'https://fastapi.tiangolo.com' },
  { name: 'Svelte, Vite', use: 'Frontend', license: 'MIT', href: 'https://svelte.dev' },
];

export const PIECES: Part = {
  name: 'Figurensatz staunty (Urheber sadsnake1)',
  use: 'Figuren, im Design „Neon“ umgefärbt',
  license: 'CC BY-NC-SA 4.0',
  href: 'https://github.com/lichess-org/lila/tree/master/public/piece/staunty',
};

/** Kurzer Commit: die ersten sieben Zeichen. */
export const shortCommit = (sha: string | null | undefined): string => (sha ? sha.slice(0, 7) : '');
