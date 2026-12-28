import { useEffect, useMemo, useState } from 'react'
import { ChessExploreRow } from '../chess/index.js'
import { LabeledControlSection, Text } from '@kolkrabbi/kol-component'
import { Chess } from '../lib/rules.js'
import { loadBook } from '../play/opponents.js'
import { candidates } from '../play/styleBook.js'

/** The moves played from a position in the player's record. `bare`, the rows alone, with no section around them (a phone). */
export default function Explore({ fen, onMove, bare = false }) {
  const [book, setBook] = useState(null)
  const [error, setError] = useState(null)
  useEffect(() => {
    let live = true
    loadBook('me').then((b) => live && setBook(b)).catch((e) => live && setError(e.message))
    return () => { live = false }
  }, [])
  const rows = useMemo(() => (book ? candidates(book.p, fen).sort((a, b) => b.n - a.n) : []), [book, fen])
  const play = (san) => {
    try {
      const move = new Chess(fen).move(san)
      if (move) onMove({ from: move.from, to: move.to, promotion: move.promotion })
    } catch { }
  }
  if (bare) return (
    <div className="flex flex-col" data-explore>
      {error && <Text as="p" variant="help" ink="body">{error}</Text>}
      {book && rows.length === 0 && <Text as="p" variant="help" ink="meta">No game in the record reached this position.</Text>}
      {rows.map((r) => <ChessExploreRow key={r.san} san={r.san} games={r.n} scorePct={r.scorePct} onClick={() => play(r.san)} />)}
    </div>
  )
  return (
    <LabeledControlSection variant="editor" label="Played from here">
      {error && <Text as="p" variant="help" ink="body">{error}</Text>}
      {!error && !book && <Text as="p" variant="help" ink="meta">Loading the book…</Text>}
      {book && rows.length === 0 && <Text as="p" variant="help" ink="meta">No game in the record reached this position.</Text>}
      <div className="flex flex-col" data-explore>
        {rows.map((r) => (
          <ChessExploreRow key={r.san} san={r.san} games={r.n} scorePct={r.scorePct} onClick={() => play(r.san)} />
        ))}
      </div>
    </LabeledControlSection>
  )
}
