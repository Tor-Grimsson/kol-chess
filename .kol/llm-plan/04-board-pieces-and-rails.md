# Plan — Board: the pieces' size and place, and the two rails

**Raised:** 2026-12-28, him, on the live `/analysis`. Points verbatim: P1 "the fucking pieces are still NOT CENGERED OR CORRECT SIZE go in ds and find the literal LIBRARY OF BABLE of references i have sent them .. chess .com and lichess". P2 "[ ] shortcuts dont give me anything in the rails of this view either, we have 2 rails none are used, they could be used for SOMETHING".
**Status:** W1 and W2 built 2026-12-28, every acceptance line read and true (both rails open at 1440 by 900: the board is 546). Open: Play's rails, parked.
**Shape:** W › phase › list.
**Laws carried:** the chess parts are fixed here, in `src/chess/`; a rail is KOL's `LeftRail` or `Rail`, never a local build; `[` and `]` are the frame's rails and nothing else; no list of all games in a rail (his, 2026-12-25); nothing is deleted, it goes to `_local/retired/`.
**How a phase closes:** on its measurable acceptance line. The browser look happens once, when the plan closes, in light and dark.
**References:** in kol-ds-ui, `_local/screenshots/001-before-888/867-chesscom-pieces.png` and `859-lichess-study.png`.

## What was measured

Percent of the square, read off the pictures by script. "Low by" is how far the drawn piece's middle sits under the square's middle.

| Piece | chess.com high | lichess high | ours high | chess.com low by | lichess low by | ours low by |
|---|---|---|---|---|---|---|
| Pawn | 69 | 71 | 54 | 6.6 | 4.9 | 11.6 |
| Knight | 81 | 75 | 65 | 0.3 | 2.2 | 6.7 |
| Bishop | 83 | 78 | 69 | -0.3 | -0.1 | 5.0 |
| Queen | 80 | 81 | 72 | 0.5 | 2.6 | 3.3 |
| King | 84 | 78 | 78 | -0.8 | 1.4 | 0.5 |

The rook, by eye only (its square carries a coordinate): chess.com 74, lichess 70, ours 60.

## W1 — The pieces (P1)

### 1.1 — The set was built to wrong heights — ✅ built 2026-12-28

- The cause: the redraw of 2026-12-25 took chess.com's pawn as 60% of the square and capped the pawn at 0.72 of the king. It is 69%, and 0.82 of the king. Size and centring are one fault: every piece stands on one foot line, so a piece drawn too short hangs low.
- The default set is rebuilt to chess.com's heights: pawn 69, rook 75, knight 81, bishop 83, queen 80, king 84, every foot 9 over the square's edge.
- The rebuild script exists (kol-ds-ui `_local/tmp/515-chess-pieces-rebuild/build.py`). It is copied here and run with the new heights, so the outline keeps one weight and is not stretched.
- `getPieceSize` in `src/chess/apparatus/ChessBoard.jsx` goes from 80% to 88% for the default set, which gives the king room in its box.
- The small set (`chess-vector-set-small`) gets the same heights. Today's files go to `_local/retired/`.
- **Acceptance:** on `/analysis`, each default piece's drawn height is within 2 of the figures above and its foot within 1 of 9; no piece's middle is over 7 low, and none but the pawn over 4; each black piece equals its white twin within 1.

### 1.2 — Sets 1 to 3 to the same heights — ✅ built 2026-12-28

- They are drawn at 75% of the square with their own margins, so set 1's pawn is about 53% too.
- Their drawings stay as they are; each is scaled and set on the same foot line.
- **Acceptance:** the same line as 1.1, on each of the three sets.

## W2 — The rails (P2)

### 2.1 — `[` and `]` have nothing to open — ✅ built 2026-12-28

- The cause, left: the rail is shut twice. The key flips the frame's own hidden state, while the screen keeps a second one (`collapsed`, true at first, `src/screens/Analysis.jsx`) that draws nothing. Open, it has no sections either (`sections={[]}`).
- The cause, right: no `right` is passed to `EditorShell`, so `]` does nothing.
- The screen keeps one hidden state a side and hands both to `EditorShell` (`leftHidden`, `rightHidden`). The key, the rail's own button and the View menu all move that one. The left starts open and the right shut (his, 2026-12-28).
- **Acceptance:** from a first visit, one press of `[` puts a left rail in the page and the next removes it, the same for `]`; the View menu's words match; with the caret in a field neither key acts; a reload keeps the state.

### 2.2 — Left rail: this game among his games — ✅ built 2026-12-28

- Section Game: the facts now under Info (players, result, time control, date, termination).
- Section This opening: his record in it as KOL's result bar, then his ten latest games in it. A press loads one.
- It is found by the opening's name, which every game in the index has. The index has no moves, so "games that reached this position" is not possible.
- The Info tab stays, because it holds the game picker.
- **Acceptance:** with a game open, the bar's count equals the archive's count for that opening, there are at most ten rows, none is the open game, and a press changes the board's game. With no game open, the section says so.

### 2.3 — Right rail: the engine beside the moves — ✅ built 2026-12-28

- Today Engine and Review are tabs over the moves, so the evaluation and the move list are never in view together.
- The right rail holds the existing Engine and Review sections, so the panel can stay on Moves. The tabs stay for when the rail is shut.
- While the rail is open, pressing Engine or Review in the panel shows no second copy: the panel stays on Moves.
- Opening the rail does not start the engine; its switch does.
- **Acceptance:** with `]` open and the engine on, the move list and the evaluation are both in the page; there is one evaluation in the page, never two; one engine worker runs.

### 2.4 — The board with both rails open — ✅ built 2026-12-28

- **Acceptance:** at 1440 by 900 with both rails open the page has no sideways scroll, the board and panel do not overlap, and the board is at least 480 wide. If it cannot be, opening one rail shuts the other under that width.

## Docs in the same change

`docs/documentation/05-app/03-board.md` (Left rail, Right rail) and `docs/documentation/06-parts/03-look.md` (the pieces' heights).

## PARKED: Play's rails

Play has the same empty left rail and no right one. He named the Board; Play follows once the Board's is approved.
