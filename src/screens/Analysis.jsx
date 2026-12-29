import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ChessBoard, ChessControlsProvider, ChessDeskSet, ChessMoveStrip, ChessPanelRow, ChessPhoneBoard, ChessPhoneSet, ChessPlayerBar, GameArchiveOverlay, GamePaste, NotationPanel, PiecePalette, clocksAt, useChessControls, useChessKeyboardShortcuts } from '../chess/index.js'
import { Button, ButtonSplit, CommandOverlay, EditorShell, Input, LabeledControl, LabeledControlSection, LeftRail, Menu, MenuDropdown, RailResize, Switch, TabsRow, Text } from '@kolkrabbi/kol-component'
import * as chessData from '../data/sample-games.js'
import { EngineProvider, useEngineState } from '../engine/EngineContext'
import { EngineTab, OpeningStrip } from '../engine/AnalysisPanel'
import GameReview from '../engine/ReviewPanel'
import OpeningAutopsy from '../insights/OpeningAutopsy'
import { capturedFrom } from '../lib/captured.js'
import { takeQueuedGame } from '../lib/gameHandoff'
import { dateOf, openingOf, titleOf, useGames, usePgn } from '../lib/games.js'
import { PhoneScreen, PhoneWindowRail, PhoneStack, PhoneTable, PhoneTabs } from '@kolkrabbi/kol-shell'
import { setPref, usePrefs } from '../lib/prefs.js'
import { formatClock } from '../play/timeControls.js'
import { SCREENS, useBoardSettings, useFrame, useOwnFoot, useScreenMenus } from './Frame.jsx'
import { gameColumns } from './GameRow.jsx'
import Explore from './Explore.jsx'
import { AnalysisRail, SameOpening } from './BoardRails.jsx'

const CELLS = [{ value: 'moves', label: 'Moves', icon: 'list-bullet' }, { value: 'engine', label: 'Engine', icon: 'bolt-solid' }, { value: 'review', label: 'Review', icon: 'star-solid' }, { value: 'explore', label: 'Explore', icon: 'compass-solid' }]
const SUBS = [{ value: 'moves', label: 'Moves' }, { value: 'info', label: 'Info' }, { value: 'openings', label: 'Openings' }]
const say = (v) => (v ? String(v).replace(/^./, (ch) => ch.toUpperCase()) : 'None')

const Fact = ({ label, children }) => (
  <LabeledControl horizontal align="end" text label={label}><Text variant="value" ink="strong">{children}</Text></LabeledControl>
)
const SAMPLES = chessData.getSampleGames()
const PICKS = 200

function Screen({ onGame }) {
  const c = useChessControls()
  const prefs = usePrefs()
  const { games: archived } = useGames()
  const games = archived ?? SAMPLES
  const { state } = useLocation()
  const [archive, setArchive] = useState(false)
  const [paste, setPaste] = useState(false)
  const [reviewing, setReviewing] = useState(false)
  const [fileOpen, setFileOpen] = useState(false)
  const [tab, setTab] = useState('moves')
  const [sub, setSub] = useState('moves')
  const engine = useEngineState()
  const [finder, setFinder] = useState(false)
  const [find, setFind] = useState('')
  const fileRef = useRef(null)
  const { phone, path, openSettings } = useFrame()
  const boardSettings = useBoardSettings()
  const navigate = useNavigate()
  const [rail, setRail] = useState(null)
  const [rest, setRest] = useState('half')
  const { left: leftOpen, right: rightOpen } = prefs.boardRails
  const showRail = (side, open) => setPref('boardRails', (held) => ({ ...held, [side]: open }))
  const openCell = (value) => {
    if (phone || !rightOpen || (value !== 'engine' && value !== 'review')) return setTab(value)
    setTab('moves')
    if (value === 'engine') engine?.setEngineOn(true)
    else setReviewing(true)
  }
  const showRight = (open) => {
    showRail('right', open)
    setReviewing(open && tab === 'review')
    if (open && (tab === 'engine' || tab === 'review')) setTab('moves')
  }
  const underBoard = useRef(null)
  const topBar = useRef(null)
  useOwnFoot(phone)
  useChessKeyboardShortcuts()

  useEffect(() => { c.setPieceSet(prefs.pieceSet) }, [prefs.pieceSet]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { c.setBoardTheme(prefs.boardTheme) }, [prefs.boardTheme]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (state?.act === 'flip') c.toggleOrientation()
    if (state?.act === 'paste') setPaste(true)
    if (state?.act === 'review') { openCell('review'); if (phone) setRail('engine') }
  }, [state?.at]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const down = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('input, textarea, [contenteditable="true"]')) return
      if (e.key === 'g' || e.key === 'G') { e.preventDefault(); setFinder(true) }
    }
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
  }, [])

  const [picks, setPicks] = useState(PICKS)
  const wanted = useRef(null)
  const load = async (picked) => {
    setArchive(false)
    wanted.current = picked
    await chessData.loadPgn(picked)
    if (wanted.current !== picked || !picked.pgn) return
    onGame(picked)
    c.setSelectedGameId(picked.id)
  }
  const game = c.positionOnly ? null : c.selectedGame
  const name = game ? titleOf(game) : 'Position'
  const rename = (text) => { if (text !== name) setPref('names', (names) => ({ ...names, [game.id]: text })) }
  const copyPgn = () => navigator.clipboard?.writeText(c.getPgnWithVariations())
  const newGame = () => navigate(path('play'), { state: { act: 'new', at: Date.now() } })
  const fileRows = [
    { label: 'New game', icon: 'plus', run: newGame },
    { label: 'Open game', icon: 'folder', run: () => setArchive(true) },
    { label: 'Paste game', icon: 'edit', run: () => setPaste(true) },
    { label: 'Copy PGN', icon: 'copy', run: copyPgn },
    { label: 'Flip board', icon: 'refresh', shortcut: 'F', run: c.toggleOrientation },
  ]
  useScreenMenus([
    { label: 'File', submenu: [fileRows] },
    { label: 'View', submenu: [[{ label: 'Flip board', icon: 'refresh', shortcut: 'F', run: c.toggleOrientation }, { label: leftOpen ? 'Hide the left rail' : 'Show the left rail', icon: 'panel-left', shortcut: '[', run: () => showRail('left', !leftOpen) }, { label: rightOpen ? 'Hide the right rail' : 'Show the right rail', icon: 'panel-right', shortcut: ']', run: () => showRight(!rightOpen) }]] },
  ])

  const q = find.trim().toLowerCase()
  const gameRow = (g) => ({ id: g.id, label: titleOf(g), hint: openingOf(g) || dateOf(g), icon: 'chess-pawn', run: () => load(g) })
  const found = finder && q ? games.filter((g) => titleOf(g).toLowerCase().includes(q) || String(openingOf(g) ?? '').toLowerCase().includes(q)).slice(0, 50).map(gameRow) : []
  const pickable = useMemo(() => (game ? [game, ...games.filter((g) => g.id !== game.id)] : games).slice(0, picks).map((g) => ({ value: g.id, label: titleOf(g) })), [game, games, picks, prefs.names])
  const morePicks = ({ target: t }) => { if (picks < games.length && t.scrollHeight - t.scrollTop - t.clientHeight < t.clientHeight) setPicks(picks + PICKS) }
  const closeFinder = () => { setFinder(false); setFind('') }
  const sans = c.notationPairs.flatMap((p) => [p.white?.san, p.black?.san]).filter(Boolean)

  const facts = game && (
    <>
      <Fact label="Players">{game.player?.rating || 'No rating'} vs {game.opponent?.rating || 'No rating'}</Fact>
      <Fact label="Result">{say(game.playerResult)}</Fact>
      <Fact label="Time control">{say(game.timeClass)}</Fact>
      <Fact label="Date">{dateOf(game) || 'No date'}</Fact>
      {game.termination && <Fact label="Termination">{game.termination}</Fact>}
    </>
  )

  const left = (
    <RailResize token="kol-kolbox-rail-left" side="left">
      <LeftRail variant="editor"
        onCollapse={() => showRail('left', false)}
        shortcuts={{ minimize: '[' }}
        file={(
          <span ref={fileRef} className="-my-px -ml-1.5 flex min-w-0 max-w-[calc(100%+0.375rem)]">
            <ButtonSplit variant="ghost" menuLabel="File menu" menuOpen={fileOpen} onMenu={() => setFileOpen((o) => !o)}
              onRename={game ? rename : undefined} renameValue={name}
              className="min-w-0 shrink! [&>button]:px-[5px]!" />
          </span>
        )}
        place={game?.month}
        sections={leftOpen ? [
          { id: 'game', label: 'Game', children: facts ?? <Text as="p" variant="help" ink="body">No game is open.</Text> },
          { id: 'opening', label: 'This opening', children: <SameOpening game={game} games={games} onLoad={load} /> },
        ] : []}
      />
    </RailResize>
  )

  const white = game ? (game.playerColor === 'black' ? game.opponent : game.player) : null
  const black = game ? (game.playerColor === 'black' ? game.player : game.opponent) : null
  const taken = capturedFrom(c.activeFen)
  const clocks = clocksAt(game, c.moveIndex)
  const toMove = c.moveIndex % 2 === 0 ? 'white' : 'black'
  const bar = (who, fallback, side) => <ChessPlayerBar name={who?.username ?? fallback} detail={who?.rating ? String(who.rating) : ''} captured={taken[side]} capturedColor={side === 'white' ? 'black' : 'white'} pieceSet={c.pieceSet} time={clocks ? formatClock(clocks[side]) : null} active={Boolean(clocks) && toMove === side} />
  const tip = prefs.arrow && engine?.engineOn && !c.isEditMode ? engine.best?.pv?.[0] : null
  const arrows = tip ? [{ from: tip.slice(0, 2), to: tip.slice(2, 4), tone: 'muted' }] : null

  const panel = (
    <>
      {tab === 'moves' && sub === 'moves' && (
        <>
          {(phone || !rightOpen) && (
            <ChessPanelRow data-engine-row>
              <Switch size="sm" checked={Boolean(engine?.engineOn)} onChange={(on) => engine?.setEngineOn(on)} aria-label="Engine" />
              <Text variant="label" ink="scream">Engine</Text>
              <Text variant="value" ink="meta" className="ml-auto">Stockfish</Text>
            </ChessPanelRow>
          )}
          <ChessPanelRow data-position-name>
            <Text variant="label" ink="strong" className="min-w-0 truncate">{(game && openingOf(game) && say(openingOf(game))) || 'Starting position'}</Text>
          </ChessPanelRow>
          {c.isEditMode && (
            <ChessPanelRow stacked data-setup>
              <PiecePalette />
              <Button variant="secondary" size="xs" iconLeft="x" onClick={c.loadEmptyPosition}>Clear board</Button>
            </ChessPanelRow>
          )}
          <div data-b-region="moves">
            <NotationPanel
              notationPairs={c.notationPairs}
              activePly={c.moveIndex}
              onSelectPly={c.selectPly}
              isLoading={c.isLoading}
              sidelines={c.sidelines}
              activeSideline={c.activeSideline}
              onSelectSidelineMove={c.goToSidelineMove}
            />
          </div>
        </>
      )}
      {tab === 'moves' && sub === 'info' && (
        <LabeledControlSection variant="editor" label="Game">
          {/* The list draws 200 games, and 200 more each time it is scrolled near its end: all 27,200 at once hold the page for seconds. */}
          <div className="contents" onScrollCapture={morePicks}>
            <MenuDropdown fused={false} variant="primary" size="xs" ariaLabel="Game" value={game?.id ?? ''} placeholder="No game"
              options={pickable} onChange={(id) => { setPicks(PICKS); load(games.find((g) => g.id === id) ?? game) }} />
          </div>
          {facts}
        </LabeledControlSection>
      )}
      {tab === 'moves' && sub === 'openings' && (
        <LabeledControlSection variant="editor" label="Opening">
          <OpeningStrip />
        </LabeledControlSection>
      )}
      {tab === 'engine' && (
        <>
          <LabeledControlSection variant="editor" label="Engine" collapsible>
            <div data-b-region="eval"><EngineTab active opening={false} /></div>
          </LabeledControlSection>
          <OpeningAutopsy rail sans={sans} />
        </>
      )}
      {tab === 'review' && (
        <LabeledControlSection variant="editor" label="Review" collapsible>
          <GameReview active compact />
        </LabeledControlSection>
      )}
      {tab === 'explore' && <Explore fen={c.activeFen} onMove={c.playMove} />}
    </>
  )

  const transport = (
    <>
      <div data-b-region="playback" className="flex select-none gap-1">
        <Button variant="primary" size="md" className="min-w-0 flex-1" iconOnly="skip-start" aria-label="First move" disabled={c.moveIndex <= 0} onClick={c.goToStart} />
        <Button variant="primary" size="md" className="min-w-0 flex-1" iconOnly="step-back" aria-label="Step back" disabled={c.moveIndex <= 0} onClick={c.stepBackward} />
        <Button variant="primary" size="md" className="min-w-0 flex-1" iconOnly={c.isPlaying ? 'pause' : 'play'} aria-label={c.isPlaying ? 'Pause' : 'Play'} onClick={c.togglePlayback} />
        <Button variant="primary" size="md" className="min-w-0 flex-1" iconOnly="step-forward" aria-label="Step forward" disabled={c.moveIndex >= c.snapshots.length - 1} onClick={c.stepForward} />
        <Button variant="primary" size="md" className="min-w-0 flex-1" iconOnly="skip-end" aria-label="Last move" disabled={c.moveIndex >= c.snapshots.length - 1} onClick={c.goToEnd} />
      </div>
    </>
  )


  const board = (
    <ChessBoard
            fen={c.activeFen}
            size="fluid" markable
            orientation={c.orientation}
            lastMove={c.lastMove}
            pieceSet={c.pieceSet}
            boardTheme={c.boardTheme}
            interactive={!c.isEditMode}
            onMove={c.playMove}
            onSquareClick={c.isEditMode ? c.placePiece : null}
            arrows={arrows}
            showLegal={prefs.showLegal}
            highlightLast={prefs.highlightLast}
            coordinates={prefs.coordinates}
          />
  )
  const overlays = (
    <>
      <CommandOverlay open={finder} onClose={closeFinder} query={find} onQueryChange={setFind} results={found}
        suggestions={finder ? games.slice(0, 20).map(gameRow) : []} onSelect={(row) => row.run?.()}
        placeholder="Find a game by name or opening…" selectLabel="Load game" aria-label="Find a game" />
      <GameArchiveOverlay open={archive} onClose={() => setArchive(false)} chessData={chessData} onGameLoad={load} />
    </>
  )

  if (phone) {
    const shut = () => { setRail(null); setPaste(false); setFind('') }
    const pick = (g) => { load(g); shut() }
    const hits = (q ? games.filter((g) => titleOf(g).toLowerCase().includes(q) || String(openingOf(g) ?? '').toLowerCase().includes(q)) : games).slice(0, 50)
    const shown = paste ? 'paste' : rail
    const first = c.moveIndex <= 0, last = c.moveIndex >= c.snapshots.length - 1
    const steps = [
      { icon: 'chevron-left', label: 'Back', disabled: first, onClick: c.stepBackward },
      { icon: 'chevron-right', label: 'Forward', disabled: last, onClick: c.stepForward },
    ]
    const flip = { icon: 'refresh', label: 'Flip board', onClick: c.toggleOrientation }
    const strip = <ChessMoveStrip notationPairs={c.notationPairs} activePly={c.moveIndex} onSelectPly={c.selectPly} />
    const sheets = (
      <>
        {shown === 'paste' && <PhoneWindowRail title="Paste game" onClose={shut}><GamePaste inline chessData={chessData} onLoad={(g) => { onGame(g); shut() }} /></PhoneWindowRail>}
        {shown === 'find' && (
          <PhoneWindowRail title="Find a game" onClose={shut} flush>
            <PhoneStack><Input type="search" size="lg" placeholder="Search" aria-label="Search" value={find} onChange={(e) => setFind(e.target.value)} onClear={() => setFind('')} /></PhoneStack>
            <PhoneTable rowKey={(g) => g.id} onRow={pick} rows={hits} columns={gameColumns} />
          </PhoneWindowRail>
        )}
        {shown === 'engine' && (
          <PhoneWindowRail title="Engine" onClose={shut} flush>
            <PhoneTabs tabs={CELLS.filter((t) => t.value !== 'explore').map(({ value, label }) => ({ value, label }))} value={tab === 'explore' ? 'engine' : tab} onChange={setTab} />
            {tab === 'moves' && <NotationPanel notationPairs={c.notationPairs} activePly={c.moveIndex} onSelectPly={c.selectPly} isLoading={c.isLoading} sidelines={c.sidelines} activeSideline={c.activeSideline} onSelectSidelineMove={c.goToSidelineMove} />}
            {tab === 'review' && <PhoneStack><GameReview active compact /></PhoneStack>}
            {(tab === 'engine' || tab === 'explore') && <PhoneStack><EngineTab active opening={false} /></PhoneStack>}
          </PhoneWindowRail>
        )}
      </>
    )
    if (rail === 'explore') return (
      <PhoneScreen data-b-region="explore" bar={{ title: 'Explore', start: 'back', onStart: shut }} under={strip}
        foot={[{ icon: 'skip-start', label: 'Reset', disabled: first, onClick: c.goToStart }, flip, ...steps]}>
        <ChessPhoneBoard>{board}</ChessPhoneBoard>
        <Explore bare fen={c.activeFen} onMove={c.playMove} />
      </PhoneScreen>
    )
    return (
      <PhoneScreen data-b-region="board" scroll={false} under={strip} footLabels={false}
        bar={{ title: name, start: 'close', startLabel: 'Close', onStart: () => navigate(path('')), more: [[
          { label: 'New game', icon: 'plus', run: newGame },
          { label: 'Find a game', icon: 'search', run: () => setRail('find') },
          { label: 'Copy PGN', icon: 'copy', run: copyPgn },
          { label: 'Board settings', icon: 'gear', run: () => openSettings() },
        ]] }}
        foot={[
          { icon: 'compass', label: 'Explore', onClick: () => setRail('explore') },
          { icon: 'edit', label: 'Paste game', onClick: () => setRail('paste') },
          flip,
          { icon: 'bolt', label: 'Engine', onClick: () => { setTab('engine'); setRail('engine') } },
          ...steps,
        ]}>
        <ChessPhoneSet
          top={c.orientation === 'white' ? bar(black, 'Black', 'black') : bar(white, 'White', 'white')}
          bottom={c.orientation === 'white' ? bar(white, 'White', 'white') : bar(black, 'Black', 'black')}>
          {board}
        </ChessPhoneSet>
        {sheets}
      </PhoneScreen>
    )
  }

  return (
    <EditorShell docked
      left={left}
      right={<AnalysisRail reviewing={reviewing} onReview={() => setReviewing(true)} onHide={() => showRight(false)} />}
      leftHidden={!leftOpen}
      onLeftHidden={(hidden) => showRail('left', !hidden)}
      rightHidden={!rightOpen}
      onRightHidden={(hidden) => showRight(!hidden)}
    >
      <GamePaste chessData={chessData} onLoad={onGame} open={paste} onOpenChange={setPaste} trigger={false} anchor={fileRef} />
      <Menu aria-label="File menu" anchor={fileRef} open={fileOpen} onClose={() => setFileOpen(false)} onSelect={(r) => { setFileOpen(false); r.run?.() }} groups={[fileRows]} />
        <ChessDeskSet settings={boardSettings}
          top={c.orientation === 'white' ? bar(black, 'Black', 'black') : bar(white, 'White', 'white')}
          bottom={c.orientation === 'white' ? bar(white, 'White', 'white') : bar(black, 'Black', 'black')}
          cells={CELLS} cell={tab} onCell={openCell}
          sub={tab === 'moves' && <TabsRow fill size="md" tabs={SUBS} value={sub} onChange={setSub} />}
          panel={panel}
          foot={transport}
          actions={(
            <>
              <Button iconOnly="plus" aria-label="New game" onClick={newGame} />
              <Button iconOnly="copy" aria-label="Copy PGN" onClick={copyPgn} />
              <Button iconOnly="folder" aria-label="Open game" onClick={() => setArchive(true)} />
              <Button iconOnly="search" aria-label="Find a game" onClick={() => setFinder(true)} />
            </>
          )}
          actionsEnd={(
            <>
              <Button iconOnly="refresh" aria-label="Flip board" onClick={c.toggleOrientation} />
              <Button iconOnly="edit" aria-label="Setup position" aria-pressed={c.isEditMode} className={c.isEditMode ? 'kol-btn-pressed' : ''} onClick={c.toggleEditMode} />
            </>
          )}
        >
          {board}
        </ChessDeskSet>
      {overlays}
    </EditorShell>
  )
}

export default function Analysis() {
  const [game, setGame] = useState(takeQueuedGame)
  const { key } = useLocation()
  useEffect(() => {
    const queued = takeQueuedGame()
    if (queued) setGame(queued)
  }, [key])
  const pgn = usePgn(game)
  const opened = useMemo(() => (game && pgn ? { ...game, pgn } : null), [game, pgn])
  return (
    <ChessControlsProvider externalGame={opened} chessData={chessData}>
      <EngineProvider>
        <Screen onGame={setGame} />
      </EngineProvider>
    </ChessControlsProvider>
  )
}
