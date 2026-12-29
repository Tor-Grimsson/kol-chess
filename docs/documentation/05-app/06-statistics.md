---
title: Statistics
type: reference
status: active
created: 2026-12-15
updated: 2026-12-29
description: The record in figures
sources:
  - node_modules/@kolkrabbi/kol-shell/src/PhonePage.jsx
  - node_modules/@kolkrabbi/kol-shell/src/PhoneRail.jsx
  - node_modules/@kolkrabbi/kol-dashboards/src/cards/StatTiles.jsx
  - src/screens/Stats.jsx
  - src/screens/FilterRow.jsx
  - src/screens/FilterPhone.jsx
  - src/stats/StatsPage.jsx
  - src/stats/StatsScope.jsx
  - src/stats/aggregate.js
  - src/chess/apparatus/ChessResultBar.jsx
  - src/chess/apparatus/ChessResultMark.jsx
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

# Statistics

The record in figures: results, ratings, openings, opponents.

![[_assets/statistics.png]]

## Address

`/stats`

## Regions

The frame's own rules are on the Chassis page of kol-ds-ui's docs.

| Region | Here it holds |
|---|---|
| Switcher | Statistics lit |
| Left rail | the sections; a press scrolls to one |
| Canvas | the title with the filter row at its right, then the cards, on the page's ground (`bg-surface-primary`) |
| Right rail | none |
| Dock | none |

## Host

Nothing.

## Parts

The page is `PageDocked` (kol-shell); its cards are kol-dashboards', in the Dashboard family of kol-ds-ui's docs.

The top runs in one order, at a desk and in the mobile Overview. Each block carries its name in `data-block`.

| Block | `data-block` | Holds | Drawn with |
|---|---|---|---|
| Scope | `scope` | the time class counted, All at first | `StatsScope`: at a desk a `MenuDropdown` in the filter row, beside Filter and the date range; on mobile a row button and its list |
| Rating | `rating` | the newest rating and how far it moved over the range | `StatTiles size="xl"` with `DeltaBadge` |
| Range | `range` | 7D, 30D, 90D, 1Y, All | `ToggleGroup`; on mobile `PhoneChips` with the years behind a round button |
| Line | `line` | the rating: a point a month, or a point a day when the games span 13 months or fewer | `LineChart` |
| Figures | `figures` | highest rating, win rate, score | `StatTiles`; on mobile `PhoneFigures` |
| Colour | `side` | All, White, Black | `ToggleGroup variant="segmented"` |
| Totals | `totals` | games, wins, draws, losses, each result with its mark and share | `StatTiles size="xl"` with `ChessResultMark` |
| Highlights | `highlights` | highest rating, best win, best win streak | `Card` with `Item`; on mobile `PhoneCard` with `PhoneRow` |
| Average opponent rating | `opponents` | over all games, wins, draws and losses | the same |

| Rule | Detail |
|---|---|
| Scope | a row per time class with games, most games first, and All. At a desk a dropdown, the picked row ticked; on mobile a Rail from the foot (`PhoneWindowRail`), each class with its newest rating at the right, the picked row inside the accent line. A press picks and closes |
| All as the scope | the rating is that of the most played time class, and its name says which |
| Range | the days count back from the archive's newest game, not from today. A year or dates picked in the calendar put the range out |
| Change | from the last game before the range; over All, from the first game |
| Colour | counts for Totals, Highlights and Average opponent rating only |
| Not here | rank among friends and percentile: the archive does not hold them |

Under the top, at a desk:

| Section | Drawn with |
|---|---|
| Games played, Win rate, Best win | `TopStats`: the picked tile's months in a `TrendChart` under it. A press on a month filters to it |
| Results, By colour | `Card` with `ChessResultBar`, the bar [[02-games\|Games]] draws: Total Games in one, As White and As Black in the other |
| Time classes, How games end | `Card` with `ProportionBar` and `Legend` |
| Activity | `Card` with `CalendarHeatmap`, one year at a time |
| Openings, opponents | `Card` with `RankedList columns` |

### Colours

Metric's values (`TopStats.jsx` in kol-ds-ui's metric app).

| Mark | Colour |
|---|---|
| A tile's dot, its underline when picked, and the chart's line and tint under it | one colour, the tile's own from kol-dashboards' `PALETTE` in order |
| Activity | `--kol-palette-blue`, the first of `PALETTE` |
| Time classes, How games end | `PALETTE` in order |
| Win, draw, loss | `--chess-result-win`, `--chess-result-draw`, `--chess-result-loss`, each with its `-ink` for the text on it, the same in light and dark (`kol-components-chess.css`) |

The rating is the only figure with a change beside it.

### Filter row

`FilterRow`, the one [[07-insights|Insights]] has, with `facets={false}`, after the Scope's dropdown: Filter (Rated only), the date range, and a more menu with Reset filters and Export. The time class is the Scope's and the colour the Colour group's.

## Keys

⌘K command, ⌘, settings, `S` shortcuts, `\` hides the switcher.

## Search

None of its own. ⌘K finds games, players, openings and screens from here.

## Mobile

A list screen: the large title Statistics, the Scope, then tabs Overview, Results, Activity, Openings and Opponents, the places bar at the foot, Statistics under More.

| Under the tabs | Holds |
|---|---|
| Overview | the blocks above, in their order |
| Results | the result bars, whole and by colour; time classes and how games end as tables |
| Activity | a year with a step either way, its days, the busiest month |
| Openings, Opponents | tables: the name, games, W–L–D and score, rows 46 high |

The Scope and the range count on every tab.

Mobile draws no left rail and no desk filter menus.

## States

Loading: "Loading the full archive…". Failed: its reason. Filtered to nothing: "No games match.", under the Scope, the rating and the ranges, which stay.
