import { useLocation, useNavigate } from 'react-router-dom'
import { useSearch } from '@kolkrabbi/kol-component'
import { createSearch } from '@kolkrabbi/kol-search'
import { dateOf, openingOf } from './games.js'
import { queueGame } from './gameHandoff.js'
import { setPref, usePrefs } from './prefs.js'

export const RESULT_LABEL = { win: 'Win', loss: 'Loss', draw: 'Draw' }
const cap = (s) => (s ? `${s[0].toUpperCase()}${s.slice(1)}` : s)
const by = (key) => (a, b) => String(a[key] ?? '').localeCompare(String(b[key] ?? ''), undefined, { numeric: true })

const models = new WeakMap()
const NONE = []
/** chess's search over the games it holds: the games, newest first, and the players in them. */
export function chessSearch(list) {
  const games = list ?? NONE
  if (models.has(games)) return models.get(games)
  const items = [...games].sort((a, b) => (b.endTime ?? 0) - (a.endTime ?? 0)).map((g) => ({
    id: g.id, title: g.opponent?.username ?? 'Unknown', by: g.opponent?.username, result: g.playerResult, colour: g.playerColor, time: g.timeClass,
    opening: openingOf(g), month: g.month, date: dateOf(g), keywords: [openingOf(g), g.player?.username].filter(Boolean), icon: 'chess-pawn', game: g,
  }))
  const players = new Map()
  for (const i of items) { const p = players.get(i.by); if (p) p.games += 1; else if (i.by) players.set(i.by, { id: i.by, title: i.by, by: i.by, games: 1, date: i.date, icon: 'user' }) }
  const model = createSearch({
    given: 'Newest',
    types: [{ id: 'games', label: 'Games', icon: 'chess-pawn', items }, { id: 'players', label: 'Players', icon: 'user', items: [...players.values()] }],
    filters: [
      { id: 'by', label: 'By', all: 'All players', hint: 'Filter by player', field: 'by' },
      { id: 'result', label: 'Result', all: 'All results', hint: 'Filter by result', field: 'result', values: [{ value: 'win', label: 'Wins' }, { value: 'loss', label: 'Losses' }, { value: 'draw', label: 'Draws' }] },
      { id: 'colour', label: 'Colour', all: 'All colours', hint: 'Filter by your colour', field: 'colour', labelOf: cap },
      { id: 'time', label: 'Time class', all: 'All time classes', hint: 'Filter by time control', field: 'time' },
      { id: 'opening', label: 'Opening', all: 'All openings', hint: 'Filter by opening', field: 'opening' },
      { id: 'month', label: 'Month', all: 'All months', hint: 'Filter by month', field: 'month' },
    ],
    sorts: [{ id: 'date', label: 'Date', by: by('date'), orders: [['desc', 'Newest first'], ['asc', 'Oldest first']] }, { id: 'opponent', label: 'Opponent', by: by('title') }, { id: 'opening', label: 'Opening', by: by('opening') }],
  })
  models.set(games, model)
  return model
}

export function useChessSearch(games, path) {
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const { searches = [] } = usePrefs()
  const model = chessSearch(games)
  const at = path('games')
  const open = (item) => {
    if (item.game) { queueGame(item.game); navigate(path('analysis')) } else navigate(`${at}?by=${encodeURIComponent(item.by)}`)
  }
  const find = useSearch(model, {
    recent: model.types[0].items,
    address: { read: () => (pathname === at ? search.slice(1) : ''), write: (text, { replace }) => navigate({ pathname: at, search: text ? `?${text}` : '' }, { replace }) },
    keep: { read: () => searches, write: (next) => setPref('searches', next) },
    row: (item) => ({ name: item.title, tile: { name: item.icon }, folder: item.game ? `${RESULT_LABEL[item.result] ?? item.result}, ${item.time}` : `${item.games} ${item.games === 1 ? 'game' : 'games'}`, edited: item.game ? item.date : '', onOpen: () => open(item) }),
  })
  return { find, openItem: open }
}
