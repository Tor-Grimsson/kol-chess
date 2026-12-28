import { Chess } from './rules.js'

const held = new Map()

export const finalFen = (pgn) => {
  if (!held.has(pgn)) held.set(pgn, read(pgn))
  return held.get(pgn)
}

const read = (pgn) => {
  try {
    const c = new Chess()
    c.loadPgn(pgn)
    return c.fen()
  } catch {
    return null
  }
}
