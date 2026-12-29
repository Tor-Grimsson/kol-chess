import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { CommandOverlay, MenuDropdown, Menu, RailSwitcher, useMobile } from '@kolkrabbi/kol-component'
import { HubSettingsRail, PhoneListRow, PhoneNav, PhoneWindowRail, applyStyle, useColors, useStyle } from '@kolkrabbi/kol-shell'
import { useTheme } from '@kolkrabbi/kol-framework'
import { BOARD_THEMES } from '../chess/index.js'
import { DOCS, HOW_TOS } from '../docs/pages.js'
import openingsTsv from '../openings/openings.tsv?raw'
import { getManifest } from '../data/sample-games.js'
import { queueGame } from '../lib/gameHandoff'
import { useGames } from '../lib/games.js'
import { useChessSearch } from '../lib/search.js'
import { setPref, usePrefs } from '../lib/prefs.js'
import useEmbed from '../useEmbed.js'

export const SCREENS = [
  { at: '', label: 'Home', icon: 'chess-pawn' },
  { at: 'games', label: 'Games', icon: 'board-solid' },
  { at: 'analysis', label: 'Board', icon: 'grid', keywords: 'analysis' },
  { at: 'database', label: 'Database', icon: 'terminal' },
  { at: 'stats', label: 'Statistics', icon: 'stat-chart-a', keywords: 'stats' },
  { at: 'docs', label: 'Docs', icon: 'book-open' },
]

/** A game against the bot stands on the Board: `/play` has no place of its own, it lights the Board's. */
const placeOf = (screen) => (screen === 'play' ? 'analysis' : screen)
/** The places in the mobile bar; the rest are under More. */
const IN_BAR = 3

const SHORTCUTS = [
  { section: 'Chess', items: [
    { label: 'Command', combo: '⌘K' },
    { label: 'Settings', combo: '⌘,' },
    { label: 'Shortcuts', combo: 'S' },
    { label: 'Hide or show the switcher', combo: '\\' },
  ] },
  { section: 'Board', items: [
    { label: 'Step back, step forward', combo: '← →' },
    { label: 'Play moves', combo: 'Space' },
    { label: 'Jump to start, jump to end', combo: 'Home End' },
    { label: 'Flip board', combo: 'F' },
    { label: 'Find a game', combo: 'G' },
    { label: 'Left rail, right rail', combo: '[ ]' },
  ] },
]

const OPENINGS = openingsTsv.split('\n').filter(Boolean).map((line) => {
  const [eco, name, moves] = line.split('\t')
  return { eco, name, moves }
})

const MANIFEST = getManifest()
const SPAN = `${new Date(MANIFEST.dateRange.start).getFullYear()}–${new Date(MANIFEST.dateRange.end).getFullYear()}`

export const LINKS = [
  { label: 'REPO', url: 'https://github.com/Tor-Grimsson/kol-chess' },
  { label: 'WRITE-UP', url: 'https://kolkrabbi.io/stack/27200-chess-games' },
]

const ABOUT = [
  '27,200 chess.com games, analysed in the browser.',
  `${MANIFEST.totalGames.toLocaleString('en')} games, one database.`,
  'Every game scraped from chess.com, stored as a browsable archive, replayable move by move, and aggregated into statistics.',
  `${MANIFEST.totalGames.toLocaleString('en')} GAMES, ${MANIFEST.monthsTracked} MONTHLY ARCHIVES, ${SPAN} SPAN`,
  '01 SCRAPE: The chess.com API, pulled month by month: every archive since 2017.',
  '02 STORE: Games kept as monthly JSON shards on a CDN. No server, no backend: the browser loads what it needs.',
  '03 REPLAY: Any game on the board: notation, variations, Stockfish analysis, one-click game review.',
  '04 AGGREGATE: The full set computed client-side: results, openings, streaks, rating history.',
  `${MANIFEST.totalGames.toLocaleString('en')} games pulled monthly from the chess.com API by kol-scrape → monthly JSON shards on the CDN.`,
  'BUILT WITH: React, Vite, KOL design system, chessops, Stockfish 18, DuckDB-WASM',
]

const ABOUT_LINKS = [
  { label: 'KOL-SCRAPE', url: 'https://github.com/Tor-Grimsson/kol-ds/tree/main/packages/scrape' },
  ...LINKS,
]

export const PIECE_SETS = [{ value: 'default', label: 'Default' }, { value: 'set-1', label: 'Set 1' }, { value: 'set-2', label: 'Set 2' }, { value: 'set-3', label: 'Set 3' }]
export const BOARDS = Object.keys(BOARD_THEMES).map((k) => ({ value: k, label: k.replace('-', ' ') }))

const typing = (e) => e.target.closest?.('input, textarea, [contenteditable="true"]')

const FrameContext = createContext(null)
export const useFrame = () => useContext(FrameContext)

/** The board's settings as the gear's menu: piece set and board theme, kept in prefs. */
export function useBoardSettings() {
  const prefs = usePrefs()
  return [
    { group: 'Piece set', value: prefs.pieceSet, onChange: (v) => setPref('pieceSet', v), rows: PIECE_SETS },
    { group: 'Board theme', value: prefs.boardTheme, onChange: (v) => setPref('boardTheme', v), rows: BOARDS },
  ]
}

/** A screen that owns the phone's bottom edge (a game on the board) says so here, and the places bar stands aside. */
export function useOwnFoot(on) {
  const set = useFrame()?.setOwnFoot
  useEffect(() => {
    if (!on || !set) return undefined
    set(true)
    return () => set(false)
  }, [on, set])
}

/** A game in play says so here, and a press on Board, which it stands on, leaves it running. */
export function useLiveGame(on) {
  const live = useFrame()?.live
  useEffect(() => {
    if (!on || !live) return undefined
    live.current = true
    return () => { live.current = false }
  }, [on, live])
}

export function useScreenMenus(groups) {
  const frame = useFrame()
  if (frame) frame.menus.current = groups
  useEffect(() => () => { if (frame) frame.menus.current = [] }, [frame])
}

function FollowStyle() {
  useStyle('kolbox')
  useColors('style')
  return null
}

export default function Frame({ base, style, homes = [''] }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const theme = useTheme()
  const prefs = usePrefs()
  const [command, setCommand] = useState(false)
  const [keys, setKeys] = useState(false)
  const [query, setQuery] = useState('')
  const [settings, setSettings] = useState(false)
  const [tab, setTab] = useState('settings')
  const menus = useRef([])
  const [hidden, setHidden] = useState(false)
  const [menu, setMenu] = useState(false)
  const mark = useRef(null)
  const narrow = useMobile()
  const [ownFoot, setOwnFoot] = useState(false)
  const [more, setMore] = useState(false)
  const live = useRef(false)
  const embedded = useEmbed()

  useEffect(() => {
    if (!style) return undefined
    const before = document.documentElement.getAttribute('data-theme-variant') ?? 'default'
    applyStyle(style)
    return () => applyStyle(before)
  }, [style])

  const path = (at) => `${base}/${at}`
  const { games } = useGames()
  const { find, openItem } = useChessSearch(games, path)
  const rel = pathname.replace(base, '').replace(/^\//, '')
  const atSettings = rel === 'settings'
  const home = atSettings || homes.includes(rel)
  const open = settings || atSettings

  const openSettings = (t = 'settings') => { setTab(t); setSettings(true) }
  const closeSettings = () => { setSettings(false); if (atSettings) navigate(path('')) }

  useEffect(() => {
    const down = (e) => {
      const mod = e.metaKey || e.ctrlKey
      if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); setCommand((o) => !o) }
      else if (mod || typing(e)) return
      else if (e.key === 's' || e.key === 'S') { e.preventDefault(); setKeys((o) => !o) }
      else if (e.key === '\\') { e.preventDefault(); setHidden((h) => !h) }
    }
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
  }, [])

  const go = (to) => { if (to !== path('analysis') || !live.current) navigate(to) }
  const act = (at, what) => navigate(path(at), { state: { act: what, at: Date.now() } })

  const rows = useMemo(() => [
    ...[...SCREENS, ...DOCS].map((s) => ({ id: s.at, label: s.label, icon: s.icon, keywords: s.keywords, group: 'Pages', run: () => go(path(s.at)) })),
    { id: 'new', label: 'New game', icon: 'plus', keywords: 'play', group: 'Actions', run: () => act('play', 'new') },
    { id: 'flip', label: 'Flip board', icon: 'refresh', group: 'Actions', run: () => act(rel === 'play' ? 'play' : 'analysis', 'flip') },
    { id: 'paste', label: 'Paste a game', icon: 'edit', group: 'Actions', run: () => act('analysis', 'paste') },
    { id: 'mode', label: theme.isDark ? 'Light mode' : 'Dark mode', icon: 'contrast', keywords: 'theme switch mode', group: 'Actions', run: theme.toggle },
    { id: 'keys', label: 'Keyboard shortcuts', icon: 'command', group: 'Actions', run: () => setKeys(true) },
  ], [theme.isDark, base, rel]) // eslint-disable-line react-hooks/exhaustive-deps

  const q = query.trim().toLowerCase()
  const results = useMemo(() => {
    if (!q) return []
    const hit = (s) => s.toLowerCase().includes(q)
    const found = find.top(query, 5).map(({ item, type }) => ({
      id: `${type.id}:${item.id}`, label: item.title, hint: item.date, group: 'Games and players', run: () => openItem(item),
    }))
    const openings = q.length < 2 ? [] : OPENINGS.filter((o) => hit(`${o.eco} ${o.name}`)).slice(0, 8).map((o) => ({
      id: `opening:${o.name}`, label: o.name, hint: o.eco, group: 'Openings',
      run: () => { queueGame({ id: `opening:${o.name}`, pgn: o.moves }); navigate(path('analysis')) },
    }))
    const howTos = HOW_TOS.filter((h) => hit(h.title)).map((h) => ({ id: h.at, label: h.title, hint: h.page, icon: 'book-open', group: 'Docs', run: () => navigate(path(h.at)) }))
    return [...rows.filter((r) => hit(`${r.label} ${r.keywords ?? ''}`)), ...howTos, ...found, ...openings, ...find.allRow(query)]
  }, [q, rows, games]) // eslint-disable-line react-hooks/exhaustive-deps

  const close = () => { setCommand(false); setQuery('') }
  const frame = useMemo(() => ({ base, path, openSettings, openCommand: () => setCommand(true), menus, live, phone: narrow, setOwnFoot }), [base, narrow]) // eslint-disable-line react-hooks/exhaustive-deps

  const screen = rel.split('/')[0]
  const pick = (key, label, options) => ({ label, render: () => <MenuDropdown fused={false} variant="primary" size="xs" ariaLabel={label} value={String(prefs[key])} onChange={(v) => setPref(key, v)} options={options} /> })
  const flag = (key, label) => ({ label, type: 'switch', on: prefs[key], onChange: (v) => setPref(key, v) })
  const sections = [
    { label: 'Board', screen: ['analysis', 'play'], rows: [
      pick('pieceSet', 'Piece set', PIECE_SETS),
      pick('boardTheme', 'Board colours', BOARDS),
      pick('coordinates', 'Coordinates', [{ value: 'inside', label: 'Inside' }, { value: 'off', label: 'Off' }]),
      flag('highlightLast', 'Highlight last move'),
      flag('showLegal', 'Show legal moves'),
    ] },
    { label: 'Analysis', screen: ['analysis'], rows: [
      { label: 'Depth', type: 'slider', min: 8, max: 24, step: 1, value: prefs.depth, onChange: (v) => setPref('depth', v) },
      { label: 'Number of lines', type: 'slider', min: 1, max: 5, step: 1, value: prefs.lines, onChange: (v) => setPref('lines', v) },
      flag('arrow', 'Suggestion arrow'),
    ] },
    { label: 'Database', screen: 'database', rows: [{ label: 'Search queries', value: 'Q' }] },
  ]

  const everywhere = narrow && !['analysis', 'play', 'database'].includes(screen)
  const switcher = !home && !narrow && !hidden

  if (embedded) return <FrameContext.Provider value={frame}><Outlet /></FrameContext.Provider>

  return (
    <FrameContext.Provider value={frame}>
      {!style && <FollowStyle />}
      <div className="flex h-dvh" data-chess-frame={base}>
        {switcher && (
          <RailSwitcher ref={mark} markOpen={menu} onMark={() => setMenu((o) => !o)} markLabel="Main menu" markIcon="chess-knight"
            items={SCREENS.map((s) => ({ value: path(s.at), icon: s.icon, label: s.label }))}
            foot={[{ value: 'settings', icon: 'nav-settings', label: 'Settings' }]}
            value={open ? 'settings' : path(placeOf(screen))}
            onSelect={(r) => (r.value === 'settings' ? openSettings() : go(r.value))} />
        )}
        <Menu aria-label="Main menu" anchor={mark} open={menu && switcher} onClose={() => setMenu(false)} placement="right-start"
          onSelect={(r) => { setMenu(false); r.run?.() }}
          groups={[
            [{ label: 'Home', icon: 'chess-pawn', run: () => navigate(path('')) }],
            [{ label: 'Actions…', icon: 'search', shortcut: '⌘K', run: () => setCommand(true) }],
            ...(menus.current.length ? [menus.current] : []),
            [{ label: 'About', run: () => openSettings('about') }, { label: 'Settings…', shortcut: '⌘,', run: () => openSettings() }],
          ]} />
        <div className="relative h-full min-w-0 flex-1">
          <Outlet />
        </div>
        {narrow && !ownFoot && (
          <PhoneNav ariaLabel="Places" onNavigate={(to) => { setMore(false); go(to) }}
            items={[
              ...SCREENS.slice(0, IN_BAR).map((s) => ({ path: path(s.at), label: s.label, icon: s.icon, selected: !more && s.at === placeOf(screen) })),
              { id: 'more', label: 'More', icon: 'more', selected: more || SCREENS.slice(IN_BAR).some((s) => s.at === screen), onPress: () => setMore((o) => !o) },
            ]} />
        )}
        {narrow && !ownFoot && more && (
          <PhoneWindowRail title="More" onClose={() => setMore(false)} flush>
            {SCREENS.slice(IN_BAR).map((s) => <PhoneListRow key={s.at} icon={s.icon} label={s.label} lit={s.at === screen} onClick={() => { setMore(false); go(path(s.at)) }} />)}
            <PhoneListRow icon="nav-settings" label="Settings" onClick={() => { setMore(false); openSettings() }} />
          </PhoneWindowRail>
        )}
        <CommandOverlay
          open={command}
          onClose={close}
          query={query}
          onQueryChange={setQuery}
          results={results}
          suggestions={rows}
          onSelect={(row) => row.run?.()}
          placeholder="Go to, search games and openings…"
          selectLabel="Open"
        />
        <HubSettingsRail
          frame="window"
          open={open}
          onOpen={() => openSettings()}
          onClose={closeSettings}
          tab={tab}
          onTabChange={setTab}
          sections={everywhere ? sections.map((s) => (s.label === 'Database' ? s : { ...s, screen: undefined })) : sections}
          screen={screen}
          display={style ? { style: false, colors: false } : {}}
          shortcuts={SHORTCUTS}
          app={{ name: 'About', about: ABOUT, links: ABOUT_LINKS }}
        />
        <CommandOverlay open={keys} mode="shortcuts" shortcuts={SHORTCUTS} currentPath={pathname} onClose={() => setKeys(false)} />
      </div>
    </FrameContext.Provider>
  )
}
