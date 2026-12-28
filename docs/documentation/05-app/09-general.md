---
title: General
type: reference
status: active
created: 2026-12-28
updated: 2026-12-28
description: The page of Docs on where the games come from and what the dataset holds
sources:
  - src/docs/00-general.md
  - src/screens/Docs.jsx
  - src/docs/pages.js
  - src/docs/blocks.jsx
  - src/data/sample-games.js
  - src/brains/duck.live.js
tags:
  - project/kol-chess
  - domain/compositions
  - domain/app-shell
  - domain/chess
  - domain/data
related:
  - "[[INDEX|Chess]]"
  - "[[08-the-bot|The bot]]"
  - "[[07-insights|Insights]]"
  - "[[05-database|Database]]"
  - "[[../02-data-pipeline/INDEX|Data pipeline]]"
---

# General

Where the games come from, how they were scraped, what a game holds and how the app reads it.

![[_assets/general.png]]

## Address

`/docs/general`, a page of Docs and its first: `/docs` goes there.

## Regions

The same as [[08-the-bot|The bot]], with General open in the left rail.

## Host

The page is `src/docs/00-general.md`, drawn by `MarkdownBody`. Its label in the rail is General and its title is The dataset. The figures stand in `block specs` rows and in tables, the count by year is a `block query` whose Run opens the Database screen with it, and the three links to The bot, Lessons and Insights are wikilinks.

## The numbers

Every figure on the page was counted from the archive on 2026-12-28, not copied from a doc.

| Figure | Counted from |
|---|---|
| games, months, dates, colours, results, kinds, years, opponents, openings, ratings | `generated/index.js` on the CDN, its `gameMeta` list |
| 20 MB, 92 MB | the length of `generated/index.js` and of `sources/Biskupstunga_games.csv` |
| 106 month files | one `pgn/by-month/<YYYY-MM>.json` for each month in the index; the months before and after answer 404 |
| 367 sample games | `sampleGames` and `sampleArchive` in `src/data/` |
| 12 columns | `SCHEMA` in `src/brains/schema.js` |

The totals also stand in `getManifest()`. When the archive is refreshed the page's figures are counted again: [[../02-data-pipeline/INDEX|Data pipeline]].

## Phone

As every page of Docs: [[08-the-bot|The bot]]. The title is one line on a phone, which is why it is two words.
