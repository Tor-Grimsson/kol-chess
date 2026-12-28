
export const classify = (baseSec, incSec = 0) => {
  const estimate = baseSec + 40 * incSec
  if (estimate < 29) return 'ultrabullet'
  if (estimate < 179) return 'bullet'
  if (estimate < 479) return 'blitz'
  if (estimate < 1499) return 'rapid'
  return 'classical'
}

export const PRESETS = [
  { id: '1+0', base: 60, inc: 0 },
  { id: '2+1', base: 120, inc: 1 },
  { id: '3+0', base: 180, inc: 0 },
  { id: '3+2', base: 180, inc: 2 },
  { id: '5+0', base: 300, inc: 0 },
  { id: '5+3', base: 300, inc: 3 },
  { id: '10+0', base: 600, inc: 0 },
  { id: '10+5', base: 600, inc: 5 },
  { id: '15+10', base: 900, inc: 10 },
  { id: '30+0', base: 1800, inc: 0 },
  { id: '30+20', base: 1800, inc: 20 }
].map((p) => ({ ...p, klass: classify(p.base, p.inc) }))

export const UNLIMITED = { id: 'Unlimited', base: null, inc: 0, klass: 'unlimited' }

export const ALL_CONTROLS = [UNLIMITED, ...PRESETS]

/** A control by its id; one outside the presets is read from its `minutes+seconds` id. */
export const findControl = (id) => {
  const known = ALL_CONTROLS.find((c) => c.id === id)
  if (known) return known
  const m = /^(\d+)\+(\d+)$/.exec(id ?? '')
  if (!m || !+m[1]) return UNLIMITED
  const base = +m[1] * 60, inc = +m[2]
  return { id, base, inc, klass: classify(base, inc) }
}

/** A control in words: `3 min` with nothing added, `3 + 2` with, `Unlimited`. */
export const controlLabel = (c) => (c.base == null ? 'Unlimited' : c.inc ? `${c.base / 60} + ${c.inc}` : `${c.base / 60} min`)

export const formatClock = (ms) => {
  if (ms === null || ms === undefined) return '∞'
  const safe = Math.max(0, ms)
  const total = safe / 1000
  const m = Math.floor(total / 60)
  const s = total - m * 60
  if (safe < 10000) return `${m}:${s.toFixed(1).padStart(4, '0')}`
  return `${m}:${String(Math.floor(s)).padStart(2, '0')}`
}

export const engineMovetime = (control) => {
  if (!control || control.base === null) return 500
  return Math.max(120, Math.min(2000, Math.round((control.base * 1000) / 40)))
}

const NOMINAL_BASE = 180
export const MIN_THINK_MS = 150
export const MAX_THINK_MS = 4000

export const thinkTimeMs = (d, control) => {
  if (!Number.isFinite(d) || d <= 0) return null
  const base = control?.base ?? NOMINAL_BASE
  const ms = (d / 10000) * base * 1000
  return Math.round(Math.max(MIN_THINK_MS, Math.min(MAX_THINK_MS, ms)))
}
