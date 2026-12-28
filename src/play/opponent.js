import { spawnEngine } from '../brains/stockfish.js'

export const ELO_MIN = 1320
export const ELO_MAX = 3190

export const clampElo = (elo) => Math.max(ELO_MIN, Math.min(ELO_MAX, Math.round(elo)))

export const engineMove = (fen, { elo = 1600, movetime = 500, signal } = {}) =>
  new Promise((resolve, reject) => {
    let worker
    try {
      worker = spawnEngine()
    } catch (err) {
      reject(err)
      return
    }

    let settled = false
    const done = (value, err) => {
      if (settled) return
      settled = true
      worker.terminate()
      if (err) reject(err)
      else resolve(value)
    }

    const onAbort = () => done(null)
    signal?.addEventListener('abort', onAbort, { once: true })

    worker.onerror = (e) => done(null, new Error(e.message || 'engine worker failed'))

    worker.onmessage = ({ data }) => {
      const line = typeof data === 'string' ? data : data?.data
      if (typeof line !== 'string') return

      if (line === 'uciok') {
        worker.postMessage('setoption name UCI_LimitStrength value true')
        worker.postMessage(`setoption name UCI_Elo value ${clampElo(elo)}`)
        worker.postMessage('isready')
        return
      }
      if (line === 'readyok') {
        worker.postMessage(`position fen ${fen}`)
        worker.postMessage(`go movetime ${movetime}`)
        return
      }
      if (line.startsWith('bestmove')) {
        const uci = line.split(/\s+/)[1]
        done(!uci || uci === '(none)' ? null : uci)
      }
    }

    worker.postMessage('uci')
  })

export const uciToMove = (uci) =>
  uci && uci.length >= 4
    ? { from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined }
    : null
