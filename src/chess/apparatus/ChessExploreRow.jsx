import { ButtonBase, Text } from '@kolkrabbi/kol-component'
import { ProportionBar } from '@kolkrabbi/kol-dashboards'

/**
 * ChessExploreRow: One move played from a position. One move played from a position, with how often and how well.
 *
 * The move, the games it was played in, its score as a bar and as a percent. A press plays it
 * (plan-2026-12-26-chess-phone-and-parts 1.3, 4.2). The caller lists the moves. An opening's road is `ChessAutopsyRow`.
 *
 * @param {string}   san       the move
 * @param {number}   games     the games it was played in
 * @param {number}   scorePct  the player's score with it, in percent
 * @param {Function} [onClick]  the row is pressed
 * @param {boolean}  [flush=false]  on a phone, no side inset: what holds the row has the margin
 * @param {string}   [className]
 */
export default function ChessExploreRow({ san, games, scorePct, onClick, flush = false, className = '', ...rest }) {
  return (
    <ButtonBase {...rest} onClick={onClick} data-explore-move={san}
      className={`grid grid-cols-[3.5rem_3.5rem_1fr_2.5rem] in-data-[density=phone]:grid-cols-[3.5rem_3.5rem_1fr_3rem] items-center gap-2 rounded px-1 py-1.5 text-left ${flush ? 'in-data-[density=phone]:px-0' : 'in-data-[density=phone]:px-(--kol-phone-margin)'} ${className}`.trim()}>
      <Text variant="value" ink="scream">{san}</Text>
      <Text variant="value" ink="body" className="text-right" data-explore-count>{games.toLocaleString('en')}</Text>
      <ProportionBar segments={[{ value: scorePct, label: 'Score' }, { value: 100 - scorePct, label: 'Rest' }]} />
      <Text variant="value" ink="meta" className="text-right">{scorePct.toFixed(0)}%</Text>
    </ButtonBase>
  )
}
