import { IconLoader } from '@kolkrabbi/kol-icons'
import ChessBoard from './ChessBoard.jsx'
import ChessGameCardFull from './ChessGameCardFull.jsx'

/* taxonomy-ok: organism, chess's own parts for a phone: the moves strip, the time tiles, a game's card, a rating's tile */

const SANS = 'font-[family-name:var(--kol-font-family-sans)]'
const LINE_1 = 'text-(length:--kol-phone-text-1) leading-(--kol-phone-text-1-lh)'
const LINE_2 = 'text-(length:--kol-phone-text-2) leading-(--kol-phone-text-2-lh)'
const W1 = 'font-(--kol-phone-weight)'
const W2 = 'font-(--kol-phone-weight-strong)'

const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }
const thumbSvg = (fen, light, dark) => {
  const rows = (fen ?? '8/8/8/8/8/8/8/8').split(' ')[0].split('/')
  let out = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8">'
  rows.forEach((row, y) => {
    let x = 0
    for (const ch of row) {
      const n = /\d/.test(ch) ? Number(ch) : 1
      for (let i = 0; i < n; i++) out += `<rect x="${x + i}" y="${y}" width="1" height="1" fill="${(x + i + y) % 2 ? dark : light}"/>`
      if (!/\d/.test(ch)) {
        const white = ch === ch.toUpperCase()
        out += `<text x="${x + 0.5}" y="${y + 0.8}" font-size="0.9" text-anchor="middle" fill="${white ? '#ffffff' : '#000000'}" stroke="${white ? '#000000' : 'none'}" stroke-width="0.04">${GLYPH[ch.toLowerCase()]}</text>`
      }
      x += n
    }
  })
  return `${out}</svg>`
}

/**
 * ChessBoardThumb: A position as one small picture. A position as one small picture: cheap enough for a list of hundreds.
 *
 * @param {string} [fen]
 * @param {string} [light='#ffffff'] · [dark='#0a682a']  the squares
 * @param {string} [className]  its size
 */
export function ChessBoardThumb({ fen, light = '#ffffff', dark = '#0a682a', className = 'size-11' }) {
  return <img alt="" data-board-thumb data-type-free className={`block shrink-0 rounded-(--kol-radius-4) ${className}`} src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(thumbSvg(fen, light, dark))}`} />
}

/**
 * ChessGameCard: A game as a card with its board. A game as a card in a strip: its board, then the opponent and how it went (his phone-home picture:
 * the board 160 square).
 *
 * With `full` it is a row of an archive (plan-2026-12-27-games-cards 3.1): the last position's board 128 square at the left, the
 * time control, both players with white first, the score, the date, and under a line the opening, the moves and how it ended.
 * What is not given is not drawn. Under 576 wide it is 136 high, the board 112 with
 * the fields beside it, and draws no Review button and no accuracy.
 *
 * @param {boolean}  [full=false]  the archive's row, with the props under `full` below
 * @param {string}   fen
 * @param {string}   [title]  the opponent
 * @param {string}   [sub]    the result and when
 * @param {Function} onClick  opens the game
 * @param {'white'|'black'} [orientation='white']  the side at the board's foot
 * @param {string}   [pieceSet]
 * @param {string}   [boardTheme]
 * @param {string}   [timeIcon]  `full`: the speed's icon, `TIME_CLASS_ICON[speed]`
 * @param {string}   [time]      `full`: the time control in words, `3 min`
 * @param {{name: string, rating: number, change: number}} [white]  `full`: the player of the white pieces; no `change`, none drawn
 * @param {{name: string, rating: number, change: number}} [black]  `full`: the player of the black pieces
 * @param {Array}    [score]     `full`: white's points, then black's
 * @param {'win'|'draw'|'loss'} [result]  `full`: the mark beside the score, from the archive owner's side
 * @param {string}   [date]      `full`
 * @param {string}   [opening]   `full`: its name
 * @param {string}   [moves]     `full`: the count in words, `66 moves`
 * @param {string}   [ending]    `full`: how it ended, `Checkmate`
 * @param {{white: number, black: number}} [accuracy]  `full`: the review's two numbers, in place of the Review button
 * @param {Function} [onReview]  `full`: draws the Review button while there is no `accuracy`
 * @param {boolean}  [starred]   `full`
 * @param {Function} [onStar]    `full`: draws the star
 * @param {Function} [onSettings]  `full`: draws the gear
 */
export function ChessGameCard({ full = false, fen, title, sub, onClick, orientation = 'white', pieceSet, boardTheme, ...rest }) {
  if (full) return <ChessGameCardFull fen={fen} onClick={onClick} orientation={orientation} pieceSet={pieceSet} boardTheme={boardTheme} {...rest} />
  return (
    <button type="button" onClick={onClick} data-game-card {...rest} className={`flex w-40 shrink-0 flex-col gap-2 text-left outline-none active:opacity-70 ${SANS}`}>
      <span className="block size-40" data-board-thumb data-type-free><ChessBoard fen={fen ?? undefined} size="fluid" orientation={orientation} pieceSet={pieceSet} boardTheme={boardTheme} coordinates="off" /></span>
      <span className="flex min-w-0 flex-col">
        <span className={`truncate ${LINE_1} ${W2} text-surface-on-primary`}>{title}</span>
        {sub && <span className={`truncate ${LINE_2} ${W1} text-oq-64`}>{sub}</span>}
      </span>
    </button>
  )
}

/**
 * ChessGameCell: A game in a table's first column. A game in the first column of a phone's table: its board, the opponent over the opening.
 *
 * @param {string} fen
 * @param {string} title
 * @param {string} [sub]
 */
export function ChessGameCell({ fen, title, sub }) {
  return (
    <span className="flex min-w-0 items-center gap-3" data-game-cell>
      <ChessBoardThumb fen={fen} />
      <span className="flex min-w-0 flex-col">
        <span className={`truncate ${LINE_1} ${W1} text-surface-on-primary`}>{title}</span>
        {sub && <span className={`truncate ${LINE_2} ${W1} text-oq-64`}>{sub}</span>}
      </span>
    </span>
  )
}

/**
 * ChessRatingTile: A rating as a tile. A rating as a tile: the time class's icon, the number, the class (his phone-home picture: 112 by
 * 100).
 *
 * @param {string}   icon
 * @param {ReactNode} value
 * @param {string}   label
 * @param {Function} [onClick]
 */
export function ChessRatingTile({ icon, value, label, onClick }) {
  return (
    <button type="button" onClick={onClick} data-rating-tile className={`flex h-[100px] w-28 shrink-0 flex-col items-center justify-center gap-1 rounded-(--kol-phone-ctl-radius) bg-(--kol-ui-field) outline-none active:opacity-70 ${SANS}`}>
      <IconLoader name={icon} variant="solid" size={24} className="text-surface-on-primary" />
      <span className={`${LINE_1} ${W2} text-surface-on-primary tabular-nums`}>{value}</span>
      <span className={`${LINE_2} ${W1} text-oq-64 capitalize`}>{label}</span>
    </button>
  )
}

/** The icon of a time class, the same wherever one is named. */
export const TIME_CLASS_ICON = { bullet: 'fast-forward-solid', blitz: 'bolt-solid', rapid: 'clock-solid', classical: 'hourglass-solid', daily: 'clock-solid', unlimited: 'hourglass-solid' }

/**
 * ChessTimeGrid: The time controls to pick from. The time controls to pick from, grouped by class: the class with its icon, then its controls as
 * tiles three across, the picked one outlined (his phone-choose-time picture: tiles 126 by 50, 8 apart).
 *
 * @param {Array}    groups    `[{ klass, label, controls: [{ id, label? }] }]`
 * @param {string}   value     the picked control's id
 * @param {Function} onChange  `(id)`
 */
export function ChessTimeGrid({ groups = [], value, onChange }) {
  return (
    <div role="radiogroup" aria-label="Time control" data-density="phone" data-time-grid className={`flex flex-col gap-6 ${SANS}`}>
      {groups.map((g) => (
        <div key={g.klass} className="flex flex-col gap-3" data-time-class>
          <span className={`flex h-5 items-center gap-2 ${LINE_2} ${W2} text-oq-64`}><IconLoader name={TIME_CLASS_ICON[g.klass] ?? 'clock'} variant="solid" size={16} />{g.label}</span>
          <div className="grid grid-cols-3 gap-2">
            {g.controls.map((c) => {
              const on = c.id === value
              return (
                <button key={c.id} type="button" role="radio" aria-checked={on} onClick={() => onChange?.(c.id)} data-time-tile data-control={c.id}
                  className={`flex h-[50px] items-center justify-center rounded-(--kol-phone-ctl-radius) border-2 bg-(--kol-ui-field) outline-none active:opacity-80 ${LINE_1} ${W2} text-surface-on-primary ${on ? 'border-accent-primary' : 'border-transparent'}`}>
                  {c.label ?? c.id}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
