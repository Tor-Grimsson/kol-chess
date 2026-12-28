import React from 'react'
import { Button } from '@kolkrabbi/kol-component'

const sidelineMoveLabel = (line, index) => {
  const ply = line.parentPly + 1 + index
  const moveNumber = Math.ceil(ply / 2)
  if (ply % 2 === 1) return `${moveNumber}.${line.moves[index].san}`
  if (index === 0) return `${moveNumber}...${line.moves[index].san}`
  return line.moves[index].san
}

const SidelineRow = ({ line, activeSideline, onSelectSidelineMove }) => (
  <div className="mx-4 flex flex-wrap items-center gap-x-1 border-l border-oq-08 pl-3">
    <span className="kol-mono-12 text-fg-48">(</span>
    {line.moves.map((move, index) => (
      <Button
        key={`${line.id}-${index}`}
        variant={(activeSideline?.id === line.id && activeSideline?.index === index) ? 'primary' : 'ghost'}
        size="xs"
        className="chess-notation-sideline"
        aria-current={(activeSideline?.id === line.id && activeSideline?.index === index) ? 'true' : undefined}
        onClick={() => onSelectSidelineMove(line.id, index)}
      >
        {sidelineMoveLabel(line, index)}
      </Button>
    ))}
    <span className="kol-mono-12 text-fg-48">)</span>
  </div>
)

/**
 * NotationPanel: The game's moves, a row a move pair.
 *
 * Rows at the rail's row height, every second one on a ground, edge to edge of whatever holds the list: the number,
 * White's move, Black's move. The move you are on is lit; a side line hangs under the pair it leaves from
 * (plan-2026-12-26-chess-board-panel 4.1, read off chess.com's Moves list).
 *
 * @param {Array}    notationPairs  `[{ moveNumber, white: { san, ply }, black }]`
 * @param {number}   [activePly=0]  the move you are on
 * @param {Function} [onSelectPly]  `(ply) => void`, a move is pressed
 * @param {boolean}  [isLoading=false]
 * @param {Array}    [sidelines]    the side lines, each `{ id, parentPly, moves }`
 * @param {Object}   [activeSideline]  `{ id, index }`, the side line move you are on
 * @param {Function} [onSelectSidelineMove]  `(id, index) => void`
 * @param {Function} [decorate]     `(move) => ReactNode`, a mark after a move
 */
const NotationPanel = ({
  notationPairs = [],
  activePly = 0,
  onSelectPly = () => {},
  isLoading = false,
  sidelines = [],
  activeSideline = null,
  onSelectSidelineMove = () => {},
  decorate = null
}) => {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-2 px-4 py-2 text-fg-48">
        <div className="h-3 bg-oq-04 rounded animate-pulse" />
        <div className="h-3 bg-oq-04 rounded animate-pulse" />
        <div className="h-3 bg-oq-04 rounded animate-pulse" />
      </div>
    )
  }

  if (!notationPairs.length && !sidelines.length) {
    return (
      <div className="flex flex-col" data-notation>
        <div data-notation-row className="grid h-(--kol-rail-row-h) shrink-0 grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-3 px-4">
          <span className="kol-mono-12 text-fg-48">1.</span>
        </div>
      </div>
    )
  }

  const sidelinesForPair = (moveNumber) =>
    sidelines.filter((line) => Math.ceil((line.parentPly + 1) / 2) === moveNumber)
  const lastMoveNumber = notationPairs.length
  const trailingSidelines = sidelines.filter(
    (line) => Math.ceil((line.parentPly + 1) / 2) > lastMoveNumber
  )

  return (
    <div className="flex flex-col" data-notation>
      {notationPairs.map((pair, i) => {
        const isWhiteActive = pair.white?.ply === activePly && !activeSideline
        const isBlackActive = pair.black?.ply === activePly && !activeSideline

        return (
          <React.Fragment key={pair.moveNumber}>
            <div data-notation-row className={`grid h-(--kol-rail-row-h) shrink-0 grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-3 px-4 ${i % 2 ? 'bg-(--chess-row-alt)' : ''}`}>
            <span className="kol-mono-12 text-fg-64">
              {pair.moveNumber}.
            </span>
            <Button
              variant={isWhiteActive ? 'primary' : 'ghost'}
              size="xs"
              className="w-full min-w-0 justify-start gap-1.5"
              disabled={!pair.white}
              aria-current={isWhiteActive ? 'true' : undefined}
              onClick={() => pair.white && onSelectPly(pair.white.ply)}
            >
              {pair.white?.san}
              {pair.white && decorate?.(pair.white)}
            </Button>
            <Button
              variant={isBlackActive ? 'primary' : 'ghost'}
              size="xs"
              className="w-full min-w-0 justify-start gap-1.5"
              disabled={!pair.black}
              aria-current={isBlackActive ? 'true' : undefined}
              onClick={() => pair.black && onSelectPly(pair.black.ply)}
            >
              {pair.black?.san}
              {pair.black && decorate?.(pair.black)}
            </Button>
            </div>
            {sidelinesForPair(pair.moveNumber).map((line) => (
              <SidelineRow
                key={line.id}
                line={line}
                activeSideline={activeSideline}
                onSelectSidelineMove={onSelectSidelineMove}
              />
            ))}
          </React.Fragment>
        )
      })}
      {trailingSidelines.map((line) => (
        <SidelineRow
          key={line.id}
          line={line}
          activeSideline={activeSideline}
          onSelectSidelineMove={onSelectSidelineMove}
        />
      ))}
    </div>
  )
}

export default NotationPanel
