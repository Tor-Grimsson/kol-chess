# Session: Sign-in with the fxr account, the chassis audit built, the mark and icons

**Date:** 2026-12-31
**Agent:** Claude (Fable 5.2), MBP
**Summary:** Chess signs in with the fxr account through its own Worker and D1; the hand-written chassis code is swapped for KOL's parts or retired; the app's mark and rail icons are set.

## Changes Made

- KOL packages bumped: kol-component 0.492.0, kol-shell 0.198.0, kol-framework 0.99.0, kol-theme 0.323.0, kol-icons 0.91.0, kol-database 0.4.0, kol-dashboards 0.34.0. `EditorShell` is `ChassisEditor`.
- Sign-in: `api/` is the Worker `kol-chess-api` (`chess-api.kolkrabbi.io`, D1 `kol-chess`, binding `ACCOUNTS` to `kol-fxr-api`), deployed. `src/lib/account.js` and `src/lib/cloud.js` sync settings, browser first: one call on open, at sign-in, and when the page hides after a change. The account chip is on `HomeRail`, the Account tab in Settings, an avatar menu on mobile. Doc: `docs/operations/04-services.md`.
- Plan `.kol/llm-plan/05-chassis-inline.md`, all built: 12 chess parts no screen used and the Open game window retired (`_local/retired/013-…`, `014-…`), `chess.css` 793 to 177 lines; the loader and the theme script are KOL's (`loaderApp`, `THEME_BOOT_SCRIPT` in `vite.config.js`, `hideLoaderApp` in `src/main.jsx`); the mobile frame is `PhoneLayout`; rails resize through `ChassisEditor docked resizable`; Settings rows are typed `choice` rows; `Toggle`, `copyText`, `Skeleton`, `useRailKeys`, `CalendarHeatmap bands="auto"` replace own code; shared `HomeTopBar.jsx`, `matchGames`, `tuneRows`, `src/lib/keys.js`.
- Open game (folder button, File menu) opens the game finder.
- The mark: `src/screens/ChessMark.jsx` draws the favicon's bishop in the rail's head and the narrow rail; the home-screen tiles sit on the portrait keyline. Home is `chess-bishop`, Games `table-grid`, Board `grid-two-by-two`, Statistics `chart-bars`, Settings `gear`. Home shows the player's chess.com picture (`public/players/biskupstunga.jpeg`).
- Tickets: `KolNames1231-chess` and `SignInWithTheOneAccount` closed (the user signed in live; the database holds the row). `ChassisGapsFromChess` filed into kol-ds-ui: 18 gaps.

## Current State

### Working
- 109 tests, lint clean in `src/`, build passes; every screen opened in Chrome at 1440 and 390, dark, 0 errors.

### Known Issues
- The Board's playback row stays by hand: `ButtonGroup columns` leaves an icon button 32 wide (in the ticket).
- No `chess-bishop-solid`: Home's icon stays an outline when lit on mobile (in the ticket).

## Next Steps
1. When `ChassisGapsFromChess` returns: bump and swap the hand-written code its tables name.

## Amended — 2026-12-31

- `ChassisGapsFromChess` returned and is taken in: kol-component 0.493.0, kol-shell 0.199.0, kol-dashboards 0.35.0, kol-framework 0.100.0, kol-icons 0.92.0.
- Swapped for KOL's: `useFrameKeys`, `useScreenMenus`, `FrameContext`, `useAccount` (with `client` in `src/lib/account.js`), `useBrowserNav`, `MobilePicker` (Database), `ToggleGroup groups` (New game), `AccountMenu phone`, `ButtonGroup columns` (playback), `SpecList onPress`, `ProportionBar joined`, `Badge dot` and `iconOnly`, `PHONE_TYPE`, `MarkdownBody linkComponent`, `useLoadMore` (Games), `chess-bishop-solid`.
- Still by hand: the Board's file head (KOL's runs a long name under the collapse button, filed as `LeftRailFileNameOverlapsCollapse`), `StatsScope` and `FilterPhone`'s pickers, `ChessTimeGrid`, Home's picture cards, Analysis's paged menu, the database's mobile page.
- 109 tests, lint clean, every swapped part tried in Chrome at 1440 and 390, dark, 0 errors.
