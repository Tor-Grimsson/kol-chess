---
title: Database
type: guide
status: active
updated: 2026-12-28
audience: internal
description: How DuckDB runs in the browser over the archive, the games table, and how to add a ready query or a lesson.
aliases:
  - database
tags:
  - project/kol-chess
  - domain/data
  - domain/sql
sources:
  - src/brains/duck.live.js
  - src/brains/schema.js
  - src/database/engine.js
  - src/database/DatabaseHome.jsx
  - src/docs/03-database/01-lessons.md
related:
  - "[[../02-data-pipeline/INDEX|data pipeline]]"
  - "[[../05-app/05-database|the Database screen]]"
---

# Database

`/database` puts a real SQL engine over the whole archive, in the browser. The screen is `@kolkrabbi/kol-database`; what it holds is on [[../05-app/05-database|its own page]]. This page is the engine under it.

## Setup

`getDb()` in `src/brains/duck.live.js` runs once a session: it picks the bundle, starts the worker, reads the archive (`loadFullDataset()`), registers it as a file and makes the table from it. The wasm and the workers come from the installed package. DuckDB fetches its own `json` extension from `extensions.duckdb.org` the first time.

## The `games` table

One table, flattened when it is read in.

| Column | Type |
|---|---|
| `played_at` | TIMESTAMP |
| `month` | VARCHAR |
| `rated` | BOOLEAN |
| `time_class` | VARCHAR |
| `time_control` | VARCHAR |
| `color` | VARCHAR |
| `result` | VARCHAR |
| `player_rating` | BIGINT |
| `opponent` | VARCHAR |
| `opponent_rating` | BIGINT |
| `eco` | VARCHAR |
| `url` | VARCHAR |

The list the screen shows is `src/brains/schema.js`. A new column goes in there and in `INGEST` in `src/brains/duck.live.js`.

## Add a ready query

Add `{ title, sql }` to `SUGGESTED` in `src/database/engine.js`. It stands under Saved queries.

## Add a lesson

The lessons are pages of Docs in `src/docs/03-database/`: `01-lessons.md`, `02-find-games.md` and `03-openings.md`. A lesson is a chapter (`##`) with its text and its query in a `block query` fence. Each query must run against the table above.
