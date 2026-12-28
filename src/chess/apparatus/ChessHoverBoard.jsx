import { useEffect, useReducer } from 'react'
import ChessBoard from './ChessBoard.jsx'

const EDGE = 8
const PAD = 6
const POINT = 11

/**
 * ChessHoverBoard: A board shown over a pointed row. A position on a small board, in a white card whose point is at the row.
 *
 * The card stands still at the row's end: its right edge on the row's right edge, its point on its left edge at the row's
 * centre. One place for a whole list, so from row to row it moves only up and down. It stays 8 clear of the window's top
 * and foot, and the point stays level with the row when that moves the card. It is KOL's tooltip (`.kol-tooltip`,
 * `data-side`) with its own tokens: white in light and in dark, the point drawn, 6 round the board. It never takes the
 * pointer. The caller mounts it while a row is pointed at or focused.
 *
 * @param {string} [fen]  the position; none, the starting position
 * @param {Element|{top: number, right: number, height: number}} anchor  the row it shows, or its box in the window; an element is followed when the list scrolls
 * @param {number} [size=128]  the board's side; the card is 12 more
 * @param {'white'|'black'} [orientation='white']  the side at the foot
 * @param {string} [pieceSet]
 * @param {string} [boardTheme]
 */
export default function ChessHoverBoard({ fen, anchor, size = 128, orientation = 'white', pieceSet, boardTheme }) {
  const [, follow] = useReducer((n) => n + 1, 0)
  useEffect(() => {
    window.addEventListener('scroll', follow, true)
    window.addEventListener('resize', follow)
    return () => { window.removeEventListener('scroll', follow, true); window.removeEventListener('resize', follow) }
  }, [])
  const row = anchor.getBoundingClientRect?.() ?? anchor
  const side = size + PAD * 2
  const middle = row.top + row.height / 2
  const top = Math.max(EDGE, Math.min(middle - side / 2, window.innerHeight - EDGE - side))
  const point = Math.max(POINT, Math.min(middle - top, side - POINT))
  return (
    <div className="kol-tooltip fixed"
      data-side="right" style={{ left: row.right - side, top, '--kol-tip-point': `${point}px` }} data-hover-board>
      <div className="overflow-hidden rounded-[var(--kol-radius-4)]" style={{ width: size, height: size }} data-board-thumb>
        <ChessBoard fen={fen} size="fluid" orientation={orientation} pieceSet={pieceSet} boardTheme={boardTheme} coordinates="off" />
      </div>
    </div>
  )
}
