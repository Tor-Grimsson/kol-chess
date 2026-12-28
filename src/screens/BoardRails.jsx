import { useMemo } from 'react'
import { LabeledControlSection, Rail, RailHeader, RailResize, Button, Switch, Text, Tooltip, TreeRow } from '@kolkrabbi/kol-component'
import { ChessResultBar } from '../chess/index.js'
import { EngineTab } from '../engine/AnalysisPanel'
import { useEngineState } from '../engine/EngineContext'
import GameReview from '../engine/ReviewPanel'
import { titleOf } from '../lib/games.js'
import { RESULT_LABEL } from '../lib/search.js'
import { computeTotals, openingFamily } from '../stats/aggregate'

const LATEST = 10

/** The left rail's section This opening: the record in the open game's opening, and the latest games in it. */
export function SameOpening({ game, games, onLoad }) {
  const family = openingFamily(game?.eco)
  const same = useMemo(() => (family ? games.filter((g) => openingFamily(g.eco) === family) : []), [family, games])
  const latest = useMemo(() => same.filter((g) => g.id !== game?.id).sort((a, b) => (b.endTime ?? 0) - (a.endTime ?? 0)).slice(0, LATEST), [same, game?.id])
  if (!family) return <Text as="p" variant="help" ink="body">{game ? 'This game has no named opening.' : 'No game is open.'}</Text>
  const totals = computeTotals(same)
  return (
    <div className="flex flex-col gap-3" data-same-opening>
      <ChessResultBar label={family} {...totals} count={totals.games} labels={RESULT_LABEL} />
      <div className="flex flex-col gap-1">
        {latest.map((g) => (
          <TreeRow list key={g.id} label={g.opponent?.username ? `vs ${g.opponent.username}` : titleOf(g)} trailing={RESULT_LABEL[g.playerResult] ?? g.playerResult} onClick={() => onLoad(g)} data-same-opening-game={g.id} />
        ))}
      </div>
    </div>
  )
}

/** The Board's right rail: the engine and the review beside the moves. The engine starts on its switch, the review on its button. */
export function AnalysisRail({ reviewing, onReview, onHide }) {
  const { engineOn, setEngineOn } = useEngineState()
  return (
    <RailResize token="kol-kolbox-rail-right" side="right">
      <Rail mode="docked" side="right" aria-label="Analysis"
        header={<RailHeader docked title="Analysis" actions={<Tooltip label="Hide the right rail" shortcut="]" triggerClassName="inline-flex"><Button iconOnly="panel-right" aria-label="Hide the right rail" onClick={onHide} iconSize={16} /></Tooltip>} />}>
        <LabeledControlSection variant="editor" label="Engine" end={<Switch size="sm" checked={engineOn} onChange={setEngineOn} aria-label="Engine" />}>
          <div data-b-region="eval"><EngineTab opening={false} /></div>
        </LabeledControlSection>
        <LabeledControlSection variant="editor" label="Review" end={!reviewing && <Button variant="secondary" size="xs" onClick={onReview}>Review game</Button>}>
          {reviewing && <GameReview active compact />}
        </LabeledControlSection>
      </Rail>
    </RailResize>
  )
}
