import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { DatabaseScreen } from '@kolkrabbi/kol-database'
import { PhoneCaption, PhoneCard, PhoneListRow, PhonePage, PhoneTable, PhoneValueRow, PhoneWindowRail } from '@kolkrabbi/kol-shell'
import { getGameByUrl } from '../data/sample-games.js'
import { queueGame } from '../lib/gameHandoff'
import { DOCS, HOW_TOS } from '../docs/pages.js'
import { SCREENS, useFrame } from '../screens/Frame.jsx'
import GameRow, { GameBoard } from '../screens/GameRow.jsx'
import { SUGGESTED, drawCell, engine } from './engine.js'

const gameOf = (row) => row.url && getGameByUrl(row.url)

const peekRow = (row) => {
  const game = gameOf(row)
  return game && <div className="flex flex-col gap-4"><GameRow game={game} /><GameBoard game={game} /></div>
}

const READS = [{ title: 'games', sql: 'SELECT * FROM games ORDER BY played_at DESC LIMIT 200' }, ...SUGGESTED]
const wordsOf = (value, type = '') => {
  if (value == null) return ''
  if (/TIMESTAMP|DATE/i.test(type)) return new Date(Number(value)).toISOString().slice(0, 10)
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  return drawCell(value)?.text ?? String(value)
}

/**
 * DatabasePhone: The database on a phone: it reads. One row picks the table or a ready query, and its rows stand in a
 * dense table whose first column holds its place while the rest scroll sideways (his ESPN game log and draft recap
 * pictures). There is no editor on a phone.
 *
 * @param {Function} onRow  `(row) => void`, a row is pressed
 * @param {object}   [run]  `{ sql }`, a how-to's query, read first
 */
function DatabasePhone({ onRow, run }) {
  const reads = run ? [{ title: run.sql, sql: run.sql }, ...READS] : READS
  const [at, setAt] = useState(0)
  const [picking, setPicking] = useState(false)
  const [read, setRead] = useState({})
  useEffect(() => {
    let live = true
    setRead({})
    engine.runQuery(reads[at].sql).then((r) => live && setRead({ result: r }), (e) => live && setRead({ error: String(e.message ?? e) }))
    return () => { live = false }
  }, [at]) // eslint-disable-line react-hooks/exhaustive-deps
  const { result, error } = read
  return (
    <PhonePage title="Database" bleed data-b-region="database">
      <PhoneCard><PhoneValueRow label="Table" value={<span className="max-w-60 truncate">{reads[at].title}</span>} onClick={() => setPicking(true)} data-table-picker /></PhoneCard>
      <PhoneCard flush title={result ? `${result.rows.length.toLocaleString()} rows` : undefined}>
        {!result && <PhoneCaption>{error ?? 'Reading…'}</PhoneCaption>}
        {result && (
          <PhoneTable dense first={136} onRow={onRow} rows={result.rows}
            columns={result.columns.map((name, i) => ({ key: name, header: name.replace(/_/g, ' '), width: 112, align: /INT|DOUBLE|DECIMAL|FLOAT/i.test(result.types?.[i] ?? '') ? 'right' : 'left', render: (row) => wordsOf(row[name], result.types?.[i]) }))} />
        )}
      </PhoneCard>
      {picking && (
        <PhoneWindowRail title="Table" onClose={() => setPicking(false)} flush>
          {reads.map((r, i) => <PhoneListRow key={r.title} label={r.title} lit={i === at} onClick={() => { setAt(i); setPicking(false) }} />)}
        </PhoneWindowRail>
      )}
    </PhonePage>
  )
}

export default function DatabaseHome() {
  const navigate = useNavigate()
  const frame = useFrame()
  const { state } = useLocation()
  const run = state?.sql ? { sql: state.sql, at: state.at } : undefined
  const rowActions = (row) => {
    const game = gameOf(row)
    return game ? [{ label: 'Load on board', icon: 'chess-knight', run: () => { queueGame(game); navigate(frame.path('analysis')) } }] : []
  }
  if (frame.phone) {
    return <DatabasePhone run={run} onRow={(row) => { const game = gameOf(row); if (game) { queueGame(game); navigate(frame.path('analysis')) } }} />
  }
  return (
    <DatabaseScreen
      adapter={engine}
      run={run}
      suggested={SUGGESTED}
      storageKey="kol-chess-sql"
      drawCell={drawCell}
      peekRow={peekRow}
      rowActions={rowActions}
      searchRows={[...SCREENS, ...DOCS].map((s) => ({ id: `page:${s.at}`, label: s.label, icon: s.icon, group: 'Pages', run: () => navigate(frame.path(s.at)) })).concat(
        HOW_TOS.map((h) => ({ id: h.at, label: h.title, hint: h.page, icon: 'book-open', group: 'Docs', run: () => navigate(frame.path(h.at)) })))}
    />
  )
}
