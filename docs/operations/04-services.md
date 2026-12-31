---
title: Services
type: reference
status: active
created: 2026-12-31
updated: 2026-12-31
description: The server beside the app, its database, the account, and what goes to them.
tags:
  - project/kol-chess
aliases:
  - services
sources:
  - api/src/index.js
  - api/schema.sql
  - api/wrangler.toml
  - src/lib/account.js
  - src/lib/cloud.js
related:
  - "[[INDEX|Operations]]"
  - "[[../documentation/01-architecture/INDEX|Architecture]]"
---

# Services

| What | Where |
|---|---|
| The app | https://chess.kolkrabbi.io, on Vercel |
| The server | https://chess-api.kolkrabbi.io, the Cloudflare Worker `kol-chess-api` (`api/`) |
| The database | D1 `kol-chess`, one table, `prefs`, one row a person |
| Accounts | fxr's. The Worker asks `kol-fxr-api` over a binding who is signed in, so there are no users or passwords here |

| Do | Command |
|---|---|
| Make the table | `pnpm api:schema`, safe to run again |
| Deploy the server | `pnpm api:deploy` |

## What goes to the database

The preferences (`src/lib/prefs.js`: the board, the engine, stars, names, review scores) live in the browser and every change is saved there first. The database holds one copy, for another browser. Signed out, nothing is sent. The archive is on the CDN and is never copied.

| When | What is asked |
|---|---|
| The app opens, or you sign in | The copy; this browser's own is sent only if it is later |
| The page is hidden after a change | The same |
| Once a day | The name and the picture |

| Rule | Value |
|---|---|
| Two copies | The later one stays, whole |
| A browser's first sign-in | The account's values, with the stars, names and reviews of both |
| The largest copy | 256 KB. A larger one stays in the browser only |

`VITE_ACCOUNT_API` points a build at another server. Another page that calls the server has to be in `ALLOWED_ORIGINS` in `api/wrangler.toml`; localhost always may.
