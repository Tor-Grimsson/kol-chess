
const BOOK_URL = (key) => `${import.meta.env.BASE_URL}books/${key === 'me' ? 'style-book' : key}.json`

const PORTRAIT = (key) => `${import.meta.env.BASE_URL}masters/${key}.webp`

export const OPPONENTS = [
  { key: 'me', label: 'Me, Biskupstunga', note: '27,200 chess.com games', rated: true, portrait: PORTRAIT('me') },
  { key: 'fischer', label: 'Bobby Fischer', note: '827 games, 1.e4 by test', rated: false, portrait: PORTRAIT('fischer') },
  { key: 'tal', label: 'Mikhail Tal', note: '2,431 games, the attack', rated: false, portrait: PORTRAIT('tal') },
  { key: 'capablanca', label: 'José Raúl Capablanca', note: '597 games, the machine', rated: false, portrait: PORTRAIT('capablanca') },
  { key: 'alekhine', label: 'Alexander Alekhine', note: '1,654 games', rated: false, portrait: PORTRAIT('alekhine') },
  { key: 'petrosian', label: 'Tigran Petrosian', note: '1,893 games, iron prophylaxis', rated: false, portrait: PORTRAIT('petrosian') },
  { key: 'botvinnik', label: 'Mikhail Botvinnik', note: '891 games, the patriarch', rated: false, portrait: PORTRAIT('botvinnik') },
  { key: 'keres', label: 'Paul Keres', note: '1,571 games', rated: false, portrait: PORTRAIT('keres') },
  { key: 'larsen', label: 'Bent Larsen', note: '2,268 games, 1.c4 and worse', rated: false, portrait: PORTRAIT('larsen') },
  { key: 'olafsson', label: 'Friðrik Ólafsson', note: "892 games, Iceland's first GM", rated: false, portrait: PORTRAIT('olafsson') },
  { key: 'engine', label: 'Engine only', note: 'no book, Stockfish at the set Elo', rated: true }
]

export const findOpponent = (key) => OPPONENTS.find((o) => o.key === key) ?? OPPONENTS[0]

export const initialsOf = (label) => {
  const clean = label.replace(/\s*,.*$/, '').trim()
  if (clean.toLowerCase() === 'me') return 'ME'
  const words = clean.split(/\s+/).filter(Boolean)
  if (words.length === 1) return clean.slice(0, 2).toUpperCase()
  return ((words[0]?.[0] ?? '') + (words[words.length - 1]?.[0] ?? '')).toUpperCase()
}

const cache = new Map()

export const loadBook = async (key) => {
  if (key === 'engine') return null
  if (cache.has(key)) return cache.get(key)
  const res = await fetch(BOOK_URL(key))
  if (!res.ok) throw new Error(`book ${key}: HTTP ${res.status}`)
  const book = await res.json()
  cache.set(key, book)
  return book
}
