import { useState } from 'react'
import { PhoneChips, PhoneListRow, PhoneWindowRail } from '@kolkrabbi/kol-shell'
import { ALL, facetsOf } from '../lib/games.js'

/**
 * FilterPhone: The games filter on a phone, for Statistics and Insights: a pill per time class, one lit, and a round
 * button that opens the years as a list. Statistics has its own control for the time class, so its pills are `ranges`. FilterRow's phone form; it wires the filter to kol-shell's parts.
 *
 * @param {Array}    games     the whole archive, unfiltered; its time classes and years are the choices
 * @param {Object}   filter    `NO_FILTER`'s shape
 * @param {Function} onChange  `(filter) => void`
 * @param {Array}    [ranges]  `[{ value, label }]`, spans of days as the pills, in place of the time classes
 * @param {boolean}  [flush]   no side inset: what holds the row has the margin
 */
export default function FilterPhone({ games, filter, onChange, ranges, flush = false }) {
  const [period, setPeriod] = useState(false)
  const { months, timeClasses } = facetsOf(games ?? [])
  const years = [...new Set(months.map((m) => m.slice(0, 4)))].reverse()
  const whole = filter.from === ALL && filter.to === ALL
  const span = (y) => { setPeriod(false); onChange(y === ALL ? { ...filter, days: ALL, from: ALL, to: ALL } : { ...filter, days: ALL, from: `${y}-01`, to: `${y}-12` }) }
  return (
    <>
      <PhoneChips ariaLabel="Filter" flush={flush}
        {...(ranges
          ? { value: whole ? filter.days : null, onChange: (days) => onChange({ ...filter, days, from: ALL, to: ALL }), chips: ranges }
          : { value: filter.timeClass, onChange: (timeClass) => onChange({ ...filter, timeClass }), chips: [{ value: ALL, label: 'All' }, ...timeClasses.map((t) => ({ value: t, label: t[0].toUpperCase() + t.slice(1) }))] })}
        actions={[{ icon: 'calendar', label: 'Period', lit: !whole, onClick: () => setPeriod(true) }]} />
      {period && (
        <PhoneWindowRail title="Period" onClose={() => setPeriod(false)} flush>
          <PhoneListRow label="All time" lit={whole && (filter.days ?? ALL) === ALL} onClick={() => span(ALL)} />
          {years.map((y) => <PhoneListRow key={y} label={y} lit={filter.from === `${y}-01` && filter.to === `${y}-12`} onClick={() => span(y)} />)}
        </PhoneWindowRail>
      )}
    </>
  )
}
