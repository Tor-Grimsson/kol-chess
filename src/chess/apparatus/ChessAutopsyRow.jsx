const pctClass = (v) => (v >= 55 ? 'text-fg-96' : v <= 45 ? 'text-fg-48' : 'text-fg-64')

/**
 * ChessAutopsyRow: One move on an opening's most-played road.
 *
 * Move number, the move (bold when it is the player's own), games, score and the fall from the move before, with the
 * better move on a line of its own under the move when one scored higher; it fits a Rail's width (plan-2026-12-13-chess-ui-match 4.1). The caller walks the lines.
 *
 * @param {number} moveNumber
 * @param {string} san  the move
 * @param {boolean} [mine]  the player's own move; the others draw muted
 * @param {{san: string, scorePct: number, games: number}} [betterSibling]  a better move already played here
 * @param {number} games  games that reached the position
 * @param {number} scorePct  the player's score there, in percent
 * @param {number} [drop]  how far the score fell from the move before; shown under -0.5
 */
export default function ChessAutopsyRow({ moveNumber, san, mine = false, betterSibling = null, games, scorePct, drop = 0, className = '' }) {
  return (
    <div
      className={`grid grid-cols-[1.5rem_minmax(0,1fr)_2.75rem_2.75rem_2.75rem] items-baseline gap-x-1.5 gap-y-0.5 py-1 ${
        mine ? '' : 'text-fg-48'
      } ${className}`.trim()}
    >
      <span className="kol-mono-12 text-fg-48 text-right">{moveNumber}.</span>
      <span className="kol-mono-12 truncate">{mine ? <strong>{san}</strong> : san}</span>
      <span className="kol-mono-12 text-fg-48">{games.toLocaleString()}g</span>
      <span className={`kol-mono-12 ${pctClass(scorePct)}`}>{scorePct.toFixed(1)}%</span>
      <span className="kol-mono-12 text-fg-48">
        {drop < -0.5 ? `↓${drop.toFixed(1)}` : ''}
      </span>
      {betterSibling && (
        <span className="kol-mono-12 text-fg-64 col-span-4 col-start-2">
          {betterSibling.san} scored {betterSibling.scorePct.toFixed(0)}% over{' '}
          {betterSibling.games}
        </span>
      )}
    </div>
  )
}
