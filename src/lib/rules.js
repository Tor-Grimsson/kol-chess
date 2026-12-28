
import { Chess as Standard, normalizeMove, castlingSide } from 'chessops/chess'
import { setupPosition } from 'chessops/variant'
import { parseFen, makeFen, INITIAL_FEN } from 'chessops/fen'
import { makeSan, parseSan } from 'chessops/san'
import { chessgroundDests } from 'chessops/compat'
import { parseSquare, makeSquare, makeUci, parseUci, roleToChar, charToRole, kingCastlesTo } from 'chessops/util'
import { parsePgn, startingPosition } from 'chessops/pgn'

export { INITIAL_FEN }

const toShortColor = (c) => (c === 'white' ? 'w' : 'b')
const toShortRole = (r) => roleToChar(r)
const toLongRole = (c) => charToRole(c)

export const epdOf = (fen) => fen.split(' ').slice(0, 4).join(' ')

const PROMOTIONS = ['queen', 'rook', 'bishop', 'knight']

const isPromotion = (pos, from, to) => {
  const piece = pos.board.get(from)
  if (!piece || piece.role !== 'pawn') return false
  const rank = Math.floor(to / 8)
  return piece.color === 'white' ? rank === 7 : rank === 0
}

export class Chess {
  constructor(fen = INITIAL_FEN, { rules = 'chess' } = {}) {
    this._rules = rules
    this._history = []
    this.load(fen)
  }

  load(fen) {
    const setup = parseFen(fen).unwrap()
    this._pos =
      this._rules === 'chess'
        ? Standard.fromSetup(setup).unwrap()
        : setupPosition(this._rules, setup).unwrap()
    this._history = []
    return this
  }

  clone() {
    const next = Object.create(Chess.prototype)
    next._rules = this._rules
    next._pos = this._pos.clone()
    next._history = this._history.slice()
    return next
  }

  fen() {
    return makeFen(this._pos.toSetup())
  }

  epd() {
    return epdOf(this.fen())
  }

  turn() {
    return toShortColor(this._pos.turn)
  }

  isCheck() {
    return this._pos.isCheck()
  }

  isCheckmate() {
    return this._pos.isCheckmate()
  }

  isStalemate() {
    return this._pos.isStalemate()
  }

  isDraw() {
    return this._pos.isEnd() && !this._pos.isCheckmate()
  }

  isGameOver() {
    return this._pos.isEnd()
  }

  dests() {
    const raw = chessgroundDests(this._pos)
    const out = new Map()
    for (const [from, tos] of raw) {
      const fromSq = parseSquare(from)
      out.set(
        from,
        tos.map((to) => makeSquare(this._reportedTo({ from: fromSq, to: parseSquare(to) })))
      )
    }
    return out
  }

  _legal() {
    const out = []
    for (const [from, tos] of this._pos.allDests()) {
      for (const to of tos) {
        if (isPromotion(this._pos, from, to)) {
          for (const promotion of PROMOTIONS) out.push({ from, to, promotion })
        } else {
          out.push({ from, to })
        }
      }
    }
    return out
  }

  moves({ verbose = false } = {}) {
    const legal = this._legal()
    if (!verbose) return legal.map((m) => makeSan(this._pos, m))
    return legal.map((m) => this._describe(m))
  }

  _reportedTo(move) {
    const side = castlingSide(this._pos, move)
    if (!side) return move.to
    const lands = kingCastlesTo(this._pos.turn, side)
    const ambiguous = lands !== move.to && this._pos.dests(move.from).has(lands)
    return ambiguous ? move.to : lands
  }

  _describe(move) {
    const piece = this._pos.board.get(move.from)
    const captured = castlingSide(this._pos, move) ? undefined : this._pos.board.get(move.to)
    const to = this._reportedTo(move)
    return {
      from: makeSquare(move.from),
      to: makeSquare(to),
      promotion: move.promotion ? toShortRole(move.promotion) : undefined,
      san: makeSan(this._pos, move),
      color: toShortColor(this._pos.turn),
      piece: piece ? toShortRole(piece.role) : undefined,
      captured: captured ? toShortRole(captured.role) : undefined,
      lan: makeUci({ from: move.from, to, promotion: move.promotion })
    }
  }

  move(input) {
    const move = this._resolve(input)
    if (!move) throw new Error(`Invalid move: ${JSON.stringify(input)}`)
    const before = this.fen()
    const described = this._describe(move)
    this._pos.play(move)
    const entry = { ...described, before, after: this.fen() }
    this._history.push(entry)
    return entry
  }

  _resolve(input) {
    if (typeof input === 'string') {
      const san = parseSan(this._pos, input)
      if (san) return san
      const uci = parseUci(input)
      return uci ? this._verify(normalizeMove(this._pos, uci)) : undefined
    }
    if (!input || typeof input !== 'object') return undefined
    const from = parseSquare(input.from)
    const to = parseSquare(input.to)
    if (from === undefined || to === undefined) return undefined
    const move = { from, to }
    if (input.promotion) move.promotion = toLongRole(input.promotion)
    return this._verify(normalizeMove(this._pos, move))
  }

  _verify(move) {
    return this._pos.isLegal(move) ? move : undefined
  }

  history({ verbose = false } = {}) {
    return verbose ? this._history.slice() : this._history.map((m) => m.san)
  }

  undo() {
    if (!this._history.length) return null
    const entry = this._history[this._history.length - 1]
    const replay = this._history.slice(0, -1)
    this.load(entry.before)
    this._history = replay
    return entry
  }

  board() {
    const rows = []
    for (let rank = 7; rank >= 0; rank--) {
      const row = []
      for (let file = 0; file < 8; file++) {
        const square = rank * 8 + file
        const piece = this._pos.board.get(square)
        row.push(
          piece
            ? { square: makeSquare(square), type: toShortRole(piece.role), color: toShortColor(piece.color) }
            : null
        )
      }
      rows.push(row)
    }
    return rows
  }

  get(square) {
    const piece = this._pos.board.get(parseSquare(square))
    return piece ? { type: toShortRole(piece.role), color: toShortColor(piece.color) } : undefined
  }

  loadPgn(pgn) {
    const games = parsePgn(pgn)
    if (!games.length) throw new Error('No game in PGN')
    const game = games[0]
    if (!game.moves.children.length && !/\[\s*\w+\s+"/.test(pgn)) {
      throw new Error('Not a PGN')
    }
    this._headers = Object.fromEntries(game.headers)
    const start = startingPosition(game.headers)
    if (start.isErr) throw new Error('Unplayable starting position')
    this._pos = start.unwrap()
    this._rules = 'chess'
    this._history = []
    for (const node of game.moves.mainline()) {
      this.move(node.san)
      if (node.comments?.length) this._history[this._history.length - 1].comments = node.comments
    }
    return this
  }

  header() {
    return this._headers ?? {}
  }
}

export default Chess
