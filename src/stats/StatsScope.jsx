import { useState } from 'react'
import { MenuDropdown } from '@kolkrabbi/kol-component'
import { TIME_CLASS_ICON } from '../chess/index.js'
import { PhoneListRow, PhonePress, PhoneStack, PhoneWindowRail } from '@kolkrabbi/kol-shell'
import { ALL } from '../lib/games.js'

export const capital = (word) => (word ? `${word[0].toUpperCase()}${word.slice(1)}` : '')
const iconOf = (timeClass) => (timeClass === ALL ? 'stat-chart-a' : TIME_CLASS_ICON[timeClass] ?? 'clock')

/**
 * StatsScope: the games Statistics counts, by time class. At a desk it is a dropdown in the filter row; on a phone a
 * row button that opens the list in a Rail from the foot, each class with its newest rating at the right.
 *
 * @param {Array}    scopes         `[{ timeClass, rating }]`
 * @param {string}   value          the picked time class, or `all`
 * @param {Function} onChange       `(timeClass) => void`
 * @param {boolean}  [phone=false]
 */
export default function StatsScope({ scopes = [], value, onChange, phone = false }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const nameOf = (timeClass) => (timeClass === ALL ? 'All' : capital(timeClass))
  const rows = [{ timeClass: ALL }, ...scopes]
  if (!phone) {
    return (
      <span data-block="scope">
        <MenuDropdown fused={false} variant="primary" size="xs" ariaLabel="Time class" value={value} onChange={onChange}
          options={rows.map((s) => ({ value: s.timeClass, label: nameOf(s.timeClass) }))} />
      </span>
    )
  }
  return (
    <>
      <PhoneStack className="pb-2"><PhonePress field icon={iconOf(value)} aria-haspopup="dialog" onClick={() => setOpen(true)} data-block="scope">{nameOf(value)}</PhonePress></PhoneStack>
      {open && (
        <PhoneWindowRail title="Time class" onClose={close} flush>
          <PhoneStack>
            {rows.map((s) => (
              <PhoneListRow key={s.timeClass} variant="tile" icon={iconOf(s.timeClass)} label={nameOf(s.timeClass)} value={s.rating}
                lit={s.timeClass === value} onClick={() => { onChange(s.timeClass); close() }} data-scope={s.timeClass} />
            ))}
          </PhoneStack>
        </PhoneWindowRail>
      )}
    </>
  )
}
