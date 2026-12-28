import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, ControlSlider, LabeledControl, MenuDropdown, ToggleGroup } from '@kolkrabbi/kol-component'
import { ChessTimeGrid, TIME_CLASS_ICON } from '../chess/index.js'
import { PhoneHero, PhonePress, PhoneRow, PhoneScreen, PhoneWindowRail, PhoneStack } from '@kolkrabbi/kol-shell'
import { OPPONENTS } from './opponents.js'
import { PRESETS, UNLIMITED, controlLabel, findControl } from './timeControls.js'
import { ANY, BANDS, ENGINE_ELOS, OPP_BANDS, TIME_CLASSES, YEARS } from './PlayPage.jsx'

const tiles = (list) => list.map((c) => ({ id: c.id, label: controlLabel(c) }))
const GROUPS = [['bullet', 'Bullet'], ['blitz', 'Blitz'], ['rapid', 'Rapid'], ['classical', 'Classical']]
  .map(([klass, label]) => ({ klass, label, controls: tiles([...PRESETS.filter((c) => c.klass === klass), ...(klass === 'classical' ? [UNLIMITED] : [])]) }))
const opts = (list) => list.map((n) => ({ value: String(n), label: String(n) }))
const MINUTES = opts([1, 2, 3, 5, 10, 15, 20, 30, 45, 60, 90])
const SECONDS = opts([0, 1, 2, 3, 5, 10, 15, 20, 30])
const COLOURS = [{ value: 'white', label: 'White' }, { value: 'black', label: 'Black' }, { value: 'random', label: 'Random' }]

/**
 * New game on a phone, wired to parts (plan-2026-12-26-chess-phone-third-pass 1.4, his phone-play and
 * phone-choose-time pictures): the time field, Start game, then the ways to play. Choose time, Opponent and More each
 * open as a window. With `onClose` it is the New game window of a game in play.
 */
export default function NewGamePhone({ initial, onStart, onOpponent, tune, bookPath, onClose }) {
  const navigate = useNavigate()
  const [draft, setDraft] = useState(initial)
  const [step, setStep] = useState(null)
  const [more, setMore] = useState(false)
  useEffect(() => { setDraft(initial) }, [initial])
  const set = (key) => (v) => setDraft((d) => ({ ...d, [key]: v }))
  const picked = findControl(draft.controlId)
  const custom = picked.base == null ? { base: 600, inc: 0 } : picked
  const back = () => setStep(null)
  const start = () => onStart({ ...draft, colour: draft.colour === 'random' ? (Math.random() < 0.5 ? 'white' : 'black') : draft.colour })
  const pick = (label, value, options, onChange) => (
    <LabeledControl label={label}><MenuDropdown variant="primary" className="w-full" ariaLabel={label} value={String(value)} options={options} onChange={onChange} /></LabeledControl>
  )

  const form = (
    <>
      <PhoneStack data-new-game>
        <PhonePress field icon={TIME_CLASS_ICON[picked.klass]} aria-haspopup="dialog" onClick={() => setStep('time')} data-time-field>{controlLabel(picked)}</PhonePress>
        <PhonePress tone="accent" onClick={start} data-start-game>Start game</PhonePress>
      </PhoneStack>
      <PhoneStack className="pt-4">
        <PhonePress icon="chess-knight" onClick={() => setStep('opponent')} data-way="opponent">Opponent</PhonePress>
        {tune && <PhonePress icon="settings-sliders-solid" onClick={() => setStep('tune')} data-way="tune">More</PhonePress>}
        {bookPath && <PhonePress icon="info-solid" onClick={() => navigate(bookPath)} data-way="bot">How the bot works</PhonePress>}
      </PhoneStack>
    </>
  )

  const windows = (
    <>
      {step === 'time' && (
        <PhoneWindowRail title="Choose time" onClose={back}>
          <ChessTimeGrid groups={GROUPS} value={draft.controlId} onChange={(id) => { set('controlId')(id); back() }} />
          <Button variant="text" className="self-center" iconRight={more ? 'chevron-up' : 'chevron-down'} aria-expanded={more} onClick={() => setMore((v) => !v)} data-more-time>More time controls</Button>
          {more && (
            <div className="grid grid-cols-2 gap-2" data-custom-time>
              {pick('Minutes', custom.base / 60, MINUTES, (v) => set('controlId')(`${v}+${custom.inc}`))}
              {pick('Seconds added per move', custom.inc, SECONDS, (v) => set('controlId')(`${custom.base / 60}+${v}`))}
            </div>
          )}
        </PhoneWindowRail>
      )}
      {step === 'opponent' && (
        <PhoneWindowRail title="Opponent" onClose={back}>
          <LabeledControl label="You play"><ToggleGroup className="w-full" ariaLabel="You play" options={COLOURS} value={draft.colour} onChange={set('colour')} /></LabeledControl>
          <div className="flex flex-col" data-opponents>
            {OPPONENTS.map((o) => <PhoneRow key={o.key} title={o.label} sub={o.note} lit={o.key === draft.opponentKey} onClick={() => { set('opponentKey')(o.key); onOpponent?.(o.key) }} />)}
          </div>
        </PhoneWindowRail>
      )}
      {step === 'tune' && tune && (
        <PhoneWindowRail title="More" onClose={back}>
          {draft.opponentKey === 'me' && pick('Era', tune.year, [ANY, ...YEARS].map((v) => ({ value: v, label: v === ANY ? 'All years' : v })), tune.setYear)}
          {draft.opponentKey === 'me' && pick('Rating band', tune.band, [ANY, ...BANDS].map((v) => ({ value: String(v), label: v === ANY ? 'Whole career' : String(v) })), tune.setBand)}
          {draft.opponentKey === 'me' && pick('Against opponents rated', tune.oppBand, [ANY, ...OPP_BANDS].map((v) => ({ value: String(v), label: v === ANY ? 'Anyone' : `${v} ± 50` })), tune.setOppBand)}
          {draft.opponentKey === 'me' && pick('Time class', tune.timeClass, [ANY, ...TIME_CLASSES].map((v) => ({ value: v, label: v === ANY ? 'Any' : v })), tune.setTimeClass)}
          <LabeledControl label={`Sharpness, ${tune.sharpness}`}><ControlSlider min={0} max={4} step={1} value={tune.sharpness} onChange={tune.setSharpness} /></LabeledControl>
          {pick('Engine strength, out of book', tune.engineElo, ENGINE_ELOS.map((e) => ({ value: String(e), label: `${e} Elo` })), (v) => tune.setEngineElo(Number(v)))}
        </PhoneWindowRail>
      )}
    </>
  )

  if (onClose) return step ? windows : <PhoneWindowRail title="New game" onClose={onClose} flush>{form}</PhoneWindowRail>
  return (
    <PhoneScreen nav bar={{ title: 'Play' }} data-b-region="play">
      <PhoneHero icon="chess-pawn" />
      {form}
      {windows}
    </PhoneScreen>
  )
}
