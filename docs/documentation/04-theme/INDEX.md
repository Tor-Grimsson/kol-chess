---
title: Theme
type: reference
status: active
updated: 2026-12-31
description: Dark unless light was picked, set before the first paint. Where the choice is made, who owns the canvas, and the fonts the theme asks for.
aliases:
  - theme
tags:
  - project/kol-chess
  - domain/design-system
  - domain/color
sources:
  - index.html
  - src/index.css
  - vite.config.js
related:
  - "[[../01-architecture/INDEX|architecture]]"
---

# Theme

| Question | Answer |
|---|---|
| Which mode at first | dark |
| Where it is changed | Settings, Mode; or Cmd+K, Light mode or Dark mode |
| Where it is kept | `localStorage`, `kol-theme` |
| When it is set | before the first paint, on `data-theme`: `index.html` carries `data-theme="dark"`, and KOL's `THEME_BOOT_SCRIPT`, put in by `vite.config.js`, sets a stored choice over it |
| Which style | Kolbox, set by `src/screens/Frame.jsx` |
| Who paints the page | `kol-framework.css`. `src/index.css` has no `body` colour and needs none |

The script also clears a choice saved by an older version of the site, once (`kol-theme-v`).

## Fonts

`public/fonts/` holds the files kol-theme asks for by address: `inter/`, `special-gothic/` and `tg-typefaces/`. A new version of the theme may ask for another; a missing one answers 404 and the text falls back.

## The mark and the head

| What | Where |
|---|---|
| The mark, a bishop with a diagonal cut | `public/svg/favicon.svg`; the home-screen tiles in `public/touch-icons/` |
| The wordmark, SKÁK | `public/svg/wordmark.svg`, drawn by the loader while the app loads; the share picture `public/og/chess.png` |
| Description, canonical, share tags | `index.html`, and the same description in `headApp` in `vite.config.js`, which writes the manifest and the home-screen tags |
| What a crawler may read | `public/robots.txt`, `public/sitemap.xml` |

The canonical address is `chess.kolkrabbi.io`. The loader is KOL's: `loaderApp` in `vite.config.js` writes it into the page, and `hideLoaderApp()` in `src/main.jsx` takes it away after the first commit. The dev server draws its own letter tile in place of the favicon. A new screen gets a row in the sitemap.
