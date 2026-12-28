---
title: Chess system
type: reference
status: active
created: 2026-07-31
updated: 2026-12-28
description: The chess board and analysis apparatus
aliases:
  - chess
  - kol-chess
  - pgn
  - chessboard
sources:
  - src/chess/index.js
  - src/chess/chess.css
tags:
  - project/kol-chess
  - domain/compositions
  - domain/chess
related:
  - "[[INDEX|The parts]]"
  - "[[02-chess-family|Chess family]]"
  - "[[03-look|Chess look]]"
  - "[[../05-app/03-board|Board]]"
  - "[[../05-app/04-play|Play]]"
  - "[[../01-architecture/INDEX|architecture]]"
---

# Chess system

The parts, pictured in both Styles: [[02-chess-family|Chess family]].

The board, the pieces, and what stands round them to play and analyse a game. They are in `src/chess/`, this repo's own since 2026-12-28. Before that they were the KOL package `@kolkrabbi/kol-chess`, which ended at 0.23.0.

```js
import { ChessBoard, ChessDeskSet } from '../chess/index.js'
```

## Component index

| Group | Exports | What it is |
|-------|---------|-----------|
| **Board + variants** | `ChessBoard`, `ChessBoardWithControls`, `ChessBoardWithSidebar`, `ChessBoardFullscreen` | the board and its four framings (bare / +controls / +sidebar / fullscreen); since 0.16.0 the board asks for the promotion piece, and `ChessBoardWithSidebar` with `tabs` is the analysis stage, the playable board beside `ChessSidebar` with those tabs |
| **Apparatus** | `ChessAnalysisLayout`, `ChessSidebar`, `NotationPanel`, `PlaybackControls`, `VariationTree`, `GameArchiveTable`, `AlternativeControlsMock` | the full analysis layout: move notation, playback transport, variation tree, and the archive table (the game picker is a KOL `MenuDropdown` inside the controls since 0.2.0; the dead `GameSelector` export was deleted 2026-07-15; since 0.8.0 `NotationPanel` takes `decorate(entry) => node`, rendered trailing each SAN, so a consumer hangs a review `Badge` or an eval delta without re-authoring the move list) |
| **Board set** | `ChessBoardSet`, `ChessDeskSet`, `ChessPhoneSet`, `ChessMoveStrip`, `ChessPlayerBar`, `ChessPanelRow` | the board with a player bar over and under it and a panel beside it, that set wired for a desk, its phone form, the moves in one line, and one player's row; see Board set below |
| **Phone parts** | `ChessPhoneBoard`, `ChessBoardThumb`, `ChessGameCard`, `ChessGameCell`, `ChessRatingTile`, `ChessTimeGrid`, `TIME_CLASS_ICON` | see Phone parts below |
| **Readouts** | `ChessEval`, `ChessOpeningStrip`, `ChessReviewSummary`, `ChessClock`, `ChessAutopsyRow` | since 0.16.0: the engine's score, bar and lines; the opening's name and book status; a review's accuracy and move-class counts; one side's clock; one move of an opening's most-played road. Each draws what it is given, the engine and lookups stay with the screens |
| **Over a list** | `ChessHoverBoard`, `ChessResultBar`, `ChessResultMark`, `ChessExploreRow`, `GameArchiveOverlay` | since the release after 0.20.0: a position on a small board in a card at the pointed row's end; wins, draws and losses as one bar; one move played from a position; the archive over the board. See Over a list below |
| **Clock times** | `baseMs`, `clockTimes`, `clocksAt` | plain functions: a time control's starting time, the clock times a record carries, both clocks at a move |
| **Pieces** | `ChessPiece` | piece renderer + 3 bundled SVG sets (`chess-vector-set`, `chess-extra-set/set-1,2,3`) |
| **Hero** | `ChessHero` | landing / specimen hero |
| **State** | `ChessControlsProvider`, `useChessControls`, `createSnapshotsFromPgn` | context that drives board ⇄ notation ⇄ playback sync |
| **PGN engine** | `buildMoveTree` | parses PGN into a move tree (variations included) |

## Board set

| Part | Draws | Takes |
|---|---|---|
| `ChessBoardSet` | one centred set: the two bars, the board, a gutter and the panel, which runs from the top bar's top to the bottom bar's bottom | `children` (the board), `top`, `bottom`, `side` (in the gutter beside the top bar), `head` (edge to edge), `panel` (scrolls), `foot` |
| `ChessDeskSet` | `ChessBoardSet` wired: the panel's cells on top, its body, its foot and a row of small actions that the gear ends | `children`, `top`, `bottom`, `cells`, `cell`, `onCell`, `sub`, `panel`, `foot`, `actions`, `actionsEnd`, `settings` (the gear's `Menu` groups; none, no gear), `region` |
| `ChessPhoneSet` | a column that fills its screen: a player's row, the board edge to edge (less when the screen is short) and the other row, the two rows sharing the room the board leaves, 50 high inside; it never scrolls | `children` (the board, `size="fluid"`), `top`, `bottom`, `className` |
| `ChessMoveStrip` | numbers and moves in one line that scrolls sideways, 28 high in phone type, the open move underlined and kept in view | `notationPairs`, `activePly`, `onSelectPly`, `className` |
| `ChessPlayerBar` | a square picture as tall as the clock and on the clock box's ground, the name, a detail and the taken pieces, then `end`, then the clock; it fills the bar's height | `name`, `detail`, `time`, `active`, `low`, `end`, `captured`, `capturedColor`, `pieceSet` |
| `ChessPanelRow` | a fixed row of the panel, 40 high, its things in a line 8 apart, with a line under it; `stacked` puts them under each other, 16 in | `children`, `stacked`, `className` |
| `ChessClock` | a box 136 wide (112 on a phone) and as tall as what holds it, the figure at its right, lit while `active`; its face follows the Style, the mono on Default and the sans on Kolbox | `time`, `active`, `low` |
| `NotationPanel` | the move list: rows at the rail's row height (`--kol-rail-row-h`), every second one on `--chess-row-alt`, edge to edge; a game with no moves draws row 1 empty | `notationPairs`, `activePly`, `onSelectPly`, `isLoading`, `sidelines`, `activeSideline`, `onSelectSidelineMove`, `decorate` |

The bars are 40 high and 8 from the board. The panel is 0.54 of the board's side and the gutter 0.04. In a holder under 700 wide it goes under the board, takes the height left (200 or more) and scrolls inside itself. A set taller than its holder starts at the holder's top. The sizes are in `.chess-set__grid` in `src/chess/chess.css`. The app's use of the set is on [[../05-app/03-board|Board]] and [[../05-app/04-play|Play]].

`GamePaste inline` draws the paste form alone, as wide as what holds it, for a phone's rail: no button, no popover.

## Board

| Rule | Detail |
|---|---|
| Fluid pieces | every set takes 88% of a square; the heights are on [[03-look\|Chess look]] |
| Small boards | `detail="low"` on `ChessBoard` and `ChessPiece` draws the default pieces as plain shapes, for a caller that asks for it. No KOL part does: `ChessGameCard` and `ChessHoverBoard` draw the picked set's own pieces, the same as on the play board |
| Dragging | the piece follows the pointer; no ring on the square under it |

## Phone parts

| Part | Draws | Takes |
|---|---|---|
| `ChessPhoneBoard` | the board alone, edge to edge, for a screen that lists under it | `children` |
| `ChessBoardThumb` | a position as one small picture, cheap enough for hundreds | `fen`, `light`, `dark`, `className` |
| `ChessGameCard` | a game in a strip: its board 160 square, the opponent, the result | `fen`, `title`, `sub`, `onClick`, `orientation`, `pieceSet`, `boardTheme` |
| `ChessGameCard full` | a game as a row of an archive, 160 high: the last position's board 128 square, the time control, both players with white first (colour, name, rating, rating change), the score and its win, draw or loss mark, a Review button or the review's two accuracies, the date, and under a line the opening, the count of moves and how it ended. The star and the gear end the row. What is not given is not drawn. Under 576 wide it is 136 high: the board 112, the fields beside it, the score, the mark and the star in one column at the end, no Review and no accuracy. The whole card opens the game | `fen`, `onClick`, `timeIcon`, `time`, `white` and `black` (`{ name, rating, change }`), `score` (white's, black's), `result`, `date`, `opening`, `moves`, `ending`, `accuracy`, `onReview`, `starred`, `onStar`, `onSettings`, `orientation`, `pieceSet`, `boardTheme` |
| `ChessGameCell` | a game in a table's first column | `fen`, `title`, `sub` |
| `ChessRatingTile` | a time class's icon, the rating, the class | `icon`, `value`, `label`, `onClick` |
| `ChessTimeGrid` | the time controls by class, tiles three across, the picked one outlined | `groups`, `value`, `onChange` |

## Hover board

| Part | Draws | Takes |
|---|---|---|
| `ChessHoverBoard` | a white card, 140 a side, with a board of 128 inside it and a point on its left edge. It stands still at the row's end, over the Date and gear columns: its right edge on the row's right edge, its point at the row's centre. From row to row it moves only up and down. It stays 8 clear of the window's top and foot, and the point stays level with the row when that moves the card, as far as the card's corner lets it. The card is KOL's tooltip (`.kol-tooltip`, `data-side="right"`) with its own tokens on itself: white in light and in dark, the point drawn, 6 round the board. It follows its row when the list scrolls and never takes the pointer | `fen`, `anchor` (the row's element, or its box),  `size`, `orientation`, `pieceSet`, `boardTheme` |
| `ChessResultBar` | `ProportionBar variant="labelled"` in `--chess-result-win`, `-draw` and `-loss`, the count of games over it; whole percents that sum to 100 | `win`, `draw`, `loss`, `label`, `labels` (`{ win, draw, loss }`), `count` (the three's sum when left out) |
| `ChessResultMark` | a result as a small square: plus on green, minus on red, equals on grey | `result` (`win`, `draw`, `loss`) |
| `ChessExploreRow` | the move, the games it was played in, its score as a `ProportionBar` and a percent; lit on hover | `san`, `games`, `scorePct`, `onClick`, `className` |
| `GameArchiveOverlay` | `GameArchiveTable` in a `FullscreenOverlay`, 1100 wide or the window less 48, 88% of its height at most, with Close at the top right | `open`, `onClose`, `chessData`, `onGameLoad` |

`clocksAt(game, ply)` takes a game with `timeControl` and `pgn` and gives `{ white, black }` in ms, or none for a game without a clock. The app's use of these is on [[../05-app/02-games|Games]], [[../05-app/06-statistics|Statistics]] and [[../05-app/03-board|Board]].

## Data adapter

A part that lists games takes a **`chessData` prop** and never fetches on its own. The adapter is `src/data/sample-games.js`; what it reads is on [[../02-data-pipeline/INDEX|data pipeline]].

## Rules

| Rule | Why |
|---|---|
| A part draws what it is given; the screen in `src/screens/` holds the data | One part serves Board, Play and the lists |
| A part is built on KOL's own (`Button`, `MenuDropdown`, `TabsRow`, `ProportionBar`), imported from the packages | What KOL ships is not written again here |
| The parts' styles are in `src/chess/chess.css`, imported by `src/index.css` after kol-theme, with the `--chess-*` tokens | The board's sizes and colours have one home |
| `chess.js` reads a game's moves in the parts; `chessops` is the rules engine of the rest of the app | The parts came with it |
