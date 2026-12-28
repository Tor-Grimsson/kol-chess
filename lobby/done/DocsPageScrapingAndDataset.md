# A general Docs page on the scraping and the dataset

**Staged:** 2026-12-27, from a kol-ds-ui session
**Change:** one markdown page in the app's Docs, written from this repo's own data pipeline docs.

---

## The ask

The user, 2026-12-27, planning the app's Docs in kol-ds-ui: "we should also include a general field? I guess chess repo has documentation about the scraping and the dataset, maybe we'd say something about that? anyway that would be set in chess repo probably?" Then, on where it goes: "general docs page can go as ticket in chess repo".

The app's Docs slot holds The bot, Insights and the database how-tos as markdown files in `src/docs/` (after the app moves here: kol-ds-ui `plan-2026-12-27-chess-to-its-repo.md`). There is no page that says where the games come from, how they are scraped and what the dataset holds.

## The fix

Write `src/docs/` one more page (a General page, first in the rail) from `docs/documentation/02-data-pipeline/` and `03-database/` in this repo: the source, the scrape, the fields, the counts, how it is refreshed. It is a markdown file with `title`, `label`, `icon` and `lede` in its head; wikilinks and `![[picture]]` embeds work; `pnpm validate app-pages` does not exist here, so check the page resolves by opening it. How a Docs page is written: kol-ds-ui `docs/documentation/10-products/08-docs/01-overview.md`.

## Depends on

The app's move into this repo. Before that, `src/docs/` does not exist here.

## Definition of done

- [x] The page is in the Docs rail and opens with 0 unresolved links.
- [x] Every number on it is read from the data, not written from memory.
- [x] The receipt in kol-ds-ui is returned.

## ✅ RESOLUTION — 2026-12-28 · src/docs/00-general.md

General is the first page of Docs (/docs/general, which /docs now opens): the account, the scrape, what a game holds, how each screen reads it, and that nothing refreshes it yet. Every figure was counted from the CDN's generated/index.js on 2026-12-28, and the page's own query returned the same counts in DuckDB. Browser at 1440 and 390, dark and light: 0 unresolved links, 0 console errors on load; build green; 109 of 109 tests. Its docs page is docs/documentation/05-app/09-general.md.

**Remainder here:** none. Owed in kol-ds-ui: add General to chess's row in the Users table of docs/documentation/10-products/08-docs/01-overview.md (kol-chess/src/docs/00-general.md, /docs/general, the first page).

