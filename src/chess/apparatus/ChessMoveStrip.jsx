import { useEffect, useRef } from 'react'

const LINE = 'text-(length:--kol-phone-text-2) leading-(--kol-phone-text-2-lh)'

/**
 * ChessMoveStrip: A game's moves in one line. A game's moves as one line that scrolls sideways, under a phone's title bar. Each move number, then
 * its two moves; the move on the board is lit and kept in view. 28 high (his phone-game picture,
 * docs/documentation/10-products/05-chess/04-phone-measures.md).
 *
 * @param {Array}    notationPairs  `[{ moveNumber, white: { san, ply }, black }]`, as NotationPanel takes
 * @param {number}   [activePly=0]  the move you are on
 * @param {Function} [onSelectPly]  `(ply) => void`, a move is pressed
 * @param {string}   [className]
 */
export default function ChessMoveStrip({ notationPairs = [], activePly = 0, onSelectPly, className = '' }) {
  const strip = useRef(null)
  useEffect(() => {
    const box = strip.current
    const lit = box?.querySelector('[aria-current="true"]')
    if (!box) return
    if (!lit) { box.scrollLeft = 0; return }
    box.scrollLeft = lit.offsetLeft - (box.clientWidth - lit.offsetWidth) / 2
  }, [activePly, notationPairs.length])
  const move = (m) => m && (
    <button key={m.ply} type="button" aria-current={m.ply === activePly ? 'true' : undefined} onClick={() => onSelectPly?.(m.ply)}
      className={`shrink-0 border-b-2 px-1 outline-none ${LINE} ${m.ply === activePly ? 'border-surface-on-primary font-(--kol-phone-weight-strong) text-surface-on-primary' : 'border-transparent font-(--kol-phone-weight) text-oq-64'}`}>
      {m.san}
    </button>
  )
  return (
    <div ref={strip} data-density="phone" data-move-strip
      className={`flex h-7 w-full min-w-0 shrink-0 items-center gap-1 overflow-x-auto bg-surface-secondary px-(--kol-phone-margin) font-[family-name:var(--kol-font-family-sans)] whitespace-nowrap [scrollbar-width:none] ${className}`.trim()}>
      {notationPairs.length === 0 && <span className={`${LINE} font-(--kol-phone-weight) text-oq-64`}>1.</span>}
      {notationPairs.map((pair) => (
        <span key={pair.moveNumber} className="flex shrink-0 items-center gap-1" data-strip-pair>
          <span className={`${LINE} font-(--kol-phone-weight) text-oq-64`}>{pair.moveNumber}.</span>
          {move(pair.white)}
          {move(pair.black)}
        </span>
      ))}
    </div>
  )
}
