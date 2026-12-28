# Session: The Board's pieces to chess.com's size, and its two rails

**Date:** 2026-12-28
**Agent:** Grim (Claude Opus 5.6)
**Summary:** Every piece set is drawn to chess.com's heights on one foot line, and `[` and `]` open a left and a right rail on the Board that hold something.

## Changes Made

### Files Modified
- `src/chess/assets/`: the default set redrawn, the small set and sets 1 to 3 scaled, to one table of heights (pawn 69% of the square, king 84%, foot 9). The old files are in `_local/retired/005-chess-pieces-before-heights/`; the scripts are in `_local/tmp/006-chess-piece-heights/`.
- `src/chess/apparatus/ChessBoard.jsx`: every set at 88% of the square.
- `src/screens/BoardRails.jsx`: new, the two rails' contents.
- `src/screens/Analysis.jsx`, `src/lib/prefs.js`, `src/screens/Frame.jsx`: one open state a side (`boardRails`), the View menu's rows, the shortcuts list.
- `docs/documentation/05-app/03-board.md` and its picture, `06-parts/01-chess-system.md`, `06-parts/03-look.md`; the plan `.kol/llm-plan/04-board-pieces-and-rails.md`.

### Features Added/Removed
- Added: left rail, the game's facts, his record in that opening and his ten latest other games in it. Right rail, the engine and the review beside the moves.
- Fixed: the Board came up blank on reload with any saved piece set but the default. Two effects in `Analysis.jsx` wrote over each other; the two that wrote back to the preferences are gone.

## Current State

### Working
- Read in a browser on a local dev server: the keys, the View menu's words, loading a game from the rail, one engine worker, one evaluation in the page, the state after a reload, no page errors. Light and dark looked at. 109 tests pass.
- Both rails open at 1440 by 900: the board is 546, against 756 with both shut.

### Known Issues
- Set 1 has its black and white pieces swapped, and set 3's white pieces are see-through. Both are older than this session and not fixed.

## Next Steps
1. His ruling: the left rail open on a first visit, the right one shut (proposed, not built; both start shut now).
2. Deploy, his.
3. Play's rails, parked in the plan until the Board's are approved.

## Amended — 2026-12-28

- Ruled by him: the Board's left rail loads open on a first visit, the right one shut. `boardRails` in `src/lib/prefs.js`; next step 1 above is closed. Not looked at in a browser.
- `docs/documentation/05-app/03-board.md` and the plan say the same.
