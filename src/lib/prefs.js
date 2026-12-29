import { useSyncExternalStore } from 'react'

const KEY = 'kol-chess-prefs'
const DEFAULTS = { pieceSet: 'default', boardTheme: 'green-white', depth: 18, lines: 3, arrow: true, coordinates: 'inside', highlightLast: true, showLegal: true, year: 'any', band: 'any', engineElo: 1700, starred: [], names: {}, gamesView: 'grid', reviews: {}, boardRails: { left: true, right: false } }

const read = () => {
  try {
    const kept = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
    for (const key of ['year', 'band']) if (!/\d/.test(kept[key])) kept[key] = 'any'
    return kept
  } catch {
    return DEFAULTS
  }
}

let state = read()
const listeners = new Set()

export const setPref = (key, value) => {
  state = { ...state, [key]: typeof value === 'function' ? value(state[key]) : value }
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
  }
  listeners.forEach((l) => l())
}

const subscribe = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const prefOf = (key) => state[key]

export const usePrefs = () => useSyncExternalStore(subscribe, () => state)

export const toggleStar = (id) => setPref('starred', (list) => (list.includes(id) ? list.filter((x) => x !== id) : [id, ...list]))
