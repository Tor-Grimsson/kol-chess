---
title: Insights
type: reference
status: active
created: 2026-12-15
updated: 2026-12-28
description: What the games say is weak
sources:
  - node_modules/@kolkrabbi/kol-shell/src/PhonePage.jsx
  - node_modules/@kolkrabbi/kol-shell/src/PhoneRail.jsx
  - src/screens/Insights.jsx
  - src/screens/Docs.jsx
  - node_modules/@kolkrabbi/kol-shell/src/DocsArticle.jsx
  - src/screens/FilterRow.jsx
  - src/docs/02-insights.md
  - src/docs/blocks.jsx
tags:
  - project/kol-chess
  - domain/compositions
  - domain/app-shell
  - domain/chess
related:
  - "[[INDEX|Chess]]"
  - "[[01-chess-home|Chess home]]"
  - "[[02-games|Games]]"
  - "[[03-board|Board]]"
---

# Insights

What the games say is weak, what is strong, and the evidence.

![[_assets/insights.png]]

## Address

`/docs/insights`, a page of Docs; `/insights` goes there.

## Regions

The frame's own rules are on the Chassis page of kol-ds-ui's docs.

| Region | Here it holds |
|---|---|
| Switcher | Docs lit |
| Left rail | the head (Chess, Docs), then one `NavGroup` root, Chess, holding General, The bot, Insights and Database, with its three pages under it, as branches. Insights is open and lists the page's chapters, the one in view lit; a press scrolls to it. The others are shut, and opening one goes to that page |
| Top bar | Chess / Docs / the page. It ends where the right rail begins |
| Page | the article page (`ReaderPage`), 760 wide: the title, the opening paragraph, the count and the reading time, the filter row, each finding with its kind and its table, the openings move by move, the moves that worked, the engine sample |
| Right rail | the window's height: On this page and Play the bot in its head, then the page's headings (`DocsToc`), lit as the page scrolls. Under 1024 it is gone and Play the bot is in the top bar |
| Dock | none |

## Host

The page is a markdown file in `src/docs/`, drawn by `MarkdownBody`. What is computed from the games stands in it as live blocks: the findings, the openings move by move, the moves that worked and the engine sample.

## Parts

`DocsArticle` (kol-shell), which draws `CatalogFrame`, `BrowserTopBar` and `ReaderPage variant="article"` as Folio's document page has them (Docs set, in kol-ds-ui's docs); `MarkdownBody` (kol-framework); `LeftRail`, `NavGroup`, `NavRow`, `DocsToc`, `Table` and `Badge` (kol-component).

### Filter row

`FilterRow`, the same one as [[06-statistics|Statistics]]. It holds Filter (Time class, Colour), the date range, and a more menu with Reset filters and Export. The games are kept by month, so a day picked in the calendar takes its whole month. The count over the reading time follows it.

## Keys

⌘K command, ⌘, settings, `S` shortcuts, `\` hides the switcher.

## Search

None of its own. ⌘K finds games, players, openings and screens from here.

## Phone

`DocsArticle` with `phone`: the large title, the lede, the reading time, the filter as pills (a round button for the years, a pill per time class), then the text in one column, the places bar at the foot, Docs under More. A button at the title's right opens the rail: every page of Docs, the open one lit, then the page's chapters. The phone draws no left rail, no breadcrumb and no Play the bot button.

## States

Loading: "Reading the archive…". Failed: its reason. Filtered to nothing: "No games match."
