/**
 * ChessPhoneSet: The phone's board between its two players. The board on a phone, between its two players.
 *
 * The board runs edge to edge and is as wide as the screen, less when the screen is short. What is left over is
 * shared by the two player rows, each centred in its half (his phone-game and phone-analysis pictures:
 * docs/documentation/10-products/05-chess/04-phone-measures.md). It never scrolls and takes no bar of its own: the
 * title bar, the moves strip and the foot bar are the screen's.
 *
 * @param {ReactNode} top · bottom  the two player rows (ChessPlayerBar)
 * @param {ReactNode} children      the board, `size="fluid"`
 * @param {string}    [className]
 */
/** ChessPhoneBoard: The board alone on a phone. The board alone on a phone, edge to edge, for a screen that lists under it. */
export function ChessPhoneBoard({ children }) {
  return <div data-density="phone" className="chess-set__board aspect-square w-full shrink-0 select-none" data-set-board data-bleed>{children}</div>
}

export default function ChessPhoneSet({ top = null, bottom = null, children, className = '' }) {
  const row = 'flex min-h-16 flex-1 items-center px-(--kol-phone-margin)'
  return (
    <div data-density="phone" className={`chess-phone-set flex h-full w-full flex-col select-none [container-type:size] ${className}`.trim()} data-chess-phone-set>
      <div className={row} data-set-top><div className="h-[50px] w-full min-w-0">{top}</div></div>
      <div className="chess-set__board mx-auto aspect-square shrink-0" style={{ width: 'min(100cqw, calc(100cqh - 128px))' }} data-set-board data-bleed>{children}</div>
      <div className={row} data-set-bottom><div className="h-[50px] w-full min-w-0">{bottom}</div></div>
    </div>
  )
}
