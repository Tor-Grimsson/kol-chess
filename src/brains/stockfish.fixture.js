import { Chess } from '../lib/rules.js'
import { materialDiff } from '../engine/uci.js'

const DEPTH = 12

export default class FixtureEngine {
  constructor() {
    this.onmessage = null
    this.onerror = null
    this.multipv = 1
    this.fen = null
    this.searching = false
    this.dead = false
  }

  emit(line) {
    setTimeout(() => {
      if (!this.dead) this.onmessage?.({ data: line })
    }, 0)
  }

  postMessage(cmd) {
    if (cmd === 'uci') this.emit('uciok')
    else if (cmd === 'isready') this.emit('readyok')
    else if (cmd.startsWith('setoption name MultiPV value ')) this.multipv = Number(cmd.split(' ').pop())
    else if (cmd.startsWith('position fen ')) this.fen = cmd.slice('position fen '.length)
    else if (cmd.startsWith('go')) this.search()
  }

  search() {
    const chess = new Chess(this.fen)
    const white = chess.turn() === 'w'
    const ranked = chess
      .moves({ verbose: true })
      .map((m) => {
        const after = new Chess(this.fen)
        after.move(m.lan)
        const diff = materialDiff(after.fen())
        return { uci: m.lan, cp: (white ? diff : -diff) * 100 }
      })
      .sort((a, b) => b.cp - a.cp)
    ranked.slice(0, this.multipv).forEach((m, i) => {
      this.emit(`info depth ${DEPTH} multipv ${i + 1} score cp ${m.cp} pv ${m.uci}`)
    })
    this.emit(`bestmove ${ranked[0]?.uci ?? '(none)'}`)
  }

  terminate() {
    this.dead = true
  }
}
