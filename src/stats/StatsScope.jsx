import { useState } from 'react'
import { Button, ModalDialog } from '@kolkrabbi/kol-component'
import { TIME_CLASS_ICON } from '../chess/index.js'
import { PhoneListRow, PhonePress, PhoneStack, PhoneWindowRail } from '@kolkrabbi/kol-shell'
import { ALL } from '../lib/games.js'

export const capital = (word) => (word ? `${word[0].toUpperCase()}${word.slice(1)}` : '')
const iconOf = (timeClass) => (timeClass === ALL ? 'stat-chart-a' : TIME_CLASS_ICON[timeClass] ?? 'clock')

/**
 * StatsScope: the games Statistics counts, as one row button. It opens the time classes as a list, each with its newest
 * rating at the right: an Overlay at a desk, a Rail from the foot on a phone. A press picks one and closes the list.
 *
 * @param {Array}    scopes         `[{ timeClass, rating }]`
 * @param {string}   value          the picked time class, or `all`
 * @param {Function} onChange       `(timeClass) => void`
 * @param {boolean}  [phone=false]
 */
export default function StatsScope({ scopes = [], value, onChange, phone = false }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const name = value === ALL ? 'All' : capital(value)
  const list = (
    <PhoneStack className={phone ? '' : 'pb-4'}>
      {[{ timeClass: ALL }, ...scopes].map((s) => (
        <PhoneListRow key={s.timeClass} variant="tile" icon={iconOf(s.timeClass)} label={s.timeClass === ALL ? 'All' : capital(s.timeClass)} value={s.rating}
          lit={s.timeClass === value} onClick={() => { onChange(s.timeClass); close() }} data-scope={s.timeClass} />
      ))}
    </PhoneStack>
  )
  if (phone) {
    return (
      <>
        <PhoneStack className="pb-2"><PhonePress field icon={iconOf(value)} aria-haspopup="dialog" onClick={() => setOpen(true)} data-block="scope">{name}</PhonePress></PhoneStack>
        {open && <PhoneWindowRail title="Time class" onClose={close} flush>{list}</PhoneWindowRail>}
      </>
    )
  }
  return (
    <>
      <Button size="lg" className="w-full" iconLeft={iconOf(value)} iconRight="chevron-down" aria-haspopup="dialog" onClick={() => setOpen(true)} data-block="scope">{name}</Button>
      <ModalDialog open={open} onClose={close} title="Time class">{list}</ModalDialog>
    </>
  )
}
