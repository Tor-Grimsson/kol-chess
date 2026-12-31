# Plan: the chassis code written here that KOL ships

**Raised:** 2026-12-31, him. Points verbatim: P1 "audit this repo with opus agents and see how much of chassic (excluding chess specifc components) is inline code". P2 "ok what can you fix and what cant you?".
**Status:** W1 and W2 built 2026-12-31, every acceptance line read and true; one look in Chrome at 1440 and 390, dark, 0 errors. Open: nothing here. The gaps are filed in kol-ds-ui as `ChassisGapsFromChess`.
**Shape:** W › phase › list.
**Laws carried:** a local build of anything KOL ships is a defect; a fault or a gap in a KOL package is fixed in kol-ds-ui and bumped here, never patched here; the chess parts are this repo's own (`src/chess/`); nothing is deleted, it goes to `_local/retired/NNN-<what>/`; a doc page changes with its file.
**How a phase closes:** on its measurable acceptance line. The browser look happens once, when the plan closes, dark only.

## What was measured

Two agents read every file under `src/` on 2026-12-31, on kol-component 0.492.0, kol-shell 0.198.0 and kol-framework 0.99.0. They ran nothing: each replacement below was read in KOL's source, not tried. Line counts are theirs, within about 10%.

| | Lines |
|---|---|
| Live chassis code, chess parts left out | about 2,300 |
| Of it, written by hand | about 840 |
| The Open game window alone | 524 |
| Parts no screen reaches, with their CSS | 1,964 |

## W1: Parts no screen reaches

### 1.1: Twelve old parts are still exported: ✅ built 2026-12-31

- The cause: the app that came from kol-ds-ui on 2026-12-28 draws the board with `ChessDeskSet` and `ChessPhoneSet`. The parts of the layout before it stayed in `src/chess/index.js`.
- They go to `_local/retired/`: `ChessHero`, `ChessSidebar`, `ChessBoardWithSidebar`, `ChessBoardFullscreen`, `AlternativeControlsMock`, `ChessBoardWithControls`, `ChessAnalysisLayout`, `SetupPanel`, `GamePicker`, `PlaybackControls`, `VariationTree`, `MaterialSummary`.
- With them: `chess.css` 160 to 352 (`.board-playback*`), 415 to 734 (`.chess-hero*`), 754 to 793 (the keyframes), and their lines in `index.js` and `docs/documentation/06-parts/`.
- **Acceptance:** `grep -rw` for each of the twelve names in `src/` returns 0; `pnpm build` ends with exit 0; `pnpm test` passes 109 of 109.

### 1.2: Branches and names nothing uses: ✅ built 2026-12-31

- `Frame.jsx`'s `style` branches (`main.jsx` never passes `style`), `rest`, `underBoard` and `topBar` in `Analysis.jsx` and `Play.jsx`, the unused imports oxlint names.
- **Acceptance:** `pnpm lint` reports 0 `no-unused-vars` in `src/`.

## W2: KOL has the part

### 2.1: The frame's start is written by hand: ✅ built 2026-12-31

- The cause: `index.html` carries its own boot curtain and its own copy of the theme script. KOL's are `loaderApp`, `hideLoaderApp` and `THEME_BOOT_SCRIPT` (kol-framework), which kol-monitor uses.
- `vite.config.js` takes both; `index.html` loses lines 23 to 41 of its own; `BootDone` in `main.jsx` calls `hideLoaderApp`. Dark stays the first paint (`data-theme="dark"` on `<html>`).
- **Acceptance:** `index.html` holds 0 `<script>` and 0 `<style>` of its own; the built `dist/index.html` holds the loader and the theme script; with an empty `localStorage` the first paint's `data-theme` is `dark`.

### 2.2: The mobile frame is wired by hand: ✅ built 2026-12-31

- The cause: `Frame.jsx` places `PhoneNav` and the outlet itself. `PhoneLayout` (kol-shell) does it, with `nav={!ownFoot}`.
- **Acceptance:** `Frame.jsx` imports `PhoneLayout` and not `PhoneNav`; at 390 wide the bar holds Home, Games, Board and More, and is absent during a game.

### 2.3: Parts overridden or rebuilt in a screen: ✅ built 2026-12-31

- Settings' dropdown rows become `type: 'choice'` rows. The `\` key moves to `useRailKeys`.
- `ButtonGroup` for Play's Resign and Takeback. The Board's playback row stays by hand: `ButtonGroup columns` leaves an icon button 32 wide (in the ticket). `ChassisEditor resizable` in place of every hand-put `RailResize`. `Toggle` for the button carrying `kol-btn-pressed`. `copyText` for the two clipboard calls.
- `Skeleton` for `NotationPanel`'s three bars. `CalendarHeatmap year bands="auto"` for the two scroll wrappers in `StatsPage.jsx`.
- **Acceptance:** 0 matches in `src/` for `kol-btn-pressed`, `navigator.clipboard` and `<RailResize`; 0 `render:` rows in `Frame.jsx`'s settings sections; `StatsPage.jsx` holds 0 `overflow-x-auto`.

### 2.4: The same thing written twice here: ✅ built 2026-12-31

- One list of the bot's six tuning fields (`tuneRows`) for `NewGame.jsx` and `NewGamePhone.jsx`. One game filter (`matchGames` in `src/lib/games.js`) for the three in `Analysis.jsx` and `Games.jsx`. One component for New game and Paste game in Home's and Games' top bar. One typing guard.
- **Acceptance:** each of the four is defined in 1 file.

### 2.5: Open game is a second Games screen: ✅ built 2026-12-31

- `GameArchiveTable` and `GameArchiveOverlay` are 524 lines with their own filters, search and table. The Games screen does the same on `CatalogSearch`, and `G` on the Board already finds a game.
- Ruled 2026-12-31 ("sounds good"): Open game opens the game finder (`G`), and the table is in `_local/retired/014-open-game-window/`. That loses the window's filters by month, time class and result on the Board; they stay on Games.

## Waiting

On kol-ds-ui: `ChassisGapsFromChess` returned 2026-12-31 (kol-component 0.493.0, kol-shell 0.199.0, kol-dashboards 0.35.0, kol-framework 0.100.0, kol-icons 0.92.0) and is taken in here: `useFrameKeys`, `useScreenMenus`, `useAccount`, `useBrowserNav`, `MobilePicker` (Database), `ToggleGroup groups` (New game), `AccountMenu phone`, `ButtonGroup columns` (playback), `SpecList onPress`, `ProportionBar joined`, `Badge dot` and `iconOnly`, `PHONE_TYPE`, `MarkdownBody linkComponent`, `useLoadMore` (Games), `chess-bishop-solid`. Still by hand: the Board's file head (`LeftRailFileNameOverlapsCollapse`, filed), `StatsScope` and `FilterPhone`'s pickers, `ChessTimeGrid`, Home's picture cards, Analysis's paged menu, the database's mobile page.

- The frame's keys (⌘K, `S`) and a screen's rows in the main menu: the same code is in kol-monitor and kol-vdr.
- The account's wiring: the chip, its menu, the sign-in window, the Account tab, and `src/lib/account.js`, a near copy of kol-vdr's.
- A picker on mobile (a press that opens a rail of rows): 3 copies here.
- A grid of pick-one tiles in groups, with arrow keys: 2 copies here (the time controls).
- Back and Forward from the browser's history, with Forward dimmed.
- `SpecList` rows that take a press; a picture card that takes a node; `LeftRail` passing `file` on to `RailHeader`.
- A joined `ProportionBar`; a dot and an icon-only `Badge`; the phone's type sizes exported; a `linkComponent` on `MarkdownBody`; load more as a hook.
- The database's read-only mobile page, to kol-database.
