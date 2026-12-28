import { ChessResultBar } from '../chess/index.js'
import { RESULT_LABEL } from '../lib/search.js'
import { computeTotals } from '../stats/aggregate'

/** One bar of wins, draws and losses over the games listed under it. */
export default function GameFields({ games }) {
  const totals = computeTotals(games)
  return (
    <div className="shrink-0 px-[34px] pt-5 max-md:px-0 max-md:pt-0" data-game-fields>
      {games.length > 0 && (
        <div data-result-bar><ChessResultBar label="Total Games" {...totals} count={totals.games} labels={RESULT_LABEL} /></div>
      )}
    </div>
  )
}
