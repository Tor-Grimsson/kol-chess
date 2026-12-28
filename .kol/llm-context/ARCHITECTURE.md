---
_template:
  version: 1
  path: .kol/llm-context/ARCHITECTURE.md
  sync: skip
---

# kol-chess — Architecture

Load-bearing decisions and constraints. Anything in this document is "we chose this deliberately and it has downstream consequences." Do not revisit without explicit reason. For decision history (alternatives considered, rejections, and evolution), see `../HISTORY.md`.

---

<!--
Structure each decision as:
  ## §N — [short rule / invariant]
  [One to three sentences explaining what the rule is and why it holds.]
  **Consequence:** [what this enables or forbids downstream]
  **Do not revisit** unless [specific condition that would flip it]

Keep sections short. If it's growing into a session-log-style narrative, it belongs in a session log, not here.

Example:
-->

## §1 — Built on the published KOL design system

kol-chess runs on Vite + React 19 + Tailwind CSS v4 (pnpm) and depends on the published KOL design system: `@kolkrabbi/kol-theme` (tokens + CSS), `@kolkrabbi/kol-component`, `@kolkrabbi/kol-icons`. Started without KOL, then adopted it for the chess parts (§2), which are built on it.

**Consequence:** styling flows from KOL tokens/theme, not freestyle CSS. `index.css` must `@import "@kolkrabbi/kol-theme"`. Component chrome (buttons, dropdowns, tables) comes from `kol-component` — don't re-author what the DS provides.

**Do not revisit** unless the app stops using KOL.

---

## §2: The screens and the chess parts are here, the rest is KOL's

Every screen and brain of the app is in `src/` (built in kol-ds-ui's `apps/chess`, moved here 2026-12-28). The chess parts live in `src/chess/`: the board, the pieces, the notation, the player bars, the game cards, and their styles and `--chess-*` tokens in `src/chess/chess.css`. They were the KOL package `@kolkrabbi/kol-chess` until 2026-12-28 (last published 0.23.0); this app was its only user. Everything else comes from eight published packages: `@kolkrabbi/kol-component`, `kol-dashboards`, `kol-database`, `kol-framework`, `kol-icons`, `kol-search`, `kol-shell` and `kol-theme`. The archive's adapter is this repo's own, `src/data/sample-games.js`.

**Consequence:** a chess part's fault is fixed here, in `src/chess/`. A fault in a KOL package is fixed in kol-ds-ui and bumped here, never patched here. A screen wires data to parts and draws none of its own; a part that is not about chess is KOL's, never written here. The packages ship raw source, so every one stays in `optimizeDeps.exclude` and `resolve.dedupe` in `vite.config.js`, and every one that draws has an `@source` line in `src/index.css`.

The engine, the model, the database and the games each have a live half and a sample half, switched by `LIVE` in `src/brains/mode.js`. It is `true` here.

**Do not revisit** unless the app stops using KOL.

---

## §N — Non-goals (do not reopen)

Stated design limits. Opening discussion on any of these requires explicit user ask:

- [Non-goal 1]
- [Non-goal 2]
- [Non-goal 3]
