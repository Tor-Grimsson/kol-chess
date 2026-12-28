import { Avatar } from '@kolkrabbi/kol-component'
import ChessPiece from '../ChessPiece.jsx'
import ChessClock from './ChessClock.jsx'

const PIECE = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen' }
const ORDER = ['q', 'r', 'b', 'n', 'p']

/**
 * ChessPlayerBar: One player's row over or under the board.
 *
 * The player's picture (a square as tall as the clock, plan-2026-12-26-chess-fourth-pass 1.1), name and a quiet detail (a rating) with the pieces this player has taken under them, then whatever
 * the caller puts before the clock, then the clock, which ends the bar; no time, no clock
 * (plan-2026-12-25-chess-board-rail 12.1, 11.2; plan-2026-12-25-chess-second-pass 1.5).
 *
 * @param {string} name  the player
 * @param {string} [detail]  a quiet word after the name (the rating)
 * @param {string} [time]  the clock's figure, formatted; none, no clock
 * @param {string[]} [captured]  the pieces this player has taken, as letters (`p`, `n`, `b`, `r`, `q`)
 * @param {'white'|'black'} [capturedColor='white']  the colour of the taken pieces
 * @param {string} [pieceSet]  the piece set the taken pieces are drawn in
 * @param {boolean} [active=false]  this player is to move
 * @param {boolean} [low=false]  the time is short
 * @param {ReactNode} [end]  before the clock (a status)
 * @param {string} [className]
 */
export default function ChessPlayerBar({ name, detail = '', time = null, active = false, low = false, end = null, captured = [], capturedColor = 'white', pieceSet, className = '' }) {
  const initial = String(name ?? '').trim().slice(0, 2).toUpperCase()
  const taken = [...captured].filter((piece) => PIECE[piece]).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b))
  return (
    <div className={`flex h-full w-full min-w-0 items-center gap-3 ${className}`.trim()} data-player-bar>
      <span className="flex shrink-0" data-player-picture><Avatar initial={initial} size="md" square className="in-data-[density=phone]:h-12 in-data-[density=phone]:w-12" /></span>
      <span className="flex min-w-0 flex-col justify-center">
        <span className="flex min-w-0 items-baseline gap-3">
          <span className="kol-ui-title min-w-0 truncate text-fg-96">{name}</span>
          {detail && <span className="kol-ui-value shrink-0 text-fg-48">{detail}</span>}
        </span>
        {taken.length > 0 && (
          <span className="flex h-3.5 items-center" data-captured>
            {taken.map((piece, i) => <ChessPiece key={i} piece={PIECE[piece]} color={capturedColor} size="14px" pieceSet={pieceSet} />)}
          </span>
        )}
      </span>
      <span className="ml-auto flex h-full shrink-0 items-center gap-2">
        {end}
        {time !== null && <ChessClock time={time} active={active} low={low} />}
      </span>
    </div>
  )
}
