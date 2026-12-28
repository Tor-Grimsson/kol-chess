import { useEffect, useState } from 'react'
import { Table } from '@kolkrabbi/kol-component'

const getJson = (name) => fetch(`${import.meta.env.BASE_URL}books/${name}.json`).then((r) => { if (!r.ok) throw new Error(`${name}: HTTP ${r.status}`); return r.json() })

const COLUMNS = [
  { header: 'MOVE', accessor: 'san', render: (s) => <strong>{s.san}</strong> },
  { header: 'WHEN I PLAYED IT', accessor: 'scorePct', wrap: true, render: (s) => `${s.scorePct}% over ${s.games} games${s.name ? `, ${s.name}` : ''}` },
  { header: 'INSTEAD OF MY USUAL', accessor: 'instead', wrap: true, render: (s) => `${s.instead}, ${s.insteadPct}% over ${s.insteadGames.toLocaleString()}` },
  { header: 'EDGE', accessor: 'edge', render: (s) => `+${s.edge}` },
]

const Suggestions = () => {
  const [data, setData] = useState(null)
  const [err, setErr] = useState(null)

  useEffect(() => {
    let alive = true
    getJson('suggestions')
      .then((d) => alive && setData(d))
      .catch(() => alive && setErr('Not built. Run scripts/build-suggestions.mjs'))
    return () => {
      alive = false
    }
  }, [])

  if (err) return <p>{err}</p>
  if (!data) return <p>Reading the book…</p>

  return (
    <>
      <h3>Moves that worked that I never adopted</h3>
      <p>{`From identical positions: a move I have played at least ${data.meta.minAlt} times that outscored my usual answer by ${data.meta.minEdge}+ points. Both numbers are my own results. There is no engine and no outside authority behind this list, which is exactly why it says "this went better for you" and never "this is the better move".`}</p>
      <Table columns={COLUMNS} rows={data.suggestions.map((s) => ({ ...s, id: `${s.epd}-${s.san}` }))} />
    </>
  )
}

export default Suggestions
