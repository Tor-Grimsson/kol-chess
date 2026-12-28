import React from 'react'
import ChessPiece from '../ChessPiece.jsx'
import { BOARD_THEMES } from './ChessBoard.jsx'
import { useChessControls } from '../context/ChessControlsContext.jsx'

const PIECE_MAP = {
  p: 'pawn',
  r: 'rook',
  n: 'knight',
  b: 'bishop',
  q: 'queen',
  k: 'king'
}

const PIECE_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }

/**
 * MaterialSummary: The material balance and captured pieces. the MATERIAL evaluation bar (tinted by the active board
 * theme) plus the per-side captured-piece rows with point totals. Reads
 * capturedPieces / boardTheme / pieceSet from context. Padding-free:
 * composer owns chrome via `className`.
 *
 * Extracted from AlternativeControlsMock (0.5.2).
 *
 * @param {string} className chrome from the composer
 * @param {boolean} [heading=true] the part's own MATERIAL line; false leaves it to the section that holds the part, and
 *   the lead figure sits at the bar's right end (plan-2026-12-25-chess-board-rail 2.2)
 */
export default function MaterialSummary({ className = '', heading = true }) {
  const { capturedPieces, boardTheme, pieceSet } = useChessControls()

  const boardColors = BOARD_THEMES[boardTheme] || BOARD_THEMES['green-white']

  const materialEvaluation = (() => {
    const whitePieces = capturedPieces?.white || []
    const blackPieces = capturedPieces?.black || []

    const whiteValue = whitePieces.reduce((sum, piece) => sum + (PIECE_VALUES[piece] || 0), 0)
    const blackValue = blackPieces.reduce((sum, piece) => sum + (PIECE_VALUES[piece] || 0), 0)

    const diff = whiteValue - blackValue
    const percentage = Math.min(Math.max((diff + 15) / 30, 0), 1) * 100

    return { diff, percentage, advantage: diff > 0 ? 'white' : diff < 0 ? 'black' : 'equal' }
  })()

  const bar = (
    <div className="h-2 bg-fg-04 rounded-full overflow-hidden relative">
      <div
        className="absolute top-0 left-0 h-full transition-all duration-300"
        style={{ width: `${materialEvaluation.percentage}%`, backgroundColor: boardColors.light }}
      />
      <div
        className="absolute top-0 right-0 h-full transition-all duration-300"
        style={{ width: `${100 - materialEvaluation.percentage}%`, backgroundColor: boardColors.dark }}
      />
    </div>
  )

  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      <div className="flex flex-col gap-2 flex-shrink-0">
        {heading && (
        <div className="flex items-center justify-between">
          <span className="kol-helper-12 text-fg-80">MATERIAL</span>
          {materialEvaluation.advantage !== 'equal' && (
            <span className="kol-mono-10 text-fg-80">
              {materialEvaluation.advantage === 'white' ? '+' : ''}{materialEvaluation.diff}
            </span>
          )}
        </div>
        )}
        {heading ? bar : (
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">{bar}</div>
            {materialEvaluation.advantage !== 'equal' && (
              <span className="kol-ui-value shrink-0 text-fg-80" data-material-lead>
                {materialEvaluation.advantage === 'white' ? '+' : ''}{materialEvaluation.diff}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-row gap-6 flex-shrink-0">
        {['white', 'black'].map((color) => {
          const pieces = capturedPieces?.[color] || []
          const materialValue = pieces.reduce((sum, piece) => sum + (PIECE_VALUES[piece] || 0), 0)

          return (
            <div key={color} className="flex flex-col gap-2 flex-1">
              <div className="flex items-center justify-between">
                <span className="kol-helper-10 text-fg-64">{color === 'white' ? 'WHITE' : 'BLACK'}</span>
                {materialValue > 0 && (
                  <span className="kol-mono-10 text-fg-80">+{materialValue}</span>
                )}
              </div>
              <div className="flex flex-wrap gap-1 min-h-[24px]">
                {pieces.map((piece, index) => (
                  <div key={`${color}-captured-${index}`} className="flex items-center justify-center">
                    <ChessPiece piece={PIECE_MAP[piece]} color={color === 'white' ? 'black' : 'white'} size="20px" pieceSet={pieceSet} />
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
