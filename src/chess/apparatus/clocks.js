const CLK = /\[%clk (\d+):(\d+):(\d+(?:\.\d+)?)\]/g

/** A time control's starting time in ms (`180`, `180+2`); none for a daily game or an unlimited one. */
export const baseMs = (timeControl) => {
  if (!timeControl || String(timeControl).includes('/')) return null
  const base = Number(String(timeControl).split('+')[0])
  return Number.isFinite(base) && base > 0 ? base * 1000 : null
}

/** The clock times a game's record carries, one a move, in ms; empty when it carries none. */
export const clockTimes = (pgn) => [...String(pgn ?? '').matchAll(CLK)].map((m) => (Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3])) * 1000)

/** Both clocks after `ply` moves: the time left where the record has it, else the control's start time. None, no clock. */
export const clocksAt = (game, ply) => {
  const base = baseMs(game?.timeControl)
  if (base === null) return null
  const times = clockTimes(game?.pgn)
  let white = base
  let black = base
  for (let i = 0; i < Math.min(ply, times.length); i++) { if (i % 2 === 0) white = times[i]; else black = times[i] }
  return { white, black }
}
