---
title: The app
type: index
status: active
created: 2026-12-15
updated: 2026-12-29
description: Every chess game, played and counted
tags:
  - project/kol-chess
  - domain/compositions
  - domain/app-shell
  - domain/chess
related:
  - "[[../06-parts/INDEX|The parts]]"
  - "[[../INDEX|Documentation]]"
  - "[[../../operations/01-chess-sitemap|Chess sitemap]]"
---

# The app

27 200 games: played, replayed, searched and counted.

On mobile, which is under 768 and a tablet held upright, a bar at the foot holds Home, Games, Board and More, which lists Database, Statistics, Docs and Settings. Board and a game on Play draw no bar: their presses are in the top bar and in one rail under the board. On a tablet the rail stands at the right side; held sideways it gets the desk. Settings is the same window everywhere (`HubSettingsRail`), a page in the rail on mobile, where it lists the Board and Analysis rows from any place. The frame's side is Chassis on mobile, and the big parts are on What the middle may hold, both in kol-ds-ui's docs. The chess parts themselves are under [[../06-parts/INDEX|The parts]].

| Page | What it is for |
|---|---|
| [[01-chess-home\|Chess home]] | The start: play, the latest game, and the state of the record. |
| [[02-games\|Games]] | Every game and every player, filtered, and the results of any search. |
| [[03-board\|Board]] | One game on a board: replay it, look for better moves, review it. |
| [[04-play\|Play]] | The Board's other state: a game against an engine that plays like a person of a chosen strength and time. |
| [[05-database\|Database]] | The games as a table you can question, by buttons or in SQL. |
| [[06-statistics\|Statistics]] | The record in figures: results, ratings, openings, opponents. |
| [[07-insights\|Insights]] | A page of Docs: what the games say is weak, what is strong, and the evidence. |
| [[08-the-bot\|The bot]] | A page of Docs: how the human-like opponent works, written out with its evidence. |
| [[09-general\|General]] | A page of Docs, the first: where the games come from and what the dataset holds. |

Docs also holds the database how-tos, three pages: Lessons, Find games and Openings. How Docs is kept and built: Docs, under Products in kol-ds-ui's docs.
