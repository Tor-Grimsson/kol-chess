---
title: The bot
type: reference
status: active
created: 2026-12-15
updated: 2026-12-28
description: How the human-like opponent works
sources:
  - node_modules/@kolkrabbi/kol-shell/src/PhonePage.jsx
  - node_modules/@kolkrabbi/kol-shell/src/PhoneRail.jsx
  - src/screens/Docs.jsx
  - src/docs/01-bot.md
  - node_modules/@kolkrabbi/kol-shell/src/DocsArticle.jsx
  - src/play/BotBlocks.jsx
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
  - "[[09-general|General]]"
---

# The bot

How the human-like opponent works, written out with its evidence.

![[_assets/bot.png]]

## Address

`/docs/bot`, a page of Docs: `/bot` goes there. `/docs` opens [[09-general|General]], the first page.

## Regions

The frame's own rules are on the Chassis page of kol-ds-ui's docs.

| Region | Here it holds |
|---|---|
| Switcher | Docs lit |
| Left rail | the head (Chess, Docs), then one `NavGroup` root, Chess, holding General, The bot, Insights and Database, with its three pages under it, as branches. The bot is open and lists the page's chapters, the one in view lit; a press scrolls to it. The others are shut, and opening one goes to that page |
| Top bar | Chess / Docs / the page. It ends where the right rail begins |
| Page | the article page (`ReaderPage`), 760 wide: the title, one line, the reading time, then the text with its code and figures |
| Right rail | the window's height: On this page and Play the bot in its head, then the page's headings (`DocsToc`), lit as the page scrolls. Under 1024 it is gone and Play the bot is in the top bar |
| Dock | none |

## Host

The page is a markdown file in `src/docs/`, drawn by `MarkdownBody`. The scoreboard, the badges and the repertoire stand in it as live blocks. The code samples are live blocks too, read from the training files at build, so no code is copied into the page.

## Parts

`DocsArticle` (kol-shell), which draws `CatalogFrame`, `BrowserTopBar` and `ReaderPage variant="article"` as Folio's document page has them (Docs set, in kol-ds-ui's docs); `MarkdownBody`, `LeftRail`, `NavGroup`, `NavRow`, `DocsToc`, `CodeBlock`, `SpecList`, `Badge`.

### Where the old rails went

The screen stood in the editor's two rails until 2026-12-25.

| It had | Now |
|---|---|
| Sections, left rail | On this page, right rail |
| Era, Rating band | Play, [[04-play\|its New game tab]], under More |
| Engine strength | Play, its New game tab, under More |
| New game, rail top | Play the bot, in On this page's head |
| Export, rail top (it opened the repo) | the link on Four Python files in train/, at the foot |
| Account | Home, its left rail |

## Keys

⌘K command, ⌘, settings, `S` shortcuts, `\` hides the switcher.

## Search

None of its own. ⌘K finds games, players, openings and screens from here.

## Phone

`DocsArticle` with `phone`: the large title, the lede, the reading time, then the text in one column, the places bar at the foot, Docs under More. A button at the title's right opens the rail: every page of Docs, the open one lit, then the page's chapters. The phone draws no left rail, no breadcrumb and no Play the bot button.

## States

With no trained model it says so in place of the figures.
