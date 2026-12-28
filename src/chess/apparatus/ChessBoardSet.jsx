/**
 * ChessBoardSet: The board with its players and panel. The board with a player bar over and under it and a panel beside it.
 *
 * One set, centred in whatever holds it: the board takes the height the two bars leave (or the width the panel
 * leaves, whichever is less), the panel is as tall as the whole set, from the top bar's top to the bottom bar's
 * bottom, and in a narrow holder the panel goes under the board. Between the board and the panel is a gutter; `side`
 * stands in it beside the top bar. A layout only: the board, the bars and the panel's three parts are the caller's
 * (plan-2026-12-25-chess-board-rail 12.1, 15.1; plan-2026-12-26-chess-board-panel 2.1, 2.3).
 *
 * @param {ReactNode} children  the board (`ChessBoard size="fluid"`)
 * @param {ReactNode} [top]     the bar over the board (the far side's player)
 * @param {ReactNode} [bottom]  the bar under the board (the near side's player)
 * @param {ReactNode} [side]    in the gutter beside the top bar (the board's settings button)
 * @param {ReactNode} [head]    the panel's fixed top (its tabs), edge to edge
 * @param {ReactNode} [panel]   the panel's body, which scrolls
 * @param {ReactNode} [foot]    the panel's fixed foot (the move controls), rows the panel's full width
 * @param {string} [className]
 */
export default function ChessBoardSet({ children, top = null, bottom = null, side = null, head = null, panel = null, foot = null, className = '' }) {
  return (
    <div className={`chess-set ${className}`.trim()} data-chess-set>
      <div className="chess-set__grid">
        <div className="chess-set__bar [grid-area:top] flex min-w-0 items-center">{top}</div>
        {side && <div className="[grid-area:side] flex items-center justify-center" data-set-side>{side}</div>}
        <div className="chess-set__board [grid-area:board] min-w-0" data-set-board>{children}</div>
        <div className="chess-set__bar [grid-area:bottom] flex min-w-0 items-center">{bottom}</div>
        <div className="[grid-area:panel] flex min-h-0 min-w-0 flex-col overflow-hidden rounded-[var(--kol-radius-4)] bg-surface-secondary" data-set-panel>
          {head && <div className="shrink-0">{head}</div>}
          <div className="min-h-0 flex-1 overflow-y-auto">{panel}</div>
          {foot && <div className="flex shrink-0 flex-col gap-2 p-2">{foot}</div>}
        </div>
      </div>
    </div>
  )
}
