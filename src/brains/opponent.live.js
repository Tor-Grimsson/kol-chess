import { Chess } from '../lib/rules.js'
import { N_PLANES, encodeBoard, moveKey, normaliseRating } from '../play/personality.js'

const BASE = import.meta.env?.BASE_URL ?? '/'
const MODEL_URL = `${BASE}models/personality.onnx`
const MOVES_URL = `${BASE}models/moves.json`
const META_URL = `${BASE}models/personality.json`

let sessionPromise = null
let unavailable = false

export const loadModel = () => {
  if (unavailable) return Promise.reject(new Error('model unavailable'))
  if (sessionPromise) return sessionPromise
  sessionPromise = (async () => {
    const ort = await import('onnxruntime-web')
    ort.env.wasm.numThreads = 1
    const [session, moves, meta] = await Promise.all([
      ort.InferenceSession.create(MODEL_URL, { executionProviders: ['wasm'] }),
      fetch(MOVES_URL).then((r) => r.json()),
      fetch(META_URL).then((r) => (r.ok ? r.json() : null)).catch(() => null)
    ])
    const index = new Map(moves.map((uci, i) => [uci, i]))
    return { ort, session, index, meta }
  })().catch((err) => {
    unavailable = true
    sessionPromise = null
    throw err
  })
  return sessionPromise
}

export const modelMove = async (fen, { elo = 1600, temperature = 0.9 } = {}) => {
  const { ort, session, index } = await loadModel()
  const chess = new Chess(fen)
  const legal = chess.moves({ verbose: true })
  if (!legal.length) return null

  const flip = chess.turn() === 'b'
  const board = encodeBoard(chess)
  const rating = Float32Array.from([normaliseRating(elo)])

  const out = await session.run({
    board: new ort.Tensor('float32', board, [1, N_PLANES, 8, 8]),
    rating: new ort.Tensor('float32', rating, [1, 1])
  })
  const logits = out.policy.data

  const scored = []
  let max = -Infinity
  for (const m of legal) {
    const i = index.get(moveKey(m, flip))
    if (i === undefined) continue
    const v = logits[i]
    scored.push({ move: m, logit: v })
    if (v > max) max = v
  }
  if (!scored.length) return null

  if (temperature <= 0) {
    const best = scored.reduce((a, b) => (b.logit > a.logit ? b : a))
    return { san: best.move.san, from: best.move.from, to: best.move.to, promotion: best.move.promotion }
  }

  let total = 0
  for (const s of scored) {
    s.p = Math.exp((s.logit - max) / temperature)
    total += s.p
  }
  let r = Math.random() * total
  for (const s of scored) {
    r -= s.p
    if (r <= 0) {
      return {
        san: s.move.san,
        from: s.move.from,
        to: s.move.to,
        promotion: s.move.promotion,
        share: s.p / total
      }
    }
  }
  const last = scored[scored.length - 1]
  return { san: last.move.san, from: last.move.from, to: last.move.to, promotion: last.move.promotion }
}
