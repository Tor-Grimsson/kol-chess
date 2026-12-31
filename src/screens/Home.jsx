import { Fragment, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CatalogFrame, HomeSections, PhoneListRow, PhonePage, PhoneSection, PhoneStrip } from '@kolkrabbi/kol-shell'
import { ChessGameCard, ChessRatingTile, TIME_CLASS_ICON } from '../chess/index.js'
import { Avatar, Badge, Button, ButtonBase, CardSection, Divider, Menu, Table, Text, ToggleGroup } from '@kolkrabbi/kol-component'
import { IconLoader } from '@kolkrabbi/kol-icons'
import { getManifest } from '../data/sample-games.js'
import { queueGame } from '../lib/gameHandoff'
import { dateOf, useGames, usePgn } from '../lib/games.js'
import { toggleStar, usePrefs } from '../lib/prefs.js'
import { HOW_TOS } from '../docs/pages.js'
import { diagnose } from '../insights/diagnose.js'
import { initialsOf } from '../play/opponents.js'
import { useFrame } from './Frame.jsx'
import HomeTopBar from './HomeTopBar.jsx'
import ChessHomeRail, { PLAYER, useAccountChip } from './ChessHomeRail.jsx'
import { finalFen } from './Games.jsx'
import { GameBoard } from './GameRow.jsx'

const MANIFEST = getManifest()
const CONTROLS = ['3+0', '10+0', '5+3', 'Unlimited']
const RESULT_LABEL = { win: 'Win', loss: 'Loss', draw: 'Draw' }
const RATED = ['blitz', 'rapid', 'bullet', 'daily']

const movesOf = (pgn) => (pgn?.match(/\d+\.(?!\.)/g) ?? []).length

const Moves = ({ game }) => movesOf(usePgn(game))
const PhoneGame = ({ game: g, ...rest }) => <ChessGameCard fen={finalFen(usePgn(g))} title={`vs ${g.opponent?.username}`} sub={`${RESULT_LABEL[g.playerResult] ?? g.playerResult}, ${dateOf(g)}`} orientation={g.playerColor === 'black' ? 'black' : 'white'} {...rest} />

const Tile = ({ game, label, verb, onClick }) => {
  const pgn = usePgn(game)
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <GameBoard fen={pgn ? finalFen(pgn) : undefined} className="w-full" />
      <Text as="p" variant="row" ink="strong" className="truncate">{label}</Text>
      <Button variant="primary" size="xs" className="w-full" onClick={onClick}>{verb}</Button>
    </div>
  )
}

const PhoneAccount = () => {
  const { account, accountMenu } = useAccountChip()
  return (
    <Menu aria-label="Account" align="end" onSelect={(r) => r.run?.()} groups={accountMenu}
      trigger={({ open, props }) => (
        <ButtonBase hover={false} aria-label="Account" aria-expanded={open} {...props} data-account>
          <Avatar initial={account.initial?.toUpperCase() ?? <IconLoader name="user" size={16} />} src={account.picture} size="md" data-type-free />
        </ButtonBase>
      )} />
  )
}

export default function Home() {
  const navigate = useNavigate()
  const frame = useFrame()
  const { games } = useGames()
  const { starred, pieceSet, boardTheme } = usePrefs()
  const [control, setControl] = useState(CONTROLS[0])

  const all = useMemo(() => (games ? [...games].sort((a, b) => (b.endTime ?? 0) - (a.endTime ?? 0)) : []), [games])
  const byId = useMemo(() => new Map(all.map((g) => [g.id, g])), [all])
  const latest = all[0]
  const recent = all.slice(0, 6)
  const history = all.slice(0, 5)
  const top = useMemo(() => (games ? diagnose(games).findings[0] : null), [games])
  const ratings = RATED.map((t) => [t, all.find((g) => g.timeClass === t)?.player?.rating]).filter(([, r]) => r)

  const load = (game) => { if (!game) return; queueGame(game); navigate(frame.path('analysis')) }
  const go = (at, state) => navigate(frame.path(at), state ? { state: { ...state, at: Date.now() } } : undefined)

  const columns = [
    { header: 'Players', render: (g) => (
      <div className="flex flex-col">
        <span className="kol-table-name truncate">{`${g.player?.username} (${g.player?.rating})`}</span>
        <Text ink="body" className="truncate">{`${g.opponent?.username} (${g.opponent?.rating})`}</Text>
      </div>
    ) },
    { header: 'Result', render: (g) => RESULT_LABEL[g.playerResult] ?? g.playerResult },
    { header: 'Moves', render: (g) => <Moves game={g} /> },
    { header: 'Date', render: (g) => dateOf(g) },
    { header: '', width: 96, render: (g) => <Button variant="primary" size="xs" onClick={(e) => { e.stopPropagation(); load(g) }}>Review</Button> },
    { header: '', width: 48, render: (g) => <Button iconOnly={starred.includes(g.id) ? 'star-solid' : 'star'} aria-label="Star" onClick={(e) => { e.stopPropagation(); toggleStar(g.id) }} /> },
  ]

  if (frame.phone) {
    return (
      <PhonePage title="Home" bleed end={<PhoneAccount />}>
        <HomeSections phone sections={[{ title: 'Start', presses: [
          { label: 'New game', icon: 'plus', onClick: () => go('play', { act: 'new' }) },
          { label: 'Paste game', icon: 'edit', onClick: () => go('analysis', { act: 'paste' }) },
        ] }]} />
        <PhoneSection title="Your games" count={games ? all.length.toLocaleString('en') : undefined} more="View all" onMore={() => go('games')}>
          <PhoneStrip>
            {recent.map((g) => <PhoneGame key={g.id} game={g} pieceSet={pieceSet} boardTheme={boardTheme} onClick={() => load(g)} />)}
          </PhoneStrip>
        </PhoneSection>
        <PhoneSection title="Ratings" more="View all" onMore={() => go('stats')}>
          <PhoneStrip>
            {ratings.map(([t, r]) => <ChessRatingTile key={t} icon={TIME_CLASS_ICON[t] ?? 'clock'} value={r} label={t} onClick={() => go('stats')} />)}
          </PhoneStrip>
        </PhoneSection>
        <PhoneSection title="Next" more="All insights" onMore={() => go('docs/insights')}>
          <PhoneListRow icon="highlighter-circle" label={top?.title ?? 'Reading the archive…'} onClick={() => go('docs/insights')} />
        </PhoneSection>
      </PhonePage>
    )
  }

  return (
    <div className="h-dvh">
      <CatalogFrame sidebar={<ChessHomeRail at="" games={games} byId={byId} onLoad={load} />}>
        <HomeTopBar crumbs={['Home']} />
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto flex max-w-[var(--kol-content-canvas)] flex-col gap-6 px-8 py-6">
            <header className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Avatar initial={initialsOf(PLAYER)} size="md" />
                <Text variant="title" ink="emphasis">{PLAYER}</Text>
              </div>
              <Text variant="meta" ink="body">{`${MANIFEST.totalGames.toLocaleString('en')} games, ${MANIFEST.monthsTracked} months`}</Text>
            </header>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
              <div className="flex min-w-0 flex-col gap-6">
                <CardSection>
                  <div className="@container">
                  <div className="grid grid-cols-3 gap-6 @2xl:grid-cols-[240px_repeat(3,minmax(0,1fr))]">
                    <div className="col-span-3 flex flex-col gap-3 @2xl:col-span-1">
                      <Text as="h2" variant="title" ink="emphasis">Play</Text>
                      <ToggleGroup ariaLabel="Time control" options={CONTROLS.map((id) => ({ value: id, label: id }))} value={control} onChange={setControl} />
                      <Button variant="accent" size="md" className="w-full" onClick={() => go('play', { act: 'start', control })}>Start game</Button>
                      <Button variant="primary" size="xs" className="w-full" onClick={() => go('play')}>Play the bot</Button>
                      <Button variant="primary" size="xs" className="w-full" onClick={() => go('play')}>Play an engine</Button>
                    </div>
                    <Tile game={latest} label={latest ? `vs ${latest.opponent?.username}` : 'Reading the archive…'} verb="Review game" onClick={() => load(latest)} />
                    <Tile label={HOW_TOS[0].title} verb="Next lesson" onClick={() => go(HOW_TOS[0].at)} />
                    <Tile label={top?.title ?? 'Reading the archive…'} verb="See insight" onClick={() => go('docs/insights')} />
                  </div>
                  </div>
                </CardSection>

                <CardSection title="Your games" action={<Badge size="sm">{all.length.toLocaleString('en')}</Badge>}>
                  <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                    {recent.map((g) => (
                      <ButtonBase hover={false} key={g.id} className="flex min-w-0 flex-col gap-2 text-left" onClick={() => load(g)}>
                        <GameBoard game={g} className="w-full" />
                        <Text variant="row" ink="emphasis" className="truncate">{g.opponent?.username}</Text>
                        <Text variant="meta" ink="body">{`${RESULT_LABEL[g.playerResult] ?? g.playerResult}, ${g.timeClass}`}</Text>
                      </ButtonBase>
                    ))}
                  </div>
                  <Button variant="ghost" size="xs" iconRight="chevron-down" onClick={() => go('games')}>View more games</Button>
                </CardSection>

                <CardSection title="Game history">
                  <Table variant="list" columns={columns} rows={history} onOpen={load} />
                  <Button variant="ghost" size="xs" iconRight="chevron-right" onClick={() => go('games')}>View all games</Button>
                </CardSection>
              </div>

              <CardSection title="Stats" action={<Button iconOnly="chevron-right" aria-label="Statistics" onClick={() => go('stats')} />} className="self-start">
                <div className="flex flex-col">
                  <div className="flex items-center justify-between py-2">
                    <Text variant="row" ink="strong">Games</Text>
                    <Text variant="row" ink="emphasis">{all.length.toLocaleString('en')}</Text>
                  </div>
                  {ratings.map(([t, r]) => (
                    <Fragment key={t}>
                      <Divider />
                      <ButtonBase hover={false} className="flex items-center justify-between py-2 text-left" onClick={() => go('stats')}>
                        <Text variant="row" ink="strong" className="capitalize">{t}</Text>
                        <Text variant="row" ink="emphasis">{r}</Text>
                      </ButtonBase>
                    </Fragment>
                  ))}
                </div>
              </CardSection>
            </div>
          </div>
        </div>
      </CatalogFrame>
    </div>
  )
}
