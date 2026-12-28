import { Button, ButtonBase, Card, Divider, Text, Toggle } from '@kolkrabbi/kol-component'
import { IconLoader } from '@kolkrabbi/kol-icons'
import ChessBoard from './ChessBoard.jsx'
import ChessResultMark from './ChessResultMark.jsx'

const FACTS = ['opening', 'moves', 'ending']

function Player({ side, name, rating, change }) {
  return (
    <span className="flex min-w-0 items-center gap-2 @max-xl:gap-1.5" data-game-player={side}>
      <span role="img" aria-label={side === 'white' ? 'White' : 'Black'} className={`size-3 shrink-0 rounded-(--kol-radius-2) ring-1 ring-fg-24 ${side === 'white' ? 'bg-ab-white' : 'bg-ab-black'}`} />
      <Text variant="title" ink="emphasis" className="truncate">{name}</Text>
      {rating != null && <Text variant="help" ink="body" className="shrink-0 tabular-nums">({rating})</Text>}
      {change != null && <Text variant="row" className={`shrink-0 tabular-nums ${change < 0 ? 'text-ui-error' : change > 0 ? 'text-(--ui-success)' : 'text-body'}`} data-game-change>{change > 0 ? `+${change}` : change}</Text>}
    </span>
  )
}

export default function ChessGameCardFull({ fen, timeIcon, time, white, black, score, result, date, opening, moves, ending, accuracy, onClick, onReview, starred = false, onStar, onSettings, orientation, pieceSet, boardTheme, className = '', ...rest }) {
  const facts = { opening, moves, ending }
  return (
    <Card size="sm" {...rest} className={`@container relative @max-xl:[&>div]:p-3 ${className}`} data-game-card="full">
      <div className="flex gap-4 @max-xl:grid @max-xl:grid-cols-[auto_auto_minmax(0,1fr)_auto] @max-xl:content-between @max-xl:gap-x-2 @max-xl:gap-y-1">
        <ButtonBase hover={false} onClick={onClick} aria-label={`Open ${white?.name} vs ${black?.name}`} className="block size-32 shrink-0 overflow-hidden rounded-(--kol-radius-4) after:absolute after:inset-0 @max-xl:row-span-3 @max-xl:size-28" data-board-thumb data-type-free data-field="board">
          <ChessBoard fen={fen ?? undefined} size="fluid" orientation={orientation} pieceSet={pieceSet} boardTheme={boardTheme} coordinates="off" />
        </ButtonBase>
        <div className="flex w-20 shrink-0 flex-col items-center justify-center gap-1 @max-2xl:w-14 @max-xl:col-start-2 @max-xl:row-start-2 @max-xl:w-auto @max-xl:flex-row" data-field="time">
          {timeIcon && <IconLoader name={timeIcon} variant="solid" size={24} className="text-oq-64 @max-xl:size-4!" />}
          <Text variant="help" ink="strong" className="whitespace-nowrap">{time}</Text>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3 @max-xl:contents">
          <div className="flex min-h-0 flex-1 items-center gap-x-8 gap-y-3 @max-4xl:gap-x-4 @max-2xl:flex-wrap @max-xl:contents">
            <div className="flex min-w-0 flex-1 items-center gap-4 @max-2xl:basis-full @max-xl:contents">
              <div className="flex min-w-0 flex-1 flex-col gap-2 @max-xl:col-span-2 @max-xl:col-start-2 @max-xl:row-start-1 @max-xl:gap-0" data-field="players">
                <Player side="white" {...white} />
                <Player side="black" {...black} />
              </div>
              {score && (
                <div className="flex shrink-0 flex-col items-center gap-2 @max-xl:col-start-4 @max-xl:row-start-1 @max-xl:gap-0" data-field="score">
                  {score.map((n, i) => <Text key={i} variant="title" ink="emphasis" className="tabular-nums">{n}</Text>)}
                </div>
              )}
              {result && <span className="flex shrink-0 @max-xl:col-start-4 @max-xl:row-start-2 @max-xl:justify-self-center" data-field="mark"><ChessResultMark result={result} /></span>}
            </div>
            <div className="flex shrink-0 items-center gap-x-8 gap-y-2 @max-4xl:flex-col @max-2xl:basis-full @max-2xl:flex-row @max-2xl:justify-between @max-xl:contents">
              {accuracy
                ? <div role="group" aria-label="Accuracy" className="flex w-20 shrink-0 flex-col items-center gap-2 @max-xl:hidden" data-field="accuracy">{[accuracy.white, accuracy.black].map((n, i) => <Text key={i} variant="row" ink="strong" className="tabular-nums">{n?.toFixed(1)}</Text>)}</div>
                : onReview && <Button variant="secondary" size="md" onClick={onReview} className="relative z-1 w-20 shrink-0 @max-xl:hidden" data-field="review">Review</Button>}
              <Text variant="help" ink="strong" className="w-20 shrink-0 text-right whitespace-nowrap tabular-nums @max-4xl:text-center @max-2xl:text-right @max-xl:col-start-3 @max-xl:w-auto @max-xl:text-left @max-xl:row-start-2 @max-xl:self-center" data-field="date">{date}</Text>
            </div>
          </div>
          <Divider className="@max-xl:hidden" />
          <div className="flex min-w-0 items-center gap-x-6 @max-xl:col-span-2 @max-xl:col-start-2 @max-xl:row-start-3 @max-xl:grid @max-xl:grid-cols-[auto_minmax(0,1fr)] @max-xl:gap-x-3">
            {FACTS.map((k) => facts[k] && <Text key={k} variant="help" ink="body" className={k === 'opening' ? 'min-w-0 truncate @max-xl:col-span-2' : 'shrink-0 @max-xl:truncate'} data-field={k}>{facts[k]}</Text>)}
          </div>
        </div>
        {(onStar || onSettings) && (
          <div className="relative z-1 flex h-22 shrink-0 items-center gap-1 @max-xl:col-start-4 @max-xl:row-start-3 @max-xl:h-auto @max-xl:justify-self-center">
            {onStar && <Toggle variant="plain" icon="star" iconOn="star-solid" label="Star" title={starred ? 'Unstar' : 'Star'} color="starred" size="sm" pressed={starred} onChange={onStar} data-field="star" />}
            {onSettings && <Button iconOnly="settings-01" size="sm" aria-label="Settings" onClick={onSettings} />}
          </div>
        )}
      </div>
    </Card>
  )
}
