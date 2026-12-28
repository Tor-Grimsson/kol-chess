import { useState } from 'react'
import { IconLoader } from '@kolkrabbi/kol-icons'
import { ChessPiece } from '../index.js'
import { Button, Divider, MenuDropdown } from '@kolkrabbi/kol-component'
import SetupPanel from './SetupPanel.jsx'
import PiecePalette from './PiecePalette.jsx'
import GamePicker from './GamePicker.jsx'
import PlaybackControls from './PlaybackControls.jsx'
import useChessKeyboardShortcuts from './useChessKeyboardShortcuts.js'

const getPieceSize = (size) => {
  const sizeMap = {
    sm: '28px',
    md: '40px',
    lg: '52px'
  }
  return sizeMap[size] || sizeMap.lg
}

const paneCls = (active, extra = '') =>
  `${active ? 'flex min-h-0 flex-1 flex-col' : 'hidden'} ${extra}`.trim()

const ChessSidebarTabs = ({ tabs, tab, className = '' }) => {
  const [mobileSettingsOpen, setMobileSettingsOpen] = useState(false)

  useChessKeyboardShortcuts()

  return (
    <div className={`flex h-full min-h-0 flex-col overflow-y-auto bg-oq-02 text-fg-88 lg:overflow-hidden ${className}`.trim()}>
      <SetupPanel className={`p-3 ${mobileSettingsOpen ? '' : 'max-lg:hidden'}`} />

      <PiecePalette className="hidden border-t border-oq-08 bg-fg-02 p-3 lg:block" />

      <div className="flex min-h-0 flex-1 flex-col gap-4 p-3">
        <GamePicker
          className="flex-shrink-0 [&>div:first-child]:min-w-0 [&_.kol-dd-trigger]:overflow-hidden"
          actions={
            <Button
              variant="ghost"
              size="xs"
              iconOnly="settings-01"
              className="lg:hidden"
              aria-expanded={mobileSettingsOpen}
              onClick={() => setMobileSettingsOpen((v) => !v)}
              title="Board settings"
              aria-label="Board settings"
            />
          }
        />

        <Divider />

        {tabs.map((t, i) => (
          <div key={t.id} className={paneCls(t.id === (tab ?? tabs[0]?.id), i === 0 ? 'gap-4 overflow-hidden' : 'overflow-y-auto')}>
            {t.content}
          </div>
        ))}

        <div className="order-first flex-shrink-0 lg:order-none">
          <PlaybackControls />
        </div>
      </div>
    </div>
  )
}

/**
 * ChessSidebar: The column of controls beside the board.
 *
 * With `tabs` it is the analysis column (plan-2026-12-13-chess-ui-match 3.1): board setup, the piece palette, the
 * game picker, one pane per tab, playback, and the board's keys. Reads ChessControlsProvider; the caller draws the
 * tab strip and passes the picked id as `tab`. Without `tabs`, the playback sidebar below.
 *
 * @param {Array<{id: string, label: string, content: ReactNode}>} [tabs]  the panes; every pane stays mounted, the picked one shows
 * @param {string} [tab]  the picked tab's id; unset, the first
 */
const ChessSidebar = ({ tabs = null, tab, ...props }) =>
  tabs ? <ChessSidebarTabs tabs={tabs} tab={tab} className={props.className} /> : <ChessSidebarPlayback {...props} />

const ChessSidebarPlayback = ({
  selectedGame = null,
  selectedGameId = null,
  sampleGames = [],
  moveIndex = 0,
  onSelectGame = () => {},
  onGoToStart = () => {},
  onStepBackward = () => {},
  onStepForward = () => {},
  onGoToEnd = () => {},
  onTogglePlayback = () => {},
  size = 'desktop',
  className = '',
  variant = 'default',
  onToggleFullscreen = null,
  isFullscreen = false
}) => {
  const piecePixelSize = getPieceSize(size)
  const getSidebarClass = (variant) => {
    switch (variant) {
      case 'minimal':
        return 'board-playback__sidebar--minimal'
      case 'plain':
        return 'board-playback__sidebar--plain'
      default:
        return 'board-playback__sidebar'
    }
  }
  const sidebarClass = getSidebarClass(variant)
  const showFullscreenToggle = typeof onToggleFullscreen === 'function'
  const fullscreenLabel = isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'
  const toolbarButton = (iconName, onClick, ariaLabel) => (
    <Button variant="primary" size="xs" iconOnly={iconName} onClick={onClick} aria-label={ariaLabel} />
  )

  return (
    <aside className={`${sidebarClass} ${className}`}>
      <header className="board-playback__sidebar-header">
        <div className="flex items-center justify-between gap-3">
          <span className="board-playback__badge">{'{}'} Setup Position</span>
          {showFullscreenToggle ? (
            <Button variant="outline" size="xs" onClick={onToggleFullscreen}>
              {fullscreenLabel}
            </Button>
          ) : null}
        </div>

        <div className="space-y-2">
          <h3 className="board-playback__title">
            {selectedGame?.player?.username ?? 'Player'} vs{' '}
            {selectedGame?.opponent?.username ?? 'Opponent'}
          </h3>
          <p className="board-playback__meta">
            {selectedGame?.timeClass ?? 'blitz'}, {selectedGame?.timeControl ?? '180'}, move{' '}
            {moveIndex}
          </p>
        </div>

        <MenuDropdown
          value={selectedGameId ?? ''}
          onChange={(value) => onSelectGame(value || null)}
          options={(sampleGames || []).map((game) => ({
            value: game.id,
            label: `${game.player?.username} vs ${game.opponent?.username}`
          }))}
          className="board-playback__select"
        />
      </header>

      <div className="board-playback__palette">
        <div className="board-playback__palette-row">
          {['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'].map(
            (piece, index) => (
              <ChessPiece key={`white-${piece}-${index}`} piece={piece} color="white" size={piecePixelSize} />
            )
          )}
        </div>
        <div className="board-playback__palette-row">
          {['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'].map(
            (piece, index) => (
              <ChessPiece key={`black-${piece}-${index}`} piece={piece} color="black" size={piecePixelSize} />
            )
          )}
        </div>
      </div>

      <div className="board-playback__controls">
        {toolbarButton('skip-start', onGoToStart, 'Jump to start')}
        {toolbarButton('skip-back', onStepBackward, 'Step backward')}
        {toolbarButton('play-solid', onTogglePlayback, 'Toggle playback')}
        {toolbarButton('skip-forward', onStepForward, 'Step forward')}
        {toolbarButton('skip-end', onGoToEnd, 'Jump to end')}
      </div>

      <div className="board-playback__footer">
        <IconLoader name="settings-01" size={16} />
        <span>♜</span>
        <span>♘</span>
        <span>♞</span>
        <div className="board-playback__avatar">
          <div className="board-playback__avatar-img" />
          <div>
            <div className="board-playback__avatar-name">Tór Grimsson</div>
            <div className="board-playback__avatar-meta">Oct 11, 2025</div>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default ChessSidebar
