import { useState } from 'react'
import { DatePicker, MenuFilter, MenuMore } from '@kolkrabbi/kol-component'
import { ALL, NO_FILTER, downloadPgn, facetsOf, filterGames } from '../lib/games.js'
import { monthLabel } from '../stats/StatsPage.jsx'

const COLOURS = [{ key: 'white', label: 'White' }, { key: 'black', label: 'Black' }]

const monthOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
const firstDay = (month) => { const [y, m] = month.split('-').map(Number); return new Date(y, m - 1, 1) }
const lastDay = (month) => { const [y, m] = month.split('-').map(Number); return new Date(y, m, 0) }

/**
 * FilterRow: The games filter as one row, for Insights and Statistics: Filter (time class, colour, rated only), the
 * date range, and the more menu (reset, export). The games are filtered by month, so a day picked in the calendar
 * takes its whole month.
 *
 * @param {Array}     games            the whole archive, unfiltered; its months and time classes are the choices
 * @param {Object}    filter           `NO_FILTER`'s shape
 * @param {Function}  onChange         `(filter) => void`
 * @param {boolean}   [rated=true]     offers Rated only
 * @param {boolean}   [facets=true]    offers Time class and Colour; off where the page has its own controls for them
 * @param {'start'|'end'} [align='end']  the edge the menus line up with
 * @param {string}    exportAs         the name of the file Export saves the filtered games to
 */
export default function FilterRow({ games, filter, onChange, rated = true, facets = true, align = 'end', exportAs }) {
  const [half, setHalf] = useState(null)
  const { months, timeClasses } = facetsOf(games ?? [])
  const set = (patch) => onChange({ ...filter, ...patch })

  const groups = [
    ...(facets ? [{ key: 'timeClass', label: 'Time class', more: true, fields: timeClasses.map((t) => ({ key: t, label: t })), disabled: !timeClasses.length && 'Loading the full archive…' },
    { key: 'colour', label: 'Colour', more: true, fields: COLOURS }] : []),
    ...(rated ? [{ key: 'rated', label: 'Rated only' }] : []),
  ]
  const pick = ({ group, field }) => {
    if (group === 'rated') return set({ rated: true })
    set({ [group]: field ?? timeClasses[0] })
  }
  const active = [
    ...(facets && filter.timeClass !== ALL ? [{ key: 'timeClass', group: 'timeClass', field: filter.timeClass, label: `Time class: ${filter.timeClass}` }] : []),
    ...(facets && filter.colour !== ALL ? [{ key: 'colour', group: 'colour', field: filter.colour, label: `Colour: ${COLOURS.find((c) => c.key === filter.colour)?.label}` }] : []),
    ...(filter.rated ? [{ key: 'rated', group: 'rated', label: 'Rated only' }] : []),
  ]
  const cleared = { ...(facets ? { timeClass: ALL, colour: ALL } : {}), rated: false }

  const first = months[0]
  const last = months.at(-1)
  const from = filter.from === ALL ? first : filter.from
  const to = filter.to === ALL ? last : filter.to
  const years = [...new Set(months.map((m) => m.slice(0, 4)))].reverse()
  const whole = filter.from === ALL && filter.to === ALL
  const days = (filter.days ?? ALL) !== ALL
  const year = years.find((y) => filter.from === `${y}-01` && filter.to === `${y}-12`)

  return (
    <div className="flex flex-wrap items-center gap-2" data-filter-row>
      <MenuFilter align={align} groups={groups} active={active} onPick={pick}
        onRemove={(f) => set({ [f.key]: cleared[f.key] })} onClear={() => set(cleared)} />
      {first && (
        <DatePicker align={align} range
          label={days ? `Last ${filter.days} days` : whole ? 'All time' : from === to ? monthLabel(from) : `${monthLabel(from)} to ${monthLabel(to)}`}
          groups={[[{ key: ALL, label: 'All time' }], years.map((y) => ({ key: y, label: y }))]}
          value={days ? undefined : whole ? ALL : year}
          onChange={(k) => { setHalf(null); set(k === ALL ? { days: ALL, from: ALL, to: ALL } : { days: ALL, from: `${k}-01`, to: `${k}-12` }) }}
          date={half ?? { from: firstDay(from), to: lastDay(to) }}
          onDate={(d) => { setHalf(d.to ? null : d); if (d.to) set({ days: ALL, from: monthOf(d.from), to: monthOf(d.to) }) }}
          min={firstDay(first)} max={lastDay(last)} />
      )}
      <MenuMore align={align} label="More" items={[
        { key: 'reset', label: 'Reset filters', onClick: () => { setHalf(null); onChange(NO_FILTER) } },
        { key: 'export', label: 'Export', disabled: !games, onClick: () => downloadPgn(filterGames(games, filter), exportAs) },
      ]} />
    </div>
  )
}
