# Fremdbestandteile

Der Opening-Trainer selbst steht unter GPLv3 (siehe [LICENSE](LICENSE)). Mitgelieferte oder genutzte Fremdbestandteile:

| Bestandteil | Verwendung | Lizenz | Quelle |
|---|---|---|---|
| Stockfish (WASM, npm `stockfish`) | Analyse, im Browser ausgeliefert | GPLv3 | https://github.com/official-stockfish/Stockfish, https://www.npmjs.com/package/stockfish |
| chessground (`@lichess-org/chessground`) | Brett | GPLv3 | https://github.com/lichess-org/chessground |
| chess.js | Zugregeln im Frontend | BSD-2-Clause | https://github.com/jhlywa/chess.js |
| Figurensatz „staunty“ (`frontend/src/assets/pieces/staunty/`) | Figuren | CC BY-NC-SA 4.0 (Urheber sadsnake1; nur nicht kommerziell, Share-Alike, unverändert übernommen) | https://github.com/lichess-org/lila/tree/master/public/piece/staunty |
| Figurensatz „staunty“, umgefärbt (`frontend/src/assets/pieces/staunty-neon/`) | Figuren im Design „Neon“ | CC BY-NC-SA 4.0 (wie das Original; bearbeitet: nur Farben) | https://github.com/lichess-org/lila/tree/master/public/piece/staunty |
| Inter (`@fontsource-variable/inter`) | Schrift | SIL OFL 1.1 | https://rsms.me/inter/ |
| Bricolage Grotesque (`@fontsource-variable/bricolage-grotesque`) | Überschriften | SIL OFL 1.1 | https://github.com/ateliertriay/bricolage |
| Schibsted Grotesk (`@fontsource-variable/schibsted-grotesk`) | Schrift im Design „Modern“ | SIL OFL 1.1 | https://github.com/schibsted/schibsted-grotesk |
| Oxanium (`@fontsource-variable/oxanium`) | Schrift im Design „Neon“ | SIL OFL 1.1 | https://github.com/sevmeyer/oxanium |
| Eröffnungsdaten `data/openings/*.tsv` (lichess chess-openings) | Namen der Eröffnungen, `trainer book --update` | CC0 | https://github.com/lichess-org/chess-openings |
| Maia-2 (`maia2`, optionales Extra) | Gegner „Gegen Maia“, wird nicht mitgeliefert | MIT | https://github.com/CSSLab/maia2 |
| python-chess (`chess`) | Backend | GPLv3+ | https://github.com/niklasf/python-chess |
| FastAPI, Uvicorn, httpx, anthropic (Python) | Backend | MIT / BSD / Apache-2.0 / MIT | PyPI |
| Svelte, Vite | Frontend-Build | MIT | https://svelte.dev |
| Sounddateien `frontend/public/sounds/*.mp3` (12 Dateien) | Zug-Sounds | **Lizenz ungeklärt.** Von chess.com, eingebracht von einem Mitglied des Teams; siehe Befund S11 in [docs/CYBERSECURITY_FINDINGS.md](docs/CYBERSECURITY_FINDINGS.md) | chess.com |

## Hinweise

- **staunty:** Die Lizenz verbietet kommerzielle Nutzung. Die App darf also nicht kommerziell vertrieben werden, sonst müssen die Figuren ersetzt werden (z. B. „maestro“, CC BY-SA 4.0). Lizenzhinweis im Repo: `frontend/src/assets/pieces/staunty/LICENSE.md`. Namensnennung in der App: Seite „Lizenzen und Quellcode“ (`#/lizenzen`, Link im Hilfe-Dialog). Die Liste dort steht in `frontend/src/lib/licenses.ts` und wird mit dieser Datei mitgepflegt.
- Die Lizenzen der npm- und Python-Pakete gelten in der jeweils aktuellen Fassung; maßgeblich sind `frontend/package-lock.json` und `uv.lock`.
