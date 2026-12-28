---
title: Games
type: reference
status: active
created: 2026-12-15
updated: 2026-12-28
description: Every game and every player
sources:
  - node_modules/@kolkrabbi/kol-shell/src/PhonePage.jsx
  - src/screens/Games.jsx
  - src/screens/GameRow.jsx
  - src/chess/apparatus/ChessResultBar.jsx
  - src/chess/apparatus/ChessHoverBoard.jsx
  - src/chess/apparatus/ChessGameCardFull.jsx
  - src/lib/search.js
tags:
  - project/kol-chess
  - domain/compositions
  - domain/app-shell
  - domain/chess
related:
  - "[[INDEX|Chess]]"
  - "[[01-chess-home|Chess home]]"
  - "[[03-board|Board]]"
  - "[[04-play|Play]]"
---

# Games

Every game and every player, filtered, and the results of any search.

![[_assets/games.png]]

## Address

`/games`, with the search in it: `/games?q=vahid`, `?by=vahidmasic&result=win`.

## Regions

The frame's own rules are on the Chassis page of kol-ds-ui's docs.

| Region | Here it holds |
|---|---|
| Home rail | as Home's, Games lit |
| Top bar | Back, Forward, the path, New game and Paste game |
| Result bar | one bar of wins, draws and losses over the games listed, as wide as the list, with their count on the line above. It holds each percent and word, 12 in from its ends; a part too narrow for its word keeps the percent |
| Tabs | All, Starred, Live, Daily and Bot, each with its count over the search's games. Live, Daily and Bot sum to All. Not drawn over the players |
| Bar | the count, one Filter button, the order, and the card or list switch. Filter lists By, Result, Colour, Time class, Opening and Month, each opening its own list, and what is on stands at its top with a cross. The switch is kept in the browser. While a search or a filter is on, Games and Players stand in the count's place |
| Canvas | the games as cards one a line, or as a list |
| Right rail | a game's cog opens the Game rail over the list: its facts, Load on board, Star, Copy PGN |

### Card

`ChessGameCard full`, 160 high, the default. The last position from your side, the time control, both players with white first, the score with its mark, Review, the date, then the opening, the count of moves and how it ended. Review opens the [[03-board|Board]] on its Review tab; once a review has run, its two accuracies stand in the button's place. The star and the gear are at the end. A press anywhere else opens the game. The rating change is not drawn: the archive does not carry it.

### Row

The list.

| Line | Holds |
|---|---|
| First | both players with their ratings, the result, the count of moves, the year |
| Second | the first three moves, the opening's name |

The row under the pointer is lit, with rounded corners. A press opens the game on the [[03-board|Board]]. Pointing at a row's Game cell, or focusing it, shows its final position in a white card, 140 a side, with a board of 128 inside it and a point on its left edge. It stands still at the row's end, over the Date and gear columns: its right edge on the row's right edge, its point at the row's centre. From row to row it moves only up and down. It stays 8 clear of the window's top and foot, and the point stays level with the row when that moves the card, as far as the card's corner lets it. On the row's gear it is not drawn.

## Host

Nothing.

## Parts

`CatalogSearch`, `useSearch`, `TabsRow`, `MenuFilter`, `ChessGameCard full`, `ChessResultBar`, `ChessHoverBoard`, `ContentCard` (a player), `Table`, `RailFile`, `ButtonBase` (a game's row), `Text`.

## Keys

⌘K command, ⌘, settings, `S` shortcuts, `\` hides the switcher.

## Search

Types Games and Players. Filters By, Result, Colour, Time class, Opening and Month. Part of an opening's or an opponent's name is typed as a plain word. The rail's field is the only one on the page; a filter picked in it shows in the Filter menu and is cleared there. Orders Newest, Date, Opponent and Opening. A player opens their games. The model is `src/lib/search.js`.

## Phone

A list screen: the large title Games with a round New game button at its right, the places bar at the foot, Games lit.

| From the top | Holds |
|---|---|
| Search | one field over the opponent's and the opening's name |
| Tabs | All, Starred, Live, Daily and Bot with their counts, scrolled sideways |
| Pills | All, Wins, Draws, Losses |
| Result bar | the shown games' wins, draws and losses |
| Bar | the count, the order, the card or list switch |
| Cards | the default, 136 high: the board 112 at the left, the fields beside it, the star. Three stand clear of the places bar at 390 by 844; 20 more come as you scroll. Review is on the Board, under Engine |
| Table | the list, up to 200 games: the final position with `vs` the opponent and the opening, the result, the date. Rows 60 high |

A press opens the game on the [[03-board|Board]]. The phone draws no players list and no Game rail.

## States

Loading: "Reading the archive…". Failed: "Dataset came back empty". No match: the word, and Clear filters when a filter is the cause.
