import { useEffect, useMemo, useState } from 'react'
import { Chess } from '../lib/rules.js'
import { Badge, Button, Divider, LabeledControlSection, Text } from '@kolkrabbi/kol-component'
import { ChessAutopsyRow } from '../chess/index.js'
import { autopsy } from './autopsy.js'

const getJson = (name) => fetch(`${import.meta.env.BASE_URL}books/${name}.json`).then((r) => { if (!r.ok) throw new Error(`${name}: HTTP ${r.status}`); return r.json() })

const RAIL_ROWS = 5

const RailLine = ({ l, open }) => {
  const [more, setMore] = useState(false)
  const nodes = more ? l.nodes : l.nodes.slice(0, RAIL_ROWS)
  return (
    <LabeledControlSection variant="editor" label={`${l.label}, as ${l.side}`} collapsible defaultOpen={open} key={String(open)}>
      <div className="flex flex-col gap-3">
        <Badges l={l} />
        <div>
          {nodes.map((n) => (
            <ChessAutopsyRow key={`${n.ply}-${n.san}`} moveNumber={n.moveNumber} san={n.san} mine={n.mine} betterSibling={n.betterSibling} games={n.games} scorePct={n.scorePct} drop={n.drop} />
          ))}
        </div>
        {l.nodes.length > RAIL_ROWS && (
          <Button variant="ghost" size="xs" onClick={() => setMore((v) => !v)}>{more ? 'Less' : 'More'}</Button>
        )}
      </div>
    </LabeledControlSection>
  )
}

const Badges = ({ l }) => l.worst && (
  <div className="flex flex-wrap gap-2">
    <Badge variant="warning" size="sm">
      Sharpest fall: {l.worst.moveNumber}.{l.worst.mine ? '' : '..'}
      {l.worst.san}, {l.worst.drop.toFixed(1)} pts
    </Badge>
    {l.missed.length > 0 && (
      <Badge variant="info" size="sm">
        {l.missed.length} point{l.missed.length === 1 ? '' : 's'} with a better move I
        already play
      </Badge>
    )}
  </div>
)

const inLine = (prefix, sans) => sans.length >= prefix.length && prefix.every((m, i) => sans[i] === m)

const OpeningAutopsy = ({ rail = false, sans = [] }) => {
  const [books, setBooks] = useState(null)
  const [err, setErr] = useState(null)

  useEffect(() => {
    let alive = true
    Promise.all([getJson('style-book'), getJson('reply-book')])
      .then(([book, reply]) => alive && setBooks({ book, reply }))
      .catch(() => alive && setErr('Books not built. Run scripts/build-style-book.mjs'))
    return () => {
      alive = false
    }
  }, [])

  const lines = useMemo(
    () => (books ? autopsy(Chess, books.book, books.reply) : null),
    [books]
  )

  const status = err ?? (lines ? null : 'Walking the lines…')
  if (status) return rail ? <Text as="p" variant="mono" ink="body">{status}</Text> : <p>{status}</p>

  if (rail) return lines.map((l) => <RailLine key={l.key} l={l} open={inLine(l.prefix, sans)} />)

  return lines.map((l) => (
    <section key={l.key}>
      <h3>{`${l.label}, as ${l.side}`}</h3>
      <p>{`The most-played road, ${l.prefix.join(' ')} onward. Score is my result in the games that reached each position; the arrow is how far it fell from the move before it.`}</p>
      <Badges l={l} />
      <Divider ink="oq" className="pt-3" />
      <div className="pt-2">
        {l.nodes.map((n) => (
          <ChessAutopsyRow key={`${n.ply}-${n.san}`} moveNumber={n.moveNumber} san={n.san} mine={n.mine} betterSibling={n.betterSibling} games={n.games} scorePct={n.scorePct} drop={n.drop} />
        ))}
      </div>
    </section>
  ))
}

export default OpeningAutopsy
