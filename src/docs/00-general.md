---
title: The dataset
label: General
icon: layers
lede: Every game on my chess.com account from February 2017 to November 2025, all 27,200 of them, behind every screen in this app
---

## One account, every game

All of it is one chess.com account, Biskupstunga. Nothing is sampled and nothing is left out: rated and unrated, three-minute blitz and three-day correspondence, the wins and the games I would rather forget. The first one ended on 20 February 2017 and the last on 2 November 2025, and not one of the 106 months between them is empty.

```block specs
Games: 27,200
Months: 106, February 2017 to November 2025
As white, as black: 13,624 and 13,576
Won, lost, drawn: 12,903, 12,937 and 1,359
Rated: 27,192, with 8 unrated
Opponents: 20,309 different people
Openings: 3,495 named lines
Rating: 800 at the lowest, 1917 at the highest
```

One game has no result I could sort: a draw by the 50-move rule in April 2018, which the build filed as unknown.

## Mostly blitz, mostly early

Nine games in ten are blitz, and nine in ten of those are three minutes a side with no increment.

| Kind | Games |
|---|---|
| Blitz | 25,324 |
| Bullet | 1,365 |
| Daily | 492 |
| Rapid | 19 |

The first two years hold more than half of everything. June 2017 alone is 1,277 games.

| Year | Games |
|---|---|
| 2017 | 8,984 |
| 2018 | 7,565 |
| 2019 | 4,488 |
| 2020 | 1,409 |
| 2021 | 1,471 |
| 2022 | 384 |
| 2023 | 639 |
| 2024 | 915 |
| 2025 | 1,345 |

The same count, asked of the data:

```block query
SELECT year(played_at) AS year, count(*) AS games
FROM games
GROUP BY year
ORDER BY year
```

## How it was scraped

chess.com publishes every member's games through a public API. A Python script read mine from it and wrote one row a game into a single file, 92 MB of CSV, with the columns the API gives: the game's address, its moves as PGN, the time control, when it ended, whether it was rated, both players with their ratings and results, the opening, and the final position.

A build step then read that file once and split it in two, because a list of games and the moves of one game are asked for at very different moments.

```block specs
The index: every game's facts and no moves, 20 MB, one file
The moves: one file a month, 106 of them, each game's PGN under its id
The source: the CSV as it was scraped, kept beside them
```

All three are static files on a CDN. No server stands behind them: the browser fetches a file and does the rest itself. Signing in is optional, and copies only your preferences to your account.

## What a game holds

The index knows this about each game, and nothing about how it was played:

| Fact | What it is |
|---|---|
| `id`, `url` | chess.com's own id for the game and its address there |
| `endTime`, `month` | when it ended, and the month it is filed under |
| `rated` | whether it counted |
| `timeClass`, `timeControl` | blitz, bullet, daily or rapid, and the clock in seconds |
| `eco` | the opening, as chess.com's address for it. 52 games have none |
| `playerColor`, `playerResult` | my colour, and win, loss or draw |
| `player`, `opponent` | a name, a rating and a result each |
| `termination` | how it ended in chess.com's words, and one of 14 kinds the build sorted it into |

Only the 492 daily games carry a start time.

The moves are the PGN as chess.com wrote it, with the clock after every move. That clock is where the bot's thinking time comes from: [[bot|The bot]].

## How the app reads it

The app has a summary and 367 sample games built in. Everything else is fetched when a screen asks for it.

| Screen | What it fetches |
|---|---|
| Home, Games | the index once, then the month of any game it draws a position from |
| Board | the month of the game opened |
| Database | the index once, loaded into a table of 12 columns: [[lessons\|Lessons]] |
| Statistics, Insights | the index, counted in the browser: [[insights\|Insights]] |

The bot is the one reader that is not live. It was trained once, on every move in these games, and ships as a file of its own.

## How it is refreshed

It is not, yet. The archive is a snapshot that stops on 2 November 2025, and nothing in this app scrapes. A refresh is the same three steps again: read the account from chess.com, build the index and the month files, put them on the CDN. The summary built into the app is made again with them, and nothing else changes.
