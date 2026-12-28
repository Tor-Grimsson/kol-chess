---
title: Database
type: reference
status: active
created: 2026-12-15
updated: 2026-12-28
description: The games as a table you can question
sources:
  - node_modules/@kolkrabbi/kol-shell/src/PhonePage.jsx
  - src/database/DatabaseHome.jsx
  - src/database/engine.js
  - src/database/QueryBlock.jsx
  - src/docs/03-database/01-lessons.md
  - src/docs/03-database/02-find-games.md
  - src/docs/03-database/03-openings.md
tags:
  - project/kol-chess
  - domain/compositions
  - domain/app-shell
  - domain/chess
related:
  - "[[INDEX|Chess]]"
  - "[[01-chess-home|Chess home]]"
  - "[[02-games|Games]]"
  - "[[03-board|Board]]"
---

# Database

The games as a table you can question in SQL. The screen is `@kolkrabbi/kol-database`; the app hands it the engine and the ready queries. The lessons that teach it are pages of Docs.

## Address

`/database`

## Regions

The frame's own rules are on the Chassis page of kol-ds-ui's docs.

| Region | Here it holds |
|---|---|
| Left rail | Schemas (`games` and its 12 columns), Saved queries with four ready ones, History |
| Tabs | one for each open table and query, a plus, the engine's state and the last run's time |
| Canvas | the query, Run and Save query, the count and the time, the Filter, the result |

## Host

Nothing. DuckDB runs in the browser, over the whole archive, 27,200 games, read from the CDN. With `LIVE = false` in `src/brains/mode.js` it answers from the 367 sample games in `src/data/`.

## Parts

`DatabaseScreen`, from kol-database (Database system, in kol-ds-ui's docs). The app's own side is `engine.js` (the engine, the ready queries, how a chess.com address is drawn).

The how-tos are three pages of Docs, Lessons (`/docs/database/lessons`), Find games (`/docs/database/find-games`) and Openings (`/docs/database/openings`). Each how-to is a chapter with its text, its query and Run, which opens this screen with the query run in a new tab (`run` on `DatabaseScreen`).

`eco` holds an address and is drawn as the opening's name; `url` is drawn as the game's number. Both stay links.

A peeked row that is a game shows it in the two lines of [[02-games|Games]] with its final position, and Load on board.

## Keys

| Key | What |
|---|---|
| F1 | Every key |
| ⌘ Enter | Run |
| ⌘S | Save query |
| `Q`, outside the editor | Search tables, columns, saved queries and the app's pages |
| ⌘K | The app's search, as on every screen; it lists the how-tos by title |
| `/` | Filter the result: Database system, in kol-ds-ui's docs |
| Arrows, Enter, S in the result | Move, peek row, sort by the column |

## Search

Two windows: `Q` is the viewer's own search, ⌘K is the app's, with games and openings. Settings names `Q` under Database.

## Phone

The phone reads the database and has no editor. A row names the table; a press opens the list: `games`, then the ready queries. The rows stand in a dense table, 46 high, whose first column holds its place while the rest scroll sideways. A press on a row with a game opens it on the [[03-board|Board]]. A how-to's Run lands here with its query read first. The places bar stays; Database is under More.

## States

Loading: the rail and the tabs' right end say so. A query that fails keeps its text, and the engine's message stands whole under it.
