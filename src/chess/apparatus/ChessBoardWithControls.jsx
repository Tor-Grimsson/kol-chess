import { useChessControls, ChessControlsProvider } from '../context/ChessControlsContext.jsx'
import ChessBoard from './ChessBoard.jsx'
import AlternativeControlsMock from './AlternativeControlsMock.jsx'
import PlaybackControls from './PlaybackControls.jsx'

const ChessBoardView = () => {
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

const ChessBoardWithControlsContent = ({ panel = null }) => {
  const widthCap = panel ? 'max-w-[calc(100dvh-470px)]' : 'max-w-[calc(100dvh-380px)]'
  const lgStageCap = panel
    ? 'lg:max-w-[calc(100dvh_-_var(--chess-stage-reserve,200px)_-_106px_+_472px)]'
    : 'lg:max-w-[calc(100dvh_-_var(--chess-stage-reserve,200px)_+_472px)]'
  return (
    <div className={`flex h-full min-h-0 flex-col gap-4 lg:block lg:h-auto lg:relative lg:mx-auto lg:pr-[472px] ${lgStageCap}`}>
      {panel && (
        <div className={`mx-auto w-full ${widthCap} flex-shrink-0 min-w-0 lg:mx-0 lg:max-w-none lg:mb-4`}>
          {panel}
        </div>
      )}
      <div className={`mx-auto w-full ${widthCap} flex-shrink-0 min-w-0 lg:mx-0 lg:max-w-none`}>
        <ChessBoardView />
      </div>
      <div className={`mx-auto min-h-0 flex-1 w-full ${widthCap} overflow-y-auto lg:overflow-hidden lg:mx-0 lg:absolute lg:inset-y-0 lg:right-0 lg:w-[440px] lg:max-w-none lg:flex-none`}>
        <AlternativeControlsMock />
      </div>
    </div>
  )
}

const ChessBoardWithControls = ({ externalGame = null, chessData, panel = null }) => {
  return (
    <ChessControlsProvider externalGame={externalGame} chessData={chessData}>
      <ChessBoardWithControlsContent panel={panel} />
    </ChessControlsProvider>
  )
}

export default ChessBoardWithControls
