---
title: Board
type: reference
status: active
created: 2026-12-15
updated: 2026-12-31
description: One game on a board
sources:
  - node_modules/@kolkrabbi/kol-shell/src/PhoneRail.jsx
  - node_modules/@kolkrabbi/kol-shell/src/PhonePage.jsx
  - src/screens/Frame.jsx
  - src/chess/apparatus/ChessDeskSet.jsx
  - src/chess/apparatus/ChessPhoneSet.jsx
  - src/screens/Analysis.jsx
  - src/screens/BoardRails.jsx
  - src/chess/apparatus/clocks.js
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
  - "[[04-play|Play]]"
---

# Board

One game on a board: replay it, look for better moves, review it.

![[_assets/board.png]]

## Address

`/analysis`. A game against the bot stands on the Board too, at `/play`: [[04-play|Play]]. New game goes there, and Analysis there comes back.

## Regions

The frame's own rules are on the Chassis page of kol-ds-ui's docs.

| Region | Here it holds |
|---|---|
| Switcher | Board lit; its main menu has File and View |
| Left rail | open at first; `[` shuts and opens it. It holds the game's name and the File menu, section Game (the facts Info lists), and section This opening: his record in the open game's opening as a result bar, then his ten latest other games in it. A press loads one |
| Canvas | one set, centred, the same one [[04-play\|Play]] draws: the board, a player bar over and under it, and the set's panel beside it from the top bar's top to the bottom bar's bottom |
| Player bars | a square picture as tall as the clock, on the clock's ground, the player's name, rating and the pieces this player has taken, then the clock at the board's right edge |
| Gear | at the right end of the foot's actions row; its menu holds Piece set and Board theme |
| Panel | four cells, Moves, Engine, Review and Explore, then the lit cell's content, which scrolls, then the foot |
| Right rail | shut at first. `]` opens it: section Engine, with its switch, and section Review, which starts on Review game. While it is open the panel's Engine and Review cells act in it and the panel stays on Moves, so there is one evaluation in the page |
| Dock | none; the panel's foot holds the move controls |

### The panel

| Cell | Holds |
|---|---|
| Moves | a second row of tabs: Moves, Info and Openings |
| Engine | section Engine (the score and lines), and what has been played from this opening |
| Review | section Review, the game review |
| Explore | the moves played from the position on the board |

The cells' icons are `list-bullet`, `bolt-solid`, `star-solid` and `compass-solid`. The unlit cells are darker than the panel, and no line runs under the row.

| Tab under Moves | Holds, top to bottom |
|---|---|
| Moves | the Engine switch with the engine's name, the opening's name (Starting position without one), the setup block in setup mode, then the move list, which before a move is row 1, empty |
| Info | section Game: the game picker (the first 200 games), Players (the two ratings), Result, Time control, Date, and Termination when the record has it |
| Openings | section Opening, the opening strip |

The foot is two rows: First, Step back, Play, Step forward and Last across the panel's width, then New game, Copy PGN, Open game and Find a game at the left and Flip board, Setup position and the gear at the right.

### Where each action is

| Action | Place |
|---|---|
| Name a game | a press on the name in the left rail: type, Enter or leaving keeps it, Escape does not. It is kept in this browser and shows wherever the game's name does. The chevron alone opens the File menu |
| New game | the panel's foot and the File menu; on mobile, More |
| Play and step | the panel's foot |
| Jump to a move | the move list |
| Flip board | the panel's foot, the File menu and View |
| Setup position | the panel's foot |
| Copy PGN | the panel's foot and the File menu |
| Paste game | the File menu |
| Find a game, Open game | `G`, the foot's search button, its folder button or Open game in the File menu opens the game finder: type a name or an opening, Enter loads the game |
| Pick a game, and what the game was | Moves, Info |
| Piece set, Board theme | the gear, and the settings window |
| Clear board | Moves, Moves, in setup mode only |
| Draw an arrow or ring a square | a right-button drag or press on the board; Control with the primary button on a trackpad; any left press clears them |

## Host

Nothing. A game arrives through `lib/gameHandoff.js`.

## Parts

`ChassisEditor`, `LeftRail`, `Rail` with `RailHeader` (the right rail), `TreeRow` and `ChessResultBar` (This opening), `Menu` (the File menu and the gear), `CommandOverlay` (the game finder), `TabsRow` (`cell`, then the underline row), `Switch`, `LabeledControlSection`, `LabeledControl`, `MenuDropdown`, `Text`, and the app's own `ChessDeskSet` (on `ChessBoardSet`), `ChessPlayerBar`, `ChessBoard`, `NotationPanel`, `PiecePalette`, `GamePaste`, `ChessPanelRow` (the engine, the position's name, setup), and `ChessExploreRow`. `ChessDeskSet` lays the set out; the screen hands it the gear's groups (`settings`, from `useBoardSettings`). On mobile: `ChessPhoneSet`, `ChessPlayerBar`, `ChessExploreRow`, `GamePaste inline`, and kol-shell's `PhoneTopBar`, `PhoneRail`, `PhoneRailPage`, `PhoneRow` and `PhoneCatalog`. The app's own parts are on [[../06-parts/01-chess-system|Chess system]].

## Keys

← → step, Space plays, Home and End jump, `F` flips, `G` finds a game, `[` opens or shuts the left rail and `]` the right one. View has both too, and each is remembered in this browser. ⌘K command, ⌘, settings, `S` shortcuts, `\` hides the switcher.

## Search

`G` opens the game finder over the games held. ⌘K finds games, players, openings and screens from here.

## Mobile

The screen owns the whole of mobile, with no switcher, no left rail and no places bar.

| From the top | Holds |
|---|---|
| Title bar | close (to Home), the game's name, More: New game, Find a game, Copy PGN, Board settings |
| Moves strip | the game's moves in one line, the open move underlined; a press jumps to it |
| Player row | the player at the far side, with the clock where the game has one |
| Board | edge to edge |
| Player row | the player at the near side |
| Foot bar | six icons: Explore, Paste game, Flip board, Engine, Back, Forward |

| Press | Opens |
|---|---|
| Explore | its own screen: the board, the moves played from here as rows with their bars, a foot of Reset, Flip board, Back, Forward. A press on a row plays the move |
| Engine | a window with tabs Moves, Engine and Review; opening it turns the engine on |
| Paste game | a window with the text field and Load game |
| Find a game | a window with Search over a table of games |

No window is open until a press opens one. Mobile has no Info or Openings tab, no Setup position and no play button. In a canvas under 700 wide at 768 and over, the desk set stays and its panel goes under the board.

## States

Empty: the starting position. A PGN that does not parse falls back to it.

Clocks: a game with a time control shows both. Each reads the time left after the move on the board where the game's record carries clock times, else the control's start time, and the side to move is lit. A daily or unlimited game, and a set-up position, have none.

Setup mode: the piece palette and Clear board show on Moves, Moves above the move list, and nowhere else. After Clear board the left rail reads Position, not the dropped game's name, and its two sections say that no game is open.
