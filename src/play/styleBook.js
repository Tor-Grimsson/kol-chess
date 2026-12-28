
const HALF_POINTS_PER_GAME = 2

export const epdOf = (fen) => fen.split(' ').slice(0, 4).join(' ')

export const scoreRate = (e) => (e.n > 0 ? e.s / (e.n * HALF_POINTS_PER_GAME) : 0)

const MARGINAL = { year: 'y', band: 'b', oppBand: 'o', timeClass: 't' }

const sliceCount = (e, opts) => {
  const asked = Object.entries(MARGINAL).filter(([k]) => opts[k] !== null && opts[k] !== undefined)
  if (!asked.length) return e.n
  let smallest = Infinity
  for (const [k, field] of asked) smallest = Math.min(smallest, e[field]?.[opts[k]] ?? 0)
  return smallest === Infinity ? e.n : smallest
}

export const weightOf = (e, opts = {}) => {
  const { fidelity = 0.7, sharpness = 0 } = opts
  const base = e.n
  const slice = sliceCount(e, opts)
  const periodic = (1 - fidelity) * base + fidelity * slice
  const w = Math.max(periodic, base * 0.02)
  if (!sharpness) return w
  return w * Math.pow(0.05 + scoreRate(e), sharpness)
}

export const candidates = (bookPositions, fen, opts = {}) => {
  const entry = bookPositions?.[epdOf(fen)]
  if (!entry) return []
  return Object.entries(entry)
    .map(([san, e]) => ({
      san,
      n: e.n,
      scorePct: scoreRate(e) * 100,
      d: e.d,
      weight: weightOf(e, opts)
    }))
    .filter((c) => c.weight > 0)
    .sort((a, b) => b.weight - a.weight)
}

export const pickMove = (bookPositions, fen, opts = {}, rand = Math.random) => {
  const list = candidates(bookPositions, fen, opts)
  if (!list.length) return null
  const total = list.reduce((a, c) => a + c.weight, 0)
  let r = rand() * total
  for (const c of list) {
    r -= c.weight
    if (r <= 0) return c
  }
  return list[list.length - 1]
}

export const bookDepth = (bookPositions, fens) => {
  let plies = 0
  for (const fen of fens) {
    if (!bookPositions?.[epdOf(fen)]) break
    plies++
  }
  return plies
}
