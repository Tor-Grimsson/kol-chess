---
title: Chess phone measures
type: reference
status: active
created: 2026-12-26
updated: 2026-12-28
description: Chess phone reference pictures, measured
tags:
  - project/kol-chess
  - domain/compositions
  - domain/app-shell
  - domain/chess
related:
  - "[[INDEX|The parts]]"
  - "[[04-references|References]]"
  - "[[03-look|Chess look]]"
---

# Chess phone measures

Every number is in points on a 428 by 926 screen (the pictures are 1284 by 2778, three pixels a point), status band 47, home indicator 34. `tools/phone-compare.js` holds the same numbers and reports a build's distance from them; 4 points is the tolerance.

How they were read: each picture scaled to 428 wide, its rows averaged to one column (`bands.py`, in kol-ds-ui's `_local/tmp/534-chess-phone-third-pass/`), and the edges of the bands taken as the parts' tops and heights.

## chess.com

### Game in play (`phone-game`)

| Part | Left | Top | Width | Height |
|---|---|---|---|---|
| Title bar | 0 | 47 | 428 | 44 |
| Moves strip | 0 | 92 | 428 | 28 |
| Top player area | 0 | 120 | 428 | 149 |
| Player picture | 12 | 172 | 48 | 48 |
| Clock box | 303 | 170 | 112 | 50 |
| Board | 0 | 269 | 428 | 428 |
| Bottom player area | 0 | 697 | 428 | 151 |
| Foot bar, five presses with labels | 0 | 848 | 428 | 78 |

### Board (`phone-analysis`)

| Part | Left | Top | Width | Height |
|---|---|---|---|---|
| Title bar, cross at the left | 0 | 47 | 428 | 44 |
| Moves strip | 0 | 91 | 428 | 30 |
| Top player area | 0 | 121 | 428 | 141 |
| Board | 0 | 262 | 428 | 427 |
| Bottom player area | 0 | 689 | 428 | 140 |
| Foot bar, six icons | 0 | 829 | 428 | 97 |

### Explore (`phone-explorer`)

| Part | Left | Top | Width | Height |
|---|---|---|---|---|
| Title bar | 0 | 47 | 428 | 44 |
| Board | 0 | 120 | 428 | 428 |
| A row | 0 | 549 | 428 | 48 |
| Foot bar, four presses with labels | 0 | 842 | 428 | 84 |

### Play (`phone-play`)

| Part | Left | Top | Width | Height |
|---|---|---|---|---|
| Time field | 16 | 184 | 396 | 57 |
| Start game | 16 | 250 | 396 | 57 |
| First row | 16 | 324 | 396 | 56 |
| Row pitch | | 64 | | |

### Choose time (`phone-choose-time`)

| Part | Left | Top | Width | Height |
|---|---|---|---|---|
| Window top | 0 | 57 | 428 | |
| A tile | 17 | 163 | 126 | 50 |
| Tile gap | 8 | | | |
| Class to class pitch | | 106 | | |

### Home (`phone-home`)

| Part | Left | Top | Width | Height |
|---|---|---|---|---|
| A game's board picture | 20 | 310 | 160 | 160 |
| A rating tile | 20 | 573 | 112 | 100 |
| Play button, fixed | 20 | 778 | 404 | 57 |

### More (`phone-more`)

| Part | Height |
|---|---|
| A row | 56 |

### Options (`phone-options`)

| Part | Height |
|---|---|
| A row of the menu | 42 |

## ESPN Fantasy

| Pattern | Picture | Number |
|---|---|---|
| Title bar | every picture | top 47, height 44 |
| Text tabs | `espn-roster` | top 91, height 37, the lit line 3 at its foot |
| Card | `espn-league-standings` | 8 under what is above it, title row 51 high with a hairline under |
| Table header | `espn-roster` | 23 high |
| Table row, with a picture | `espn-roster` | 60 |
| Table row, dense | `espn-league-standings` | 46 |
| Schedule row | `espn-league-schedule` | 48 |
| Value row | `espn-league-info` | 48 |
| Settings row | `espn-alerts-settings` | 45, hairline between |
| Switch across a card | `espn-matchup` | 32 high |
| Round filter button | `espn-players-available` | 32 |

## Differences

What still differs from the references after the third pass, at 428 by 926. `tools/phone-compare.js` reports 0 on the eight chess.com screens.

| Difference | Why it stays |
|---|---|
| KOL's colours, type, pieces and board colours | decided: it is a KOL app |
| Blue where chess.com is green | decided: KOL's accent |
| Initials where chess.com has photos | decided: there are no pictures of players |
| The places bar floats | decided: fxr's bar, one for every app |
| No chat, puzzles, tournaments, friends or coach | decided: the app has none |
| Foot icons are KOL's own drawings | decided: the icon set |
| Play's picture is the pawn icon | decided: no illustration |
| Explore's bar has two parts, not three | decided in the plan: the data has a score, not win, draw and loss |
| Options is a KOL menu with five rows | decided in the plan: New game, Takeback, Flip board, Board settings, Resign |
| Board's title is the game's name | the app shows which game is open; chess.com says Analysis |
| The clock shows the time left, with no clock icon | the bot plays live; chess.com's picture is a daily game |
| Choose time has no Daily, and Blitz has a fourth tile | the app's own time controls |
| A window has a grip above its title | KOL's rail: it is dragged down to close |

