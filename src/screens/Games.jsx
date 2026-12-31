import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BrowseBar, CatalogFrame, CatalogSearch, PhoneCaption, PhoneCard, PhoneChips, PhonePage, PhoneStack, PhoneTable, PhoneTabs } from '@kolkrabbi/kol-shell'
import { Button, ButtonBase, ContentCard, Input, RailFile, TabsRow, Text, copyText, useLoadMore } from '@kolkrabbi/kol-component'
import { ChessHoverBoard } from '../chess/index.js'
import { queueGame } from '../lib/gameHandoff'
import { finalFen } from '../lib/finalFen.js'
import { dateOf, kindOf, matchGames, openingOf, titleOf, useGames } from '../lib/games.js'
import { setPref, toggleStar, usePrefs } from '../lib/prefs.js'
import { RESULT_LABEL, useChessSearch } from '../lib/search.js'
import { useFrame } from './Frame.jsx'
import ChessHomeRail from './ChessHomeRail.jsx'
import HomeTopBar from './HomeTopBar.jsx'
import GameFields from './GameFields.jsx'
import GameRow, { GameCard, gameColumns } from './GameRow.jsx'


export { finalFen }

const KINDS = [['all', 'All'], ['starred', 'Starred'], ['live', 'Live'], ['daily', 'Daily'], ['bot', 'Bot']]
const PAGE = 20
const setView = (view) => setPref('gamesView', view)

const PLAYERS = [
  { header: 'Player', sortKey: 'opponent', render: (p) => <span className="kol-table-name truncate">{p.title}</span> },
  { header: 'Games', width: 96, render: (p) => p.games },
  { header: 'Last game', width: 128, phone: false, sortKey: 'date', render: (p) => p.date },
]

/** A mark after the rows: near it, the next page is asked for. */
function LoadMore({ count, more, onMore }) {
  const end = useRef(null)
  useLoadMore(end, { count, more, onMore, near: 1200 })
  return <div ref={end} />
}

export default function Games() {
  const navigate = useNavigate()
  const frame = useFrame()
  const { games, error } = useGames()
  const { starred, pieceSet, boardTheme, gamesView } = usePrefs()
  const { find, openItem } = useChessSearch(games, frame.path)
  const [picked, setPicked] = useState(null)
  const [typed, setTyped] = useState('')
  const [result, setResult] = useState('all')
  const [kind, setKind] = useState('all')
  const [drawn, setDrawn] = useState(PAGE)
  const [railId, setRailId] = useState(null)
  const [pointed, setPointed] = useState(null)
  const byId = useMemo(() => new Map((games ?? []).map((g) => [g.id, g])), [games])

  const load = (game) => { if (!game) return; queueGame(game); navigate(frame.path('analysis')) }
  const review = (game) => { queueGame(game); navigate(frame.path('analysis'), { state: { act: 'review', at: Date.now() } }) }
  const copyPgn = (game) => copyText(game?.pgn).catch(() => {})

  const pointAt = (game, e) => setPointed({ game, row: e.currentTarget.closest('.kol-table-row') })

  const columns = {
    players: PLAYERS,
    games: [
      { header: 'Game', sortKey: 'opponent', render: (i) => (
        <ButtonBase hover={false} className="block h-12 w-full min-w-0 text-left" onClick={() => openItem(i)} data-open-game
          onMouseEnter={(e) => pointAt(i.game, e)} onMouseLeave={() => setPointed(null)} onFocus={(e) => pointAt(i.game, e)} onBlur={() => setPointed(null)}>
          <GameRow game={i.game} />
        </ButtonBase>
      ) },
      { header: 'Date', width: 96, phone: false, sortKey: 'date', render: (i) => i.date },
      { header: '', width: 48, phone: false, render: (i) => <Button iconOnly="settings-01" aria-label="Settings" onClick={(e) => { e.stopPropagation(); setRailId(i.id) }} /> },
    ],
  }

  const results = find.results
  const isKind = (game, id) => id === 'all' || (id === 'starred' ? starred.includes(game.id) : kindOf(game) === id)
  const kindTabs = (list) => KINDS.map(([id, label]) => ({ value: id, label: `${label} (${list.filter((g) => isKind(g, id)).length.toLocaleString('en')})` }))
  const railGame = railId && byId.get(railId)
  const isStarred = railGame && starred.includes(railGame.id)

  if (frame.phone) {
    const found = matchGames(results.items.flatMap((i) => i.game ?? []), typed).filter((g) => result === 'all' || g.playerResult === result)
    const held = found.filter((g) => isKind(g, kind))
    const [now] = results.sorts.filter((s) => s.value === results.sort)
    return (
      <PhonePage title="Games" bleed end={<Button iconOnly="plus" radius="full" variant="accent" aria-label="New game" onClick={() => navigate(frame.path('play'), { state: { act: 'new', at: Date.now() } })} />}>
        <PhoneStack><Input type="search" size="lg" placeholder="Search" aria-label="Search" value={typed} onChange={(e) => setTyped(e.target.value)} onClear={() => setTyped('')} /></PhoneStack>
        <PhoneTabs scroll ariaLabel="Games" value={kind} onChange={(id) => { setKind(id); setDrawn(PAGE) }} tabs={kindTabs(found)} />
        <PhoneChips ariaLabel="Result" value={result} onChange={setResult} chips={[{ value: 'all', label: 'All' }, { value: 'win', label: 'Wins' }, { value: 'draw', label: 'Draws' }, { value: 'loss', label: 'Losses' }]} />
        {games && <PhoneStack><GameFields games={held} /></PhoneStack>}
        {!games && <PhoneCaption>{error ?? 'Reading the archive…'}</PhoneCaption>}
        {games && (
          <BrowseBar count={`${held.length.toLocaleString('en')} ${held.length === 1 ? 'game' : 'games'}`} view={gamesView} onView={setView}
            sort={{ value: results.sort, options: results.sorts, dir: results.dir, onChange: (v) => results.onSort(v, results.sorts.find((s) => s.value === v)?.orders?.[0][0] ?? 'asc'), orders: now?.orders, onDir: (d) => results.onSort(results.sort, d) }} />
        )}
        {games && gamesView === 'list' && <PhoneCard flush><PhoneTable rowKey={(g) => g.id} onRow={load} rows={held.slice(0, 200)} columns={gameColumns} /></PhoneCard>}
        {games && gamesView !== 'list' && <PhoneStack className="pt-3">{held.slice(0, drawn).map((g) => <GameCard key={g.id} game={g} onOpen={() => load(g)} onReview={() => review(g)} />)}</PhoneStack>}
        <LoadMore count={drawn} more={gamesView !== 'list' && drawn < held.length} onMore={() => setDrawn((n) => n + PAGE)} />
      </PhonePage>
    )
  }

  const players = results.tab === 'players'
  const all = results.items.flatMap((i) => i.game ?? [])
  const hits = players ? results.hits : results.hits.filter((h) => isKind(h.item.game, kind))
  const items = hits.map((h) => h.item)
  const count = { id: 'games', label: 'Games', count: hits.length }

  return (
    <div className="h-dvh">
      <CatalogFrame sidebar={<ChessHomeRail at="games" games={games} byId={byId} onLoad={load} />}>
        <HomeTopBar crumbs={[find.state.q ? 'Search results' : 'Games']} />
        {games ? (
          <>
          <GameFields games={items.flatMap((i) => i.game ?? [])} />
          {!players && <div className="shrink-0 px-[34px] pt-2" data-game-kinds><TabsRow ariaLabel="Games" value={kind} onChange={setKind} tabs={kindTabs(all)} /></div>}
          <CatalogSearch key={kind} {...results} items={items} hits={hits} tabs={find.open ? results.tabs.map((t) => (t.id === 'games' && !players ? count : t)) : [count]}
            view={gamesView} onView={setView} stacked={!players} foldFilters columns={columns} onOpen={openItem}
            card={(i) => (i.game
              ? <GameCard game={i.game} onOpen={() => openItem(i)} onReview={() => review(i.game)} onSettings={() => setRailId(i.id)} />
              : <ContentCard file={{ id: i.id, name: i.title, icon: 'user' }} media={<Text variant="title" className="truncate px-4">{i.title}</Text>}
                  meta={<span>{`${i.games} ${i.games === 1 ? 'game' : 'games'}`}</span>} selected={picked === i.id} onSelect={() => setPicked(i.id)} onOpen={() => openItem(i)} />)} />
          </>
        ) : <Text as="p" variant="meta" ink="body" className="px-8 pt-5" role="status" data-count-line>{error ?? 'Reading the archive…'}</Text>}
        {pointed && (
          <ChessHoverBoard fen={finalFen(pointed.game.pgn) ?? undefined} anchor={pointed.row}
            orientation={pointed.game.playerColor === 'black' ? 'black' : 'white'} pieceSet={pieceSet} boardTheme={boardTheme} />
        )}
        {railGame && (
          <RailFile
            key={railGame.id}
            title="Game"
            file={{
              id: railGame.id,
              name: titleOf(railGame),
              details: [
                { label: 'Opening', value: openingOf(railGame) },
                { label: 'Result', value: RESULT_LABEL[railGame.playerResult] ?? railGame.playerResult },
                { label: 'Date', value: dateOf(railGame) },
                { label: 'Ratings', value: `${railGame.player?.rating} vs ${railGame.opponent?.rating}` },
              ],
            }}
            onClose={() => setRailId(null)}
            verbs={[
              { icon: 'chess-knight', label: 'Load on board', run: () => load(railGame) },
              { icon: isStarred ? 'star-solid' : 'star', label: isStarred ? 'Unstar' : 'Star', run: () => toggleStar(railGame.id) },
              { icon: 'copy', label: 'Copy PGN', run: () => copyPgn(railGame) },
            ]}
          />
        )}
      </CatalogFrame>
    </div>
  )
}
