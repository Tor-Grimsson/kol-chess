---
title: Theme
type: reference
status: active
updated: 2026-12-28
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
related:
  - "[[../01-architecture/INDEX|architecture]]"
---

# Theme

| Question | Answer |
|---|---|
| Which mode at first | dark |
| Where it is changed | Settings, Mode; or Cmd+K, Light mode or Dark mode |
| Where it is kept | `localStorage`, `kol-theme` |
| When it is set | before the first paint, by the script in `index.html`, on `data-theme` |
| Which style | Kolbox, set by `src/screens/Frame.jsx` |
| Who paints the page | `kol-framework.css`. `src/index.css` has no `body` colour and needs none |

The script in `index.html` also clears a choice saved by an older version of the site, once (`kol-theme-v`).

## Fonts

`public/fonts/` holds the files kol-theme asks for by address: `inter/`, `special-gothic/` and `tg-typefaces/`. A new version of the theme may ask for another; a missing one answers 404 and the text falls back.
