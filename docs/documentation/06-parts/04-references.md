---
title: Chess references
type: reference
status: active
created: 2026-12-26
updated: 2026-12-28
description: What Chess follows
tags:
  - project/kol-chess
  - domain/compositions
  - domain/app-shell
  - domain/chess
related:
  - "[[INDEX|The parts]]"
  - "[[03-look|Look]]"
  - "[[05-phone-measures|Chess phone measures]]"
---

# Chess references

| Reference | What it gives |
|---|---|
| fxr | The frame and its look |
| chess.com and lichess | What a screen holds and where it sits beside the board. Never the look |
| His own board design (the old second shell, retired) | The one reference whose drawing may be carried |
| vi-sql | What the Database holds. See `kol-ds-ui/docs/documentation/10-products/01-database/02-references.md` |

## Pictures

chess.com analysis: what stands where around the board and in the set's panel.

![[_assets/references/chesscom-analysis.png]]

chess.com watch: the clock as a box on the board's right edge, and the panel as tall as the set.

![[_assets/references/chesscom-watch.png]]

chess.com panel tabs: an icon over its word in filled cells, the lit cell on the panel's ground.

![[_assets/references/chesscom-panel-tabs.png]]

chess.com player games: the result bars on their page, and the size of the hover board beside a row.

![[_assets/references/chesscom-player-games.png]]

chess.com result bars: the three colours of Win, Draw and Loss, and the words inside each part.

![[_assets/references/chesscom-result-bars.png]]

Folio document: the regions and one ground for the written pages.

![[_assets/references/folio-document.png]]

Metric tiles: the picked tile's dot, its line and the chart in one colour.

![[_assets/references/metric-tiles.png]]

shadcn file tree: the space between a tree's arrow and its icon.

![[_assets/references/shadcn-file-tree.png]]

shadcn sidebar group: the arrow at the row's right end and the children under a guide line.

![[_assets/references/shadcn-sidebar-group.png]]

chess.com player bar: the avatar is a square as tall as the clock.

![[_assets/references/chesscom-avatar-clock.png]]

chess.com cells: solid icons, two fifths of the cell's height.

![[_assets/references/chesscom-cells.png]]

chess.com analysis in its window: the panel is 0.54 of the board, the gutter 0.04.

![[_assets/references/chesscom-analysis-full.png]]

chess.com move rows: every second row a few levels off the panel, no more.

![[_assets/references/chesscom-move-rows.png]]

chess.com hover board: a white card round a small board, a point on its left edge at the row's centre. It stands at the row's end and does not follow the pointer.

![[_assets/references/chesscom-hover-board.png]]

Metric picked tile: page darkest, card lighter, picked tile lightest.

![[_assets/references/metric-picked-tile.png]]

## Phone

His phone references, taken 2026-12-25. They show the source, not the build: what the build takes from them is on [[03-look|Look]]. It has no foot bar of presses and no separate Explore screen.

Home: sections of cards that scroll sideways, a wide Play button, the places in the foot bar.

![[_assets/references/phone-home.png|300]]

More: the rest of the places as a list.

![[_assets/references/phone-more.png|300]]

A game: back and name, the moves strip, player rows with clocks, the board edge to edge, a foot bar of icon over word.

![[_assets/references/phone-game.png|300]]

Options: a menu from the foot bar.

![[_assets/references/phone-options.png|300]]

Analysis: close and title, the moves strip, player rows without clocks, the board, a foot bar of icons.

![[_assets/references/phone-analysis.png|300]]

Explorer: the board at the top, under it each move with its count and a bar in three greys.

![[_assets/references/phone-explorer.png|300]]

Play: a time field, Start game, the ways to play as full-width rows.

![[_assets/references/phone-play.png|300]]

Choose time: a full window, each time class three tiles across, the picked one outlined.

![[_assets/references/phone-choose-time.png|300]]

## ESPN Fantasy

His second set of phone references, taken 2026-12-26. Not the truth and not perfect, his words, but consistent from screen to screen, and it carries a database on a phone, which chess also has. Nothing is built from these yet.

What stays the same on every screen:

| What | How it is done | Pictures |
|---|---|---|
| Title bar | Back at the left, the name with a chevron in the middle, at most two round buttons at the right | `espn-matchup`, `espn-roster` |
| Places inside a screen | One row of text tabs under the title bar, the open one underlined | `espn-roster`, `espn-league-standings` |
| A table on a phone | The name column stays, the number columns scroll sideways, the head row is small capitals | `espn-roster`, `espn-players-available`, `espn-player-game-log` |
| Filters | One row of chips that scrolls sideways, search and sort first | `espn-players-trending` |
| A choice of two | One filled track with two halves | `espn-league-standings`, `espn-league-scoreboard` |
| A section | Small capitals over its rows, a line under it | `espn-league-info`, `espn-alerts-settings` |
| A row | A picture, a name over a quieter line, the value at the right | `espn-players-available`, `espn-chat-list` |
| A note | Rises from the foot with a close cross | `espn-foot-note` |
| A short pick | A list in the middle of the screen, the picked row ticked | `espn-teams-picker` |
| One thing in full | A window over the screen with its own tabs | `espn-player-overview`, `espn-player-game-log` |

![[_assets/references/espn-roster.png|300]]

![[_assets/references/espn-players-available.png|300]]

![[_assets/references/espn-league-standings.png|300]]

![[_assets/references/espn-league-info.png|300]]

![[_assets/references/espn-player-game-log.png|300]]

The rest are in `_assets/references/espn-*.png`: matchup, players-trending, league-scoreboard, alerts-settings, chat-list, chat-all, chat-assistant, league-schedule, teams-picker, draft-recap, achievements, home, foot-note, player-overview.

Sources: `plan-2026-12-25-chess-board-rail`, `plan-2026-12-26-chess-board-panel`, `plan-2026-12-26-chess-fourth-pass`, `plan-2026-12-26-chess-phone-and-parts`.
