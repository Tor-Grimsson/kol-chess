/**
 * ChessEval: The engine's score, bar and lines.
 *
 * Unlabelled: whatever holds it (a tab, a window heading) names it. The header, once there is a score, is the score and depth; the bar fills white's share; each
 * line is its score and its moves. Draws what it is given: the engine and its formatting stay with the caller
 * (plan-2026-12-13-chess-ui-match 4.1).
 *
 * @param {string} [score]  the best line's score, formatted (`+0.4`, `#3`); unset, no header
 * @param {number} [depth]  the search depth, drawn `d18`
 * @param {number} [percent]  white's share of the bar, 0 to 100; unset, no bar
 * @param {Array<{score: string, moves: string}>} [lines]  the engine lines
 * @param {ReactNode} [note]  drawn between the bar and the lines (a move's class)
 * @param {ReactNode} [children]  drawn after the lines (the opening strip)
 */
export default function ChessEval({ score = null, depth = null, percent = null, lines = [], note = null, children, className = '' }) {
  return (
    <div className={`flex flex-col gap-3 ${className}`.trim()}>
      {score !== null && <div className="flex items-center justify-end gap-3">
        <div className="flex items-center gap-3">
          <span className="kol-mono-14 text-right">{score}</span>
          <span className="kol-mono-12 text-fg-64 w-10">{depth !== null ? `d${depth}` : ''}</span>
        </div>
      </div>}
      {percent !== null && (
        <div className="h-2 w-full overflow-hidden rounded-sm border border-fg-08 bg-oq-absolute-96">
          <div className="h-full bg-oq-absolute-inverse-96 transition-[width]" style={{ width: `${percent}%` }} />
        </div>
      )}
      {note}
      {lines.length > 0 && (
        <div className="flex flex-col gap-0.5">
          {lines.map((line, i) => (
            <div key={i} className="kol-mono-12 text-fg-64 truncate">
              <span className="inline-block w-12 text-right">{line.score}</span>
              <span className="ml-3">{line.moves}</span>
            </div>
          ))}
        </div>
      )}
      {children}
    </div>
  )
}
