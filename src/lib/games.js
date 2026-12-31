import { useEffect, useMemo, useState } from 'react'
import { loadFullDataset, loadPgn } from '../data/sample-games.js'
import { controlLabel } from '../play/timeControls.js'
import { prefOf } from './prefs.js'

export const ALL = 'all'
export const NO_FILTER = { result: ALL, colour: ALL, timeClass: ALL, month: ALL, from: ALL, to: ALL, days: ALL, rated: false }

/** A game's name: the one he gave it, else its two players. */
/** The games whose name or opening holds the words, all of them with no words. */
export const matchGames = (games, words) => {
  const q = words.trim().toLowerCase()
  return q ? games.filter((g) => `${titleOf(g)} ${g.opponent?.username ?? ''} ${openingOf(g) ?? ''}`.toLowerCase().includes(q)) : games
}

export const titleOf = (game) => prefOf('names')[game?.id] ?? (game?.player ? `${game.player.username} vs ${game.opponent?.username}` : game?.id?.replace(/^opening:/, '') ?? 'Untitled')

export const openingOf = (game) => {
  const slug = game?.eco ? String(game.eco).split('/openings/')[1] : null
  return slug ? slug.replace(/-/g, ' ') : ''
}

export const dateOf = (game) => (game?.endTime ? new Date(game.endTime * 1000).toISOString().slice(0, 10) : game?.month ?? '')

/** Where a game was played: against a bot, by the day, or live. Every game is one of the three. */
export const kindOf = (game) => (/\/game\/computer/.test(game?.url ?? '') ? 'bot' : game?.timeClass === 'daily' ? 'daily' : 'live')

/** A game's time control in words: `3 min`, `3 + 2`, `3 days`. */
export const timeOf = (game) => {
  const said = String(game?.timeControl ?? '')
  if (said.includes('/')) {
    const days = Number(said.split('/')[1]) / 86400
    return `${days} ${days === 1 ? 'day' : 'days'}`
  }
  const [base, inc = 0] = said.split('+').map(Number)
  return base ? controlLabel({ base, inc }) : game?.timeClass
}

const ENDINGS = { time: 'Timeout', insufficient: 'Insufficient material', other: 'Draw' }

/** How a game ended, in a word: `Checkmate`, `Timeout`. */
export const endingOf = (game) => {
  const how = game?.terminationCategory?.split('-').slice(1).join(' ')
  return how ? ENDINGS[how] ?? `${how[0].toUpperCase()}${how.slice(1)}` : undefined
}

/** `dateOf` in words, for a card: `Oct 21, 2025`. */
export const dayOf = (game) => (game?.endTime ? new Date(game.endTime * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : dateOf(game))

export const yearOf = (game) => dateOf(game).slice(0, 4)

const moveText = (pgn) => (pgn ?? '').replace(/^\[.*\]\s*$/gm, '').replace(/\{[^}]*\}/g, '').replace(/\d+\.{3}\s*/g, '').replace(/\s+/g, ' ').trim()

export const movesOf = (pgn) => Number(moveText(pgn).match(/\d+\.(?=\s*[a-zA-Z])/g)?.at(-1)?.slice(0, -1) ?? 0)

export const firstMovesOf = (pgn, count = 3) => moveText(pgn).replace(/\s*(1-0|0-1|1\/2-1\/2|\*)$/, '').split(/\s+(?=\d+\.)/).slice(0, count).join(' ')

/** The newest game's time less `days`; the games end where the archive does, so the days count back from there. */
const sinceOf = (games, days) => games.reduce((max, g) => Math.max(max, g.endTime ?? 0), 0) - days * 86400

export const filterGames = (games, f) => {
  const since = f.days && f.days !== ALL ? sinceOf(games, Number(f.days)) : null
  return games.filter((g) =>
    (f.result === ALL || g.playerResult === f.result)
    && (f.colour === ALL || g.playerColor === f.colour)
    && (f.timeClass === ALL || g.timeClass === f.timeClass)
    && (f.month === ALL || g.month === f.month)
    && (f.from === ALL || g.month >= f.from)
    && (f.to === ALL || g.month <= f.to)
    && (since == null || (g.endTime ?? 0) >= since)
    && (!f.rated || g.rated))
}

export const facetsOf = (games) => ({
  months: [...new Set(games.map((g) => g.month).filter(Boolean))].sort(),
  timeClasses: [...new Set(games.map((g) => g.timeClass).filter(Boolean))],
})

export const useGames = () => {
  const [games, setGames] = useState(null)
  const [error, setError] = useState(null)
  useEffect(() => {
    let alive = true
    loadFullDataset()
      .then((data) => {
        if (!alive) return
        if (!data?.length) setError('Dataset came back empty. CDN unreachable?')
        else setGames(data)
      })
      .catch((err) => alive && setError(err.message))
    return () => { alive = false }
  }, [])
  return { games, error }
}

/** A game's moves: at once when it holds them, else when its month has come from the archive. */
export const usePgn = (game) => {
  const [, redraw] = useState(0)
  useEffect(() => {
    if (!game || game.pgn) return undefined
    let alive = true
    loadPgn(game).then(() => alive && redraw((n) => n + 1))
    return () => { alive = false }
  }, [game])
  return game?.pgn
}

export const useFiltered = (games, filter) => useMemo(() => (games ? filterGames(games, filter) : null), [games, filter])

export const downloadPgn = async (games, name = 'games.pgn') => {
  await Promise.all((games ?? []).map(loadPgn))
  const url = URL.createObjectURL(new Blob([(games ?? []).map((g) => g.pgn).filter(Boolean).join('\n\n')], { type: 'application/x-chess-pgn' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  a.click()
  URL.revokeObjectURL(url)
}
