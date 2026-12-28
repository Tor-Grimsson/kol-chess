---
title: Documentation
type: index
status: active
updated: 2026-12-28
description: The kol-chess subject, in numbered sections. The written mirror of what the app does.
aliases:
  - documentation
tags:
  - project/kol-chess
---

# Documentation

The subject layer — numbered, contiguous sections. Add sections as the app grows.

| Section | Docs |
|---|---|
| [[00-overview/INDEX\|00 — Overview]] | What kol-chess is. |
| [[01-architecture/INDEX\|01 — Architecture]] | The folders, the addresses, the frame, fixtures and live. |
| [[02-data-pipeline/INDEX\|02 — Data pipeline]] | The export, the CDN, the adapter, the screens that read it. |
| [[03-database/INDEX\|03 — Database page]] | DuckDB-WASM, the games table, how a ready query or a lesson is added. |
| [[04-theme/INDEX\|04 — Theme]] | Dark first, the script before first paint, the canvas, the fonts. |
| [[05-app/INDEX\|05 — The app]] | A page for each screen: its address, regions, parts, keys, the phone. |
| [[06-parts/INDEX\|06: The parts]] | The board, the pieces and what stands round them, in `src/chess/`. |

Machinery (build, CI, deploy) is **not** a numbered section here — it lives in the sibling [[../operations/INDEX\|operations/]].
