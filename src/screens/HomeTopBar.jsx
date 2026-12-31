import { useNavigate } from 'react-router-dom'
import { BrowserTopBar } from '@kolkrabbi/kol-shell'
import { Button } from '@kolkrabbi/kol-component'
import { useFrame } from './Frame.jsx'

/** The top bar of Home and Games: Back, Forward, the path, New game and Paste game. */
export default function HomeTopBar({ crumbs }) {
  const navigate = useNavigate()
  const { path, nav } = useFrame()
  const go = (at, act) => navigate(path(at), { state: { act, at: Date.now() } })
  return (
    <BrowserTopBar
      nav={nav}
      crumbs={crumbs}
      actions={(
        <>
          <Button size="md" radius="full" iconLeft="plus" onClick={() => go('play', 'new')} data-create-pill="new">New game</Button>
          <Button size="md" radius="full" iconLeft="edit" onClick={() => go('analysis', 'paste')} data-create-pill="paste">Paste game</Button>
        </>
      )}
    />
  )
}
