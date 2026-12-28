import { useMemo, useState } from 'react'
import {
  CalendarHeatmap,
  Card,
  DeltaBadge,
  Legend,
  LineChart,
  PALETTE,
  ProportionBar,
  RankedList,
  StatTiles,
  TopStats,
  TrendChart,
  formatPercent
} from '@kolkrabbi/kol-dashboards'
import { IconLoader } from '@kolkrabbi/kol-icons'
import { Item, MenuDropdown, Text, ToggleGroup } from '@kolkrabbi/kol-component'
import { PhoneCaption, PhoneCard, PhoneFigures, PhoneRow, PhoneStepper, PhoneTable, PhoneTabs, PhoneValueRow } from '@kolkrabbi/kol-shell'
import { ALL, dateOf } from '../lib/games.js'
import FilterPhone from '../screens/FilterPhone.jsx'
import StatsScope, { capital } from './StatsScope.jsx'
import { ChessResultBar, ChessResultMark } from '../chess/index.js'
import { RESULT_LABEL } from '../lib/search.js'
import { computeRatingRecords, computeTotals } from './aggregate'

const SERIES = PALETTE[0]
const MUTED = 'color-mix(in srgb, currentColor 32%, transparent)'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export const monthLabel = (month) => {
  if (!month) return 'None'
  const [y, m] = month.split('-')
  return `${MONTHS[Number(m) - 1]} ${y}`
}

const bandTrend = (o) => {
  const bands = o.byBand.filter((b) => b.games >= 25)
  const parts = []
  if (o.best) parts.push(`best: ${o.best.label} ${formatPercent(o.best.scorePct)} (${o.best.games})`)
  if (o.worst) parts.push(`worst: ${o.worst.label} ${formatPercent(o.worst.scorePct)} (${o.worst.games})`)
  if (bands.length >= 2) {
    const lo = bands[0]
    const hi = bands[bands.length - 1]
    const delta = hi.scorePct - lo.scorePct
    const verb = delta >= 3 ? 'holds up' : delta <= -3 ? 'falls away' : 'holds flat'
    parts.push(`${verb} with rating: ${lo.band} ${formatPercent(lo.scorePct)} → ${hi.band} ${formatPercent(hi.scorePct)}`)
  }
  return parts.join(', ') || undefined
}

const recordCell = (t) => (t ? `${t.win}–${t.loss}–${t.draw}` : 'None')

const RECORD_COLUMNS = [
  { label: 'Games', value: (r) => r.games.toLocaleString() },
  { label: 'W–L–D', width: '14ch', value: recordCell },
  { label: 'Score', value: (r) => formatPercent(r.scorePct) }
]

const recordRows = (list, name) => list.map((r) => ({ ...r, key: r[name], label: r[name], value: r.games }))

export const STAT_SECTIONS = [
  ['stat-rating', 'Rating over time'],
  ['stat-totals', 'Totals'],
  ['stat-highlights', 'Highlights'],
  ['stat-faced', 'Average opponent rating'],
  ['stat-games', 'Games played'],
  ['stat-win', 'Win rate'],
  ['stat-results', 'Results'],
  ['stat-colour', 'By colour'],
  ['stat-time', 'Time classes'],
  ['stat-end', 'How games end'],
  ['stat-activity', 'Activity'],
  ['stat-open-white', 'Openings as White'],
  ['stat-open-black', 'Openings as Black'],
  ['stat-opponents', 'Most frequent opponents'],
]

export const statsSpan = (stats) => `${monthLabel(stats.span.from)} to ${monthLabel(stats.span.to)}, ${stats.totals.rated.toLocaleString()} rated`

const monthStart = (month) => {
  const [y, m] = month.split('-').map(Number)
  return new Date(y, m - 1, 1).getTime()
}

const nextMonth = (month) => {
  const [y, m] = month.split('-').map(Number)
  return new Date(y, m, 1).getTime()
}

const toMonth = (ms) => {
  const d = new Date(ms)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

const seriesOf = (games) => {
  const byMonth = new Map()
  for (const g of games) {
    if (!g.month) continue
    if (!byMonth.has(g.month)) byMonth.set(g.month, [])
    byMonth.get(g.month).push(g)
  }
  const months = [...byMonth.keys()].sort()
  const over = (value) => months.map((x) => ({ x, y: value(byMonth.get(x)) })).filter((p) => p.y != null)
  return {
    'stat-games': over((list) => list.length),
    'stat-win': over((list) => computeTotals(list).winPct),
    'stat-best': over((list) => computeRatingRecords(list).bestWin?.opponent.rating)
  }
}

const whole = (v) => Math.round(v).toLocaleString()

const HEAD = {
  'stat-games': { title: 'Games played', fmt: whole, color: PALETTE[0] },
  'stat-win': { title: 'Win rate', fmt: formatPercent, color: PALETTE[1] },
  'stat-best': { title: 'Best win', fmt: whole, color: PALETTE[3] }
}

export const HEAD_TILES = Object.keys(HEAD)

const SPAN = {
  full: 'min-w-0 lg:col-span-6',
  half: 'min-w-0 lg:col-span-3',
  wide: 'min-w-0 lg:col-span-6 xl:col-span-3'
}

const Split = ({ segments }) => (
  <>
    <ProportionBar className="gap-0! overflow-hidden rounded-full" segments={segments} />
    <Legend variant="dots" className="kol-dash-text pt-3" items={segments.map((s) => ({ ...s, value: s.value.toLocaleString() }))} />
  </>
)

export const RANGES = [['7', '7D'], ['30', '30D'], ['90', '90D'], ['365', '1Y'], [ALL, 'All']].map(([value, label]) => ({ value, label }))
const SIDES = [[ALL, 'All'], ['white', 'White'], ['black', 'Black']].map(([value, label]) => ({ value, label }))

const dayLabel = (day) => {
  const [y, m, d] = day.split('-')
  return `${d ? `${Number(d)} ` : ''}${MONTHS[Number(m) - 1]} ${y}`
}

const share = (n, totals) => formatPercent(totals.games ? (n / totals.games) * 100 : 0)

const ratingTile = (o) => [{ key: 'rating', label: `${capital(o.timeClass)} rating`, value: String(o.rating ?? 'None'), color: PALETTE[2],
  delta: <DeltaBadge kind="rate" lowerIsBetter={false} now={o.rating} then={o.then} /> }]

const figuresOf = (o) => [
  { key: 'peak', label: 'Highest rating', value: String(o.peak?.player.rating ?? 'None') },
  { key: 'win', label: 'Win rate', value: formatPercent(o.period.winPct) },
  { key: 'score', label: 'Score', value: formatPercent(o.period.scorePct) },
]

const totalTiles = ({ totals }) => [
  { key: 'games', label: 'Games', value: totals.games.toLocaleString(), mark: <IconLoader name="board-solid" size={20} className="shrink-0 text-oq-64" /> },
  { key: 'win', label: 'Wins', value: totals.win.toLocaleString(), mark: <ChessResultMark result="win" />, note: share(totals.win, totals) },
  { key: 'draw', label: 'Draws', value: totals.draw.toLocaleString(), mark: <ChessResultMark result="draw" />, note: share(totals.draw, totals) },
  { key: 'loss', label: 'Losses', value: totals.loss.toLocaleString(), mark: <ChessResultMark result="loss" />, note: share(totals.loss, totals) },
]

const highlightRows = (o) => [
  { key: 'peak', icon: 'arrow-up', label: 'Highest rating', note: o.sidePeak && dayLabel(dateOf(o.sidePeak)), value: o.sidePeak?.player.rating ?? 'None' },
  { key: 'best', icon: 'medal', label: 'Best win', note: o.bestWin?.opponent?.username, value: o.bestWin?.opponent.rating ?? 'None' },
  { key: 'streak', icon: 'fire', label: 'Best win streak', value: o.winStreak },
]

const facedRows = ({ faced }) => [
  { key: 'all', icon: 'board-solid', label: 'All games', value: faced.all ?? 'None' },
  { key: 'win', icon: 'plus', label: 'When you win', value: faced.win ?? 'None' },
  { key: 'draw', icon: 'equal', label: 'When you draw', value: faced.draw ?? 'None' },
  { key: 'loss', icon: 'minus', label: 'When you lose', value: faced.loss ?? 'None' },
]

/** The rating's line. The labels at its left are the values at the foot, the middle and the top of the drawing, which stands an eighth of its span clear of either edge. */
const RatingLine = ({ line, height }) => {
  const values = line.map((p) => p.y)
  const low = Math.min(...values)
  const high = Math.max(...values)
  const clear = (high - low) / 8
  return (
    <LineChart showArea showDots={line.length === 1} height={height}
      series={[{ color: PALETTE[2], data: line.map((p) => ({ x: dayLabel(p.x), y: p.y })) }]}
      yLabels={high > low ? [low - clear, (low + high) / 2, high + clear].map((v) => String(Math.round(v))) : [String(low)]}
      xLabels={(line.length > 2 ? [line[0], line[line.length >> 1], line.at(-1)] : line).map((p) => dayLabel(p.x))} />
  )
}

/**
 * StatsOverview: the top of Statistics at a desk, in the order of his phone pictures: the scope, the rating with its
 * change, the ranges, the line, three figures, the colour, the totals, then two lists.
 *
 * @param {Object}    o         `computeOverview`'s figures
 * @param {Array}     scopes    `computeScopes`' time classes
 * @param {Object}    filter    `NO_FILTER`'s shape
 * @param {Function}  onChange  `(filter) => void`
 * @param {string}    [note]    what to say in place of the figures when no game is left
 */
export const StatsOverview = ({ o, scopes, filter, onChange, note }) => (
  <div className="flex flex-col gap-6 pb-(--kol-gap-wall-grid)" data-stats-overview>
    <StatsScope scopes={scopes} value={filter.timeClass} onChange={(timeClass) => onChange({ ...filter, timeClass })} />
    <div id="stat-rating" className="flex flex-wrap items-end justify-between gap-4">
      <div data-block="rating"><StatTiles size="xl" columns="grid-cols-1" items={ratingTile(o)} /></div>
      <div data-block="range">
        <ToggleGroup size="md" ariaLabel="Period" options={RANGES} value={filter.from === ALL && filter.to === ALL ? filter.days : null}
          onChange={(days) => onChange({ ...filter, days, from: ALL, to: ALL })} />
      </div>
    </div>
    {note && <Text as="p" variant="help" ink="body">{note}</Text>}
    {!note && (
      <>
        {o.line.length > 0 && <div data-block="line"><RatingLine line={o.line} height={280} /></div>}
        <div data-block="figures"><StatTiles columns="grid-cols-3" items={figuresOf(o).map((f) => ({ ...f, color: PALETTE[2] }))} /></div>
        <div data-block="side"><ToggleGroup size="lg" variant="segmented" className="w-full" ariaLabel="Colour" options={SIDES} value={filter.colour} onChange={(colour) => onChange({ ...filter, colour })} /></div>
        <div id="stat-totals" data-block="totals"><StatTiles size="xl" items={totalTiles(o)} /></div>
        <div className="grid grid-cols-1 gap-(--kol-gap-wall-grid) lg:grid-cols-2">
          {[['highlights', 'Highlights', highlightRows(o)], ['faced', 'Average opponent rating', facedRows(o)]].map(([key, title, rows]) => (
            <div key={key} id={`stat-${key}`} data-block={key === 'faced' ? 'opponents' : key}>
              <Card title={title} className="h-full">
                <div className="flex flex-col pt-2">
                  {rows.map((r) => <Item key={r.key} size="sm" icon={r.icon} title={r.label} description={r.note} actions={<Text variant="title" ink="emphasis" className="tabular-nums">{r.value}</Text>} data-row={r.key} />)}
                </div>
              </Card>
            </div>
          ))}
        </div>
      </>
    )}
  </div>
)

/**
 * StatsDashboard: the rest of the figures at a desk, as cards under `StatsOverview`.
 *
 * @param {Object}    stats      `computeStats` of the games
 * @param {Array}     games      the games themselves, for the month by month charts and the activity days
 * @param {string}    metric     the head tile whose chart is drawn, one of `HEAD_TILES`
 * @param {Function}  onMetric   `(key) => void`
 * @param {Function}  [onMonth]  `('YYYY-MM') => void`, a press on a month in the chart
 */
export const StatsDashboard = ({ stats, games, metric, onMetric, onMonth }) => {
  const series = useMemo(() => seriesOf(games), [games])
  const days = useMemo(() => {
    const map = new Map()
    for (const g of games) { const d = dateOf(g); map.set(d, (map.get(d) ?? 0) + 1) }
    return map
  }, [games])
  const [pickedYear, setYear] = useState(null)
  const years = stats.activity.years
  const year = years.includes(pickedYear) ? pickedYear : years.at(-1)

  const { totals, colours, records, openings, opponents, terminations } = stats
  const head = HEAD[metric]
  const points = series[metric]
  const vs = (g) => (g ? `vs ${g.opponent?.username}, ${monthLabel(g.month)}` : 'None')

  return (
    <div className="grid grid-cols-1 gap-(--kol-gap-wall-grid) lg:grid-cols-6" data-stats-wall>
      <div id="stat-games" className={`relative ${SPAN.full}`}>
        <span id="stat-win" className="absolute top-0" />
        <TopStats variant="colour" columns="grid-cols-3" selected={metric} onSelect={onMetric}
          items={[
            { key: 'stat-games', label: 'Games played', value: totals.games.toLocaleString(), color: HEAD['stat-games'].color, note: `${totals.win.toLocaleString()}W, ${totals.draw.toLocaleString()}D, ${totals.loss.toLocaleString()}L` },
            { key: 'stat-win', label: 'Win rate', value: formatPercent(totals.winPct), color: HEAD['stat-win'].color, note: `as White ${formatPercent(colours.white.winPct)}, as Black ${formatPercent(colours.black.winPct)}` },
            { key: 'stat-best', label: 'Best win', value: String(records.bestWin?.opponent.rating ?? 'None'), color: HEAD['stat-best'].color, note: vs(records.bestWin) }
          ]}
        >
          <Card.Head title={head.title} />
          <TrendChart metric={{ key: metric, label: head.title, fmt: head.fmt }} color={head.color} unit="month" height="fill" fit
            series={[{ buckets: points.map((p) => monthStart(p.x)), values: points.map((p) => p.y) }]}
            period={{ start: points.length ? monthStart(points[0].x) : 0, end: points.length ? nextMonth(points.at(-1).x) : 0 }}
            onPick={onMonth && ((ms) => onMonth(toMonth(ms)))} />
        </TopStats>
      </div>

      <div id="stat-results" className={SPAN.half}>
        <Card title="Results" className="h-full" footLeft={`score ${formatPercent(totals.scorePct)} (draws = ½)`} footRight={`all ${totals.games.toLocaleString()} games`}>
          <div className="pt-6"><ChessResultBar label="Total Games" {...totals} count={totals.games} labels={RESULT_LABEL} /></div>
        </Card>
      </div>
      <div id="stat-colour" className={SPAN.half}>
        <Card title="By colour" className="h-full" footLeft={`win rate W / B ${formatPercent(colours.white.winPct)} / ${formatPercent(colours.black.winPct)}`}>
          <div className="flex flex-col gap-1.5 pt-6">
            <ChessResultBar label="As White" {...colours.white} count={colours.white.games} labels={RESULT_LABEL} />
            <ChessResultBar label="As Black" {...colours.black} count={colours.black.games} labels={RESULT_LABEL} />
          </div>
        </Card>
      </div>

      <div id="stat-time" className={SPAN.half}>
        <Card title="Time classes" className="h-full" footLeft={stats.timeClasses.map((t) => `${t.timeClass} ${formatPercent(t.winPct)}`).join(', ')} footRight="games and win rate per format">
          <div className="pt-6"><Split segments={stats.timeClasses.map((t, i) => ({ label: t.timeClass, value: t.games, color: PALETTE[i % PALETTE.length] }))} /></div>
        </Card>
      </div>
      <div id="stat-end" className={SPAN.half}>
        <Card title="How games end" className="h-full" footRight="termination method" footLeft={[['wins', terminations.wins], ['losses', terminations.losses]]
          .filter(([, list]) => list.length)
          .map(([word, list]) => `${word}: ${list[0].method} ${formatPercent(pctOf(list, list[0]))}`).join(', ')}>
          <div className="pt-6"><Split segments={terminationSegments(terminations.byMethod)} /></div>
        </Card>
      </div>

      <div id="stat-activity" className={SPAN.full}>
        <Card title="Activity"
          controls={<MenuDropdown fused={false} variant="primary" size="xs" ariaLabel="Year" value={year} onChange={setYear} options={years} />}
          footLeft={`busiest: ${monthLabel(stats.activity.busiestMonth?.[0])}, ${(stats.activity.busiestMonth?.[1] ?? 0).toLocaleString()} games`} footRight="games per day">
          {year && <div className="overflow-x-auto pt-6"><div className="min-w-160"><CalendarHeatmap days={days} end={new Date(Number(year), 11, 31)} color={SERIES} label="games" /></div></div>}
        </Card>
      </div>

      {[['stat-open-white', 'Openings as White', openings.white], ['stat-open-black', 'Openings as Black', openings.black]].map(([id, title, o]) => (
        <div key={id} id={id} className={SPAN.wide}>
          <Card title={title} className="h-full" footRight="most played families"
            footLeft={o.best && `best score: ${o.best.family}, ${formatPercent(o.best.scorePct)} over ${o.best.games} games`}>
            <RankedList column="Opening" columns={RECORD_COLUMNS} rows={recordRows(o.played, 'family')} />
          </Card>
        </div>
      ))}

      {stats.namedOpenings.map((o) => (
        <div key={o.key} className={SPAN.wide}>
          <Card title={o.label} className="h-full"
            footLeft={<><span>{`as ${o.side}, ${o.mine.games.toLocaleString()} games, ${formatPercent(o.mine.scorePct)}, as classified, transpositions included`}</span><span>{bandTrend(o)}</span></>}>
            <RankedList column="Variation" columns={RECORD_COLUMNS} rows={recordRows(o.variations, 'label')} />
          </Card>
        </div>
      ))}

      <div id="stat-opponents" className={SPAN.wide}>
        <Card title="Most frequent opponents" className="h-full" footRight={`${opponents.unique.toLocaleString()} unique opponents`}
          footLeft={opponents.bestMatchup && `best matchup ${opponents.bestMatchup.username} ${recordCell(opponents.bestMatchup)}, worst ${opponents.worstMatchup?.username} ${recordCell(opponents.worstMatchup)} (min 5 games)`}>
          <RankedList column="Opponent" columns={RECORD_COLUMNS} rows={recordRows(opponents.frequent, 'username')} />
        </Card>
      </div>
    </div>
  )
}

const PHONE_TABS = [['overview', 'Overview'], ['results', 'Results'], ['activity', 'Activity'], ['openings', 'Openings'], ['opponents', 'Opponents']].map(([value, label]) => ({ value, label }))

const phoneRecord = (header, name) => [
  { key: 'name', header, render: (r) => r[name] },
  { key: 'games', header: 'Games', width: 56, render: (r) => r.games.toLocaleString() },
  { key: 'record', header: 'W–L–D', width: 88, render: recordCell },
  { key: 'score', header: 'Score', width: 56, render: (r) => formatPercent(r.scorePct) },
]

/**
 * StatsPhone: the figures on a phone. The scope, text tabs for the sections, each section a card, the lists as dense
 * tables; Overview runs in the order of his Statistics pictures. It wires the figures to kol-shell's phone parts and
 * draws nothing of its own.
 *
 * @param {Object}   [stats]   `computeStats` of the filtered games
 * @param {Object}   [o]       `computeOverview`'s figures
 * @param {Array}    scopes    `computeScopes`' time classes
 * @param {Array}    [games]   the filtered games
 * @param {Array}    [all]     the whole archive; its years are the filter's choices
 * @param {Object}   filter    `NO_FILTER`'s shape
 * @param {Function} onChange  `(filter) => void`
 * @param {string}   [note]    what to say in place of the figures (loading, an error, nothing matches)
 */
export const StatsPhone = ({ stats, o, scopes, games = [], all, filter, onChange, note }) => {
  const [tab, setTab] = useState('overview')
  const [pickedYear, setYear] = useState(null)
  const days = useMemo(() => {
    const map = new Map()
    for (const g of games) { const d = dateOf(g); map.set(d, (map.get(d) ?? 0) + 1) }
    return map
  }, [games])
  const years = stats?.activity.years ?? []
  const year = years.includes(pickedYear) ? pickedYear : years.at(-1)
  const at = years.indexOf(year)
  const total = stats?.terminations.byMethod.reduce((n, m) => n + m.count, 0) ?? 0

  const range = <FilterPhone games={all} filter={filter} onChange={onChange} ranges={RANGES} />

  return (
    <>
      <StatsScope phone scopes={scopes} value={filter.timeClass} onChange={(timeClass) => onChange({ ...filter, timeClass })} />
      <PhoneTabs scroll tabs={PHONE_TABS} value={tab} onChange={setTab} />
      {o && tab === 'overview' && <PhoneCard data-block="rating"><div data-type-free><StatTiles size="xl" columns="grid-cols-1" items={ratingTile(o)} /></div></PhoneCard>}
      <div data-block="range">{range}</div>
      {note && <PhoneCaption>{note}</PhoneCaption>}
      {stats && tab === 'overview' && (
        <>
          {o.line.length > 0 && <PhoneCard data-block="line"><div data-type-free><RatingLine line={o.line} height={200} /></div></PhoneCard>}
          <PhoneCard data-block="figures"><PhoneFigures items={figuresOf(o)} /></PhoneCard>
          <PhoneCard data-block="side"><ToggleGroup size="lg" variant="segmented" className="w-full" ariaLabel="Colour" options={SIDES} value={filter.colour} onChange={(colour) => onChange({ ...filter, colour })} /></PhoneCard>
          <PhoneCard data-block="totals"><div data-type-free><StatTiles size="xl" items={totalTiles(o)} /></div></PhoneCard>
          {[['highlights', 'Highlights', highlightRows(o)], ['opponents', 'Average opponent rating', facedRows(o)]].map(([key, title, rows]) => (
            <PhoneCard key={key} title={title} data-block={key}>
              {rows.map((r) => <PhoneRow key={r.key} title={r.label} sub={r.note} lead={<IconLoader name={r.icon} size={24} />} end={<Text variant="title" ink="emphasis">{r.value}</Text>} data-row={r.key} />)}
            </PhoneCard>
          ))}
        </>
      )}
      {stats && tab === 'results' && (
        <>
          <PhoneCard title="Results" data-stat="results"><ChessResultBar label="Total Games" {...stats.totals} count={stats.totals.games} labels={RESULT_LABEL} /></PhoneCard>
          <PhoneCard title="By colour" data-stat="colour">
            <div className="flex flex-col gap-3">
              <ChessResultBar label="As White" {...stats.colours.white} count={stats.colours.white.games} labels={RESULT_LABEL} />
              <ChessResultBar label="As Black" {...stats.colours.black} count={stats.colours.black.games} labels={RESULT_LABEL} />
            </div>
          </PhoneCard>
          <PhoneCard title="Time classes" flush data-stat="time">
            <PhoneTable dense rowKey={(t) => t.timeClass} rows={stats.timeClasses} columns={[
              { key: 'name', header: 'Class', render: (t) => t.timeClass[0].toUpperCase() + t.timeClass.slice(1) },
              { key: 'games', header: 'Games', width: 72, render: (t) => t.games.toLocaleString() },
              { key: 'win', header: 'Win', width: 72, render: (t) => formatPercent(t.winPct) },
            ]} />
          </PhoneCard>
          <PhoneCard title="How games end" flush data-stat="end">
            <PhoneTable dense rowKey={(m) => m.method} rows={stats.terminations.byMethod} columns={[
              { key: 'name', header: 'Method', render: (m) => m.method[0].toUpperCase() + m.method.slice(1) },
              { key: 'games', header: 'Games', width: 72, render: (m) => m.count.toLocaleString() },
              { key: 'share', header: 'Share', width: 72, render: (m) => formatPercent(total ? (m.count / total) * 100 : 0) },
            ]} />
          </PhoneCard>
        </>
      )}
      {stats && tab === 'activity' && (
        <PhoneCard title="Games per day" data-stat="activity">
          <PhoneStepper label={year} prevLabel="Earlier year" nextLabel="Later year"
            onPrev={at > 0 ? () => setYear(years[at - 1]) : undefined} onNext={at < years.length - 1 ? () => setYear(years[at + 1]) : undefined} />
          {year && <div className="overflow-x-auto" data-type-free><div className="min-w-160"><CalendarHeatmap days={days} end={new Date(Number(year), 11, 31)} color={SERIES} label="games" /></div></div>}
          <PhoneValueRow label="Busiest month" value={`${monthLabel(stats.activity.busiestMonth?.[0])}, ${(stats.activity.busiestMonth?.[1] ?? 0).toLocaleString()}`} />
        </PhoneCard>
      )}
      {stats && tab === 'openings' && (
        <>
          {[['Openings as White', stats.openings.white.played, 'family', 'Opening'], ['Openings as Black', stats.openings.black.played, 'family', 'Opening'],
            ...stats.namedOpenings.map((o) => [o.label, o.variations, 'label', 'Variation'])].map(([title, rows, name, header]) => (
            <PhoneCard key={title} title={title} flush data-stat="openings">
              <PhoneTable dense rowKey={(r) => r[name]} rows={rows} columns={phoneRecord(header, name)} />
            </PhoneCard>
          ))}
        </>
      )}
      {stats && tab === 'opponents' && (
        <PhoneCard title="Most frequent opponents" flush data-stat="opponents">
          <PhoneTable dense rowKey={(r) => r.username} rows={stats.opponents.frequent} columns={phoneRecord('Opponent', 'username')} />
        </PhoneCard>
      )}
    </>
  )
}

const pctOf = (list, item) => {
  const total = list.reduce((sum, x) => sum + x.count, 0)
  return item && total ? (item.count / total) * 100 : 0
}

const terminationSegments = (byMethod) => {
  const top = byMethod.slice(0, 4)
  const rest = byMethod.slice(4).reduce((sum, m) => sum + m.count, 0)
  const segments = top.map((m, i) => ({
    label: m.method,
    value: m.count,
    color: PALETTE[i % PALETTE.length]
  }))
  if (rest > 0) segments.push({ key: 'rest', label: 'other', value: rest, color: MUTED })
  return segments
}

