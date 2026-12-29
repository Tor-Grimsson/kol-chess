import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ChessBoard, ChessDeskSet, ChessExploreRow, ChessMoveStrip, ChessPhoneSet, ChessPlayerBar, NotationPanel, resolveGameInput } from '../chess/index.js'
import { Badge, Button, MenuDropdown, TabsRow, EditorShell, LabeledControl, LabeledControlSection, LeftRail, RailResize, Text } from '@kolkrabbi/kol-component'
import { PhoneScreen, PhoneWindowRail } from '@kolkrabbi/kol-shell'
import { useBoardSettings, useFrame, useLiveGame, useOwnFoot } from './Frame.jsx'
import { ANY, BANDS, ENGINE_ELOS, YEARS, usePlay } from '../play/PlayPage.jsx'
import NewGame from '../play/NewGame.jsx'
import NewGamePhone from '../play/NewGamePhone.jsx'
import { findControl, formatClock } from '../play/timeControls.js'
import { capturedFrom } from '../lib/captured.js'
import { Chess, INITIAL_FEN } from '../lib/rules.js'
import { queueGame } from '../lib/gameHandoff'
import { usePrefs } from '../lib/prefs.js'

export const engineSection = (engineElo, setEngineElo) => (
  <LabeledControlSection variant="editor" label="Engine strength">
    <LabeledControl label="ENGINE STRENGTH, OUT OF BOOK">
      <MenuDropdown fused={false} variant="primary" size="xs" value={String(engineElo)} options={ENGINE_ELOS.map((e) => ({ value: String(e), label: `${e} Elo` }))} onChange={(v) => setEngineElo(Number(v))} />
    </LabeledControl>
  </LabeledControlSection>
)

export const eraRows = ({ year, setYear, band, setBand }) => (
  <>
    <LabeledControl label="ERA">
      <MenuDropdown fused={false} variant="primary" size="xs" value={year} options={[ANY, ...YEARS].map((v) => ({ value: v, label: v === ANY ? 'All years' : v }))} onChange={setYear} />
    </LabeledControl>
    <LabeledControl label="RATING BAND">
      <MenuDropdown fused={false} variant="primary" size="xs" value={String(band)} options={[ANY, ...BANDS].map((v) => ({ value: String(v), label: v === ANY ? 'Whole career' : String(v) }))} onChange={setBand} />
    </LabeledControl>
  </>
)

function HowItPicks({ p }) {
  const { book, bookHere, lastSource, oppBand, timeClass } = p
  return (
    <div className="flex flex-col gap-3">
      {lastSource && (
        <Text as="p" variant="help" ink="body">
          Last reply <strong>{lastSource.san}</strong>
          {lastSource.kind === 'book'
            ? `, played ${lastSource.n}× from this position, ${lastSource.scorePct.toFixed(0)}% score${lastSource.thinkMs ? `, thought for ${(lastSource.thinkMs / 1000).toFixed(1)}s` : ''}`
            : lastSource.kind === 'model'
              ? `, the model at ${lastSource.elo}${lastSource.share ? `, ${(lastSource.share * 100).toFixed(0)}% of its weight` : ''}`
              : `, engine, ${lastSource.elo} Elo`}
        </Text>
      )}
      {bookHere.length > 0 ? (
        <div className="flex flex-col gap-1">
          <Text variant="label" ink="body">WHAT THEY PLAY HERE</Text>
          {(oppBand !== ANY || timeClass !== ANY) && (
            <Text as="p" variant="help" ink="meta">Counts and scores are whole-history; the filters change which move gets picked, not what it scored inside the slice.</Text>
          )}
          {bookHere.slice(0, 6).map((c) => <ChessExploreRow key={c.san} san={c.san} games={c.n} scorePct={c.scorePct} flush />)}
        </div>
      ) : (
        book && <Text as="p" variant="help" ink="meta">Out of book: the engine is playing from here.</Text>
      )}
    </div>
  )
}

const CELLS = [{ value: 'new', label: 'New game', icon: 'plus-circle-solid' }, { value: 'moves', label: 'Moves', icon: 'list-bullet' }, { value: 'picks', label: 'How it picks', icon: 'info-solid' }]
const LOW_MS = 20000

export default function Play() {
  const p = usePlay()
  const prefs = usePrefs()
  const { state } = useLocation()
  const [flip, setFlip] = useState(false)
  const [seen, setSeen] = useState(null)
  const [tab, setTab] = useState('new')
  const [finding, setFinding] = useState(false)
  const [collapsed, setCollapsed] = useState(true)
  const { phone, path, openSettings } = useFrame()
  const boardSettings = useBoardSettings()
  const navigate = useNavigate()
  const [form, setForm] = useState(false)
  const [sheet, setSheet] = useState(null)
  const [rest, setRest] = useState('half')
  const underBoard = useRef(null)
  const topBar = useRef(null)
  const { clocks, turn, opponent, control, inGame, bookError, setDialogOpen, pickOpponent, theirKey, myKey, fen, myColour, myTurn, over, dests, onMove, pairs, moves, settings, startGame, status, book, bookHere, started, resign, takeback } = p

  useEffect(() => {
    if (state?.act === 'start') begin({ ...settings, controlId: findControl(state.control).id })
    if (state?.act === 'new') setTab('new')
    if (state?.act === 'flip') setFlip((f) => !f)
  }, [state?.at]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const down = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f') { e.preventDefault(); setTab('new'); setFinding(true) }
    }
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
  }, [])

  const begin = (next) => { startGame(next); setTab('moves'); setForm(false) }
  useOwnFoot(phone && inGame)
  useLiveGame(started && !over)
  const choose = (key) => { pickOpponent(key); setDialogOpen(false); setTab('new') }
  const taken = capturedFrom(inGame ? fen : INITIAL_FEN)

  const orientation = flip ? (myColour === 'white' ? 'black' : 'white') : myColour
  const bar = (side, name) => {
    const mine = side === myKey
    return (
      <ChessPlayerBar name={name}
        captured={taken[side === 'w' ? 'white' : 'black']} capturedColor={side === 'w' ? 'black' : 'white'} pieceSet={prefs.pieceSet}
        time={control.base === null ? null : formatClock(inGame ? clocks[side] : control.base * 1000)}
        active={inGame && started && !over && turn === side}
        low={inGame && clocks[side] !== null && clocks[side] < LOW_MS}
        end={inGame && (!phone || (mine && over)) && (mine
          ? <Badge variant={over ? 'warning' : 'secondary'} size="sm">{status}</Badge>
          : book && <Badge variant={bookHere.length ? 'success' : 'outline'} size="sm">{bookHere.length ? `In book, ${bookHere.length}` : 'Out of book'}</Badge>)} />
    )
  }
  const top = orientation === myColour ? bar(theirKey, opponent.label) : bar(myKey, 'You')
  const bottom = orientation === myColour ? bar(myKey, 'You') : bar(theirKey, opponent.label)

  const left = (
    <RailResize token="kol-kolbox-rail-left" side="left">
      <LeftRail variant="editor"
        collapsed={collapsed}
        onCollapse={() => setCollapsed(true)}
        file={<span className="truncate">{inGame ? opponent.label : 'Play'}</span>}
        place={inGame ? (control.base !== null ? control.id : 'Unlimited') : 'Pick an opponent'}
        sections={[]}
      />
    </RailResize>
  )

  const panel = (
    <>
      {tab === 'new' && (
        <NewGame initial={settings} onStart={begin} onOpponent={choose} finding={finding} onFinding={setFinding}
          tune={{ year: p.year, setYear: p.setYear, band: p.band, setBand: p.setBand, oppBand: p.oppBand, setOppBand: p.setOppBand, timeClass: p.timeClass, setTimeClass: p.setTimeClass, sharpness: p.sharpness, setSharpness: p.setSharpness, engineElo: prefs.engineElo, setEngineElo: p.setEngineElo }} />
      )}
      {tab === 'moves' && (
        <div data-b-region="moves">
          {inGame ? <NotationPanel notationPairs={pairs} activePly={moves.length} /> : <Text as="p" variant="help" ink="meta" className="px-4 py-3">Pick an opponent</Text>}
          {bookError && <Text as="p" variant="help" ink="body" className="px-4 py-2">{bookError}</Text>}
        </div>
      )}
      {tab === 'picks' && (
        <LabeledControlSection variant="editor" label="How it picks">
          <HowItPicks p={p} />
        </LabeledControlSection>
      )}
    </>
  )

  useEffect(() => setSeen(null), [moves.length])
  const seenFen = useMemo(() => {
    if (seen === null) return null
    const c = new Chess()
    for (const san of moves.slice(0, seen)) c.move(san)
    return c.fen()
  }, [seen, moves])
  const at = seen ?? moves.length
  const see = (ply) => setSeen(ply >= moves.length ? null : Math.max(0, ply))
  const toBoard = async () => {
    const pgn = pairs.map((m) => `${m.moveNumber}. ${m.white?.san ?? ''} ${m.black?.san ?? ''}`.trim()).join(' ')
    const names = myColour === 'white' ? ['You', opponent.label] : [opponent.label, 'You']
    if (pgn) queueGame(await resolveGameInput(`[White "${names[0]}"]\n[Black "${names[1]}"]\n\n${pgn}`))
    navigate(path('analysis'))
  }
  const board = (
    <ChessBoard fen={inGame ? seenFen ?? fen : INITIAL_FEN} size="fluid" markable orientation={orientation} pieceSet={prefs.pieceSet} boardTheme={prefs.boardTheme}
      showLegal={prefs.showLegal} highlightLast={prefs.highlightLast} coordinates={prefs.coordinates}
      interactive={inGame && myTurn && !over && seen === null} dests={inGame && seen === null ? dests : null} onMove={onMove} />
  )

  if (phone) {
    const tune = { year: p.year, setYear: p.setYear, band: p.band, setBand: p.setBand, oppBand: p.oppBand, setOppBand: p.setOppBand, timeClass: p.timeClass, setTimeClass: p.setTimeClass, sharpness: p.sharpness, setSharpness: p.setSharpness, engineElo: prefs.engineElo, setEngineElo: p.setEngineElo }
    const newGame = (onClose) => <NewGamePhone initial={settings} onStart={begin} onOpponent={pickOpponent} tune={tune} bookPath={path('docs/bot')} onClose={onClose} />
    if (!inGame) return newGame()
    const live = started && !over
    return (
      <PhoneScreen data-b-region="play" scroll={false}
        bar={{ title: opponent.label, start: 'back', onStart: () => navigate(path('')) }}
        under={<ChessMoveStrip notationPairs={pairs} activePly={at} onSelectPly={see} />}
        foot={[
          { icon: 'list-bullet', label: 'Options', menu: [[
            { label: 'New game', icon: 'plus', run: () => setForm(true) },
            { label: 'Takeback', icon: 'step-back', disabled: !live, run: () => { if (live) takeback() } },
            { label: 'Flip board', icon: 'refresh', run: () => setFlip((f) => !f) },
            { label: 'Board settings', icon: 'gear', run: () => openSettings() },
            { label: 'Resign', icon: 'flag', tone: 'danger', disabled: !live, run: () => { if (live) resign() } },
          ]] },
          { icon: 'info', label: 'Bot', onClick: () => setSheet('picks') },
          { icon: 'search', label: 'Analysis', onClick: toBoard },
          { icon: 'chevron-left', label: 'Back', disabled: at === 0, onClick: () => see(at - 1) },
          { icon: 'chevron-right', label: 'Forward', disabled: seen === null, onClick: () => see(at + 1) },
        ]}>
        <ChessPhoneSet top={top} bottom={bottom}>{board}</ChessPhoneSet>
        {sheet === 'picks' && <PhoneWindowRail title="How it picks" onClose={() => setSheet(null)}><HowItPicks p={p} /></PhoneWindowRail>}
        {form && newGame(() => setForm(false))}
      </PhoneScreen>
    )
  }

  return (
    <EditorShell docked left={left}>
        <ChessDeskSet settings={boardSettings} top={top} bottom={bottom} cells={CELLS} cell={tab} onCell={setTab}
          panel={panel}
          actions={<Button iconOnly="grid" aria-label="Analysis" onClick={toBoard} />}
          actionsEnd={<Button iconOnly="refresh" aria-label="Flip board" onClick={() => setFlip((f) => !f)} />}
          foot={(
            <>
              <div className="flex gap-1">
                <Button variant="primary" size="md" className="min-w-0 flex-1" iconLeft="flag" disabled={over || !started} onClick={resign}>Resign</Button>
                <Button variant="primary" size="md" className="min-w-0 flex-1" iconLeft="step-back" disabled={!started || over} onClick={takeback}>Takeback</Button>
              </div>
            </>
          )}>
          {board}
        </ChessDeskSet>
    </EditorShell>
  )
}
