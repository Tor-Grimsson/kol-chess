import { useNavigate } from 'react-router-dom'
import { Button, CodeBlock } from '@kolkrabbi/kol-component'
import { useFrame } from '../screens/Frame.jsx'

/** A how-to's query. Run opens it in the Database screen. */
export default function QueryBlock({ source }) {
  const navigate = useNavigate()
  const { path } = useFrame()
  return (
    <>
      <CodeBlock language="sql" size="sm" code={source} />
      <div>
        <Button size="xs" variant="accent" iconLeft="play" onClick={() => navigate(path('database'), { state: { sql: source, at: Date.now() } })}>Run</Button>
      </div>
    </>
  )
}
