/**
 * ChessPanelRow: One row of the board's panel. A fixed row of the board set's panel, with a line under it.
 *
 * What stands over the move list and does not belong to it: the engine's switch, the position's name, the setup tools
 * (plan-2026-12-26-chess-phone-and-parts 4.2). 40 high with its things in a line, or as tall as they are with `stacked`.
 *
 * @param {boolean}   [stacked=false]  its things under each other, 16 in from every edge
 * @param {ReactNode} children
 * @param {string}    [className]
 */
export default function ChessPanelRow({ stacked = false, children, className = '', ...rest }) {
  return (
    <div {...rest} className={`flex gap-2 border-b border-(--kol-ui-line) ${stacked ? 'flex-col p-4' : 'h-10 shrink-0 items-center px-4'} ${className}`.trim()}>
      {children}
    </div>
  )
}
