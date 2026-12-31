# KolNames1231-chess: four KOL parts and three icons have new names, 3 files here use an old one

**staged:** 2026-12-31, from a kol-ds-ui session
**Release:** kol-component 0.477.0, kol-shell 0.193.0, kol-icons 0.89.0, kol-framework 0.99.0 (all on npm)
**Change:** a rename in the files below, nothing else

## What changed in KOL
- `CatalogHome` is `ChassisHome` (kol-shell). `EditorShell` is `ChassisEditor`, `CollectionTable` is `CmsCollection`, `FileTable` is `FilesList` (kol-component). Same props, same look.
- The icons `home-nav`, `file-nav` and `folder-nav` are `home`, `file` and `folder` (kol-icons): one icon of each.
- The old names still resolve for this one release. They leave with the next one.
- Gone with no new name: `ProsePreview` and `SectionCardItem` (kol-component), `WebsiteFooter` (kol-framework). No file here was found using them; say so in the close if one does.

## The files here, counted 2026-12-31

| File | Old name and new |
|---|---|
| `src/screens/Analysis.jsx` | `EditorShell` is `ChassisEditor` |
| `src/screens/Play.jsx` | `EditorShell` is `ChassisEditor` |
| `src/screens/Stats.jsx` | `EditorShell` is `ChassisEditor` |

## Done when
- [x] The packages are on the versions above or later.
- [x] No file in this repo imports an old name from `@kolkrabbi/*`.

## ✅ RESOLUTION — 2026-12-31 · kol-component@0.492.0

EditorShell is ChassisEditor in Analysis, Play and Stats and in the two docs pages; the packages are kol-component 0.492.0, kol-shell 0.198.0, kol-icons 0.91.0, kol-framework 0.99.0. No other old or removed name was in use. Every screen opened in Chrome with 0 page errors.

**Remainder here:** none — kol-ds-ui none.

