import { useCallback, useRef, useState } from 'react'
import { Button, Badge, Progress, Table } from '@kolkrabbi/kol-component'
import { loadMonthlyPgn, getMonthlySummary } from '../data/sample-games.js'
import { runGameReview } from '../brains/review.js'
import { winPctOfLine } from '../engine/uci.js'
import { positionsFromPgn, stratify, summarise } from './phaseSample.js'

const ME = 'Biskupstunga'
const SIZES = [
  { n: 150, label: '150 positions, ~1 min' },
  { n: 300, label: '300 positions, ~2 min' },
  { n: 600, label: '600 positions, ~4 min' }
]

const PHASE_COLUMNS = [
  { header: 'PHASE', accessor: 'label' },
  { header: 'AVG LOSS', accessor: 'avgLoss', render: (p) => (p.avgLoss === null ? 'None' : `${p.avgLoss.toFixed(1)}%`) },
  { header: 'WORST SAMPLED MOVE', accessor: 'worst', wrap: true, render: (p) => `${p.worst ? `${p.worst.san} at ply ${p.worst.ply}, gave up ${p.worst.loss.toFixed(1)}%` : 'None'}, ${p.samples} sampled` },
]

const gatherPool = async (targetGames) => {
  const months = getMonthlySummary()
    .filter((m) => m.total > 0)
    .map((m) => m.month)
  const shuffled = [...months].sort(() => Math.random() - 0.5)
  const pool = []
  let games = 0
  for (const month of shuffled) {
    if (games >= targetGames) break
    const data = await loadMonthlyPgn(month)
    if (!data) continue
    for (const pgn of Object.values(data)) {
      if (games >= targetGames) break
      const ps = positionsFromPgn(pgn, ME)
      if (!ps.length) continue
      pool.push(...ps)
      games += 1
    }
  }
  return { pool, games }
}

const EngineSample = () => {
  const [state, setState] = useState({ status: 'idle' })
  const abortRef = useRef(null)

  const run = useCallback(async (count) => {
    const controller = new AbortController()
    abortRef.current?.abort()
    abortRef.current = controller
    setState({ status: 'gathering' })

    try {
      const { pool, games } = await gatherPool(Math.max(30, Math.ceil(count / 4)))
      if (controller.signal.aborted) return
      if (!pool.length) {
        setState({ status: 'error', message: 'No games came back from the CDN.' })
        return
      }

      const samples = stratify(pool, count)
      const fens = samples.flatMap((s) => [s.fenBefore, s.fenAfter])

      setState({ status: 'running', done: 0, total: fens.length, games })
      const positions = await runGameReview(fens, {
        depth: 14,
        multipv: 1,
        signal: controller.signal,
        onProgress: (done, total) => setState({ status: 'running', done, total, games })
      })
      if (controller.signal.aborted) return

      const drops = samples.map((s, i) => {
        const before = winPctOfLine(positions[i * 2]?.lines?.[0] ?? {})
        const after = winPctOfLine(positions[i * 2 + 1]?.lines?.[0] ?? {})
        if (!Number.isFinite(before) || !Number.isFinite(after)) return NaN
        const whiteToMove = s.fenBefore.split(' ')[1] === 'w'
        return whiteToMove ? before - after : after - before
      })

      setState({ status: 'done', phases: summarise(samples, drops), games, count })
    } catch (err) {
      if (!controller.signal.aborted) setState({ status: 'error', message: err.message })
    }
  }, [])

  const stop = () => {
    abortRef.current?.abort()
    setState({ status: 'idle' })
  }

  return (
    <>
      <h3>Where the points go</h3>
      <p>
        An engine pass over a random sample of my own moves, split by phase. Each sampled move costs two d14 searches, the position before it and after it, because the size of the drop across my move is the whole measurement. Measured at 376 ms per search on this machine, which is also why the whole archive is not an option: it would take about a week.
      </p>

      {state.status === 'idle' && (
        <div className="flex flex-wrap gap-2">
          {SIZES.map((s) => (
            <Button key={s.n} size="xs" onClick={() => run(s.n)}>
              {s.label}
            </Button>
          ))}
        </div>
      )}

      {state.status === 'gathering' && (
        <p>Fetching games…</p>
      )}

      {state.status === 'running' && (
        <div className="flex flex-col gap-2">
          <Progress value={state.done} max={state.total} caption />
          <div>
            <Button variant="ghost" size="xs" onClick={stop}>
              Stop
            </Button>
          </div>
        </div>
      )}

      {state.status === 'error' && (
        <p>{state.message}</p>
      )}

      {state.status === 'done' && (
        <>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" size="sm">
              {state.count} moves over {state.games} games
            </Badge>
          </div>
          <Table className="mt-4" columns={PHASE_COLUMNS} rows={state.phases.map((p) => ({ ...p, id: p.key }))} />
          <p className="mt-4">
            Loss is win-probability given up across one of my own moves, from my side. It is a
            sample, so treat the ordering of the phases as the finding and the exact figures as
            approximate: a second run will not reproduce them to the decimal.
          </p>
          <div>
            <Button variant="ghost" size="xs" onClick={() => setState({ status: 'idle' })}>
              Run again
            </Button>
          </div>
        </>
      )}
    </>
  )
}

export default EngineSample
