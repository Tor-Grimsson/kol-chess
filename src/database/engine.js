import { SCHEMA, getDb, runQuery } from '../brains/duck.js'
import { openingOf } from '../lib/games.js'

const COLUMNS = SCHEMA.map(([name, type]) => ({ name, type }))

export const engine = {
  name: 'DuckDB-WASM',
  listTables: async () => { await getDb(); return [{ name: 'games', schema: 'main' }] },
  describeTable: async () => COLUMNS,
  runQuery,
}

export const SUGGESTED = [
  {
    title: 'Win rate by color',
    sql: `SELECT color,
       count(*) AS games,
       round(100.0 * count(*) FILTER (WHERE result = 'win') / count(*), 1) AS win_pct
FROM games
GROUP BY color`,
  },
  {
    title: 'Most-played opponents',
    sql: `SELECT opponent,
       count(*) AS games,
       count(*) FILTER (WHERE result = 'win') AS wins,
       max(opponent_rating) AS best_rating
FROM games
GROUP BY opponent
ORDER BY games DESC
LIMIT 15`,
  },
  {
    title: 'Games per year',
    sql: `SELECT substr(month, 1, 4) AS year,
       count(*) AS games,
       round(100.0 * count(*) FILTER (WHERE result = 'win') / count(*), 1) AS win_pct
FROM games
GROUP BY year
ORDER BY year`,
  },
  {
    title: 'Blitz rating march',
    sql: `SELECT month, max(player_rating) AS peak
FROM games
WHERE time_class = 'blitz' AND rated
GROUP BY month
ORDER BY month`,
  },
]

export const drawCell = (value) => {
  if (typeof value !== 'string' || !value.startsWith('https://www.chess.com/')) return undefined
  if (value.includes('/openings/')) return { text: openingOf({ eco: value }), href: value }
  return value.includes('/game/') ? { text: `Game ${value.split('/').pop()}`, href: value } : undefined
}
