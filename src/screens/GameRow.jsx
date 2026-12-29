import { ChessBoard, ChessGameCard, ChessGameCell, TIME_CLASS_ICON } from '../chess/index.js'
import { Text } from '@kolkrabbi/kol-component'
import { dateOf, dayOf, endingOf, firstMovesOf, movesOf, openingOf, timeOf, usePgn, yearOf } from '../lib/games.js'
import { finalFen } from '../lib/finalFen.js'
import { toggleStar, usePrefs } from '../lib/prefs.js'
import { RESULT_LABEL } from '../lib/search.js'

const rated = (p) => (p?.rating ? `${p.username} (${p.rating})` : p?.username)

/** A game in two lines: the players, the result, the moves and the year, then the first moves and the opening. */
export default function GameRow({ game }) {
  const pgn = usePgn(game)
  const moves = movesOf(pgn)
  return (
    <span className="flex w-full min-w-0 flex-col" data-game-row>
      <span className="flex min-w-0 items-baseline justify-between gap-4">
        <span className="kol-table-name min-w-0 truncate">{`${rated(game.player)} vs ${rated(game.opponent)}`}</span>
        <span className="shrink-0 tabular-nums">{`${RESULT_LABEL[game.playerResult] ?? game.playerResult}, ${moves} ${moves === 1 ? 'move' : 'moves'}, ${yearOf(game)}`}</span>
      </span>
      <Text ink="quiet" className="flex min-w-0 items-baseline justify-between gap-4">
        <span className="max-w-[50%] shrink-0 truncate mobile:hidden">{firstMovesOf(pgn)}</span>
        <span className="min-w-0 truncate">{openingOf(game)}</span>
      </Text>
    </span>
  )
}

const SCORE = { win: ['1', '0'], loss: ['0', '1'], draw: ['½', '½'] }

/** A game as a card, the same on a desk and on a phone; `onSettings` draws its gear. */
export function GameCard({ game, onOpen, onReview, onSettings }) {
  const { pieceSet, boardTheme, starred, reviews } = usePrefs()
  const black = game.playerColor === 'black'
  const me = { name: game.player?.username, rating: game.player?.rating }
  const them = { name: game.opponent?.username, rating: game.opponent?.rating }
  const pgn = usePgn(game)
  const moves = movesOf(pgn)
  const mine = SCORE[game.playerResult]
  return (
    <ChessGameCard full fen={finalFen(pgn)} onClick={onOpen} orientation={black ? 'black' : 'white'} pieceSet={pieceSet} boardTheme={boardTheme}
      timeIcon={TIME_CLASS_ICON[game.timeClass]} time={timeOf(game)} white={black ? them : me} black={black ? me : them}
      score={black && mine ? [...mine].reverse() : mine} result={game.playerResult} date={dayOf(game)}
      opening={openingOf(game)} moves={`${moves} ${moves === 1 ? 'move' : 'moves'}`} ending={endingOf(game)}
      accuracy={reviews[game.id]} onReview={onReview} starred={starred.includes(game.id)} onStar={() => toggleStar(game.id)} onSettings={onSettings} />
  )
}

/** A position, small, in the board and pieces picked in Settings: a game's last one, or `fen`. */
export function GameBoard({ game, fen, className = 'w-32' }) {
  const { pieceSet, boardTheme } = usePrefs()
  const pgn = usePgn(game)
  return <div className={`aspect-square ${className}`} data-board-thumb><ChessBoard fen={fen ?? (pgn && finalFen(pgn)) ?? undefined} size="fluid" orientation={game?.playerColor === 'black' ? 'black' : 'white'} pieceSet={pieceSet} boardTheme={boardTheme} coordinates="off" /></div>
}

const PhoneGame = ({ game }) => <ChessGameCell fen={finalFen(usePgn(game))} title={`vs ${game.opponent?.username}`} sub={openingOf(game) ?? game.timeClass} />

/** The columns of a phone's table of games, the same wherever games are listed: the board with the opponent over the opening, the result, the date. */
export const gameColumns = [
  { key: 'game', header: 'Game', render: (g) => <PhoneGame game={g} /> },
  { key: 'result', header: 'Result', width: 56, render: (g) => RESULT_LABEL[g.playerResult] ?? g.playerResult },
  { key: 'date', header: 'Date', width: 104, render: (g) => dateOf(g) },
]
