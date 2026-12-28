import { Button, FullscreenOverlay } from '@kolkrabbi/kol-component'
import GameArchiveTable from './GameArchiveTable.jsx'

/**
 * GameArchiveOverlay: The window that opens a game. The game archive over the board, to load a game from.
 *
 * `GameArchiveTable` in an Overlay that scrolls, with its own Close; Escape and a press outside close it too
 * (plan-2026-12-26-chess-phone-and-parts 4.2).
 *
 * @param {boolean}  open
 * @param {Function} onClose
 * @param {Object}   chessData   the games, as GameArchiveTable takes them
 * @param {Function} onGameLoad  `(game) => void`, a game is picked
 */
export default function GameArchiveOverlay({ open, onClose, chessData, onGameLoad }) {
  return (
    <FullscreenOverlay open={open} onClose={onClose} closeButton={false}>
      <div className="max-h-[88dvh] w-[min(1100px,calc(100vw-48px))] overflow-y-auto rounded bg-surface-primary p-4 md:p-6">
        <div className="-mr-2 -mt-1 mb-2 flex items-center justify-end gap-2">
          <Button variant="ghost" size="xs" iconLeft="x" onClick={onClose}>
            Close
          </Button>
        </div>
        <GameArchiveTable chessData={chessData} onGameLoad={onGameLoad} />
      </div>
    </FullscreenOverlay>
  )
}
