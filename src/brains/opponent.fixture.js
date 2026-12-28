import { Chess } from '../lib/rules.js'

export const modelMove = async (fen) => {
  const legal = new Chess(fen).moves({ verbose: true })
  if (!legal.length) return null
  const m = legal[Math.floor(Math.random() * legal.length)]
  return { san: m.san, from: m.from, to: m.to, promotion: m.promotion, share: 1 / legal.length }
}
