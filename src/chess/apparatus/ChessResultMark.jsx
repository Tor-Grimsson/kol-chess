import { Badge } from '@kolkrabbi/kol-component'

const MARK = { win: ['success', 'plus', 'Win'], loss: ['error', 'minus', 'Loss'], draw: ['secondary', 'equal', 'Draw'] }

/**
 * ChessResultMark: a result as one small square. Plus on green for a win, minus on red for a loss, equals on grey for a draw.
 *
 * @param {'win'|'draw'|'loss'} result  which one; anything else draws nothing
 */
export default function ChessResultMark({ result }) {
  const [tone, icon, word] = MARK[result] ?? []
  if (!word) return null
  return <Badge variant={tone} size="sm" icon={icon} role="img" aria-label={word} className="size-5 shrink-0 justify-center p-0!" data-result-mark={result} />
}
