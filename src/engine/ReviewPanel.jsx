import { useEffect, useMemo, useRef, useState } from 'react'
import { useChessControls, NotationPanel, ChessReviewSummary } from '../chess/index.js'
import { Badge, Progress, Text, Tooltip } from '@kolkrabbi/kol-component'
import { runGameReview, buildReview } from '../brains/review.js'
import { loadOpeningIndex } from '../openings/openings'
import { setPref } from '../lib/prefs.js'

const BADGE_VARIANT = {
  brilliant: 'success',
  great: 'success',
  best: 'success',
  excellent: 'secondary',
  good: 'secondary',
  book: 'outline',
  forced: 'outline',
  inaccuracy: 'info',
  mistake: 'warning',
  blunder: 'critical'
}

const GameReview = ({ active = false, compact = false }) => {
  const { snapshots, selectedGame, selectPly, moveIndex, notationPairs } = useChessControls()
  const [state, setState] = useState({ status: 'idle' })
  const abortRef = useRef(null)

  const gameKey = selectedGame?.id ?? selectedGame?.pgn ?? null

  useEffect(() => {
    abortRef.current?.abort()
    setState({ status: 'idle' })
  }, [gameKey])

  useEffect(() => () => abortRef.current?.abort(), [])

  const start = async () => {
    const controller = new AbortController()
    abortRef.current = controller
    setState({ status: 'running', done: 0, total: snapshots.length })
    try {
      const [positions, openingIndex] = await Promise.all([
        runGameReview(
          snapshots.map((s) => s.fen),
          {
            signal: controller.signal,
            onProgress: (done, total) => setState({ status: 'running', done, total })
          }
        ),
        loadOpeningIndex()
      ])
      const review = buildReview(snapshots, positions, openingIndex)
      setState({ status: 'done', review })
      if (selectedGame?.id) setPref('reviews', (held) => ({ ...held, [selectedGame.id]: review.accuracy }))
    } catch (err) {
      if (!controller.signal.aborted) setState({ status: 'error', message: err.message })
    }
  }

  const review = state.status === 'done' ? state.review : null
  const byPly = useMemo(
    () => new Map((review?.moves ?? []).map((move) => [move.ply, move])),
    [review]
  )

  useEffect(() => {
    if (active && state.status === 'idle' && snapshots.length >= 2) start()
  }, [active, state.status, gameKey, snapshots.length]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex flex-col gap-2">
      <ChessReviewSummary accuracy={review?.accuracy ?? null} counts={review?.counts ?? null}>
        {state.status === 'running' && (
          <Progress value={state.done} max={state.total} caption />
        )}
        {state.status === 'error' && (
          <Text variant="mono" ink="body">{state.message}</Text>
        )}
        {state.status === 'idle' && snapshots.length < 2 && (
          <Text variant="mono" ink="body">Load a game to review.</Text>
        )}
      </ChessReviewSummary>
      {review && (
        <NotationPanel
          notationPairs={notationPairs}
          activePly={moveIndex}
          onSelectPly={selectPly}
          decorate={(entry) => {
            const r = byPly.get(entry.ply)
            if (r && r.classification !== 'excellent' && compact) return (
              <Tooltip label={r.classification}><span className="flex" aria-label={r.classification}><Badge variant={BADGE_VARIANT[r.classification]} size="xs" className="size-2 rounded-full bg-current! p-0" /></span></Tooltip>
            )
            return r && r.classification !== 'excellent' ? (
              <Badge variant={BADGE_VARIANT[r.classification]} size="sm" className="min-w-0">
                <span className="truncate">{r.classification}</span>
              </Badge>
            ) : null
          }}
        />
      )}
    </div>
  )
}

export default GameReview
