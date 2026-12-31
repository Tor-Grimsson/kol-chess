---
title: Chess look
type: reference
status: active
created: 2026-12-26
updated: 2026-12-29
description: How Chess looks
tags:
  - project/kol-chess
  - domain/compositions
  - domain/app-shell
  - domain/chess
related:
  - "[[INDEX|The parts]]"
  - "[[01-chess-system|Chess system]]"
  - "[[04-references|References]]"
  - "[[05-phone-measures|Chess phone measures]]"
  - "[[../05-app/03-board|Board]]"
  - "[[../05-app/04-play|Play]]"
---

# Chess look

| Part | Rule |
|---|---|
| Frame | The Chassis: `kol-ds-ui/docs/documentation/04-compositions/29-chassis.md` |
| Theme | Dark by default, light works |
| Board | One set centred on the canvas, a player bar over and under it, a panel beside it as tall as the set, 0.54 of the board wide with a 0.04 gutter. Board and Play draw it at one size |
| Panel | Filled cells, solid icon over word, the unlit ones darker than the panel, no line under the row; on Board's Moves cell an underline row under them; the controls at its foot |

## Piece sizes

Every set is drawn to these, in percent of the square, read off chess.com's board.

| Piece | High |
|---|---|
| Pawn | 69 |
| Rook | 75 |
| Knight | 81 |
| Bishop | 83 |
| Queen | 80 |
| King | 84 |

Every foot stands 9 over the square's edge. A file is a 96 box drawn at 88% of the square (`getPieceSize` in `src/chess/apparatus/ChessBoard.jsx`), so the foot line is 92.73 in it. Set 2's black pieces are measured without their white halo.

## Placement

Read off [[04-references|chess.com analysis]].

| Region | In the reference | Here | KOL part |
|---|---|---|---|
| Player bar | picture, name, rating and flag over and under the board | square picture as tall as the clock and on its ground, name, rating and taken pieces; on Play a status badge | `ChessPlayerBar`, with `Avatar`, `ChessPiece` and `Badge` |
| Clock | a box on the board's right edge in each bar | the same, lit for the side to move | `ChessClock` |
| Gear | beside the top clock, before the panel | at the right end of the foot's actions row: Piece set and Board theme | a `Menu` on an icon `Button` |
| Panel tier 1 (cells) | Analysis, New Game, Games, Players | Moves, Engine, Review, Explore on Board; New game, Moves, How it picks on Play; icons `list-bullet`, `bolt-solid`, `star-solid`, `compass-solid`, `plus-circle-solid`, `info-solid` | `TabsRow variant="cell"` |
| Tier 2 (underline row) | Moves, Info, Openings | the same, on Board's Moves cell only | `TabsRow fill` |
| Move list | the engine row, the position's name, then numbered rows with a time bar on each | the same without the time bars, the second rows faint (`--chess-row-alt`); Play draws the list alone | `Switch` and `NotationPanel` |
| Actions row | Game Review, New 3 min, Rematch | Resign and Takeback on Play; Board has none, Review is a cell | `Button variant="primary"` |
| Transport | five buttons across | the same five on Board; Play has none | `Button iconOnly`, `variant="primary"` |
| Foot | share and board tools at the left, flip at the right | New game, Copy PGN, Open game, Find a game at the left; Flip board, Setup position and the gear at the right; Play has Analysis at the left, Flip board and the gear at the right | `Button iconOnly` |

The set is `ChessDeskSet`.

## Mobile

Under 768 and on a tablet held upright, from the phone pictures on [[04-references|References]] and the rules in `kol-ds-ui/docs/documentation/10-products/02-chassis/04-phone.md`.

| Region | Rule | KOL part |
|---|---|---|
| Set | player row, board edge to edge, player row; it never scrolls | `ChessPhoneSet` |
| Top bar | the game's name, or the opponent's on Play; Back and Forward on Board; More | `PhoneTopBar` |
| Rail | one, under the board: Moves, Engine, Review, Explore, or Moves and How it picks in a game. No head row | `PhoneRail` |
| Foot bar | none on the board screen; the places bar on every other screen | `PhoneLayout` |
| Other screens | a large title and one column | `PhonePage`, `PhoneRow` |
| Database | a desk-only card | `PhoneDeskOnly` |

![[../05-app/_assets/board.png]]

The regions of each screen are on its page under [[../05-app/INDEX|the app]].
