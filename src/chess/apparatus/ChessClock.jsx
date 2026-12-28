/**
 * ChessClock: One side's clock.
 *
 * A box of one fixed width with the time as the caller formats it, in tabular figures at its right. `active` lights the
 * box while that side is to move and the other stays quiet; `low` turns the figure to the warning colour (the caller
 * decides when, under 20 seconds by house rule); a game with no time limit hands in its mark (`∞`). The width and
 * height are read off chess.com's clock beside its board (136 by the bar's 40)
 * (plan-2026-12-13-chess-ui-match 4.1, plan-2026-12-25-chess-board-rail 11.2, plan-2026-12-26-chess-board-panel 2.2).
 *
 * @param {string} time  the time left, formatted (`4:59`, `0:09.4`, `∞`)
 * @param {boolean} [active=false]  this side's clock is running
 * @param {boolean} [low=false]  the time is short
 * @param {string} [className]
 */
export default function ChessClock({ time, active = false, low = false, className = '' }) {
  return (
    <span
      data-clock
      data-active={active ? '' : undefined}
      data-low={low ? '' : undefined}
      className={`flex h-full w-[136px] in-data-[density=phone]:w-28 shrink-0 items-center justify-end rounded-[var(--kol-radius-4)] px-3 text-[22px] leading-7 font-medium tabular-nums ${
        active ? 'bg-fg-96 text-surface-primary' : 'bg-surface-secondary text-fg-64'
      } ${low ? (active ? 'bg-[color:var(--ui-warning)]' : 'text-[color:var(--ui-warning)]') : ''} ${className}`.trim()}
    >
      {time}
    </span>
  )
}
