import { useEffect, useState } from 'react'
import { Button, FullscreenOverlay, ModalShell } from '@kolkrabbi/kol-component'
import GameArchiveTable from './GameArchiveTable.jsx'
import ChessBoardWithControls from './ChessBoardWithControls.jsx'

const ChessAnalysisLayout = ({ chessData, overlayActions = null, panel = null, externalGame = null }) => {
  const [loadedGame, setLoadedGame] = useState(null)
  const [archiveOpen, setArchiveOpen] = useState(false)

  useEffect(() => {
    if (externalGame?.pgn) setLoadedGame(externalGame)
  }, [externalGame])

  const handleGameLoad = (game) => {
    setLoadedGame(game)
    setArchiveOpen(false)
  }

  return (
    <div className="flex h-dvh min-h-0 flex-col gap-3 pt-3">
      <div className="flex flex-shrink-0 items-center">
        <Button variant="ghost" size="xs" iconLeft="grid" onClick={() => setArchiveOpen(true)}>
          Games
        </Button>
      </div>

      <div className="min-h-0 flex-1">
        <ChessBoardWithControls externalGame={loadedGame} chessData={chessData} panel={panel} />
      </div>

      <FullscreenOverlay open={archiveOpen} onClose={() => setArchiveOpen(false)} closeButton={false}>
        <ModalShell variant="bordered" className="max-h-[88dvh] w-[min(1100px,calc(100vw-48px))] overflow-y-auto p-4 md:p-6">
          <div className="-mr-2 -mt-1 mb-2 flex items-center justify-end gap-2">
            {overlayActions}
            <Button variant="ghost" size="xs" iconLeft="x" onClick={() => setArchiveOpen(false)}>
              Close
            </Button>
          </div>
          <GameArchiveTable chessData={chessData} onGameLoad={handleGameLoad} />
        </ModalShell>
      </FullscreenOverlay>
    </div>
  )
}

export default ChessAnalysisLayout
