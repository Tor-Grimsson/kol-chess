import { useEffect, useState } from 'react'
import { useChessControls, ChessEval, ChessOpeningStrip } from '../chess/index.js'
import { Badge } from '@kolkrabbi/kol-component'
import { useEngineState } from './EngineContext'
import { toWhiteCp, uciToSan } from './uci'
import { loadOpeningIndex } from '../openings/openings'
import { deepestOpening, epdOf } from '../openings/openingBook'

const CLASSIFICATION_VARIANT = { blunder: 'critical', mistake: 'warning', inaccuracy: 'info' }

const formatEval = (line, sideToMove) => {
  if (line.mate !== null) {
    const mate = sideToMove === 'w' ? line.mate : -line.mate
    return `#${mate}`
  }
  const pawns = toWhiteCp(line, sideToMove) / 100
  return `${pawns > 0 ? '+' : ''}${pawns.toFixed(1)}`
}

export const OpeningStrip = () => {
  const { snapshots, moveIndex } = useChessControls()
  const [index, setIndex] = useState(null)
  const fen = snapshots[moveIndex]?.fen ?? null

  useEffect(() => {
    loadOpeningIndex().then(setIndex)
  }, [])

  if (!index || !fen) return null
  const opening = deepestOpening(index, snapshots, moveIndex)
  const inBook = index.has(epdOf(fen))
  const bookText =
    moveIndex === 0
      ? 'start position'
      : inBook
        ? 'in book'
        : opening
          ? `novelty land, left named theory at move ${Math.ceil((opening.ply + 1) / 2)}`
          : 'out of book'

  return <ChessOpeningStrip eco={opening?.eco} name={opening?.name ?? null} status={bookText} />
}

export const EngineTab = ({ active = false, opening = true }) => {
  const { engineOn, setEngineOn, snapshot, fen, sideToMove, live, best, classification, barPct } = useEngineState()

  useEffect(() => {
    if (active) setEngineOn(true)
  }, [active, setEngineOn])

  return (
    <ChessEval
      score={engineOn ? (best ? formatEval(best, sideToMove) : '…') : null}
      depth={engineOn && live ? live.depth : null}
      percent={engineOn ? barPct : null}
      lines={engineOn && live ? live.lines.map((line) => ({ score: formatEval(line, sideToMove), moves: uciToSan(fen, line.pv).join(' ') })) : []}
      note={engineOn && classification && snapshot?.move?.san && (
        <div>
          <Badge variant={CLASSIFICATION_VARIANT[classification]} size="sm">
            {snapshot.move.san} {classification}
          </Badge>
        </div>
      )}
    >
      {opening && <OpeningStrip />}
    </ChessEval>
  )
}
