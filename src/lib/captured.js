const START = { p: 8, n: 2, b: 2, r: 2, q: 1 }

/** The pieces each side has taken, read off a position: `{ white: [...], black: [...] }` as piece letters. */
export function capturedFrom(fen) {
  const left = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } }
  for (const ch of String(fen ?? '').split(' ')[0]) {
    const piece = ch.toLowerCase()
    if (left.w[piece] === undefined) continue
    left[ch === piece ? 'b' : 'w'][piece] += 1
  }
  const missing = (side) => Object.entries(START).flatMap(([piece, n]) => Array(Math.max(0, n - left[side][piece])).fill(piece))
  return { white: missing('b'), black: missing('w') }
}
