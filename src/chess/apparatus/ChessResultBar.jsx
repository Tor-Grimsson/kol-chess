import { ProportionBar } from '@kolkrabbi/kol-dashboards'

const RESULTS = ['win', 'draw', 'loss']

const wholeSharesSummingTo100 = (counts) => {
  const played = counts.win + counts.draw + counts.loss
  const parts = RESULTS.map((id) => {
    const exact = (counts[id] / (played || 1)) * 100
    return { id, value: Math.floor(exact), rest: exact % 1 }
  })
  const short = played ? 100 - parts.reduce((n, p) => n + p.value, 0) : 0
  const first = [...parts].sort((a, b) => b.rest - a.rest).slice(0, short)
  return parts.map(({ id, value }) => ({ id, value: value + (first.some((f) => f.id === id) ? 1 : 0) }))
}

/**
 * ChessResultBar: Wins, draws and losses as one bar. Wins, draws and losses as one bar, the count of games over it.
 *
 * kol-dashboards' `ProportionBar variant="labelled"` in the three result colours (`--chess-result-win`, `-draw` and
 * `-loss` in chess.css, each with its `-ink`). The percents are whole and sum to 100. Lifted from apps/chess
 * (plan-2026-12-26-chess-phone-and-parts 2.3).
 *
 * @param {number} win
 * @param {number} draw
 * @param {number} loss
 * @param {string} label  the line over the bar
 * @param {number} [count]  the games, after `label`; the three counts' sum when left out
 * @param {{win: string, draw: string, loss: string}} labels  the word in each part
 */
export default function ChessResultBar({ win = 0, draw = 0, loss = 0, label, count = win + draw + loss, labels }) {
  return (
    <ProportionBar variant="labelled" label={label} count={count.toLocaleString()}
      segments={wholeSharesSummingTo100({ win, draw, loss }).map(({ id, value }) => ({ value, label: labels[id], color: `var(--chess-result-${id})`, ink: `var(--chess-result-${id}-ink)` }))} />
  )
}
