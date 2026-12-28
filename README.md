# kol-chess

A chess app over 27,200 chess.com games: play a bot trained on them, replay and review any game with Stockfish, question them in SQL, read them as statistics and insights. It all runs in the browser; the games come from a CDN and there is no server.

React, Vite, Tailwind CSS and the KOL design system (`@kolkrabbi/*`, from npm).

## Run it

```bash
pnpm install
pnpm dev
```

It stands on http://localhost:5219. The dev server also answers on the machine's network address, for a phone on the same wifi.

```bash
pnpm test
```

| Command | Does |
|---|---|
| `pnpm dev` | the app on port 5219 |
| `pnpm test` | the unit tests (`src/**/*.test.js`) |
| `pnpm build` | the site, into `dist/` |
| `pnpm preview` | serves `dist/` |
| `pnpm lint` | oxlint |

## Where things are

| Folder | Holds |
|---|---|
| `src/` | the app, with the chess parts in `src/chess/`; the map is in [docs/documentation/01-architecture](docs/documentation/01-architecture/INDEX.md) |
| `public/` | the opening books, the bot's model, the engine, the portraits, the fonts, the icons, the share picture |
| `scripts/` | what builds the books |
| `train/` | the Python that trains the bot and writes `public/models/` |
| `tools/` | the phone checks |
| `docs/` | the documentation; start at [docs/INDEX.md](docs/INDEX.md) |

Without a network, set `LIVE` to `false` in `src/brains/mode.js`: the engine, the model, the database and the games then answer from samples kept in `src/`.
