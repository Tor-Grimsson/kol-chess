---
_template:
  version: 1
  path: .kol/llm-context/AGENT-CONTEXT.md
  sync: skip
---

# kol-chess — Agent Context

Chess analysis and game database — a web app to analyse positions and browse a game database.

Current project state + operational reference. Updated at the end of each significant session.

For chronological detail see `session-log/`. For load-bearing decisions see `ARCHITECTURE.md`. For decision history / alternatives considered see `../HISTORY.md`. For speculative future work see `../llm-plan/`.

**Last updated:**
- 2026-12-31: [Sign-in with the fxr account through `kol-chess-api`; the chassis audit built (KOL's loader, theme script, `PhoneLayout`, resizable rails; 12 parts and the Open game window retired); the bishop mark and new rail icons](session-log/2026-12-31-account-sign-in-chassis-audit-icons.md). `ChassisGapsFromChess` returned and is taken in (frame keys, account, browser nav and 12 smaller parts are KOL's). Open: `LeftRailFileNameOverlapsCollapse` in kol-ds-ui.
- 2026-12-29: [The second round, built from kol-ds-ui: Settings on mobile is KOL's, Play's title, Home's labels, a press on the name in Analysis edits it, the new KOL packages](session-log/2026-12-29-second-round-settings-and-mobile.md). Open, logged only: the places bar too high and the title faded on his iPhone, both kol-shell's. His next wishes for chess, logged and not started: `docs/operations/03-play-coach-and-database.md`.
- 2026-12-28: [Every piece set at chess.com's heights, and `[` and `]` open two filled rails on the Board; a saved piece set no longer blanks it](session-log/2026-12-28-board-pieces-and-rails.md). The left rail loads open, the right one shut.
- 2026-12-28: [Chess has its own mark (a bishop), the SKÁK wordmark, a boot curtain and the full head for sharing, search and the home screen; `chess-identity` filed into kol-branding](session-log/2026-12-28-chess-mark-wordmark-front-door.md)
- 2026-12-28: [General, the first page of Docs, counted from the archive; the queued ticket closed and returned; docs, receipts and this file in line with the moved app; the books and the model ruled to stay here](session-log/2026-12-28-general-docs-page-ticket-closed-docs-in-line.md)

> The four KOL briefs in `docs/` (`DESIGN-SYSTEM-AUDIT.md`, `-2.0`, `-3.0`, `-4.0`) are history: all resolved, and the files they name are the old app's. A fault in a KOL package is fixed in kol-ds-ui, published, then bumped here. The chess parts are this repo's own since 2026-12-28 (`src/chess/`): their fault is fixed here.

---

## Status at a glance

<!-- Short bullet summary of where the project is. Example:
- v0.1 — runtime-verified on X. Records Y files end-to-end.
- Packaging — not yet distributed.
- Smoke tests — items #1–#3 passed; #4–#10 pending.
-->

- **The app built in kol-ds-ui's `apps/chess` replaced the old one (2026-12-28).** Eight screens in one Kolbox frame (`src/screens/Frame.jsx`): Home `/`, Games `/games`, Board `/analysis`, Play `/play`, Database `/database`, Statistics `/stats`, and General, The bot and Insights as pages of Docs (`/docs/general`, `/docs/bot`, `/docs/insights`). `LIVE = true` in `src/brains/mode.js`: the real engine, model, DuckDB and archive. The old app is in `_local/retired/001-old-app/`. The chess parts are in `src/chess/`, with their styles (`@kolkrabbi/kol-chess` ended at 0.23.0). **Law:** a local build of anything KOL ships is a defect; search kol-component, kol-shell and kol-framework first.
- **THE BOT IS A TRAINED MODEL NOW (2026-09-01), not a book.** `train/` — seven Python files — turns whole games into **974,566 samples** and fine-tunes a 2.36M-param residual tower with the **rating as an input plane**, so one model covers 1100–1900. Shipped as ONNX, run through `onnxruntime-web` in `src/play/personality.js`: 1.2s first load, 5ms per move, legal-move masked. **42.93% move-match** on held-out whole games against a 2.44% baseline (17.6×), top-3 68.23%, after 4 CPU epochs. It reproduces his repertoire unprompted — e4 100%, then f4 76% — having never seen the book. Loss was still falling at epoch 4: it stopped on budget, not convergence. The old book survives ONLY for the opening (it answered ~3 moves — `MAX_PLY 30` and `MIN_SEEN 2` kept 5.9% of what it observed); everything after it was a generic engine at a fixed Elo and is now the model. Book moves also carry **think-time** derived from the `[%clk]` records the pipeline used to discard. Nine masters stay book+engine — no archive to train on.
- **Engine analysis and review.** Stockfish 18 lite in a worker (`src/brains/stockfish.js`, `src/engine/useEngine.js`), depth and lines from Settings; Review runs the whole game (`src/brains/review.js`) with Lichess's win and accuracy math. Plan: `../llm-plan/02-engine-analysis.md` (fully executed).
- **Stack:** React 19, Vite 8, Tailwind CSS v4, pnpm. KOL: kol-component 0.493, kol-shell 0.199, kol-framework 0.100, kol-theme 0.323, kol-database 0.4, kol-search 0.6, kol-icons 0.92, kol-dashboards 0.35. `chessops` is the rules engine (`chess.js` reads a game's moves in `src/chess/` and serves the differential test), then `onnxruntime-web`, `stockfish`, `gsap`, `@duckdb/duckdb-wasm`. Python lives in `train/`: a 3.9 venv, torch 2.2.2, CPU only (the iMac's Radeon is out of PyTorch's reach).
- **Data:** `src/data/sample-games.js` reads 27,200 games off the CDN. The index has every game's facts and no moves; the moves come from one file a month through `loadPgn` and `usePgn`. A new place that draws a position must use them, or it draws the start position in live mode while the samples look right.

---

## What works

- Every screen draws on the live archive with 0 console errors, the engine scores, the bot answers from the model, a query runs in DuckDB (checked 2026-12-31). 109 tests.
- Sign-in with the fxr account is optional and only carries the settings between browsers; the app is open to all. Signed out it calls no server.
- Games opens a game from the archive on the Board with its own moves. The Board's game finder (`G`) and Info's game picker list the whole archive.
- The Board's rails, the left open and the right shut at first, then remembered (`boardRails` in `src/lib/prefs.js`): `[` the game's facts, his record in the opening and ten games in it; `]` the engine and the review. Contents in `src/screens/BoardRails.jsx`.
- Docs opens on General; its query runs in the Database screen and returns the page's own counts (checked 2026-12-28).

## What's pending

The archive is a snapshot to 2025-11-02 and nothing here refreshes it: the export and the build ran in kol-website in 2025 (`docs/documentation/02-data-pipeline/INDEX.md` § Refresh). The books and the model live here, in `public/books/` (19 MB) and `public/models/` (9.4 MB), ruled 2026-12-28 ("here for now").

Open from `../llm-plan/04-board-pieces-and-rails.md`: Play's empty left rail (parked).

## Active known issues

- **Two faults in the extra piece sets, not fixed:** set 1 has its black and white pieces swapped, set 3's white pieces are see-through.
- **Piece heights are one table for every set** (`docs/documentation/06-parts/03-look.md`): a new or changed piece file goes on the 92.73 foot line of its 96 box.
- **`onnxruntime-web` must NOT be given a `wasmPaths` override pointing at `public/`.** It loads its wasm by dynamic import; Vite marks that request `?import`, and a file served raw from `public/` cannot answer a module request — 500, and the model silently never loads. Left alone the assets resolve through the module graph (dev serves them, Rollup emits them).
- **A kol-theme bump needs `rm -rf node_modules/.vite` and a dev restart** or the browser keeps serving the previous CSS: a new class silently does not exist while its inline custom property already does. Cost an hour on 2026-09-01 and was nearly filed as a DS defect.
- **Clock flagging is now verified live** (watched 1+0 hit 0:00 — "Flagged — you lose on time", board locks) and all nine masters reply in book with zero console errors. **Still logic-only: the promotion picker** — its contract is locked in `src/play/promotion.test.js` (detection, all four pieces, capture-promotions, underpromotion) but no game has reached the 8th rank in a browser.
- **lichess explorer API is 401/auth-gated** (since ≤2026-07-15) — novelty flag uses bundled-book depth instead; token/proxy upgrade parked in `../llm-plan/02-engine-analysis.md` Phase 3.
- **pnpm's release-age gate vs same-day KOL publishes** — `pnpm-workspace.yaml` now excludes the whole `'@kolkrabbi/*'` scope from `minimumReleaseAge` (the per-version excludes pnpm auto-adds re-gate every new publish). `pnpm outdated "@kolkrabbi/*"` is trustworthy again — it agreed with `npm view` on all five (2026-08-30). *(Brief 3.0 board interactivity + the `atomic` icon miss are both RESOLVED — console is fully clean.)*
- **Every KOL package stays in `optimizeDeps.exclude` and `resolve.dedupe`** (the `KOL` list in `vite.config.js`, kol-growth and kol-markdown included). They ship raw source; `import.meta.glob` dies in a prebundle, and a prebundled importer of kol-icons can carry a broken copy. A new KOL package joins the list, and gets an `@source` line in `src/index.css` if it draws. CommonJS under an excluded package is force-included (`react-syntax-highlighter`, `embla-carousel-react`, `react-markdown`), or dev serves it raw and the app is blank. Icons vanish anyway: move `node_modules/.vite` away and restart dev.

The fonts are in `public/fonts/`, exactly what kol-theme asks for: `inter/`, `special-gothic/`, `tg-typefaces/`. Right Grotesk and JetBrains Mono are in `_local/retired/001-old-app/`. The favicon is `public/svg/favicon.svg`, the bishop; the dev server draws its own letter tile in its place. The icons and the share picture are this repo's own copies until kol-identity ships `chess/` (`lobby/outbox/chess-identity.md`). KOL questions (the touch floor, table scroll) are ruled in kol-ds-ui's lobby: a package fault goes there as a ticket (receipts in `lobby/outbox/`), never as an override here.

---

## Key files and their roles

<!-- Table of the most important files. Example:
| file | role | hot edit points |
|---|---|---|
| `src/main.js` | entry point | `init()`, `render()` |
| ... |
-->

| file | role | hot edit points |
|---|---|---|
| `index.html` | the head (description, canonical, share and home-screen tags); the loader and the theme script are put in by `vite.config.js` (`loaderApp`, `THEME_BOOT_SCRIPT`) | the description is also in `headApp` in `vite.config.js`, which writes the manifest and the home-screen tags |
| `src/main.jsx` | the addresses, the old ones that redirect, and `hideLoaderApp()`, which takes the loader away | routes; a new screen gets a row in `public/sitemap.xml` |
| `src/screens/Frame.jsx` | the frame: switcher, main menu, Cmd+K, the Settings window, the places bar on mobile (`PhoneLayout`), sign-in | `SCREENS`, `SHORTCUTS`, the settings sections |
| `src/screens/` | a file per screen, Home's rail, `GameRow.jsx` (a game as a row, a card, a small board), the filters | card and row anatomy |
| `src/chess/` | the chess parts (`index.js` lists them) and their styles, `chess.css` | the board's sizes, the `--chess-*` tokens |
| `src/brains/` | the engine, the model and the database, live and sample, and `mode.js` | `LIVE` |
| `src/data/sample-games.js` | the archive's adapter: `loadFullDataset`, `loadPgn`, `getGameByUrl` | CDN paths |
| `src/lib/` | `games.js` (`useGames`, `usePgn`, filters), `rules.js` (chessops), `search.js`, `prefs.js`, `account.js` and `cloud.js` (the fxr account and the settings' sync, server in `api/`, see `docs/operations/04-services.md`), `keys.js` | filter fields |
| `src/play/` | `PlayPage.jsx` the game's state, `NewGame.jsx` and `NewGamePhone.jsx`, `styleBook.js` the book reader, `personality.js` the encoder, `opponents.js`, `timeControls.js` | opponent list, presets, weighting |
| `src/engine/` | `uci.js` parse and classify, `useEngine.js` the worker's life, `AnalysisPanel.jsx`, `ReviewPanel.jsx` | tier thresholds |
| `src/database/` | `DatabaseHome.jsx` the screen, `engine.js` its adapter and ready queries | `SUGGESTED` |
| `src/docs/` | the pages of Docs in markdown, `blocks.jsx` the live blocks | copy is content |
| `src/stats/` | `aggregate.js` the metrics, `StatsPage.jsx` the page | metric definitions |
| `src/insights/` | `diagnose.js` the findings, `autopsy.js` the line walker, `EngineSample.jsx` the sampled pass | thresholds, sample sizes |
| `src/openings/` | the opening names, the index, the book depth | swap the TSV on a lichess update |
| `src/index.css` | Tailwind, kol-theme, kol-framework.css, the `@source` lines | drop an `@source` line and classes vanish; no body colour, the framework owns the canvas |
| `vite.config.js` | the `KOL` list, the forced CommonJS, port 5219 | the list |
| `tools/` | `phone-check.js`, `phone-compare.js`, `phone-inline.mjs` | `SCREENS`, `FILES` |
| `scripts/` | `build-style-book.mjs` (player-agnostic) · `build-master-books.mjs` · `build-suggestions.mjs` | re-run after new games |
| `public/books/` | every book artifact, **fetched not imported** — 19 MB, one file per opponent | rebuild via scripts |
| `public/engine/` | stockfish-18-lite-single js+wasm | re-copy from `node_modules/stockfish/bin` on bump |

---

## Critical consistency seams

<!-- Document any "if you change X, you must also change Y" requirements. These are the places that silently break when split and usually trip up new agents. -->

### [Seam name]

[Description of the duplication or tight coupling, and the rule for keeping it in sync.]

---

## Roadmap (prioritized)

<!-- Numbered list, ordered by impact-per-effort. Example:
1. **Feature X.** Description. ~N lines.
2. ...
-->

---

## Known gotchas

<!-- Bucket for bugs, quirks, performance traps, or environment-specific weirdness that agents should know about. Structure each as a small heading + 2-3 sentence explanation + planned fix. -->

### [Gotcha name]

[Description + fix plan if any.]

---

## Debugging recipes

<!-- Short reference for "how do I debug X?" questions. Example:
**Logs:** `path/to/log` — look for pattern X.
**Reload loop:** after editing Y, do Z.
-->

---

## Contracts the next agent should not quietly break

<!-- Invariants that must not drift. Example:
- `DEFAULTS` in file A must match `DEFAULT_CONFIG` in file B.
- Message type X is referenced in files Y, Z — rename = grep all.
-->

---

## Open architecture explorations

<!-- Pointer to ../llm-plan/ if it carries real speculative work. Otherwise delete this section. -->
