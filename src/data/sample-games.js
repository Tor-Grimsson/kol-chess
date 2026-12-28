import { manifest, monthlySummary, sampleGames as firstDay } from './lightweight.js'
import { sampleArchive } from './sample-archive.js'
import { LIVE } from '../brains/mode.js'

const CDN_BASE = 'https://b2.kolkrabbi.io/website/data-library/chess-data'

const sampleGames = [...firstDay, ...sampleArchive]

export const getManifest = () => manifest
export const getMonthlySummary = () => monthlySummary
export const getSampleGames = () => sampleGames

let gameMetaCache = null

export const getGameMeta = () => {
  throw new Error('[chess-data] getGameMeta() is deprecated and disabled. Use loadMonthGames(month) for progressive loading instead.')
}

const fetchFullDataset = async () => {
  if (!LIVE) return sampleGames
  if (gameMetaCache) return gameMetaCache
  try {
    const response = await fetch(`${CDN_BASE}/generated/index.js`)
    const text = await response.text()
    const startMarker = 'export const gameMeta = ['
    const startIdx = text.indexOf(startMarker)
    if (startIdx === -1) {
      console.warn('[chess-data] Could not find gameMeta in CDN response')
      return []
    }
    const arrayStart = startIdx + startMarker.length - 1
    const nextExport = text.indexOf('\nexport const', arrayStart)
    let jsonText
    if (nextExport !== -1) {
      jsonText = text.slice(arrayStart, nextExport).trim()
      const lastBracket = jsonText.lastIndexOf(']')
      if (lastBracket !== -1) {
        jsonText = jsonText.slice(0, lastBracket + 1)
      }
    } else {
      jsonText = text.slice(arrayStart).trim().replace(/;?\s*$/, '')
    }
    gameMetaCache = JSON.parse(jsonText)
    return gameMetaCache
  } catch (err) {
    console.warn('[chess-data] Failed to fetch full dataset from CDN', err)
    return []
  }
}

let dataset = null

/** Every game of the archive, read once; a read that came back empty is tried again next time. */
export const loadFullDataset = () => {
  dataset ??= fetchFullDataset().then((games) => { if (!games.length) dataset = null; return games })
  return dataset
}

let byUrl = null

/** A game by its address on chess.com, from the archive once it is read, else from the samples. */
export const getGameByUrl = (url) => {
  const games = gameMetaCache ?? sampleGames
  if (byUrl?.games !== games) byUrl = { games, map: new Map(games.map((g) => [g.url, g])) }
  return byUrl.map.get(url)
}

const pgnMonths = new Map()

/** The archive's index holds no moves: they lie in one file a month. Puts a game's moves on it, each month read once. */
export const loadPgn = async (game) => {
  if (!game || game.pgn || !game.month) return game
  if (!pgnMonths.has(game.month)) {
    pgnMonths.set(game.month, loadMonthlyPgn(game.month).then((held) => { if (!held) pgnMonths.delete(game.month); return held }))
  }
  const pgn = (await pgnMonths.get(game.month))?.[game.id]
  if (pgn) game.pgn = pgn
  return game
}

export const loadMonthGames = async (month) => {
  try {
    const gameMeta = await fetchFullDataset()
    return gameMeta.filter((game) => game.month === month)
  } catch (err) {
    console.warn(`[chess-data] Failed to load games for month: ${month}`, err)
    return []
  }
}

export const getRandomMonth = () => {
  const months = monthlySummary.map(entry => entry.month).filter(Boolean)
  return months[Math.floor(Math.random() * months.length)]
}

export const findGamesByMonth = (month) => {
  console.warn('[chess-data] findGamesByMonth() is deprecated. Use loadMonthGames() instead.')
  const gameMeta = getGameMeta()
  return gameMeta.filter((game) => game.month === month)
}

export const findGameById = (id) => {
  console.warn('[chess-data] findGameById() is deprecated. Use async version instead.')
  const gameMeta = getGameMeta()
  return gameMeta.find((game) => game.id === id)
}

export const findGameByIdAsync = async (id) => {
  const sampleMatch = sampleGames.find((game) => game.id === id)
  if (sampleMatch) return sampleMatch

  const gameMeta = await fetchFullDataset()
  return gameMeta.find((game) => game.id === id)
}

export const getGameMonthByIdAsync = async (id) => {
  const game = await findGameByIdAsync(id)
  return game?.month ?? null
}

export const getGameMonthById = (id) => {
  const sampleMatch = sampleGames.find((game) => game.id === id)
  if (sampleMatch) return sampleMatch.month ?? null

  console.warn('[chess-data] getGameMonthById() cannot find game without loading all data. Use getGameMonthByIdAsync() instead.')
  return null
}

export const getGamePgnById = (id) => {
  console.warn('[chess-data] getGamePgnById() is deprecated. Use getGamePgnByIdAsync() instead.')
  const sampleMatch = sampleGames.find((game) => game.id === id && Boolean(game?.pgn))
  if (sampleMatch) return sampleMatch.pgn
  return null
}

export const loadMonthlyPgn = async (month) => {
  if (!LIVE) return Object.fromEntries(sampleGames.filter((g) => g.month === month).map((g) => [g.id, g.pgn]))
  try {
    const response = await fetch(`${CDN_BASE}/pgn/by-month/${month}.json`)
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    return await response.json()
  } catch (err) {
    console.warn(`[chess-data] Failed to load PGN data for month: ${month}`, err)
    return null
  }
}

export const getGamePgnByIdAsync = async (id, month = null) => {
  const sampleMatch = sampleGames.find((game) => game.id === id && Boolean(game?.pgn))
  if (sampleMatch) return sampleMatch.pgn

  const gameMonth = month || await getGameMonthByIdAsync(id)
  if (!gameMonth) return null

  const monthlyData = await loadMonthlyPgn(gameMonth)
  if (!monthlyData) return null

  return monthlyData[id] ?? null
}
