import { Chess } from '../lib/rules.js'

export const epdOf = (fen) => fen.split(' ').slice(0, 4).join(' ')

export const buildOpeningIndex = (tsv) => {
  const index = new Map()
  const chess = new Chess()
  for (const line of tsv.split('\n')) {
    if (!line) continue
    const [eco, name, pgn] = line.split('\t')
    if (!pgn) continue
    try {
      chess.loadPgn(pgn)
    } catch {
      continue
    }
    index.set(epdOf(chess.fen()), { eco, name })
  }
  return index
}

export const deepestOpening = (index, snapshots, upTo) => {
  let hit = null
  for (let i = 0; i <= upTo && i < snapshots.length; i++) {
    const entry = index.get(epdOf(snapshots[i].fen))
    if (entry) hit = { ...entry, ply: i }
  }
  return hit
}
