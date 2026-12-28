# Session: General, the first page of Docs; the ticket closed; docs and receipts in line

**Date:** 2026-12-28
**Agent:** Grim (Claude Fable 5.2)
**Summary:** After the app's move from kol-ds-ui, the one queued ticket was built and closed, the docs and agent context were brought in line with the code, and the leftovers were settled so the repo can be pushed.

## Changes Made

### Files Modified
- `src/docs/00-general.md`: new. General, the first page of Docs, at `/docs/general` (which `/docs` now opens). Title "The dataset": a longer title is cut on a phone.
- `docs/documentation/05-app/09-general.md` and `_assets/general.png`: new, the page's docs page, with where each figure was counted from.
- `docs/documentation/02-data-pipeline/INDEX.md`: the scrape was a Python export of chess.com's API into a CSV, built in kol-website in November 2025, not kol-scrape; five stages; the CSV on the CDN; a Refresh section.
- `docs/documentation/05-app/INDEX.md`, `07-insights.md`, `08-the-bot.md`, `docs/documentation/INDEX.md`, `docs/operations/01-chess-sitemap.md`: General listed, `/docs` no longer said to open The bot.
- `.kol/llm-context/ARCHITECTURE.md`, `AGENT-CONTEXT.md`: installed versions, the theme's chess copy gone with 0.310.0, the finder done, the books and the model ruled to stay here.
- `lobby/`: `DocsPageScrapingAndDataset` closed to `done/`, receipt returned to kol-ds-ui; the five phone re-checks of the old app taken off the receipts; three receipts synced with their destination ledgers.

### Features Added/Removed
- Added: the General page of Docs, every figure counted from the CDN's `generated/index.js` (27,200 games, 106 months, 2017-02-20 to 2025-11-02).

## Current State

### Working
- 109 of 109 tests, build green. The page loads at 1440 and 390, dark and light, with 0 unresolved links and 0 console errors; its query returns the page's own counts in DuckDB.
- The lobby queue is empty and no receipt carries a remainder.

### Known Issues
- The archive is a snapshot to 2025-11-02. The export script and the build are archived in kol-website; nothing here refreshes it.
- `train/prepare.py` reads its cache from `_tmp/pgn-cache`, a folder this repo no longer has.
- kol-ds-ui owes one line: General in chess's row of its Docs overview.

## Next Steps
1. Push and deploy, his.
