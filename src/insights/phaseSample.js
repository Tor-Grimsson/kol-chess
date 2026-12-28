
import { Chess } from '../lib/rules.js'

export const PHASES = [
  { key: 'opening', label: 'Opening', from: 0, to: 20 },
  { key: 'middlegame', label: 'Middlegame', from: 20, to: 50 },
  { key: 'endgame', label: 'Endgame', from: 50, to: Infinity }
]

export const phaseOf = (ply) => PHASES.find((p) => ply >= p.from && ply < p.to)?.key ?? 'endgame'

export const positionsFromPgn = (pgn, me) => {
  const chess = new Chess()
  try {
    chess.loadPgn(pgn)
  } catch {
    return []
  }
  const h = chess.header()
  const iAmWhite = h.White === me
  if (!iAmWhite && h.Black !== me) return []

  return chess
    .history({ verbose: true })
    .map((m, ply) => ({
      fenBefore: m.before,
      fenAfter: m.after,
      san: m.san,
      ply,
      mine: m.color === (iAmWhite ? 'w' : 'b'),
      phase: phaseOf(ply)
    }))
    .filter((p) => p.mine)
}

export const stratify = (pool, count, rand = Math.random) => {
  const byPhase = new Map(PHASES.map((p) => [p.key, []]))
  for (const p of pool) byPhase.get(p.phase)?.push(p)

  const want = Math.max(1, Math.floor(count / PHASES.length))
  const picked = []
  for (const { key } of PHASES) {
    const list = byPhase.get(key) ?? []
    const shuffled = [...list].sort(() => rand() - 0.5)
    picked.push(...shuffled.slice(0, want))
  }
  if (picked.length < count) {
    const chosen = new Set(picked)
    const rest = pool.filter((p) => !chosen.has(p)).sort(() => rand() - 0.5)
    picked.push(...rest.slice(0, count - picked.length))
  }
  return picked.slice(0, count)
}

export const summarise = (samples, drops) => {
  const acc = new Map(PHASES.map((p) => [p.key, { n: 0, total: 0, worst: null }]))
  samples.forEach((s, i) => {
    const d = drops[i]
    if (!Number.isFinite(d)) return
    const bucket = acc.get(s.phase)
    if (!bucket) return
    bucket.n += 1
    bucket.total += d
    if (!bucket.worst || d > bucket.worst.loss) bucket.worst = { ...s, loss: d }
  })
  return PHASES.map((p) => {
    const b = acc.get(p.key)
    return {
      key: p.key,
      label: p.label,
      samples: b.n,
      avgLoss: b.n ? b.total / b.n : null,
      worst: b.worst
    }
  })
}
