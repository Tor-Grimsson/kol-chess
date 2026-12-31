---
title: Chess home
type: reference
status: active
created: 2026-12-15
updated: 2026-12-31
description: The start
sources:
  - node_modules/@kolkrabbi/kol-shell/src/PhonePage.jsx
  - src/screens/Home.jsx
  - src/screens/ChessHomeRail.jsx
tags:
  - project/kol-chess
  - domain/compositions
  - domain/app-shell
  - domain/chess
related:
  - "[[INDEX|Chess]]"
  - "[[02-games|Games]]"
  - "[[03-board|Board]]"
  - "[[04-play|Play]]"
---

# Chess home

The start: play, the latest game, and the state of the record.

![[_assets/home.png]]

## Address

`/`

## Regions

The frame's own rules are on the Chassis page of kol-ds-ui's docs.

| Region | Here it holds |
|---|---|
| Home rail | the title menu, the search field, every screen (Docs with its two pages under it), Settings, Starred, the account at the foot: its name, picture and menu, or Not signed in and Sign in… |
| Top bar | Back, Forward, the path, New game and Paste game |
| Canvas | the Play card (its three boards stand under the presses where the card is narrower than 672, as on a tablet held sideways), the latest game, the next lesson (the first how-to of Docs; it opens `/docs/database/lessons` at that chapter), the top insight, Game history and Stats |
| Switcher | none |

## Host

The games come from `lib/games.js`, the account from `lib/account.js`.

## Parts

`ChessHomeRail` (on `HomeRail`), `CatalogFrame`, `BrowserTopBar`, `CardSection`, `Text`, `ToggleGroup`, `Table`, `ButtonBase`, `Divider`.

## Keys

⌘K command, ⌘, settings, `S` shortcuts, `\` hides the switcher.

## Search

The field searches everything: games and players. See [[02-games|Games]].

## Mobile

A list screen: the large title Home with the account's avatar at its right (a press opens the account's menu), the places bar at the foot, Home lit.

| From the top | Holds |
|---|---|
| Your games | the count, View all, and the latest games as cards scrolled sideways: the final position, `vs` the opponent, the result and date. A press opens the game on the [[03-board\|Board]] |
| Ratings | a tile per time class, its rating over its name; View all opens Statistics |
| Next | the top insight; All insights opens Insights |
| Play | held above the places bar; opens [[04-play\|Play]] |

Paste game is not on this screen; it is in the Board's foot bar.

## States

Loading: "Reading the archive…" in the tiles. A failed archive leaves them so and says why on Games.
