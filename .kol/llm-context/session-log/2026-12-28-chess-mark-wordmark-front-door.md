# Session: Chess gets its mark, its wordmark and a front door

**Date:** 2026-12-28
**Agent:** Grim (Claude Fable 5.2, then Claude Opus 5.6)
**Summary:** The app had only a title and the design system's favicon. It now has its own mark (a bishop with a diagonal cut), the SKÁK wordmark, a boot curtain, and the full head for sharing, search and the home screen.

## Changes Made

### Files Modified
- `index.html`: description, canonical, share tags, the home-screen tags, and the boot curtain inline.
- `src/main.jsx`: `BootDone` removes the curtain after React's first commit.
- `public/svg/favicon.svg`, `public/touch-icons/`, `public/og/chess.png`, `public/manifest.webmanifest`, `public/robots.txt`, `public/sitemap.xml`: new.
- `docs/documentation/04-theme/INDEX.md`: a section on the mark and the head; one row each in `docs/documentation/01-architecture/INDEX.md` and `README.md`.
- `lobby/`: `chess-identity` filed into kol-branding, with its receipt and ledger row here.

### Features Added/Removed
- Added: the mark `bishop-slit-fill` and the wordmark `skak-talldark`, his picks. Every row and the generator are in `_local/tmp/005-app-icon-proposals/`; the review page is https://claude.ai/artifact/RiMQxKMhzmTi6CUCeiY6we.
- Removed: the design system's favicon, to `_local/retired/004-ds-favicon/`.
- Outside this repo: the mark saved to the app-icon skill (`~/.claude/skills/app-icon/assets/chess/`, `family.json`).

## Current State

### Working
- On a build served locally at 390 wide: the curtain draws in dark and light and clears to Home, with no page errors; the icon, share, manifest, robots and sitemap files answer 200.

### Known Issues
- The icon files are this repo's own copies until kol-identity ships `chess/`.
- The canonical in `index.html` is the root address on every screen, as in Mirror.
- The dev server draws its own "Ch" tile in place of the favicon.

## Next Steps
1. Deploy, his; then check that a shared link shows the SKÁK picture and that `skak.kolkrabbi.io` serves this app (not checked).
2. When kol-identity ships `chess/`: install it and add `scripts/icons.mjs`, as the receipt says.
