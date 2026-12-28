import { Chess } from 'chess.js'

export const buildChessFromFen = (fen) => {
  const chess = new Chess()
  if (fen) {
    try {
      chess.load(fen)
    } catch {
      chess.clear()
      const ranks = fen.split(' ')[0].split('/')
      ranks.forEach((rank, r) => {
        let file = 0
        for (const ch of rank) {
          if (/\d/.test(ch)) { file += Number(ch); continue }
          const square = 'abcdefgh'[file] + (8 - r)
          try {
            chess.put({ type: ch.toLowerCase(), color: ch === ch.toLowerCase() ? 'b' : 'w' }, square)
          } catch {   }
          file += 1
        }
      })
    }
  }
  return chess
}

export default buildChessFromFen
