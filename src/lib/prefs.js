import { useSyncExternalStore } from 'react'

const KEY = 'kol-chess-prefs'
const DEFAULTS = { pieceSet: 'default', boardTheme: 'green-white', depth: 18, lines: 3, arrow: true, coordinates: 'inside', highlightLast: true, showLegal: true, year: 'any', band: 'any', engineElo: 1700, starred: [], names: {}, gamesView: 'grid', reviews: {}, boardRails: { left: true, right: false } }

const read = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    const kept = { ...DEFAULTS, ...stored, touched: stored ? stored.touched ?? 1 : 0 }
    for (const key of ['year', 'band']) if (!/\d/.test(kept[key])) kept[key] = 'any'
    return kept
  } catch {
    return { ...DEFAULTS, touched: 0 }
  }
}

let state = read()
const listeners = new Set()

const keep = (next) => {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
  }
  listeners.forEach((l) => l())
}

export const setPref = (key, value) => keep({ ...state, [key]: typeof value === 'function' ? value(state[key]) : value, touched: Date.now() })

/** For the account's copy (`cloud.js`): the preferences and when they last changed, 0 in a browser that has none. */
export const prefsCopy = () => {
  const { touched, ...prefs } = state
  return { touched, prefs }
}
export const adoptPrefs = (prefs, touched) => keep({ ...DEFAULTS, ...prefs, touched })
/** Two browsers' preferences as one: the account's values, with the stars, names and reviews of both. */
export const joinPrefs = (mine, theirs) => ({
  ...mine,
  ...theirs,
  starred: [...new Set([...(theirs.starred ?? []), ...(mine.starred ?? [])])],
  names: { ...mine.names, ...theirs.names },
  reviews: { ...mine.reviews, ...theirs.reviews },
})

const subscribe = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const prefOf = (key) => state[key]

export const usePrefs = () => useSyncExternalStore(subscribe, () => state)

export const toggleStar = (id) => setPref('starred', (list) => (list.includes(id) ? list.filter((x) => x !== id) : [id, ...list]))
