import { useNavigate } from 'react-router-dom'
import { HomeRail } from '@kolkrabbi/kol-component'
import { IconLoader } from '@kolkrabbi/kol-icons'
import { getSampleGames } from '../data/sample-games.js'
import { titleOf } from '../lib/games.js'
import { useAccount } from '../lib/account.js'
import { useChessSearch } from '../lib/search.js'
import { usePrefs } from '../lib/prefs.js'
import { SCREENS, useFrame } from './Frame.jsx'

export const PLAYER = getSampleGames()[0]?.player?.username ?? 'kol-chess'
const MARK = (size) => <IconLoader name="chess-knight" size={size} />
const ELSEWHERE = [
  ['Blog post', 'https://kolkrabbi.io/stack/27200-chess-games'],
  ['GitHub', 'https://github.com/Tor-Grimsson/kol-chess'],
]

/** Who is signed in, as HomeRail's `account` and `accountMenu`. */
export function useAccountChip() {
  const account = useAccount()
  const { openSettings, signIn, signOut } = useFrame()
  const who = account?.name || account?.email
  return {
    account: { name: who ?? 'Not signed in', initial: who?.[0], picture: account?.avatar ?? undefined },
    accountMenu: account
      ? [[{ label: who, icon: 'user', disabled: true }, { label: 'Account settings…', icon: 'nav-settings', run: () => openSettings('account') }], [{ label: 'Sign out', run: signOut }]]
      : [{ title: 'Not signed in', rows: [{ label: 'Sign in…', icon: 'user', run: signIn }] }],
  }
}

export default function ChessHomeRail({ at, games, byId, onLoad }) {
  const navigate = useNavigate()
  const frame = useFrame()
  const { find } = useChessSearch(games, frame.path)
  const { starred } = usePrefs()
  const chip = useAccountChip()
  return (
    <HomeRail
      title="Chess"
      mark={MARK}
      homeMenu={[
        ELSEWHERE.map(([label, href]) => ({ label, icon: 'external-link', run: () => window.open(href, '_blank', 'noreferrer') })),
        [{ label: 'Settings…', shortcut: '⌘,', run: () => frame.openSettings() }],
      ]}
      headAction={{ icon: 'search', label: 'Search', onClick: frame.openCommand }}
      {...chip}
      {...find.field}
      items={[
        ...SCREENS.map((s) => ({ id: s.at || 'home', icon: s.icon, label: s.label, selected: s.at === at, onClick: () => navigate(frame.path(s.at)) })),
        { id: 'settings', icon: 'nav-settings', label: 'Settings', onClick: () => frame.openSettings() },
      ]}
      starred={byId ? starred.map((id) => byId.get(id)).filter(Boolean).map((g) => ({ id: g.id, icon: 'star', label: titleOf(g), onClick: () => onLoad(g) })) : []}
    />
  )
}
