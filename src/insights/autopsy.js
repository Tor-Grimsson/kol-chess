
const HALF = 2
const rate = (e) => (e.n > 0 ? (e.s / (e.n * HALF)) * 100 : 0)

export const epdOf = (fen) => fen.split(' ').slice(0, 4).join(' ')

export const LINES = [
  {
    key: 'kings-gambit',
    label: "King's Gambit",
    side: 'white',
    prefix: ['e4', 'e5', 'f4']
  },
  {
    key: 'dutch',
    label: 'Dutch Defense',
    side: 'black',
    prefix: ['d4', 'f5']
  }
]

export const walkLine = (Chess, book, replyBook, line, { maxPlies = 24, minGames = 15 } = {}) => {
  const chess = new Chess()
  for (const san of line.prefix) {
    if (!chess.moves().includes(san)) return { key: line.key, label: line.label, nodes: [], reachable: false }
    chess.move(san)
  }

  const nodes = []
  let parentScore = null

  for (let i = 0; i < maxPlies; i++) {
    const epd = epdOf(chess.fen())
    const mineToMove = chess.turn() === (line.side === 'white' ? 'w' : 'b')
    const source = mineToMove ? book?.p?.[epd] : replyBook?.p?.[epd]
    if (!source) break

    const entries = Object.entries(source).sort((a, b) => b[1].n - a[1].n)
    const [san, e] = entries[0]
    if (e.n < minGames) break
    if (!chess.moves().includes(san)) break

    const scorePct = rate(e)
    if (mineToMove) {
      const siblings = entries
        .slice(1)
        .filter(([, s]) => s.n >= minGames)
        .map(([s, x]) => ({ san: s, games: x.n, scorePct: rate(x) }))

      nodes.push({
        ply: chess.history().length,
        moveNumber: Math.floor(chess.history().length / 2) + 1,
        san,
        mine: true,
        games: e.n,
        scorePct,
        drop: parentScore === null ? 0 : scorePct - parentScore,
        siblings,
        betterSibling: siblings.filter((s) => s.scorePct > scorePct + 3).sort((a, b) => b.scorePct - a.scorePct)[0] ?? null
      })
      parentScore = scorePct
    } else {
      nodes.push({
        ply: chess.history().length,
        moveNumber: Math.floor(chess.history().length / 2) + 1,
        san,
        mine: false,
        games: e.n,
        scorePct,
        drop: parentScore === null ? 0 : scorePct - parentScore
      })
      parentScore = scorePct
    }
    chess.move(san)
  }

  const drops = nodes.filter((n) => n.drop < 0)
  const worst = [...drops].sort((a, b) => a.drop - b.drop)[0] ?? null

  return {
    key: line.key,
    label: line.label,
    side: line.side,
    prefix: line.prefix,
    reachable: true,
    nodes,
    worst,
    missed: nodes.filter((n) => n.mine && n.betterSibling)
  }
}

export const autopsy = (Chess, book, replyBook, opts) =>
  LINES.map((line) => walkLine(Chess, book, replyBook, line, opts))
