export const N_PLANES = 18

const ROLE_PLANE = { p: 0, n: 1, b: 2, r: 3, q: 4, k: 5 }

const mirror = (sq) => sq ^ 56

const squareIndex = (name) => (name.charCodeAt(1) - 49) * 8 + (name.charCodeAt(0) - 97)

export const encodeBoard = (chess) => {
  const planes = new Float32Array(N_PLANES * 64)
  const white = chess.turn() === 'w'
  const flip = !white

  for (const row of chess.board()) {
    for (const piece of row) {
      if (!piece) continue
      const sq = flip ? mirror(squareIndex(piece.square)) : squareIndex(piece.square)
      const ours = (piece.color === 'w') === white
      planes[(ROLE_PLANE[piece.type] + (ours ? 0 : 6)) * 64 + sq] = 1
    }
  }

  if (white) planes.fill(1, 12 * 64, 13 * 64)

  const rights = chess.fen().split(' ')[2]
  const has = (c) => (rights.includes(c) ? 1 : 0)
  const ourK = white ? 'K' : 'k'
  const ourQ = white ? 'Q' : 'q'
  const theirK = white ? 'k' : 'K'
  const theirQ = white ? 'q' : 'Q'
  if (has(ourK)) planes.fill(1, 13 * 64, 14 * 64)
  if (has(ourQ)) planes.fill(1, 14 * 64, 15 * 64)
  if (has(theirK)) planes.fill(1, 15 * 64, 16 * 64)
  if (has(theirQ)) planes.fill(1, 16 * 64, 17 * 64)

  const ep = chess.fen().split(' ')[3]
  if (ep && ep !== '-') {
    const sq = flip ? mirror(squareIndex(ep)) : squareIndex(ep)
    planes[17 * 64 + sq] = 1
  }

  return planes
}

export const moveKey = (move, flip) => {
  let from = squareIndex(move.from)
  let to = squareIndex(move.to)
  if (flip) {
    from = mirror(from)
    to = mirror(to)
  }
  const name = (i) => String.fromCharCode(97 + (i % 8)) + String.fromCharCode(49 + Math.floor(i / 8))
  const promo = move.promotion && move.promotion !== 'q' ? move.promotion : ''
  return name(from) + name(to) + promo
}

export const normaliseRating = (elo, lo = 1100, hi = 1900) =>
  Math.min(Math.max((elo - lo) / (hi - lo), 0), 1)
