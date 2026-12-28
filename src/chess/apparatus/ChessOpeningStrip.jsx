/**
 * ChessOpeningStrip: The opening's name and where play stands.
 *
 * One line: the ECO code and name when the position has one, then the status the caller words (`in book`,
 * `out of book`). The opening lookup stays with the caller (plan-2026-12-13-chess-ui-match 4.1).
 *
 * @param {string} [eco]  the ECO code
 * @param {string} [name]  the opening's name; unset, only the status
 * @param {string} status  where play stands
 */
export default function ChessOpeningStrip({ eco = '', name = null, status, className = '' }) {
  return (
    <div className={`kol-mono-12 text-fg-64 truncate ${className}`.trim()}>
      {name && (
        <span>
          {eco} {name}
        </span>
      )}
      {name && <span>, </span>}
      <span>{status}</span>
    </div>
  )
}
