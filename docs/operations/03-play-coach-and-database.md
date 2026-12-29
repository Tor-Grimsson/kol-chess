---
title: Play, a coach and the database, 2026-12-29
type: audit
status: active
created: 2026-12-29
updated: 2026-12-29
audience: internal
description: His notes on Play, a coach, lessons, game review and new games
sources:
  - src/play
  - src/insights
  - src/brains/review.js
tags:
  - project/kol-chess
  - domain/chess
  - domain/workflow
  - audience/agency-internal
aliases:
  - play-coach-and-database
related:
  - "[[INDEX|Operations]]"
  - "[[02-chess-review|Chess review]]"
---

# Play, a coach and the database, 2026-12-29

Logged only, on his word. Nothing here is built until he says go. Quotes are verbatim.

## The points

### 1. The opponent's name and rating

> "Im playing apparently myself, it shouldnt say Me, Biskupstunga, just Biskupstunga and it should also say its rating?"

![[_assets/2026-12-29/01-game-against-me.png|320]]

**Finding:** The name is `label` in `src/play/opponents.js`, used in the title, the player's row and the list. No rating is shown in a game.

### 2. Is it the bot, and how strong

> "if I press opponent how do I know if Im playing the bot or not? and shouldnt I be able to select its strength?"

![[_assets/2026-12-29/02-opponent.png|320]]

**Finding:** Every opponent in the list is the bot; nothing on the page says so. The strength exists, but under More on the Play page, as "Engine strength, out of book", 1320 to 2800. Against himself, a picked Rating band is used in its place.

### 3. A coach

> "also I would like a coach, based on the games, telling me where im weak in the games? if/where Im loosing in the openings middle game and end game"

**Finding:** The start of it is on Insights: the findings on weak and strong openings, and the engine sample, which measures a random sample of his moves in the opening, middlegame and endgame. Neither talks to him as a coach or says what to do next.

### 4. Lessons

> "maybe lessons program, checkmate with bishop and night, pawn end game, etc. etc."

**Finding:** No chess lessons. Home's Next lesson opens a guide to the database, not to chess.

### 5. Game review

> "do we have a game review? like chess.com has? I know someone made one and put on github, I could find it."

**Finding:** Yes, a first one: Review game on the Board gives each side's accuracy and marks every move from brilliant to blunder (`src/brains/review.js`). How it compares with chess.com's, or with the one on GitHub, is not looked at.

### 6. New games in the database

> "then lastly we might do another scrape soon and update the database?"

**Finding:** Not looked at. The newest game on Home is from 2025-11-02.
