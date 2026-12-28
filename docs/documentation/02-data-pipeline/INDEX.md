---
title: Data pipeline
type: reference
status: active
updated: 2026-12-28
description: How 27,200 chess.com games get from the API to the browser. The export, the files on the CDN, the adapter in src/data, and the screens that read it.
aliases:
  - data-pipeline
tags:
  - project/kol-chess
  - domain/data
  - provider/backblaze-b2
sources:
  - src/data/sample-games.js
  - src/brains/duck.live.js
  - src/stats/aggregate.js
  - src/docs/00-general.md
related:
  - "[[../01-architecture/INDEX|architecture]]"
  - "[[../03-database/INDEX|database page]]"
  - "[[../05-app/09-general|General, the page of Docs]]"
---

# Data pipeline

Every game ever played on the chess.com account, served to the browser with **no server and no backend** — static JSON on a CDN, loaded on demand.

## The five stages

| Stage | What happens | Where |
|---|---|---|
| **Scrape** | A Python export script read the account's games from chess.com's public API into one CSV, 18 columns, 92 MB | kol-website, November 2025. Not in this repo |
| **Build** | A build step read the CSV once and wrote the index and one file of moves a month | kol-website's `@kol/chess-data`, November 2025. Not in this repo |
| **Store** | The index, the month files and the CSV are static files on the Backblaze-B2 CDN | CDN bucket |
| **Serve** | `src/data/sample-games.js`, the adapter: a summary and 367 sample games in the app, the archive fetched when a screen asks | this repo |
| **Consume** | Board, database, and stats each pull what they need | this repo |

## What is on the CDN

Under `https://b2.kolkrabbi.io/website/data-library/chess-data`:

| File | Holds |
|---|---|
| `generated/index.js` | every game's facts (players, ratings, result, opening, time), 20 MB. No moves |
| `pgn/by-month/<YYYY-MM>.json` | the moves of one month's games, by the game's id. 106 files, `2017-02` to `2025-11` |
| `sources/Biskupstunga_games.csv` | the export as it was scraped, 92 MB. The app does not read it |

A game's facts and its moves come apart, so a screen that draws a position or counts moves has to ask for them.

## The adapter

| Call | Gives |
|---|---|
| `getManifest()` | the totals, the months, the dates, at once |
| `loadFullDataset()` | every game's facts, read once a session |
| `loadPgn(game)` | puts the moves on a game, each month's file read once |
| `getGameByUrl(url)` | the game at a chess.com address |
| `getGamePgnByIdAsync(id, month)` | one game's moves |

In a component, `useGames()` and `usePgn(game)` in `src/lib/games.js` do the reading.

## Who reads it

| Screen | Reads |
|---|---|
| Home, Games | the facts, and the moves of the games drawn |
| Board | the moves of the game opened |
| Database | the facts, into DuckDB once a session: [[../03-database/INDEX\|Database]] |
| Statistics, Insights | the facts; the figures are counted in the browser (`src/stats/aggregate.js`). The engine sample reads months of moves |
| Export, on Statistics and Insights | the moves of every game in the filter, one request a month |

## Refresh

The archive is a snapshot: its last game ended on 2025-11-02 and nothing in this repo scrapes or builds. The export script (`chess_export-simple.py`) and the build ran in kol-website and were archived there on 2025-12-23 (its session logs of 2025-11-04 and 2025-12-23). A refresh runs the export again, builds the index and the month files, puts them on the CDN, and makes `src/data/lightweight.js` again, since the summary and the first sample games are built into the app. Then the figures on [[../05-app/09-general|General]] are counted again.

An earlier version of this page named kol-scrape as the scraper. That package reads a site's public pages and holds no chess code.
