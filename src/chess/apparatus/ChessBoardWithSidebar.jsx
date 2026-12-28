import { ChessControlsProvider, useChessControls } from '../context/ChessControlsContext.jsx'
import { Button } from '@kolkrabbi/kol-component'
import ChessBoard from './ChessBoard.jsx'
import ChessBoardFullscreen from './ChessBoardFullscreen.jsx'
import ChessSidebar from './ChessSidebar.jsx'

const GLYPH_TO_ICON = {
  '⏮': { icon: 'skip-start', label: 'Jump to start' },
  '◀': { icon: 'skip-back', label: 'Step backward' },
  '▶': { icon: 'play-solid', label: 'Play moves' },
  '▸': { icon: 'skip-forward', label: 'Step forward' },
  '⏭': { icon: 'skip-end', label: 'Jump to end' }
}

const ToolbarButton = ({ label, onClick }) => {
  const { icon, label: ariaLabel } = GLYPH_TO_ICON[label]
  return <Button variant="primary" size="xs" iconOnly={icon} onClick={onClick} aria-label={ariaLabel} />
}

const ChessBoardWithSidebarContent = ({ className = '', onToggleFullscreen = null, isFullscreen = false }) => {
  const {
    snapshots,
    moveIndex,
    orientation,
    selectedGame,
    selectedGameId,
    filteredGames,
    setSelectedGameId,
    goToStart,
    goToEnd,
    stepBackward,
    stepForward,
    togglePlayback
  } = useChessControls()

  const handleSelectGame = (event) => {
    setSelectedGameId(event.target.value || null)
  }

  if (isFullscreen) {
    const fullscreenWrapperClassName = ['min-h-dvh', className].filter(Boolean).join(' ')
    return (
      <ChessBoardFullscreen
        wrapperClassName={fullscreenWrapperClassName}
        boardProps={{
          size: 'desktop',
          fen: snapshots[moveIndex]?.fen,
          orientation
        }}
        sidebarProps={{
          selectedGame,
          selectedGameId,
          sampleGames: filteredGames,
          moveIndex,
          onSelectGame: handleSelectGame,
          onGoToStart: goToStart,
          onStepBackward: stepBackward,
          onStepForward: stepForward,
          onGoToEnd: goToEnd,
          onTogglePlayback: togglePlayback,
          size: 'desktop',
          variant: 'minimal',
          className: 'w-full h-full bg-fg-04 text-auto',
          onToggleFullscreen,
          isFullscreen
        }}
      />
    )
  }

  const rootClassName = ['board-playback', className].filter(Boolean).join(' ')

  return (
    <div className={rootClassName}>
      <div className="board-playback__toolbar board-playback__toolbar--left">
        <ToolbarButton label="⏮" onClick={goToStart} />
        <ToolbarButton label="▶" onClick={togglePlayback} />
        <ToolbarButton label="⏭" onClick={goToEnd} />
      </div>

      <div className="board-playback__toolbar board-playback__toolbar--right">
        <ToolbarButton label="⏮" onClick={goToStart} />
        <ToolbarButton label="◀" onClick={stepBackward} />
        <ToolbarButton label="▶" onClick={togglePlayback} />
        <ToolbarButton label="▸" onClick={stepForward} />
        <ToolbarButton label="⏭" onClick={goToEnd} />
      </div>

      <div className="board-playback__content">
        <ChessBoard fen={snapshots[moveIndex]?.fen} size="fluid" orientation={orientation} />

        <ChessSidebar
          selectedGame={selectedGame}
          selectedGameId={selectedGameId}
          sampleGames={filteredGames}
          moveIndex={moveIndex}
          onSelectGame={handleSelectGame}
          onGoToStart={goToStart}
          onStepBackward={stepBackward}
          onStepForward={stepForward}
          onGoToEnd={goToEnd}
          onTogglePlayback={togglePlayback}
          size="desktop"
          onToggleFullscreen={onToggleFullscreen}
          isFullscreen={isFullscreen}
        />
      </div>
    </div>
  )
}

const AnalysisBoard = () => {
  const { activeFen, orientation, lastMove, pieceSet, boardTheme, playMove, isEditMode, placePiece } = useChessControls()
  return (
    <ChessBoard
      fen={activeFen}
      size="fluid"
      orientation={orientation}
      lastMove={lastMove}
      pieceSet={pieceSet}
      boardTheme={boardTheme}
      interactive={!isEditMode}
      onMove={playMove}
      onSquareClick={isEditMode ? placePiece : null}
    />
  )
}

const widthCap = 'max-w-[calc(100dvh-380px)]'

const ChessBoardWithTabs = ({ tabs, tab, className = '' }) => (
  <div className={`flex flex-col gap-4 lg:block lg:relative lg:pr-[calc(clamp(440px,30vw,560px)_+_32px)] ${className}`.trim()}>
    <div className={`mx-auto w-full ${widthCap} flex-shrink-0 min-w-0 lg:mx-0 lg:max-w-[calc(100dvh_-_var(--chess-stage-reserve,200px))]`}>
      <AnalysisBoard />
    </div>
    <div className={`mx-auto w-full ${widthCap} lg:overflow-hidden lg:mx-0 lg:absolute lg:inset-y-0 lg:right-0 lg:w-[clamp(440px,30vw,560px)] lg:max-w-none lg:flex-none`}>
      <ChessSidebar tabs={tabs} tab={tab} />
    </div>
  </div>
)

/**
 * ChessBoardWithSidebar: The board with its column beside it.
 *
 * With `tabs` it is the analysis stage (plan-2026-12-13-chess-ui-match 3.2): the playable board (moves, edit mode,
 * last move) and `ChessSidebar` with those tabs to its right from `lg`, stacked below it under. Without `tabs`, the
 * playback board with its toolbars. Owns its ChessControlsProvider either way.
 *
 * @param {Array<{id: string, label: string, content: ReactNode}>} [tabs]  the column's panes, handed to ChessSidebar
 * @param {string} [tab]  the picked tab's id
 * @param {object} [externalGame]  a game to load; `chessData` the data adapter
 */
const ChessBoardWithSidebar = ({
  className = '',
  onToggleFullscreen = null,
  isFullscreen = false,
  externalGame = null,
  chessData,
  tabs = null,
  tab
}) => {
  return (
    <ChessControlsProvider externalGame={externalGame} chessData={chessData}>
      {tabs ? (
        <ChessBoardWithTabs tabs={tabs} tab={tab} className={className} />
      ) : (
        <ChessBoardWithSidebarContent
          className={className}
          onToggleFullscreen={onToggleFullscreen}
          isFullscreen={isFullscreen}
        />
      )}
    </ChessControlsProvider>
  )
}

export default ChessBoardWithSidebar
