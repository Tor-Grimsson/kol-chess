---
title: Chess review, 2026-12-14
type: audit
status: active
created: 2026-12-14
updated: 2026-12-28
audience: internal
description: His review of the chess rebuild
sources:
  - src
  - https://chess.kolkrabbi.io
tags:
  - project/kol-chess
  - domain/chess
  - domain/workflow
  - audience/agency-internal
aliases:
  - chess-review
related:
  - "[[INDEX|Operations]]"
  - "[[01-chess-sitemap|Chess sitemap]]"
  - "[[03-play-coach-and-database|Play, a coach and the database]]"
---

# Chess review, 2026-12-14

His review of the W7 rebuild (`/a` and `/b` on `localhost:5219`), then his walk of the live site. Quotes are verbatim. The work it raised is `plan-2026-12-14-chess-home-dashboard`, in kol-ds-ui.

## The points

### 1. Home is not a list of games

> "its default, not kolbox . fail 1"

![[_assets/chess-review/01-a-overview-default.png|900]]

> "this is home? I dont agree with this. this should be 'games' or something. I would rather have home like chess.com is … so some sort of dashboard - if i scroll down … you see?"

![[_assets/chess-review/02-a-overview-list.png|900]]
![[_assets/chess-review/03-chesscom-landing.png|900]]
![[_assets/chess-review/05-chesscom-home-top.png|900]]
![[_assets/chess-review/06-chesscom-home-games.png|900]]
![[_assets/chess-review/07-chesscom-home-history.png|900]]
![[_assets/chess-review/08-chesscom-home-stats.png|900]]

### 2. The Board's right rail scrolls

> "this is quite busy also … you have to scroll down? I mean you could tab it or fold it somehow so its less busy?"

![[_assets/chess-review/09-board-right-rail.png|320]]

### 3. The Board screen, not thought out

> "same here … it seems not throught out.."

![[_assets/chess-review/10-board-left-rail.png|320]]

> "incorrect focus, both why is it yellow? and focus ring should NEVER come unless you press tab."

![[_assets/chess-review/11-board-yellow-focus.png|900]]

> "and play doest work, it plays one move then freezes."

> "text highlighted on the board and blue foucs, so there are competeling themse? also never highlight text like this."

![[_assets/chess-review/12-board-text-selected.png|320]]

> "same icon two times setup position and then small button ? paste game? … that looks buggy."

![[_assets/chess-review/13-dock-pencil-twice.png|600]]
![[_assets/chess-review/14-dock-paste-game.png|320]]

> "overscroll sholud be disabled."

> "these are no radius on corner?"

![[_assets/chess-review/15-switcher-square.png|120]]

> "its a great start but we can do better, … and I dont get the yellow vs blue bug."

![[_assets/chess-review/16-board-whole.png|900]]

> "this is chess.com player view … with this kind of unit for the record . which I already designed right?"

![[_assets/chess-review/17-chesscom-play-bots.png|900]]

> "also both /a and /b show the same fxr ? so where is the original chess repo view?"

### 4. Settings and the accent

> "why is mono a choice? thats very stupid."

![[_assets/chess-review/18-settings-mono.png|600]]

> "yellow is not kolbox, kolbox has blue, been blue for a while. since fxr which is kolbox and uses blue"

### 5. The live site, chess.kolkrabbi.io

> "ok dumb dumb then you obiously dont kno wanything here is chess.kolkrabbi.io"

![[_assets/chess-review/19-live-overview.png|900]]
![[_assets/chess-review/20-live-nav.png|320]]
![[_assets/chess-review/21-live-board.png|900]]

> "this is the board that records, pick a game"

![[_assets/chess-review/22-live-games-browser.png|900]]

> "games loaded"

![[_assets/chess-review/23-live-games-loaded.png|900]]

> "game loded to board"

![[_assets/chess-review/24-live-game-on-board.png|900]]

> "press play"

![[_assets/chess-review/25-live-playback-row.png|600]]

> "ahh it stalls here too"

![[_assets/chess-review/26-live-playback-stall.png|900]]

> "ayway this block holds the chess info … its not perfect, but I designed it to hold notation"

![[_assets/chess-review/27-live-record-block.png|600]]
![[_assets/chess-review/28-live-record-notation.png|600]]

> "then you have engine and review … - thats game analysis view."

![[_assets/chess-review/29-live-board-tabs.png|320]]

> "then you have PLAY where you can play … an ai trained on my games along with stockfish versions of famous GMs"

![[_assets/chess-review/30-live-play.png|900]]

> "Database page … Query - browse - learn"

![[_assets/chess-review/31-live-database-query.png|900]]
![[_assets/chess-review/32-live-database-browse.png|900]]
![[_assets/chess-review/33-live-database-learn.png|900]]

> "stats"

![[_assets/chess-review/34-live-stats.png|900]]
![[_assets/chess-review/35-live-stats-openings.png|900]]

> "insights"

![[_assets/chess-review/36-live-insights.png|900]]
![[_assets/chess-review/37-live-insights-autopsy.png|900]]

> "page about the bot and how it works"

![[_assets/chess-review/38-live-bot.png|900]]
