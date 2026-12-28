import { Badge } from '@kolkrabbi/kol-component'

const BADGE_VARIANT = {
  brilliant: 'success',
  great: 'success',
  best: 'success',
  excellent: 'secondary',
  good: 'secondary',
  book: 'outline',
  forced: 'outline',
  inaccuracy: 'info',
  mistake: 'warning',
  blunder: 'critical'
}

const COUNT_ORDER = ['brilliant', 'great', 'best', 'excellent', 'good', 'book', 'inaccuracy', 'mistake', 'blunder']

const formatAccuracy = (value) => (value === null ? 'None' : value.toFixed(1))

/**
 * ChessReviewSummary: A game review's accuracy and move counts.
 *
 * Unlabelled: whatever holds it (a tab, a window heading) names it. The header, once reviewed, is each side's accuracy; below it one badge per move class with
 * white's and black's count, in the order brilliant to blunder, a class neither side played left out
 * (plan-2026-12-13-chess-ui-match 4.1).
 *
 * @param {{white: number|null, black: number|null}} [accuracy]  unset, no accuracy
 * @param {{w: object, b: object}} [counts]  per side, the count per class; unset, no badges
 * @param {ReactNode} [children]  drawn between the header and the badges (progress, a message)
 */
export default function ChessReviewSummary({ accuracy = null, counts = null, children, className = '' }) {
  return (
    <div className={`flex flex-col gap-2 ${className}`.trim()}>
      {accuracy && <div className="flex items-center justify-end gap-3">
        <span className="kol-mono-14">
          White {formatAccuracy(accuracy.white)}, Black{' '}
          {formatAccuracy(accuracy.black)}
        </span>
      </div>}
      {children}
      {counts && (
        <div className="flex flex-wrap gap-1">
          {COUNT_ORDER.filter((c) => (counts.w[c] ?? 0) + (counts.b[c] ?? 0) > 0).map((c) => (
            <Badge key={c} variant={BADGE_VARIANT[c]} size="sm">
              {c} {counts.w[c] ?? 0}–{counts.b[c] ?? 0}
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}
