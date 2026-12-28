import { useMemo, useState } from 'react'
import { FindingsContext } from '../insights/Findings.jsx'
import { diagnose } from '../insights/diagnose.js'
import { NO_FILTER, useFiltered, useGames } from '../lib/games.js'
import Docs from './Docs.jsx'
import FilterPhone from './FilterPhone.jsx'
import FilterRow from './FilterRow.jsx'
import { useFrame } from './Frame.jsx'

export default function Insights() {
  const { phone } = useFrame() ?? {}
  const { games, error } = useGames()
  const [filter, setFilter] = useState(NO_FILTER)
  const filtered = useFiltered(games, filter)
  const result = useMemo(() => (filtered?.length ? diagnose(filtered) : null), [filtered])
  const count = result
    ? `${result.counts.weakness} to fix, ${result.counts.strength} working, ${filtered.length.toLocaleString()} games`
    : error ?? (games ? 'No games match.' : 'Reading the archive…')

  return (
    <FindingsContext.Provider value={result}>
      <Docs byline={count}
        meta={phone ? <FilterPhone flush games={games} filter={filter} onChange={setFilter} /> : <FilterRow games={games} filter={filter} onChange={setFilter} rated={false} align="start" exportAs="insights.pgn" />} />
    </FindingsContext.Provider>
  )
}
