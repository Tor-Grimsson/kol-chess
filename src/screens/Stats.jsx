import { useMemo, useState } from 'react'
import { EditorShell, LeftRail, RailResize, Text, TreeRow } from '@kolkrabbi/kol-component'
import { PageDocked, PhonePage } from '@kolkrabbi/kol-shell'
import { HEAD_TILES, STAT_SECTIONS, StatsDashboard, StatsOverview, StatsPhone, statsSpan } from '../stats/StatsPage.jsx'
import { computeOverview, computeScopes, computeStats } from '../stats/aggregate'
import { ALL, NO_FILTER, filterGames, useGames } from '../lib/games.js'
import StatsScope from '../stats/StatsScope.jsx'
import FilterRow from './FilterRow.jsx'
import { useFrame } from './Frame.jsx'

export const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

export default function Stats() {
  const { games, error } = useGames()
  const [filter, setFilter] = useState(NO_FILTER)
  const [metric, setMetric] = useState('stat-games')
  const { phone } = useFrame() ?? {}
  const { colour, days, from, to, rated } = filter
  const filtered = useMemo(() => (games ? filterGames(games, { ...NO_FILTER, timeClass: filter.timeClass, days, from, to, rated }) : null), [games, filter.timeClass, days, from, to, rated])
  const stats = useMemo(() => (filtered?.length ? computeStats(filtered) : null), [filtered])
  const scopes = useMemo(() => computeScopes(games ?? []), [games])
  const timeClass = filter.timeClass === ALL ? scopes[0]?.timeClass : filter.timeClass
  const overview = useMemo(() => (filtered && timeClass ? computeOverview(games, filtered, filterGames(filtered, { ...NO_FILTER, colour }), timeClass) : null), [games, filtered, colour, timeClass])

  const left = (
    <RailResize token="kol-kolbox-rail-left" side="left">
      <LeftRail variant="editor"
        file={<span className="truncate">Statistics</span>}
        place={stats ? statsSpan(stats) : error ?? (games ? 'No games match.' : 'Loading the full archive…')}
        sections={[{ id: 'sections', label: 'Sections', children: (
          <div className="flex flex-col gap-1">
            {STAT_SECTIONS.map(([id, label]) => (
              <TreeRow list key={id} label={label} onClick={() => go(id)} />
            ))}
          </div>
        ) }]}
      />
    </RailResize>
  )

  const page = (
    <>
      {error && <Text as="p" variant="help" ink="body">{error}</Text>}
      {!error && !games && <Text as="p" variant="help" ink="body">Loading the full archive…</Text>}
      {overview && <StatsOverview o={overview} filter={filter} onChange={setFilter} note={stats ? null : 'No games match.'} />}
      {stats && (
        <StatsDashboard stats={stats} games={filtered} metric={metric} onMetric={setMetric}
          onMonth={(month) => setFilter((f) => ({ ...f, days: ALL, from: month, to: month }))} />
      )}
    </>
  )
  const go = (id) => { if (HEAD_TILES.includes(id)) setMetric(id); scrollTo(id) }

  if (phone) {
    return (
      <PhonePage title="Statistics" bleed data-b-region="stats">
        <StatsPhone stats={stats} o={overview} scopes={scopes} games={filtered ?? []} all={games} filter={filter} onChange={setFilter}
          note={error ?? (!games ? 'Loading the full archive…' : filtered && !filtered.length ? 'No games match.' : null)} />
      </PhonePage>
    )
  }

  return (
    <EditorShell docked left={left}>
      <PageDocked title="Statistics" data-b-region="stats"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {scopes.length > 0 && <StatsScope scopes={scopes} value={filter.timeClass} onChange={(timeClass) => setFilter({ ...filter, timeClass })} />}
            <FilterRow facets={false} games={games} filter={filter} onChange={setFilter} exportAs="statistics.pgn" />
          </div>
        }>
        {page}
      </PageDocked>
    </EditorShell>
  )
}
