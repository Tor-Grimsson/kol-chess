---
title: Chess sitemap
type: reference
status: active
created: 2026-12-14
updated: 2026-12-29
audience: internal
description: What lives where in the chess app
sources:
  - src/main.jsx
  - src/screens/Frame.jsx
tags:
  - project/kol-chess
  - domain/chess
  - domain/workflow
  - audience/agency-internal
aliases:
  - chess-sitemap
related:
  - "[[INDEX|Operations]]"
  - "[[02-chess-review|Chess review]]"
  - "[[../documentation/05-app/INDEX|The app]]"
---

# Chess sitemap

Every screen, its address and its file. What each region of a screen holds is on the screen's own page.

## Lookup

| Screen | Address | File | Page |
|---|---|---|---|
| Home | `/` | `src/screens/Home.jsx` | [[../documentation/05-app/01-chess-home\|Chess home]] |
| Games | `/games` | `src/screens/Games.jsx` | [[../documentation/05-app/02-games\|Games]] |
| Board | `/analysis` | `src/screens/Analysis.jsx` | [[../documentation/05-app/03-board\|Board]] |
| Play, on the Board's place | `/play` | `src/screens/Play.jsx` | [[../documentation/05-app/04-play\|Play]] |
| Database | `/database` | `src/database/DatabaseHome.jsx` | [[../documentation/05-app/05-database\|Database]] |
| Statistics | `/stats` | `src/screens/Stats.jsx` | [[../documentation/05-app/06-statistics\|Statistics]] |
| General | `/docs/general`, and `/docs` | `src/screens/Docs.jsx` | [[../documentation/05-app/09-general\|General]] |
| Insights | `/docs/insights` | `src/screens/Insights.jsx` | [[../documentation/05-app/07-insights\|Insights]] |
| The bot | `/docs/bot` | `src/screens/Docs.jsx` | [[../documentation/05-app/08-the-bot\|The bot]] |
| Lessons, Find games, Openings | `/docs/database/lessons`, `/docs/database/find-games`, `/docs/database/openings` | `src/screens/Docs.jsx` | [[../documentation/05-app/05-database\|Database]] |
| Settings | `/settings`, the Settings window over Home | `src/screens/Frame.jsx` | below |

## Old addresses

| Address | Goes to |
|---|---|
| `/bot` | `/docs/bot` |
| `/insights` | `/docs/insights` |
| `/a/<screen>` | `/<screen>`, its query kept |
| `/b/<anything>` | `/` |

`?embed=1` on any address draws the screen without the frame.

## Settings

The window opens with Cmd+, on every screen, from the switcher's foot, from the main menu and from Home's rail. It holds what the whole app shares: the mode, the style, the colours, the board, the engine's depth and lines. A screen's own controls stay on the screen. On mobile it is a page in the rail.

## Keys

| Key | Does |
|---|---|
| Cmd+K | the search over games, players, openings, pages and actions |
| Cmd+, | the Settings window |
| `S` | the shortcuts |
| `\` | hides or shows the switcher |
