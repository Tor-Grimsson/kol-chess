import { Button, Menu, TabsRow } from '@kolkrabbi/kol-component'
import ChessBoardSet from './ChessBoardSet.jsx'

/**
 * ChessDeskSet: The board set laid out for a desk. The board's set at a desk, wired: the two player bars, the board, and the panel with its cells on top,
 * its body, its foot and a row of small actions under it.
 *
 * Every board screen draws this one, so the board, the bars and the panel stand in the same place on each
 * (plan-2026-12-26-chess-board-panel 2.0). The gear that opens the board's settings ends the actions row
 * (plan-2026-12-26-chess-fifth-pass 1.2); the first section under the cells draws no top line. The phone's form is
 * ChessPhoneSet. Lifted from apps/chess (plan-2026-12-26-chess-phone-and-parts 2.1).
 *
 * @param {ReactNode} top · bottom  the two player bars
 * @param {Array}     cells         `[{ value, label, icon }]`, the panel's cells
 * @param {string}    cell          the lit cell
 * @param {Function}  onCell        `(value) => void`
 * @param {ReactNode} [sub]         the row under the cells (a second row of tabs)
 * @param {ReactNode} panel         the panel's body, which scrolls
 * @param {ReactNode} foot          the panel's fixed foot, over the actions row
 * @param {ReactNode} [actions]     small actions at the row's left
 * @param {ReactNode} [actionsEnd]  small actions at the row's right, before the gear
 * @param {Array}     [settings]    the gear's menu, as Menu's `items` (`[{ group, value, onChange, rows }]`); none, no gear
 * @param {string}    [region='board']  the screen's region name
 * @param {ReactNode} children      the board
 */
export default function ChessDeskSet({ top, bottom, cells, cell, onCell, sub = null, panel, foot, actions = null, actionsEnd = null, settings = null, region = 'board', children }) {
  const gear = settings && (
    <Menu align="end" aria-label="Board settings"
      trigger={({ open, props }) => <Button {...props} iconOnly="gear" aria-label="Board settings" aria-expanded={open} data-board-gear />}
      items={settings} />
  )
  return (
    <div className="h-full select-none p-6" data-b-region={region}>
      <ChessBoardSet top={top} bottom={bottom}
        head={<><TabsRow variant="cell" tabs={cells} value={cell} onChange={onCell} />{sub}</>}
        panel={<div className="contents [&>.kol-section--rail:first-child]:before:hidden [&>*:first-child>.kol-section--rail:first-child]:before:hidden">{panel}</div>}
        foot={(
          <>
            {foot}
            <div className="flex select-none items-center gap-1" data-foot-actions>
              {actions}
              <span className="ml-auto flex items-center gap-1">{actionsEnd}{gear}</span>
            </div>
          </>
        )}>
        {children}
      </ChessBoardSet>
    </div>
  )
}
