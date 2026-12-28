import { useEffect, useMemo, useRef, useState } from 'react'
import { ChessPiece } from '../index.js'
import buildChessFromFen from '../utils/chessFen.js'

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
const FILE_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
const PIECE_TYPE_MAP = {
  p: 'pawn',
  r: 'rook',
  n: 'knight',
  b: 'bishop',
  q: 'queen',
  k: 'king'
}

export const BOARD_THEMES = {
  'blue-gray': { light: '#E8EDF9', dark: '#B7C0D8' },
  'gray': { light: '#EFEFEF', dark: '#A6A6A6' },
  'green-white': { light: '#ffffff', dark: '#0a682a' },
  'olive': { light: '#EFEED2', dark: '#779557' },
  'dark': { light: '#4D4D51', dark: '#242427' },
  'brown': { light: '#F0D9B5', dark: '#B58863' }
}

const PROMOTION_PIECES = [['q', 'queen'], ['r', 'rook'], ['b', 'bishop'], ['n', 'knight']]
const NO_MARKS = { arrows: [], squares: [] }
const DRAG_SLACK = 4

const centreOf = (square, orientation) => {
  const file = FILES.indexOf(square[0]), rank = Number(square[1])
  return orientation === 'white' ? [file + 0.5, 8 - rank + 0.5] : [7 - file + 0.5, rank - 0.5]
}

const arrowPath = ([x1, y1], [x2, y2]) => {
  const len = Math.hypot(x2 - x1, y2 - y1)
  if (!len) return ''
  const ux = (x2 - x1) / len, uy = (y2 - y1) / len, px = -uy, py = ux
  const head = 0.42, half = 0.075, wing = 0.24, start = 0
  const sx = x1 + ux * start, sy = y1 + uy * start, bx = x2 - ux * head, by = y2 - uy * head
  const p = (x, y) => `${x.toFixed(3)} ${y.toFixed(3)}`
  return `M${p(sx + px * half, sy + py * half)} L${p(bx + px * half, by + py * half)} L${p(bx + px * wing, by + py * wing)} L${p(x2, y2)} L${p(bx - px * wing, by - py * wing)} L${p(bx - px * half, by - py * half)} L${p(sx - px * half, sy - py * half)} Z`
}

const getSquareTone = (fileIndex, rankIndex) =>
  (fileIndex + rankIndex) % 2 === 0 ? 'light' : 'dark'

const getBoardSize = (size) => {
  if (size === 'fluid') return '100%'
  const sizeMap = {
    mobile: '384px',
    tablet: '520px',
    desktop: '760px'
  }
  return sizeMap[size] || size
}

const getPieceSize = (size, pieceSet = 'default') => {
  if (size === 'fluid') return pieceSet === 'default' ? '80%' : '75%'
  const sizeMap = {
    sm: '44px',
    md: '64px',
    lg: '76px',
    mobile: '40px',
    tablet: '52px',
    desktop: '76px'
  }
  return sizeMap[size] || sizeMap.lg
}

/**
 * ChessBoard: The board, its pieces and coordinates.
 *
 * With `interactive` and `onMove` a piece moves by click or drag; `onMove({ from, to, promotion })`. A pawn that
 * reaches the last rank asks for its piece first (queen, rook, bishop, knight over the board; a click outside
 * cancels), and `promotion` carries the pick (plan-2026-12-13-chess-ui-match 3.3, was always a queen).
 *
 * A dragged piece follows the pointer: it is drawn under the pointer, its own square shows it faint; a release off the board or on a square it cannot reach puts it back
 * (plan-2026-12-25-chess-board-rail 13.1).
 *
 * With `markable` the board takes marks: a right-button drag from one square to another draws an arrow, a right press
 * on one square rings it, the same gesture again takes the mark off, and any left press clears them all. On a trackpad
 * the same gestures work with Control held and the primary button. The marks are the board's own state. `arrows` adds
 * arrows the caller owns (an engine's suggestion), drawn by the same layer (13.2).
 *
 * @param {boolean} [markable=false] the board takes arrows and ringed squares
 * @param {Array<{ from: string, to: string, tone?: 'accent'|'muted' }>} [arrows] arrows the caller draws
 * @param {boolean} [showLegal=true] the dots on the squares a picked piece can reach
 * @param {'full'|'low'} [detail='full'] `low` draws the default pieces as plain shapes, for a board with squares under 32
 * @param {boolean} [highlightLast=true] the last move's two squares are tinted
 * @param {'inside'|'off'} [coordinates='inside'] the rank and file marks in the edge squares
 */
const ChessBoard = ({ fen, size = 'desktop', orientation = 'white', showPieces = true, lastMove = null, pieceSet = 'default', boardTheme = 'green-white', detail = 'full', interactive = false, onMove = null, onSquareClick = null, dests = null, markable = false, arrows = null, showLegal = true, highlightLast = true, coordinates = 'inside' }) => {
  const { chess, boardState } = useMemo(() => {
    const instance = buildChessFromFen(fen)
    return { chess: instance, boardState: instance.board() }
  }, [fen])

  const [selectedSquare, setSelectedSquare] = useState(null)
  const [promoting, setPromoting] = useState(null)
  const [drag, setDrag] = useState(null)
  const [marks, setMarks] = useState(NO_MARKS)
  const boardRef = useRef(null)
  useEffect(() => { setSelectedSquare(null); setPromoting(null); setDrag(null) }, [fen])

  const commitMove = (from, to) => {
    let piece = null
    try { piece = chess.get(from) } catch {   }
    if (piece?.type === 'p' && (to[1] === '8' || to[1] === '1')) {
      setPromoting({ from, to, color: piece.color === 'b' ? 'black' : 'white' })
      return
    }
    onMove({ from, to, promotion: 'q' })
  }

  const destsFor = (square) => {
    if (!dests || !square) return null
    const tos = typeof dests.get === 'function' ? dests.get(square) : dests[square]
    return Array.isArray(tos) ? tos : null
  }

  const legalTargets = useMemo(() => {
    if (!interactive || !onMove || !selectedSquare) return new Map()
    if (dests) {
      const tos = destsFor(selectedSquare) ?? []
      return new Map(tos.map((to) => [to, { from: selectedSquare, to }]))
    }
    try {
      return new Map(chess.moves({ square: selectedSquare, verbose: true }).map((move) => [move.to, move]))
    } catch { return new Map()   }
  }, [interactive, onMove, selectedSquare, chess, dests])

  const canPick = (coordinate, squarePiece) => {
    if (dests) return (destsFor(coordinate)?.length ?? 0) > 0
    let turn = 'w'
    try { turn = chess.turn() } catch {   }
    return Boolean(squarePiece) && squarePiece.color === turn
  }

  const hasInput = Boolean(onSquareClick || (interactive && onMove))

  const handleSquareClick = (coordinate, squarePiece) => {
    if (onSquareClick) { onSquareClick(coordinate, squarePiece); return }
    if (!interactive || !onMove) return
    if (selectedSquare) {
      if (coordinate === selectedSquare) { setSelectedSquare(null); return }
      const move = legalTargets.get(coordinate)
      if (move) {
        setSelectedSquare(null)
        commitMove(move.from, move.to)
        return
      }
    }
    setSelectedSquare(canPick(coordinate, squarePiece) ? coordinate : null)
  }

  const dragFromRef = useRef(null)
  const skipClickRef = useRef(false)
  const markFromRef = useRef(null)
  const downAtRef = useRef(null)

  const squareAt = (event) => document.elementFromPoint(event.clientX, event.clientY)?.closest?.('[data-square]')?.getAttribute('data-square') ?? null
  const isMarkPress = (event) => event.button === 2 || (event.button === 0 && event.ctrlKey)

  const handlePointerDown = (coordinate, squarePiece) => (event) => {
    skipClickRef.current = false
    if (markable && isMarkPress(event)) {
      event.preventDefault()
      event.currentTarget.setPointerCapture?.(event.pointerId)
      markFromRef.current = coordinate
      skipClickRef.current = true
      return
    }
    if (event.button !== 0) return
    if (markable && (marks.arrows.length || marks.squares.length)) setMarks(NO_MARKS)
    if (!interactive || !onMove || onSquareClick) return
    if (!canPick(coordinate, squarePiece)) return
    event.currentTarget.setPointerCapture?.(event.pointerId)
    dragFromRef.current = coordinate
    downAtRef.current = { x: event.clientX, y: event.clientY, piece: PIECE_TYPE_MAP[squarePiece?.type] ?? null, color: squarePiece?.color === 'b' ? 'black' : 'white' }
    setSelectedSquare(coordinate === selectedSquare ? null : coordinate)
    skipClickRef.current = true
  }

  const handlePointerMove = (event) => {
    const from = dragFromRef.current, at = downAtRef.current
    if (!from || !at?.piece) return
    if (!drag && Math.hypot(event.clientX - at.x, event.clientY - at.y) < DRAG_SLACK) return
    const box = boardRef.current?.getBoundingClientRect()
    if (!box) return
    setSelectedSquare(from)
    setDrag({ from, piece: at.piece, color: at.color, x: event.clientX - box.left, y: event.clientY - box.top, over: squareAt(event) })
  }

  const handlePointerUp = (event) => {
    if (markFromRef.current) {
      const from = markFromRef.current
      markFromRef.current = null
      const to = squareAt(event)
      if (to) setMarks((m) => (to === from
        ? { ...m, squares: m.squares.includes(to) ? m.squares.filter((s) => s !== to) : [...m.squares, to] }
        : { ...m, arrows: m.arrows.some((a) => a.from === from && a.to === to) ? m.arrows.filter((a) => !(a.from === from && a.to === to)) : [...m.arrows, { from, to }] }))
      return
    }
    const from = dragFromRef.current
    const dragged = Boolean(drag)
    dragFromRef.current = null
    downAtRef.current = null
    if (dragged) setDrag(null)
    if (!from) return
    const to = squareAt(event)
    if (dragged && (!to || to === from || !legalTargets.get(to))) { setSelectedSquare(null); skipClickRef.current = true; return }
    if (!to || to === from) return
    const move = legalTargets.get(to)
    if (!move) return
    setSelectedSquare(null)
    commitMove(move.from, move.to)
    skipClickRef.current = true
  }

  const handleClick = (coordinate, squarePiece) => () => {
    if (skipClickRef.current) { skipClickRef.current = false; return }
    handleSquareClick(coordinate, squarePiece)
  }

  const isFluid = size === 'fluid'
  const boardPixelSize = getBoardSize(size)
  const piecePixelSize = getPieceSize(size, pieceSet)
  const squarePixelSize = isFluid ? '100%' : `${parseInt(boardPixelSize) / 8}px`
  const coordinatePaddingClass = isFluid ? 'chess-coord--fluid' : size === 'mobile' ? 'p-1' : size === 'tablet' ? '!p-1.5' : 'p-2'
  const coordinateTypographyClass = isFluid ? '' : size === 'mobile' ? 'kol-helper-8' : 'kol-helper-12'
  const rankIndices =
    orientation === 'white'
      ? [...Array(boardState.length).keys()]
      : [...Array(boardState.length).keys()].reverse()
  const fileIndices =
    orientation === 'white'
      ? [...Array(FILES.length).keys()]
      : [...Array(FILES.length).keys()].reverse()

  const filesForOrientation = orientation === 'white' ? FILES : [...FILES].reverse()
  const ranksForOrientation =
    orientation === 'white'
      ? [...Array(8).keys()].map((i) => 8 - i)
      : [...Array(8).keys()].map((i) => i + 1)

  const theme = BOARD_THEMES[boardTheme] || BOARD_THEMES['green-white']

  return (
    <div className="chess-board-wrapper">
      <div
        ref={boardRef}
        className={`chess-board relative select-none${isFluid ? ' chess-board--fluid' : ''}`}
        style={isFluid ? undefined : { width: boardPixelSize, height: boardPixelSize }}
        onContextMenu={markable ? (e) => e.preventDefault() : undefined}
        data-dragging={drag ? '' : undefined}
      >
        <div className="chess-board__grid">
          {rankIndices.map((rankIndex) =>
            fileIndices.map((fileIndex) => {
              const square = boardState[rankIndex][fileIndex]
              const tone = getSquareTone(fileIndex, rankIndex)
              const coordinate = `${FILES[fileIndex]}${8 - rankIndex}`
              const pieceType = square?.type ?? null
              const pieceColor = square?.color === 'b' ? 'black' : 'white'
              const pieceName = pieceType ? PIECE_TYPE_MAP[pieceType] : null

              const isLastMoveSquare = highlightLast && lastMove && (coordinate === lastMove.from || coordinate === lastMove.to)

              const squareClass =
                tone === 'light'
                  ? 'chess-square chess-square--light'
                  : 'chess-square chess-square--dark'

              const targetMove = legalTargets.get(coordinate)
              const inputClasses = [
                hasInput ? 'chess-square--interactive' : '',
                coordinate === selectedSquare ? 'chess-square--selected' : '',
                targetMove && showLegal ? (square ? 'chess-square--target-capture' : 'chess-square--target') : ''
              ].filter(Boolean).join(' ')
              const pressable = hasInput || markable

              const highlightClass = isLastMoveSquare ? 'chess-square--highlighted' : ''

              const rankNum = 8 - rankIndex
              const fileLetter = FILE_LABELS[fileIndex]
              const isDarkSquare = tone === 'dark'
              const coordColor = isDarkSquare ? theme.light : theme.dark
              const isFirstRank = rankNum === 1
              const isFirstRankFromBlack = rankNum === 8
              const isAFile = fileIndex === 0

              const squareColor = tone === 'light' ? theme.light : theme.dark

              return (
                <div
                  key={coordinate}
                  className={`${squareClass} ${highlightClass} ${inputClasses}`}
                  data-square={coordinate}
                  style={{ backgroundColor: squareColor, touchAction: hasInput ? 'none' : undefined }}
                  onClick={hasInput ? handleClick(coordinate, square) : undefined}
                  onPointerDown={pressable ? handlePointerDown(coordinate, square) : undefined}
                  onPointerMove={hasInput ? handlePointerMove : undefined}
                  onPointerUp={pressable ? handlePointerUp : undefined}
                  onPointerCancel={pressable ? () => { dragFromRef.current = null; markFromRef.current = null; downAtRef.current = null; setDrag(null) } : undefined}
                  role={hasInput ? 'button' : undefined}
                  tabIndex={hasInput ? 0 : undefined}
                  aria-label={
                    hasInput
                      ? `${coordinate}${pieceName ? `, ${pieceColor} ${pieceName}` : ', empty'}${targetMove ? ', legal move' : ''}`
                      : undefined
                  }
                  aria-pressed={hasInput ? coordinate === selectedSquare : undefined}
                  onKeyDown={
                    hasInput
                      ? (e) => {
                          if (e.key !== 'Enter' && e.key !== ' ') return
                          e.preventDefault()
                          handleSquareClick(coordinate, square)
                        }
                      : undefined
                  }
                >
                  {showPieces && pieceName ? (
                    <div className={`relative z-10 flex items-center justify-center${drag?.from === coordinate ? ' opacity-30' : ''}`} style={{ width: squarePixelSize, height: squarePixelSize }} data-piece={`${pieceColor}-${pieceName}`}>
                      <ChessPiece piece={pieceName} color={pieceColor} size={piecePixelSize} pieceSet={pieceSet} detail={detail} />
                    </div>
                  ) : null}

                  <div className="absolute inset-0 pointer-events-none" hidden={coordinates === 'off'}>
                    {orientation === 'white' ? (
                      isFirstRank ? (
                        coordinate === 'a1' ? (
                          <div className={`${coordinatePaddingClass} flex justify-between w-full h-full`}>
                            <div className={`flex items-start text-white ${coordinateTypographyClass}`}>
                              <span>1</span>
                            </div>
                            <div className={`flex items-end text-white ${coordinateTypographyClass}`}>
                              <span>A</span>
                            </div>
                          </div>
                        ) : (
                          <div className={`${coordinatePaddingClass} flex justify-end items-end ${coordinateTypographyClass} w-full h-full`} style={{ color: coordColor }}>
                            <span>{fileLetter}</span>
                          </div>
                        )
                      ) : isAFile ? (
                        <div className={`${coordinatePaddingClass} flex justify-start items-start ${coordinateTypographyClass} w-full h-full`} style={{ color: coordColor }}>
                          <span>{rankNum}</span>
                        </div>
                      ) : null
                    ) : (
                      isFirstRankFromBlack ? (
                        coordinate === 'a8' ? (
                          <div className={`${coordinatePaddingClass} flex justify-between w-full h-full`}>
                            <div className={`flex items-start text-white ${coordinateTypographyClass}`}>
                              <span>8</span>
                            </div>
                            <div className={`flex items-end text-white ${coordinateTypographyClass}`}>
                              <span>A</span>
                            </div>
                          </div>
                        ) : (
                          <div className={`${coordinatePaddingClass} flex justify-end items-end ${coordinateTypographyClass} w-full h-full`} style={{ color: coordColor }}>
                            <span>{fileLetter}</span>
                          </div>
                        )
                      ) : isAFile ? (
                        <div className={`${coordinatePaddingClass} flex justify-start items-start ${coordinateTypographyClass} w-full h-full`} style={{ color: coordColor }}>
                          <span>{rankNum}</span>
                        </div>
                      ) : null
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>
        {(markable || arrows?.length) ? (
          <svg className="pointer-events-none absolute inset-0 z-20 h-full w-full" viewBox="0 0 8 8" aria-hidden="true" data-marks>
            {marks.squares.map((sq) => { const [cx, cy] = centreOf(sq, orientation); return <circle key={sq} cx={cx} cy={cy} r="0.44" fill="none" className="stroke-accent-primary" strokeWidth="0.07" opacity="0.9" data-mark-square={sq} /> })}
            {[...(arrows ?? []).map((a) => ({ ...a, given: true })), ...marks.arrows].map((a) => (
              <path key={`${a.given ? 'g' : 'm'}-${a.from}-${a.to}`} d={arrowPath(centreOf(a.from, orientation), centreOf(a.to, orientation))}
                className={a.tone === 'muted' ? 'fill-surface-on-primary' : 'fill-accent-primary'} opacity={a.tone === 'muted' ? 0.5 : 0.85} data-arrow={`${a.from}${a.to}`} />
            ))}
          </svg>
        ) : null}
        {drag ? (
          <div className="pointer-events-none absolute z-30 flex aspect-square w-[12.5%] -translate-x-1/2 -translate-y-1/2 items-center justify-center" style={{ left: drag.x, top: drag.y }} data-drag-piece={`${drag.color}-${drag.piece}`}>
            <ChessPiece piece={drag.piece} color={drag.color} size={piecePixelSize} pieceSet={pieceSet} />
          </div>
        ) : null}
        {promoting ? (
          <div className="absolute inset-0 z-20 flex items-center justify-center" onClick={() => setPromoting(null)}>
            <div role="group" aria-label="Promote to" className="flex gap-1 rounded bg-surface-secondary p-1 shadow-[var(--kol-menu-shadow)]" onClick={(e) => e.stopPropagation()}>
              {PROMOTION_PIECES.map(([letter, name]) => (
                <button
                  key={letter}
                  type="button"
                  aria-label={name}
                  className="flex h-14 w-14 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 hover:bg-oq-08"
                  onClick={() => {
                    const { from, to } = promoting
                    setPromoting(null)
                    onMove({ from, to, promotion: letter })
                  }}
                >
                  <ChessPiece piece={name} color={promoting.color} size="44px" pieceSet={pieceSet} />
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default ChessBoard
