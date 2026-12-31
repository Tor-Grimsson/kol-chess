import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from '../lib/rules.js'
import { useModal } from '@kolkrabbi/kol-component'
import { candidates, pickMove } from './styleBook.js'
import { engineMove, uciToMove, clampElo } from './opponent.js'
import { modelMove } from '../brains/opponent.js'
import { findOpponent, loadBook } from './opponents.js'
import { findControl, engineMovetime, thinkTimeMs } from './timeControls.js'
import { setPref, usePrefs } from '../lib/prefs.js'

const EXTRAS_KEY = 'kol-chess-play-extras'
export const ANY = 'any'
export const YEARS = ['2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025']
export const BANDS = [1200, 1300, 1400, 1500, 1600, 1700, 1800, 1900]
export const ENGINE_ELOS = [1320, 1500, 1700, 1900, 2100, 2400, 2800]
export const OPP_BANDS = [1200, 1300, 1400, 1500, 1600, 1700, 1800, 1900]
export const TIME_CLASSES = ['bullet', 'blitz', 'rapid', 'daily']

/** The bot's tuning fields, once, for the desk's rail and the mobile window. The first four are his own model's alone. */
export const tuneRows = (draft, tune) => [
  ...(draft.opponentKey === 'me' ? [
    { label: 'Era', value: tune.year, options: [ANY, ...YEARS].map((v) => ({ value: v, label: v === ANY ? 'All years' : v })), onChange: tune.setYear },
    { label: 'Rating band', value: tune.band, options: [ANY, ...BANDS].map((v) => ({ value: String(v), label: v === ANY ? 'Whole career' : String(v) })), onChange: tune.setBand },
    { label: 'Against opponents rated', value: tune.oppBand, options: [ANY, ...OPP_BANDS].map((v) => ({ value: String(v), label: v === ANY ? 'Anyone' : `${v} ± 50` })), onChange: tune.setOppBand },
    { label: 'Time class', value: tune.timeClass, options: [ANY, ...TIME_CLASSES].map((v) => ({ value: v, label: v === ANY ? 'Any' : v })), onChange: tune.setTimeClass },
  ] : []),
  { label: `Sharpness, ${tune.sharpness}`, slider: { min: 0, max: 4, step: 1, value: tune.sharpness, onChange: tune.setSharpness } },
  { label: 'Engine strength, out of book', value: tune.engineElo, options: ENGINE_ELOS.map((e) => ({ value: String(e), label: `${e} Elo` })), onChange: (v) => tune.setEngineElo(Number(v)) },
]

const DEFAULT_SETTINGS = { opponentKey: 'me', colour: 'white', controlId: 'Unlimited' }

const MODEL_TEMPERATURE = 0.9

const readSaved = () => { try { return JSON.parse(localStorage.getItem('kol-chess-prefs') ?? '{}') } catch { return {} } }

const readExtras = () => {
  try {
    return localStorage.getItem(EXTRAS_KEY) === '1'
  } catch {
    return false
  }
}

const toNotationPairs = (sans) => {
  const pairs = []
  sans.forEach((san, i) => {
    const moveNumber = Math.floor(i / 2) + 1
    if (i % 2 === 0) pairs.push({ moveNumber, white: { san, ply: i + 1 }, black: null })
    else pairs[pairs.length - 1].black = { san, ply: i + 1 }
  })
  return pairs
}

export const usePlay = () => {
  const { confirm } = useModal()
  const [settings, setSettings] = useState(() => ({ ...DEFAULT_SETTINGS, ...(readSaved().lastGame ?? {}) }))
  const [dialogOpen, setDialogOpen] = useState(false)
  const [book, setBook] = useState(null)
  const [bookError, setBookError] = useState(null)
  const [moves, setMoves] = useState([])
  const [clocks, setClocks] = useState({ w: null, b: null })
  const [result, setResult] = useState(null)
  const prefs = usePrefs()
  const year = prefs.year
  const setYear = (v) => setPref('year', v)
  const band = prefs.band
  const setBand = (v) => setPref('band', v)
  const engineElo = prefs.engineElo
  const setEngineElo = (v) => setPref('engineElo', v)
  const [oppBand, setOppBand] = useState(ANY)
  const [timeClass, setTimeClass] = useState(ANY)
  const [sharpness, setSharpness] = useState(0)
  const [thinking, setThinking] = useState(false)
  const [lastSource, setLastSource] = useState(null)
  const [extras, setExtras] = useState(readExtras)
  const [inGame, setInGame] = useState(false)
  const abortRef = useRef(null)

  const opponent = findOpponent(settings.opponentKey)
  const control = findControl(settings.controlId)
  const myColour = settings.colour

  const game = useMemo(() => {
    const c = new Chess()
    for (const san of moves) {
      try {
        c.move(san)
      } catch {
        break
      }
    }
    return c
  }, [moves])

  useEffect(() => {
    try {
      localStorage.setItem(EXTRAS_KEY, extras ? '1' : '0')
    } catch {
    }
  }, [extras])

  useEffect(() => {
    if (!inGame) return undefined
    let alive = true
    setBookError(null)
    setBook(null)
    loadBook(settings.opponentKey)
      .then((b) => alive && setBook(b))
      .catch(
        () => alive && setBookError('That book is not built. See scripts/build-master-books.mjs')
      )
    return () => {
      alive = false
    }
  }, [inGame, settings.opponentKey])

  useEffect(() => () => abortRef.current?.abort(), [])

  const fen = game.fen()
  const turn = game.turn()
  const myTurn = turn === (myColour === 'white' ? 'w' : 'b')
  const over = Boolean(result) || game.isGameOver()
  const started = moves.length > 0

  useEffect(() => {
    if (!started || over || control.base === null) return undefined
    const id = setInterval(() => {
      setClocks((c) => (c[turn] === null ? c : { ...c, [turn]: Math.max(0, c[turn] - 100) }))
    }, 100)
    return () => clearInterval(id)
  }, [started, over, turn, control.base])

  useEffect(() => {
    if (over || control.base === null || !started) return
    const mine = myColour === 'white' ? 'w' : 'b'
    if (clocks.w === 0 || clocks.b === 0) {
      const flagged = clocks.w === 0 ? 'w' : 'b'
      setResult(flagged === mine ? 'Flagged: you lose on time' : 'Opponent flagged: you win')
    }
  }, [clocks, over, control.base, started, myColour])

  const opts = useMemo(
    () => ({
      year: year === ANY ? null : year,
      band: band === ANY ? null : Number(band),
      oppBand: oppBand === ANY ? null : Number(oppBand),
      timeClass: timeClass === ANY ? null : timeClass,
      fidelity: 0.7,
      sharpness
    }),
    [year, band, oppBand, timeClass, sharpness]
  )

  const bookHere = useMemo(() => (book ? candidates(book.p, fen, opts) : []), [book, fen, opts])

  const applyMove = useCallback(
    (san, moverColour) => {
      setMoves((m) => [...m, san])
      if (control.base !== null && control.inc) {
        setClocks((c) => ({ ...c, [moverColour]: (c[moverColour] ?? 0) + control.inc * 1000 }))
      }
    },
    [control]
  )

  const playOpponent = useCallback(
    async (position) => {
      const controller = new AbortController()
      abortRef.current?.abort()
      abortRef.current = controller
      setThinking(true)
      try {
        const current = new Chess(position)
        const moverColour = current.turn()
        let played = null
        let source = null

        const pick = book ? pickMove(book.p, position, opts) : null
        if (pick && current.moves().includes(pick.san)) {
          const wait = thinkTimeMs(pick.d, control)
          if (wait) {
            await new Promise((r) => setTimeout(r, wait))
            if (controller.signal.aborted) return
          }
          current.move(pick.san)
          played = pick.san
          source = { kind: 'book', san: pick.san, n: pick.n, scorePct: pick.scorePct, thinkMs: wait }
        }

        const strengthElo = clampElo(opponent.key === 'me' && opts.band ? opts.band : engineElo)
        if (!played && opponent.key === 'me') {
          try {
            const m = await modelMove(position, { elo: strengthElo, temperature: MODEL_TEMPERATURE })
            if (controller.signal.aborted) return
            if (m && current.moves().includes(m.san)) {
              current.move(m.san)
              played = m.san
              source = { kind: 'model', san: m.san, elo: strengthElo, share: m.share }
            }
          } catch {
          }
        }

        if (!played) {
          const elo = strengthElo
          const uci = await engineMove(position, {
            elo,
            movetime: engineMovetime(control),
            signal: controller.signal
          })
          if (controller.signal.aborted) return
          const m = uciToMove(uci)
          if (!m) return
          const made = current.move(m)
          played = made?.san
          source = { kind: 'engine', san: made?.san, elo }
        }

        if (controller.signal.aborted || !played) return
        applyMove(played, moverColour)
        setLastSource(source)
      } catch {
      } finally {
        if (!controller.signal.aborted) setThinking(false)
      }
    },
    [book, opts, opponent.key, engineElo, control, applyMove]
  )

  useEffect(() => {
    if (over || myTurn || thinking || dialogOpen) return
    if (opponent.key !== 'engine' && !book) return
    playOpponent(fen)
  }, [fen, myTurn, over, thinking, dialogOpen, book, opponent.key, playOpponent])

  const onMove = useCallback(
    ({ from, to, promotion }) => {
      if (!myTurn || over) return
      const probe = new Chess(game.fen())
      const legal = probe.moves({ verbose: true }).find((m) => m.from === from && m.to === to)
      if (!legal) return
      let made
      try {
        made = new Chess(game.fen()).move(legal.promotion ? { from, to, promotion } : { from, to })
      } catch {
        return
      }
      applyMove(made.san, probe.turn())
    },
    [game, myTurn, over, applyMove]
  )

  const startGame = (next) => {
    abortRef.current?.abort()
    const c = findControl(next.controlId)
    setSettings(next)
    setPref('lastGame', { opponentKey: next.opponentKey, colour: next.colour, controlId: next.controlId })
    setDialogOpen(false)
    setThinking(false)
    setLastSource(null)
    setResult(null)
    setClocks(c.base === null ? { w: null, b: null } : { w: c.base * 1000, b: c.base * 1000 })
    setMoves([])
    setInGame(true)
  }

  const pickOpponent = (key) => {
    setSettings((prev) => ({ ...prev, opponentKey: key }))
    setDialogOpen(true)
  }

  const resign = async () => {
    if (!(await confirm('Resign the game?', { okLabel: 'Resign' }))) return
    abortRef.current?.abort()
    setThinking(false)
    setResult('You resigned')
  }

  const takeback = async () => {
    if (over || !moves.length) return
    if (!(await confirm('Take back the last move?', { okLabel: 'Take back' }))) return
    abortRef.current?.abort()
    setThinking(false)
    setLastSource(null)
    setMoves((m) => m.slice(0, Math.max(0, m.length - (myTurn ? 2 : 1))))
  }

  const status = result
    ? result
    : game.isCheckmate()
      ? myTurn
        ? 'Checkmate: you lose'
        : 'Checkmate: you win'
      : game.isDraw()
        ? 'Draw'
        : thinking
          ? 'Thinking…'
          : myTurn
            ? 'Your move'
            : 'Opponent to move'

  const dests = useMemo(() => (myTurn && !over ? game.dests() : null), [game, myTurn, over])

  const pairs = useMemo(() => toNotationPairs(moves), [moves])
  const myKey = myColour === 'white' ? 'w' : 'b'
  const theirKey = myColour === 'white' ? 'b' : 'w'

  return { game, opponent, control, inGame, bookError, dialogOpen, setDialogOpen, pickOpponent, theirKey, myKey, fen, myColour, myTurn, over, dests, onMove, status, book, bookHere, started, resign, takeback, pairs, moves, extras, setExtras, lastSource, year, setYear, band, setBand, engineElo, setEngineElo, oppBand, setOppBand, timeClass, setTimeClass, sharpness, setSharpness, settings, startGame, turn, clocks, thinking, result }
}
