---
title: Play
type: reference
status: active
created: 2026-12-15
updated: 2026-12-29
description: A game against a human-like engine
sources:
  - src/play/NewGamePhone.jsx
  - node_modules/@kolkrabbi/kol-shell/src/PhonePage.jsx
  - node_modules/@kolkrabbi/kol-shell/src/PhoneRail.jsx
  - src/screens/Frame.jsx
  - src/chess/apparatus/ChessDeskSet.jsx
  - src/chess/apparatus/ChessPhoneSet.jsx
  - src/screens/Play.jsx
  - src/play/NewGame.jsx
tags:
  - project/kol-chess
  - domain/compositions
  - domain/app-shell
  - domain/chess
related:
  - "[[../06-parts/01-chess-system|Chess system]]"
  - "[[../06-parts/03-look|Chess look]]"
  - "[[INDEX|Chess]]"
  - "[[01-chess-home|Chess home]]"
  - "[[02-games|Games]]"
  - "[[03-board|Board]]"
---

# Play

A game against an engine that plays like a person of a chosen strength and time.

![[_assets/play.png]]

## Address

`/play`. It has no place of its own in the switcher or the mobile bar: it lights Board. New game opens it from the [[03-board|Board]], Home, Games and ⌘K, and the address opens it by itself.

## Regions

The frame's own rules are on the Chassis page of kol-ds-ui's docs.

| Region | Here it holds |
|---|---|
| Switcher | Board lit. A press on it goes to the replay board, except while a game is in play, which it leaves running |
| Left rail | shut at first; it holds the opponent's name and the time control, and no opponents |
| Canvas | one set, centred, the same one [[03-board\|Board]] draws: the board, a player bar over and under it (the opponent on top until flipped), and the set's panel beside it from the top bar's top to the bottom bar's bottom |
| Player bars | a square picture as tall as the clock, on the clock's ground, the player's name and taken pieces, a status badge during a game, then the clock at the board's right edge |
| Gear | at the right end of the foot's actions row; its menu holds Piece set and Board theme |
| Panel | three cells, New game, Moves and How it picks, then the lit cell's content, which scrolls, then the foot |
| Right rail | none; the opponent's settings are under More in the New game cell |
| Dock | none; the panel's foot holds the game's buttons |

### The panel

| Cell | Holds |
|---|---|
| New game | sections Opponent, New game and More |
| Moves | the move list (row 1 empty before the first move), or Pick an opponent before a game; a book that fails to load says so under it |
| How it picks | the last reply and where it came from, and what the opponent plays from this position |

The cells' icons are `plus-circle-solid`, `list-bullet` and `info-solid`. The unlit cells are darker than the panel, and no line runs under the row.

| Section in New game | Holds |
|---|---|
| Opponent | the opponents as a list six rows high, the lit row with 8 of room each side of it, a search icon in the section's head, then a note on the lit one with the link How the bot works |
| New game | You play (White, Black or Random), the time controls under Bullet, Blitz, Rapid and Classical, three across with Unlimited last, then Start game; the dropdowns, the time controls and Start game are one size (`md`); it opens on the game last started |
| More | shut at first: Sharpness and Engine strength, and against yourself also Era, Rating band, Against opponents rated and Time class |

The foot is two rows: Resign and Takeback across the panel's width, then Analysis at the left, which hands the game so far to the Board, and Flip board and the gear at the right.

## Host

Nothing.

## Parts

`ChassisEditor`, `LeftRail`, `TabsRow` (`cell`), `Menu` (the gear), `LabeledControlSection`, `LabeledControl`, `RailAct`, `Input`, `TreeRow` (an opponent), `Button` (a time control), `MenuDropdown`, `ControlSlider`, `Badge`, `Text`, and the app's own `ChessDeskSet` (on `ChessBoardSet`), `ChessPlayerBar`, `NotationPanel` and `ChessBoard`. `ChessDeskSet` lays the set out. On mobile: `ChessPhoneSet`, and kol-shell's `PhonePage`, `PhoneTopBar`, `PhoneRail`, `PhoneRailPage` and `PhoneRow`, laid out by `src/play/NewGamePhone.jsx`.

## Keys

⌘F opens the New game cell and finds an opponent: type, Enter picks the first match, Escape closes the field. ⌘K command, ⌘, settings, `S` shortcuts, `\` hides the switcher.

## Search

None of its own. ⌘K finds games, players, openings and screens from here.

## Mobile

Before a game: the large title Play at the left, the pawn, then presses in one column, the places bar at the foot, Board lit. A press on Board goes to the Board.

| Press | Does |
|---|---|
| The time field | opens Choose time: the classes with their tiles, three across, the picked one outlined. A press picks and closes. More time controls sets minutes and seconds added per move |
| Start game | starts |
| Opponent | You play, then every opponent with its note |
| More | Sharpness and Engine strength, and against yourself Era, Rating band, Against opponents rated and Time class |
| How the bot works | goes to [[08-the-bot\|The bot]] |

In a game the places bar goes and the screen is laid out as [[03-board|Board]]'s: the title bar with back and the opponent's name, the moves strip, the player rows round the board, and a foot of five.

| Foot | Does |
|---|---|
| Options | New game, Takeback, Flip board, Board settings, Resign in red. Takeback and Resign are off before the first move |
| Bot | How it picks, in a window |
| Analysis | hands the game so far to the Board |
| Back, Forward | step through the game's positions; the board takes moves again at the last one |

## States

Before a game: the board and the New game cell. Picking an opponent keeps it there, and Start game moves to Moves. Home's Start game starts at once at the time control lit there, against the opponent and colour last used. Until an opponent's book has loaded the engine picks the moves.

Clocks: both bars end in one when the game has a time control, at the control's start time before a game; a game with no time limit has none. The side to move is lit, and under 20 seconds it takes the warning colour.
