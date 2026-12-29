# Session: The second round: Settings, Play, Home and Analysis

**Date:** 2026-12-29
**Agent:** Claude Opus 5.6 (Grim), working from kol-ds-ui
**Summary:** chess's part of the second review round, built from kol-ds-ui and on the new KOL packages.

## Changes Made

- Settings on mobile is KOL's shared one; the old screen is in `_local/retired/007-mobile-settings-screen`.
- Play's title and Home's labels were put right; the labels no longer stand over each other on a tablet.
- A press on the name in Analysis edits it; the chevron opens the menu.
- An upright tablet gets the mobile layout.
- KOL packages: kol-theme 0.313.0, kol-component 0.473.0, kol-framework 0.96.0, kol-shell 0.189.0, kol-dashboards 0.31.0.

### Read this for the why

- `~/dev/projects/kol-ds-ui/docs/operations/14-reviews/02-2026-12-29-second-round.md`: every point in his words, the pictures, and what is open. The first round is `01-…` beside it.
- The mobile rule: a window under 768, or a tablet held upright, gets the mobile layout (`useMobile()` from kol-component, `mobile:` and `desk:` in Tailwind). A tablet on its side gets the desktop. Say mobile, not phone.

## Current State

### Working
- It builds on the published packages. Looked at once at 390, 820 and 1180 wide, Kolbox dark.

### Known Issues
- P51 and P52, seen by him on his iPhone in this app: the places bar stands about 75 above the foot of the screen, and the fade under the status bar covers the top of "Play" and "Home". The parts are kol-shell's, so the fix goes in kol-ds-ui. His word: logged only.

## Next Steps
1. Wait for his look. Nothing under "His look" in the document is built until he says go.
