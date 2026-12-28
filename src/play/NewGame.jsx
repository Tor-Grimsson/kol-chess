import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, ControlSlider, Input, LabeledControl, LabeledControlSection, MenuDropdown, RailAct, Text, TreeRow } from '@kolkrabbi/kol-component'
import { OPPONENTS, findOpponent } from './opponents.js'
import { PRESETS, UNLIMITED } from './timeControls.js'
import { ANY, BANDS, ENGINE_ELOS, OPP_BANDS, TIME_CLASSES, YEARS } from './PlayPage.jsx'

const CLASSES = [['bullet', 'Bullet'], ['blitz', 'Blitz'], ['rapid', 'Rapid'], ['classical', 'Classical']]

const COLOURS = [
  { value: 'white', label: 'White' },
  { value: 'black', label: 'Black' },
  { value: 'random', label: 'Random' }
]

/**
 * The New game cell of Play's panel: the opponents as a list (⌘F finds one), the colour, the time controls by class,
 * Start game, and the tuning under More (plan-2026-12-26-chess-board-panel 2.0). A phone draws `NewGamePhone` instead.
 */
export default function NewGame({ initial, onStart, onOpponent, finding = false, onFinding, tune }) {
  const [query, setQuery] = useState('')
  const field = useRef(null)
  useEffect(() => { if (finding) field.current?.querySelector('input')?.focus(); else setQuery('') }, [finding])
  const q = query.trim().toLowerCase()
  const shown = q ? OPPONENTS.filter((o) => o.label.toLowerCase().includes(q)) : OPPONENTS
  const choose = (key) => { set('opponentKey')(key); onOpponent?.(key); onFinding?.(false) }
  const [draft, setDraft] = useState(initial)
  useEffect(() => { setDraft(initial) }, [initial])

  const opponent = findOpponent(draft.opponentKey)
  const set = (key) => (v) => setDraft((d) => ({ ...d, [key]: v }))
  const pick = (label, value, options, onChange) => (
    <LabeledControl label={label}>
      <MenuDropdown variant="primary" size="md" className="w-full" ariaLabel={label} value={String(value)} options={options} onChange={onChange} />
    </LabeledControl>
  )
  const tile = (c) => {
    const on = draft.controlId === c.id
    return <Button key={c.id} role="radio" aria-checked={on} data-control={c.id} variant={on ? 'inverse' : 'primary'} size="md" onClick={() => set('controlId')(c.id)}>{c.id}</Button>
  }
  const start = () => {
    const colour = draft.colour === 'random' ? (Math.random() < 0.5 ? 'white' : 'black') : draft.colour
    onStart({ ...draft, colour })
  }

  const times = (
    <div role="radiogroup" aria-label="Time control" className="flex flex-col gap-2">
      {CLASSES.map(([klass, label]) => (
        <div key={klass} className="flex flex-col gap-1">
          <Text variant="label" ink="body" data-time-class>{label}</Text>
          <div className="grid grid-cols-3 gap-2">
            {PRESETS.filter((c) => c.klass === klass).map(tile)}
            {klass === 'classical' && tile(UNLIMITED)}
          </div>
        </div>
      ))}
    </div>
  )

  const opponentSection = (
      <LabeledControlSection variant="editor" label="Opponent" end={<RailAct icon="search" label="Find" onClick={() => onFinding?.(!finding)} />}>
        {finding && (
          <div ref={field}><Input type="search" size="xs" placeholder="Find an opponent" aria-label="Find an opponent" value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Escape') onFinding?.(false); else if (e.key === 'Enter' && shown[0]) choose(shown[0].key) }} /></div>
        )}
        <div className="-ml-2 flex flex-col gap-1 overflow-y-auto" data-opponents>
          {shown.map((o) => <TreeRow list key={o.key} style={{ paddingLeft: 8 }} label={o.label} active={o.key === draft.opponentKey} onClick={() => choose(o.key)} />)}
        </div>
        <Text as="p" variant="help" ink="meta">
          {opponent.note}{' '}
          <Link to="../docs/bot" relative="path">How the bot works</Link>
        </Text>
      </LabeledControlSection>
  )
  const gameSection = (
      <LabeledControlSection variant="editor" label="New game">
        {pick('You play', draft.colour, COLOURS, set('colour'))}
        {times}
        <Button variant="accent" size="md" className="w-full" onClick={start}>Start game</Button>
      </LabeledControlSection>
  )

  return (
    <div data-new-game>
      {opponentSection}
      {gameSection}
      {tune && (
        <LabeledControlSection variant="editor" label="More" collapsible defaultOpen={false}>
          {draft.opponentKey === 'me' && pick('Era', tune.year, [ANY, ...YEARS].map((v) => ({ value: v, label: v === ANY ? 'All years' : v })), tune.setYear)}
          {draft.opponentKey === 'me' && pick('Rating band', tune.band, [ANY, ...BANDS].map((v) => ({ value: String(v), label: v === ANY ? 'Whole career' : String(v) })), tune.setBand)}
          {draft.opponentKey === 'me' && pick('Against opponents rated', tune.oppBand, [ANY, ...OPP_BANDS].map((v) => ({ value: String(v), label: v === ANY ? 'Anyone' : `${v} ± 50` })), tune.setOppBand)}
          {draft.opponentKey === 'me' && pick('Time class', tune.timeClass, [ANY, ...TIME_CLASSES].map((v) => ({ value: v, label: v === ANY ? 'Any' : v })), tune.setTimeClass)}
          <LabeledControl horizontal label={`Sharpness, ${tune.sharpness}`}>
            <ControlSlider min={0} max={4} step={1} value={tune.sharpness} onChange={tune.setSharpness} />
          </LabeledControl>
          {pick('Engine strength, out of book', tune.engineElo, ENGINE_ELOS.map((e) => ({ value: String(e), label: `${e} Elo` })), (v) => tune.setEngineElo(Number(v)))}
        </LabeledControlSection>
      )}
    </div>
  )
}
