---
title: Architecture
type: reference
status: active
updated: 2026-12-31
description: The app's shape. Its folders, its addresses, the frame every screen stands in, and the switch between samples and the real engine, model, database and archive.
aliases:
  - architecture
tags:
  - project/kol-chess
  - domain/architecture
sources:
  - src/main.jsx
  - src/screens/Frame.jsx
  - src/brains/mode.js
  - vite.config.js
related:
  - "[[../02-data-pipeline/INDEX|data pipeline]]"
  - "[[../03-database/INDEX|database]]"
  - "[[../05-app/INDEX|the app]]"
  - "[[../06-parts/INDEX|the parts]]"
  - "[[../../operations/01-chess-sitemap|Chess sitemap]]"
  - "[[../../operations/04-services|Services]]"
---

# Architecture

One React app, eight screens in one frame. Its one server (`api/`) holds the preferences of who is signed in, see [[../../operations/04-services|Services]]. The chess parts, the screens and the brains are here; every other part comes from KOL.

## Folders

| Folder | Holds |
|---|---|
| `src/main.jsx` | the addresses, and taking the loader away |
| `src/chess/` | the chess parts: the board, the pieces, the notation, the player bars, the cards, and their styles (`chess.css`); see [[../06-parts/INDEX\|the parts]] |
| `src/screens/` | the screens, the frame (`Frame.jsx`), Home's rail, the row and the card of a game, the filters |
| `src/play/` | a game against the bot: the opponents, the opening books, the clocks, the encoder the model reads |
| `src/engine/` | Stockfish on the Board: the lines, the score, the review |
| `src/brains/` | the engine, the model and the database, each with a live half and a sample half, and `mode.js`, the switch |
| `src/database/` | the Database screen, its ready queries |
| `src/insights/` | the findings, the openings walked move by move, the engine sample |
| `src/stats/` | the statistics and the page that draws them |
| `src/openings/` | the opening names and the index over them |
| `src/data/` | the adapter to the archive, and 367 sample games |
| `src/docs/` | the pages of Docs, in markdown, and the live blocks in them |
| `src/lib/` | the rules (chessops), games, search, preferences, the account (`account.js`) and the preferences' copy on it (`cloud.js`) |
| `api/` | the Cloudflare Worker `kol-chess-api` and its table |

The addresses are listed in the [[../../operations/01-chess-sitemap|Chess sitemap]]. What each screen holds is in [[../05-app/INDEX|the app]].

## The frame

`src/screens/Frame.jsx` stands round every screen in the Kolbox style: the switcher and its main menu, Cmd+K, the Settings window, the shortcuts, and the places bar on mobile. Home and Games draw their own rail (`src/screens/ChessHomeRail.jsx`) in the switcher's place. A screen reaches the frame through `useFrame`. `?embed=1` leaves the frame out.

## Samples and live

`LIVE` in `src/brains/mode.js` is `true`. Set to `false`, nothing is requested: the engine, the model, the database and the games answer from samples.

| Brain | Live | Samples |
|---|---|---|
| Stockfish | `public/engine/` in a worker (`src/brains/stockfish.js`) | `src/brains/stockfish.fixture.js` |
| The bot's model | `public/models/personality.onnx` (`src/brains/opponent.live.js`) | `src/brains/opponent.fixture.js` |
| The database | DuckDB-WASM (`src/brains/duck.live.js`) | `src/brains/duck.fixture.js` |
| The games | the CDN (`src/data/sample-games.js`) | the same file, from `src/data/` |

## Packages

Eight KOL packages, from npm: `kol-component`, `kol-dashboards`, `kol-database`, `kol-framework`, `kol-icons`, `kol-search`, `kol-shell`, `kol-theme`. They ship raw source, which sets three rules:

| Rule | Where | Broken, it shows as |
|---|---|---|
| Every KOL package is in `optimizeDeps.exclude`, and the CommonJS under it in `include` | `vite.config.js` | icons gone, or a blank page |
| Every KOL package is in `resolve.dedupe` | `vite.config.js` | two Reacts, or two copies of a part |
| Every KOL package that draws has an `@source` line | `src/index.css` | classes without styles |
