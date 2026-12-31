# lobby — kol-chess

Intake queue for **kol-chess**: the chess analysis app — the four pages, the
engine/review passes, the DuckDB database surface, and this repo's consumption
of the KOL design system.
Not documentation — a work queue, deliberately outside `docs/`.

**This file is the ledger. The ledger is the truth, never a raw `ls`.**

| | |
|---|---|
| file one | `clip-drop.sh --kol-chess NAME` |
| read it | `/lobby-list` · `bin/lobby` · `prefix Ctrl+K` |
| the spec | `~/.dotfiles/docs/operations/systems/lobby/` |

## States

| | state | means | lives in |
|---|---|---|---|
| 🔵 | `filed` | captured, unread | `inbox/` |
| 🟡 | `read` | understood — the row below restates it | `inbox/` |
| 🟠 | `addressed` | a change shipped that is *meant* to close it | `inbox/` |
| 🟢 | `closed` | met the bar; resolution appended | `done/` |
| ⚪ | `parked` | deliberately not-**now**, reason recorded — revisitable | `archive/` |
| ⚫ | `retired` | closed without a fix, not-**ever** — terminal, and never ages | `archive/` |
| 🔴 | `needs-ruling` | **flag, not a state** — blocked on the user's call | wherever it is |
| 📌 | `remainder` | **flag, not a state** — closed at its destination, still owed **here** | `outbox/` |

**`read` is never `closed`.** Understanding a ticket ships nothing.
**Bar for 🟢 closed in this repo — purpose served:** the change is in the tree,
the build is green, and it was **browser-verified** — the affected route(s)
loaded with zero console errors at the viewport that matters, cited by file and
by the package version it rode in on. A DS defect is never closed here by a
consumer override: it goes upstream to kol-ds-ui and closes on the bump
(ARCHITECTURE §1–§2).
**The agent closes on that evidence.** Parking, declaring stale, reopening and
any design decision stay the **user's call**.

## Queue — 2 entries

| | Entry | About | Staged | State |
|---|---|---|---|---|

## Closed

| | Entry | About | Staged | Closed |
|---|---|---|---|---|
| 🟢 | [DocsPageScrapingAndDataset](done/DocsPageScrapingAndDataset.md) | **kol-ds-ui**: General, the first page of Docs, on the scrape and the dataset (`src/docs/00-general.md`) | 2026-12-27 | 2026-12-28 |

## Archived

_(none yet — ownership, deferral and context notes land in `archive/`)_

## Filed elsewhere

Tickets this ledger does **not** govern — each row names the destination ledger
that does. The **Remainder** is this repo's to do; the state is theirs to report.

| | Receipt | Destination | Last known | Remainder here |
|---|---|---|---|---|
| 🔵 | [LeftRailFileNameOverlapsCollapse](outbox/LeftRailFileNameOverlapsCollapse.md) | **kol-ds-ui**: `~/dev/projects/kol-ds-ui/lobby/INDEX.md` | 🔵 `filed`, synced 2026-12-31 | none until it ships |
| 🔵 | [ChassisGapsFromChess](outbox/ChassisGapsFromChess.md) | **kol-ds-ui**: `~/dev/projects/kol-ds-ui/lobby/INDEX.md` | 🔵 `filed`, synced 2026-12-31 | none until it ships |
| 🔵 | [chess-identity](outbox/chess-identity.md) | **kol-branding** — `~/dev/projects/kol-branding/lobby/INDEX.md` | 🔵 `filed` · synced 2026-12-28 | none until it ships |
| 🟢 | [ShellDrawerOnRight](outbox/ShellDrawerOnRight.md) | **kol-ds-ui** — `~/dev/projects/kol-ds-ui/lobby/INDEX.md` | 🟢 `closed` · synced 2026-09-01 — kol-shell 0.34.0 + kol-theme 0.120.0 (drawer mirrored right, travel rule retired, scrim a button) | none: the screen this check was for left with the old app on 2026-12-28 (`_local/retired/001-old-app/`) |
| 🟢 | [FullscreenOverlayCloseIdiom](outbox/FullscreenOverlayCloseIdiom.md) | **kol-ds-ui** — `~/dev/projects/kol-ds-ui/lobby/INDEX.md` | 🟢 `closed` · synced 2026-09-01 — kol-component 0.152.0 (bare nav X) + kol-theme 0.120.0 (right: 0) | none: the screen this check was for left with the old app on 2026-12-28 (`_local/retired/001-old-app/`) |
| 🟢 | [DashDetailWrapsWithoutLeading](outbox/DashDetailWrapsWithoutLeading.md) | **kol-ds-ui** — `~/dev/projects/kol-ds-ui/lobby/INDEX.md` | 🟢 `closed` · synced 2026-09-01 — kol-theme 0.120.1 + kol-dashboards 0.4.1: the lede is `.dash-lede` (10→12, lh 1.5); 0.120.0/0.4.0 minted a duplicate `.dash-subtitle` over the existing sub-heading and are deprecated | none: the screen this check was for left with the old app on 2026-12-28 (`_local/retired/001-old-app/`) |
| 🟢 | [ChessBoardInputAndVariantSeam](outbox/ChessBoardInputAndVariantSeam.md) | **kol-ds-ui** — `~/dev/projects/kol-ds-ui/lobby/INDEX.md` | 🟢 `closed`, synced 2026-12-28: kol-chess 0.10.0 (drag, square semantics, `dests`) | none: consumed 2026-08-31; the board is this repo's own since 2026-12-28 |
| 🟢 | [ShellDrawerSideCorrection](outbox/ShellDrawerSideCorrection.md) | **kol-ds-ui** — `~/dev/projects/kol-ds-ui/lobby/INDEX.md` | 🟢 `closed`, synced 2026-12-28: kol-shell 0.35.0 + kol-theme 0.121.0 (panel back on the left, trigger top-right) | none: the screen this check was for left with the old app on 2026-12-28 (`_local/retired/001-old-app/`) |
| 🔵 | [DashCardBadgePropIsDead](outbox/DashCardBadgePropIsDead.md) | **kol-ds-ui** — `~/dev/projects/kol-ds-ui/lobby/INDEX.md` | 🔵 `filed` · synced 2026-08-30 | none — `/insights` uses the working `icon` slot; nothing owed when it ships |
| ⚫ | [lobby-watch-exit-when-idle](outbox/lobby-watch-exit-when-idle.md) | **dotfiles** — `~/.dotfiles/lobby/INDEX.md` | ⚫ `retired` 2026-08-30, synced 2026-12-28 | none — the fix is entirely in `bin/lobby`; nothing changes here |
| 🟢 | [NotationPanelMoveDecorations](outbox/NotationPanelMoveDecorations.md) | **kol-ds-ui** — `~/dev/projects/kol-ds-ui/lobby/INDEX.md` | 🟢 `closed` · synced 2026-08-27 — kol-chess 0.8.0 | none — executed 2026-08-27; `ReviewPanel.jsx` renders `<NotationPanel decorate={…} />`, local `MoveCell` gone |
| 🟢 | [ChessBoardFluidCoordinates](outbox/ChessBoardFluidCoordinates.md) | **kol-ds-ui** — `~/dev/projects/kol-ds-ui/lobby/INDEX.md` | 🟢 `closed` · synced 2026-08-26 — kol-chess 0.7.1 · kol-theme 0.58.1 | none — executed 2026-08-26; bumped and re-shot `/analysis` at 390, `.chess-coord--fluid` confirmed |
| 🟢 | [ChessHeadingFontVarUndefined](outbox/ChessHeadingFontVarUndefined.md) | **kol-ds-ui** — `~/dev/projects/kol-ds-ui/lobby/INDEX.md` | 🟢 `closed` · synced 2026-09-01 — kol-theme 0.119.0 (rules speak sans-narrow) | none: the screen this check was for left with the old app on 2026-12-28 (`_local/retired/001-old-app/`) |
| 🟢 | [ShellPagePadFixedOnMobile](outbox/ShellPagePadFixedOnMobile.md) | **kol-ds-ui** — `~/dev/projects/kol-ds-ui/lobby/INDEX.md` | 🟢 `closed` · synced 2026-09-01 — kol-theme 0.118.0 | none: the screen this check was for left with the old app on 2026-12-28 (`_local/retired/001-old-app/`) |
| 🟢 | [LogomarkInlineStyleLeak](outbox/LogomarkInlineStyleLeak.md) | **kol-ds-ui** — `~/dev/projects/kol-ds-ui/lobby/INDEX.md` | 🟢 `closed` · synced 2026-09-01 — kol-shell 0.32.0 sanitises fetched marks | none — bumped, repointed at the favicon, twin retired to `_tmp/` same day |

## History

- **2026-12-31**: Filed `LeftRailFileNameOverlapsCollapse` into **kol-ds-ui** (🔵): a long file name runs under the rail's collapse button
- **2026-12-31**: Filed `ChassisGapsFromChess` into **kol-ds-ui** (🔵): 18 pieces of chassis code written by hand here for want of a KOL part
- **2026-12-31** — 🔵 **`SignInWithTheOneAccount` filed from kol-vdr**: sign in with the one account, and a small database, as kol-vdr does
- **2026-12-31** — 🔵 **`KolNames1231-chess` filed from kol-ds-ui**: the new names of four parts and three icons
- **2026-12-28** — Filed `chess-identity` into **kol-branding** (🔵): the bishop mark and the SKÁK wordmark into kol-identity
- **2026-12-27** — **`KolRelease1217-chess` and `ChessAppFromKol` taken out on the user's word** ("they have no business there yet"): kept in `~/dev/projects/kol-ds-ui/_local/retired/376-chess-repo-tickets/`
- **2026-12-19** — 🔵 **`KolRelease1217-chess` amended from kol-ds-ui**: the Button release, its new names and the uses here
- **2026-12-17** — 🔵 **`KolRelease1217-chess` filed from kol-ds-ui**: move to the 2026-12-17 KOL release
- **2026-08-30** — Lobby brought to the six-section standard. The repo had an `outbox/` and nothing else: no ledger, no `inbox/`, `done/` or `archive/`, and **no row in the registry** (`~/.dotfiles/files/folders.md` § lobby) — so `bin/lobby` could not see it at all. `--counts`, `--outbox` and `--lint` skipped the repo silently, and `--watch` (ag-init step 7b) exited on `no registered lobby for …` written to **stderr**, which a Monitor does not surface — the receipt watch had never once been armed here. Registered, scaffolded, and the two existing receipts rowed under Filed elsewhere.
- **2026-08-30** — Filed `lobby-watch-exit-when-idle` into **dotfiles** (🔵) — the first ticket out through this repo's own ledger. `lobby --watch` never exits when no receipt is pending, contradicting its help and its docblock; step 7b arms it persistently on that promise. Nothing owed back here.
- **2026-08-30** — Filed `DashCardBadgePropIsDead` into **kol-ds-ui** (🔵) — four kol-dashboards cards accept a `badge` prop and none forward it to `CardHeader`, so it renders silently as nothing. Found while building `/insights`; that page keys severity off `icon` instead. Nothing owed back here.
- **2026-08-31** — Filed `ChessBoardInputAndVariantSeam` into **kol-ds-ui** (🔵) with a working prototype attached, not a guess: the package was symlinked in and drag + square a11y were built and verified against the live DS source first. The `dests` seam for 960/variants is left as a ruling request, because chess.js cannot express 960 castling at all.
- **2026-09-01** — Round 2 of the phone review: filed three more into **kol-ds-ui** (🔵 ×3): `ShellDrawerOnRight` (the drawer's open X travels to 65% across a 390 viewport — user rules the right side), `FullscreenOverlayCloseIdiom` (two close-X treatments one tap apart + the overlay's 12px corner inset aligns with nothing), `DashDetailWrapsWithoutLeading` (`.dash-detail` is line-height 1 and CardHeader hands it a wrapping subtitle). Same round, fixed here as consumers: time presets lg/primary, sheet headline cut, Cancel primary, insight cards 2x2→2x1 (the 496px row floor was the "so much space" report), master portraits into the roster.
- **2026-09-01** — Filed three into **kol-ds-ui** off the mobile field review (🔵 ×3): `ChessHeadingFontVarUndefined` (10 chess-pack rules reference a token the theme never defines — hero metrics/playback/chart titles fall to ui-sans), `ShellPagePadFixedOnMobile` (`--kol-shell-page-pad` flat 48px, 24.6% of a 390 viewport on gutters), `LogomarkInlineStyleLeak` (an inlined mark's `<style>` is document-global; presented as "the theme toggle doesn't flip"; consumer fixed with a styleless logomark twin the same evening).
- **2026-12-27**: `DocsPageScrapingAndDataset` filed from **kol-ds-ui** (🔵): a general Docs page on the scraping and the dataset, after the app moves here.
- **2026-12-28**: 🟢 `DocsPageScrapingAndDataset` closed: General is the first page of Docs, `src/docs/00-general.md`, its figures counted from the archive. Receipt returned to **kol-ds-ui** with one line owed there (the Users row of its Docs overview).
- **2026-12-28**: receipts brought in line. The five phone re-checks that rode "the next deploy" were of the old app's screens, which left on 2026-12-28 (`_local/retired/001-old-app/`): remainder none on the user's word ("everything else pending"). `ChessBoardInputAndVariantSeam` synced to closed (kol-chess 0.10.0), `lobby-watch-exit-when-idle` to retired in dotfiles, `ShellDrawerSideCorrection` given its row.
| 2026-12-31 | **`KolNames1231-chess` closed** → **kol-component@0.492.0**. EditorShell is ChassisEditor in Analysis, Play and Stats and in the two docs pages; the packages are kol-component 0.492.0, kol-shell 0.198.0, kol-icons 0.91.0, kol-framework 0.99.0. No other old or removed name was in use. Every screen opened in Chrome with 0 page errors. |
| 2026-12-31 | **`SignInWithTheOneAccount` closed** → **kol-chess-api@2026-12-31**. Chess signs in with the fxr account. A Worker, kol-chess-api at chess-api.kolkrabbi.io, passes sign-in, sign-out and /api/me to kol-fxr-api over a service binding and keeps the settings in its own D1, kol-chess, one row for each account. The app reads the browser first: it calls the server on open, at sign-in and when the page hides after a change. The user signed in with a real account on 2026-12-31 and the live database holds that account's row. |
