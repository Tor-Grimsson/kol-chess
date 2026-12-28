import { Chess } from '../lib/rules.js'
import {
  parseInfoLine,
  winPctOfLine,
  moveAccuracies,
  gameAccuracy,
  classifyReviewMoves
} from '../engine/uci.js'
import { epdOf } from '../openings/openingBook.js'
import { spawnEngine } from './stockfish.js'

export const uciOfMove = (move) => {
  const eq = move.san.indexOf('=')
  const promotion = eq === -1 ? '' : move.san[eq + 1].toLowerCase()
  return `${move.from}${move.to}${promotion}`
}

const normalizeLine = (info, sideToMove) => ({
  cp: info.cp === null ? null : sideToMove === 'w' ? info.cp : -info.cp,
  mate: info.mate === null ? null : sideToMove === 'w' ? info.mate : -info.mate,
  pv: info.pv
})

const terminalLines = (fen) => {
  const chess = new Chess(fen)
  if (chess.isCheckmate()) return [{ cp: null, mate: chess.turn() === 'w' ? -1 : 1, pv: [] }]
  return [{ cp: 0, mate: null, pv: [] }]
}

export const runGameReview = (fens, { depth = 14, multipv = 2, onProgress, signal } = {}) =>
  new Promise((resolve, reject) => {
    const worker = spawnEngine()
    const positions = []
    let lines = []
    let index = 0

    const finish = (err, result) => {
      worker.terminate()
      if (err) reject(err)
      else resolve(result)
    }

    signal?.addEventListener('abort', () => finish(new Error('review cancelled')))

    const searchNext = () => {
      if (signal?.aborted) return
      if (index >= fens.length) {
        finish(null, positions)
        return
      }
      lines = []
      worker.postMessage(`position fen ${fens[index]}`)
      worker.postMessage(`go depth ${depth}`)
    }

    worker.onmessage = (event) => {
      const line = String(event.data)
      if (line === 'uciok') {
        worker.postMessage(`setoption name MultiPV value ${multipv}`)
        worker.postMessage('isready')
      } else if (line === 'readyok') {
        searchNext()
      } else if (line.startsWith('bestmove')) {
        const sideToMove = fens[index].split(' ')[1]
        const bestUci = line.split(/\s+/)[1]
        const collected = lines.filter(Boolean).map((info) => normalizeLine(info, sideToMove))
        positions.push({
          lines: collected.length ? collected : terminalLines(fens[index]),
          bestMove: bestUci && bestUci !== '(none)' ? bestUci : null
        })
        index += 1
        onProgress?.(index, fens.length)
        searchNext()
      } else {
        const info = parseInfoLine(line)
        if (info) lines[info.multipv - 1] = info
      }
    }
    worker.onerror = (event) => finish(event.error ?? new Error('engine worker failed'))

    worker.postMessage('uci')
  })

export const buildReview = (snapshots, positions, openingIndex) => {
  const fens = snapshots.map((s) => s.fen)
  const uciMoves = snapshots.slice(1).map((s) => uciOfMove(s.move))
  const inBook = fens.map((fen, i) => i > 0 && Boolean(openingIndex?.has(epdOf(fen))))

  const classifications = classifyReviewMoves(positions, uciMoves, fens, inBook)
  const winPcts = positions.map((p) => winPctOfLine(p.lines[0]))
  const accuracies = moveAccuracies(winPcts)

  const moves = snapshots.slice(1).map((s, i) => ({
    ply: s.ply,
    san: s.move.san,
    color: s.move.color,
    classification: classifications[i],
    accuracy: accuracies[i]
  }))

  const counts = { w: {}, b: {} }
  moves.forEach((m) => {
    counts[m.color][m.classification] = (counts[m.color][m.classification] ?? 0) + 1
  })

  return { accuracy: gameAccuracy(winPcts), moves, counts, winPcts }
}
